/**
 * AEO Visibility Scanner — Agentic Pipeline
 *
 * Stages:
 *  1. Crawler Engine        — discover homepage + docs/api/pricing/integrations/blog pages
 *  2. Page Extraction        — fetch + parse HTML for AEO signals
 *  3. Technical Analysis     — deterministic boolean checks → sub-scores
 *  4. Analyzer Agent         — Claude grades each page qualitatively, returns adjusted score + notes
 *  5. Scoring Engine         — aggregate per-dimension + total
 *  6. Recommendation Engine  — Claude produces prioritized fix list grounded in scan data
 *  7. Report Generator       — assemble final JSON + markdown report
 *
 * Streams SSE events: skill_start, skill_done, page_extracted, page_analyzed,
 * pipeline_msg, pipeline_error, result.
 */

import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ─── Types ────────────────────────────────────────────────────────────────────
type SendFn = (event: string, data: unknown) => void;

export type PageKind = "homepage" | "docs" | "api" | "pricing" | "integrations" | "blog";

interface RawPage {
  kind: PageKind;
  url: string;
  status: number;
  html: string;
  bytes: number;
  loadMs: number;
}

interface ExtractedPage {
  kind: PageKind;
  url: string;
  title: string;
  metaDescription: string;
  h1: string;
  firstParagraph: string;
  wordCount: number;
  paragraphCount: number;
  shortParagraphPct: number;
  listCount: number;
  tableCount: number;
  schemaTypes: string[];
  hasFAQ: boolean;
  hasHowTo: boolean;
  hasArticle: boolean;
  hasOrganization: boolean;
  hasBreadcrumb: boolean;
  hasOgTags: boolean;
  hasDatedStats: boolean;
  factBoxLikely: boolean;
}

interface TechAnalysis {
  definitionClarity: number; // 0-25
  schemaCoverage: number;    // 0-25
  structure: number;         // 0-25
  citability: number;        // 0-25
  total: number;             // 0-100
  signals: {
    definitionLead: boolean;
    h1IsQuestion: boolean;
    firstParagraphShort: boolean;
    hasFAQ: boolean;
    hasHowTo: boolean;
    hasArticle: boolean;
    hasOrganization: boolean;
    hasBreadcrumb: boolean;
    shortParagraphs: boolean;
    hasLists: boolean;
    hasTable: boolean;
    factBox: boolean;
    datedStats: boolean;
  };
}

interface PageScore {
  kind: PageKind;
  url: string;
  tech: TechAnalysis;
  agentScore: number;     // 0-100 (agent's qualitative grade)
  agentNotes: string;
  finalScore: number;     // weighted blend
}

interface KeywordSuggestion {
  keyword: string;
  intent: "definition" | "comparison" | "how-to" | "transactional" | "navigational";
  difficulty: "low" | "medium" | "high";
  rationale: string;
  suggestedPage: PageKind | "new-page";
}

interface AeoReport {
  siteUrl: string;
  startedAt: string;
  finishedAt: string;
  overall: {
    score: number;
    grade: string;
    citationLikelihood: "low" | "medium" | "high";
  };
  dimensions: {
    definitionClarity: number;
    schemaCoverage: number;
    structure: number;
    citability: number;
  };
  pages: PageScore[];
  recommendations: {
    title: string;
    priority: "critical" | "high" | "medium" | "low";
    effort: "low" | "medium" | "high";
    points: number;
    description: string;
    appliesTo: string[];
  }[];
  keywords: KeywordSuggestion[];
  summary: string;
}

// ─── HTML helpers ─────────────────────────────────────────────────────────────
function extractTag(html: string, tag: string): string {
  const m = html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? m[1].replace(/<[^>]+>/g, "").trim() : "";
}
function extractAllJsonLd(html: string): unknown[] {
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const out: unknown[] = []; let m;
  while ((m = re.exec(html)) !== null) {
    try { out.push(JSON.parse(m[1].trim())); } catch {}
  }
  return out;
}
function jsonLdTypes(blocks: unknown[]): string[] {
  const types = new Set<string>();
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    const obj = node as Record<string, unknown>;
    const t = obj["@type"];
    if (typeof t === "string") types.add(t);
    if (Array.isArray(t)) t.forEach(x => typeof x === "string" && types.add(x));
    for (const v of Object.values(obj)) {
      if (Array.isArray(v)) v.forEach(visit);
      else if (typeof v === "object") visit(v);
    }
  };
  blocks.forEach(visit);
  return [...types];
}
function extractFirstParagraph(html: string): string {
  const m = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return m ? m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : "";
}
function extractBodyText(html: string, max = 8000): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ").trim().slice(0, max);
}
function countMatches(html: string, re: RegExp): number {
  let n = 0; while (re.exec(html) !== null) n++;
  return n;
}
function paragraphStats(html: string): { count: number; shortPct: number } {
  const re = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m; const paras: string[] = [];
  while ((m = re.exec(html)) !== null) {
    const text = m[1].replace(/<[^>]+>/g, "").trim();
    if (text) paras.push(text);
  }
  if (paras.length === 0) return { count: 0, shortPct: 0 };
  const short = paras.filter(p => p.split(/\s+/).length <= 60).length;
  return { count: paras.length, shortPct: short / paras.length };
}
function normalizeUrl(input: string): string {
  let u = input.trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  u = u.replace(/\/+$/, "");
  return u;
}

// ─── 1. CRAWLER ENGINE ────────────────────────────────────────────────────────
const CANDIDATE_PATHS: Record<PageKind, string[]> = {
  homepage:     ["/"],
  docs:         ["/docs", "/documentation", "/docs/", "/help", "/learn"],
  api:          ["/api", "/api-reference", "/docs/api", "/reference", "/developers"],
  pricing:      ["/pricing", "/plans", "/price"],
  integrations: ["/integrations", "/connectors", "/marketplace", "/apps"],
  blog:         ["/blog", "/blog/", "/resources/blog", "/articles", "/insights"],
};

async function fetchOne(url: string, timeoutMs = 12000): Promise<RawPage | null> {
  const t0 = Date.now();
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; LyzrAEOScanner/1.0)" },
      redirect: "follow",
    });
    clearTimeout(to);
    const html = await res.text();
    return {
      kind: "homepage", url, status: res.status,
      html, bytes: html.length, loadMs: Date.now() - t0,
    };
  } catch { return null; }
}

async function crawl(siteUrl: string, send: SendFn): Promise<RawPage[]> {
  const out: RawPage[] = [];
  const base = new URL(siteUrl);
  const kinds: PageKind[] = ["homepage", "docs", "api", "pricing", "integrations", "blog"];

  for (const kind of kinds) {
    send("pipeline_msg", { msg: `Crawler probing ${kind}…` });
    const paths = CANDIDATE_PATHS[kind];
    let found: RawPage | null = null;
    for (const p of paths) {
      const url = base.origin + p;
      const page = await fetchOne(url);
      if (page && page.status >= 200 && page.status < 400 && page.html.length > 500) {
        found = { ...page, kind };
        break;
      }
    }
    if (found) {
      out.push(found);
      send("page_extracted", { kind, url: found.url, status: found.status, bytes: found.bytes, loadMs: found.loadMs });
    } else {
      send("page_extracted", { kind, url: base.origin + paths[0], status: 0, bytes: 0, loadMs: 0, missing: true });
    }
  }
  return out;
}

// ─── 2. PAGE EXTRACTION ───────────────────────────────────────────────────────
function extractPage(raw: RawPage): ExtractedPage {
  const html = raw.html;
  const title = extractTag(html, "title");
  const metaDesc = (html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1]) ?? "";
  const h1 = extractTag(html, "h1");
  const firstParagraph = extractFirstParagraph(html);
  const bodyText = extractBodyText(html);
  const wordCount = bodyText.split(/\s+/).length;
  const paraStats = paragraphStats(html);
  const listCount = countMatches(html, /<(ul|ol)[^>]*>/gi);
  const tableCount = countMatches(html, /<table[^>]*>/gi);

  const ld = extractAllJsonLd(html);
  const schemaTypes = jsonLdTypes(ld);

  const hasOgTags = /<meta[^>]+property=["']og:/i.test(html);
  // Stats with year/month markers
  const datedStats = /(\d+[%]?|\$\d+)[^<]{0,60}\b(20\d{2}|January|February|March|April|May|June|July|August|September|October|November|December|Q[1-4])\b/i.test(bodyText);
  // Fact box heuristic: ≥3 numbers within close proximity inside a list or ul
  const factBoxLikely = /(<ul[^>]*>[\s\S]{0,800}?<\/ul>)/i.test(
    html.replace(/<script[\s\S]*?<\/script>/gi, "")
  ) && (bodyText.match(/\b\d{2,}\b/g)?.length ?? 0) >= 4;

  return {
    kind: raw.kind,
    url: raw.url,
    title,
    metaDescription: metaDesc,
    h1,
    firstParagraph,
    wordCount,
    paragraphCount: paraStats.count,
    shortParagraphPct: paraStats.shortPct,
    listCount,
    tableCount,
    schemaTypes,
    hasFAQ:          schemaTypes.includes("FAQPage"),
    hasHowTo:        schemaTypes.includes("HowTo"),
    hasArticle:      schemaTypes.includes("Article") || schemaTypes.includes("BlogPosting") || schemaTypes.includes("NewsArticle"),
    hasOrganization: schemaTypes.includes("Organization"),
    hasBreadcrumb:   schemaTypes.includes("BreadcrumbList"),
    hasOgTags,
    hasDatedStats:   datedStats,
    factBoxLikely,
  };
}

// ─── 3. TECHNICAL ANALYSIS ────────────────────────────────────────────────────
function technicalAnalyze(p: ExtractedPage): TechAnalysis {
  // Definition clarity (0-25)
  const firstWords = p.firstParagraph.split(/\s+/).slice(0, 60).join(" ").toLowerCase();
  const definitionLead = /\b(is an?|are an?|refers to|means|enables|helps|provides|lets you)\b/.test(firstWords);
  const h1IsQuestion = /\?$|^(what|how|why|when|who|which|where)\b/i.test(p.h1);
  const firstParagraphShort = p.firstParagraph.split(/\s+/).length <= 60 && p.firstParagraph.length > 40;
  let defScore = 0;
  if (definitionLead) defScore += 12;
  if (h1IsQuestion) defScore += 7;
  if (firstParagraphShort) defScore += 6;

  // Schema coverage (0-25)
  let schemaScore = 0;
  if (p.hasFAQ) schemaScore += 8;
  if (p.hasHowTo && (p.kind === "docs" || p.kind === "api")) schemaScore += 5;
  if (p.hasArticle && p.kind === "blog") schemaScore += 5;
  if (p.hasOrganization) schemaScore += 4;
  if (p.hasBreadcrumb) schemaScore += 3;
  if (p.hasOgTags) schemaScore += 0; // baseline expectation, no points
  // For pages where FAQ/HowTo aren't expected, give partial credit by default
  if (p.kind === "pricing" && !p.hasFAQ) schemaScore += 0;
  schemaScore = Math.min(25, schemaScore);

  // Structure (0-25)
  let structureScore = 0;
  if (p.shortParagraphPct >= 0.6) structureScore += 8;
  else if (p.shortParagraphPct >= 0.3) structureScore += 4;
  if (p.listCount >= 2) structureScore += 6;
  else if (p.listCount === 1) structureScore += 3;
  if (p.tableCount >= 1) structureScore += 5;
  if (p.wordCount >= 400 && p.wordCount <= 4000) structureScore += 6;
  else if (p.wordCount >= 200) structureScore += 3;

  // Citability (0-25)
  let citeScore = 0;
  if (p.factBoxLikely) citeScore += 8;
  if (p.hasDatedStats) citeScore += 6;
  if (p.metaDescription.length >= 80) citeScore += 3;
  if (p.title.length >= 25 && p.title.length <= 70) citeScore += 4;
  if (p.h1 && p.h1.length >= 20) citeScore += 4;
  citeScore = Math.min(25, citeScore);

  const total = defScore + schemaScore + structureScore + citeScore;

  return {
    definitionClarity: defScore,
    schemaCoverage: schemaScore,
    structure: structureScore,
    citability: citeScore,
    total,
    signals: {
      definitionLead,
      h1IsQuestion,
      firstParagraphShort,
      hasFAQ: p.hasFAQ,
      hasHowTo: p.hasHowTo,
      hasArticle: p.hasArticle,
      hasOrganization: p.hasOrganization,
      hasBreadcrumb: p.hasBreadcrumb,
      shortParagraphs: p.shortParagraphPct >= 0.5,
      hasLists: p.listCount >= 1,
      hasTable: p.tableCount >= 1,
      factBox: p.factBoxLikely,
      datedStats: p.hasDatedStats,
    },
  };
}

// ─── 4. ANALYZER AGENT (per page) ─────────────────────────────────────────────
async function analyzerAgent(
  client: Anthropic,
  page: ExtractedPage,
  tech: TechAnalysis,
): Promise<{ score: number; notes: string }> {
  const prompt = `You are an Answer-Engine-Optimization (AEO) auditor. Score the page below for how likely answer engines (Perplexity, Google AI Overviews, ChatGPT Search, Bing Copilot) are to cite or quote it.

Page kind: ${page.kind}
URL: ${page.url}
Title: ${page.title}
H1: ${page.h1}
First paragraph (first 60 words): ${page.firstParagraph.split(/\s+/).slice(0, 60).join(" ")}
Schema types: ${page.schemaTypes.join(", ") || "(none)"}
Signals: ${JSON.stringify(tech.signals)}
Deterministic sub-scores: definition=${tech.definitionClarity}/25, schema=${tech.schemaCoverage}/25, structure=${tech.structure}/25, citability=${tech.citability}/25.

Return STRICT JSON ONLY (no markdown fence):
{"score": <0-100>, "notes": "<one sentence, ≤200 chars, qualitative judgement>"}

Score should weight: clear first-60-word definition, schema coverage relevant to page kind, short-paragraph structure, citable fact density.`;

  try {
    const res = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 200,
      messages: [{ role: "user", content: prompt }],
    });
    const text = res.content[0].type === "text" ? res.content[0].text : "";
    const json = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(json);
    const score = Math.max(0, Math.min(100, Number(parsed.score) || 0));
    const notes = String(parsed.notes || "").slice(0, 240);
    return { score, notes };
  } catch {
    // Fallback to deterministic score if agent fails
    return { score: tech.total, notes: "Agent unavailable — using deterministic score." };
  }
}

// ─── 5. SCORING ENGINE ────────────────────────────────────────────────────────
function aggregateScores(pages: PageScore[]) {
  if (pages.length === 0) {
    return {
      total: 0,
      grade: "F",
      definitionClarity: 0, schemaCoverage: 0, structure: 0, citability: 0,
      citationLikelihood: "low" as const,
    };
  }
  const avg = (sel: (p: PageScore) => number) =>
    Math.round(pages.reduce((s, p) => s + sel(p), 0) / pages.length);
  const def = avg(p => p.tech.definitionClarity);
  const sch = avg(p => p.tech.schemaCoverage);
  const str = avg(p => p.tech.structure);
  const cit = avg(p => p.tech.citability);
  const total = Math.round(pages.reduce((s, p) => s + p.finalScore, 0) / pages.length);
  const grade =
    total >= 90 ? "A+" : total >= 80 ? "A" : total >= 70 ? "B" :
    total >= 60 ? "C"  : total >= 50 ? "D" : "F";
  const citationLikelihood: "low" | "medium" | "high" =
    total >= 75 ? "high" : total >= 55 ? "medium" : "low";
  return { total, grade, definitionClarity: def, schemaCoverage: sch, structure: str, citability: cit, citationLikelihood };
}

// ─── 6. RECOMMENDATION ENGINE ─────────────────────────────────────────────────
async function recommendationAgent(
  client: Anthropic,
  siteUrl: string,
  pages: PageScore[],
  overall: { total: number; grade: string },
): Promise<AeoReport["recommendations"]> {
  const pageBlock = pages.map(p => `- ${p.kind} (${p.url}): score ${p.finalScore}/100. Notes: ${p.agentNotes}. Signals: ${JSON.stringify(p.tech.signals)}`).join("\n");
  const prompt = `You are an Answer-Engine-Optimization (AEO) consultant for ${siteUrl}.

Overall AEO score: ${overall.total}/100 (grade ${overall.grade}).
Per-page audit:
${pageBlock}

Generate 5–8 prioritized AEO recommendations. Each must be concrete and actionable.

Return STRICT JSON ONLY (no markdown fence):
{
  "recommendations": [
    {
      "title": "<short imperative, e.g. 'Add FAQPage schema to /pricing'>",
      "priority": "critical" | "high" | "medium" | "low",
      "effort": "low" | "medium" | "high",
      "points": <expected score gain 1-15>,
      "description": "<1-2 sentence why, including which page kinds it applies to>",
      "appliesTo": ["homepage" | "docs" | "api" | "pricing" | "integrations" | "blog", ...]
    }
  ]
}`;

  try {
    const res = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1800,
      messages: [{ role: "user", content: prompt }],
    });
    const text = res.content[0].type === "text" ? res.content[0].text : "";
    const json = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(json);
    return Array.isArray(parsed.recommendations) ? parsed.recommendations : [];
  } catch {
    return [];
  }
}

// ─── 6b. KEYWORD AGENT ────────────────────────────────────────────────────────
async function keywordAgent(
  client: Anthropic,
  siteUrl: string,
  pages: PageScore[],
): Promise<KeywordSuggestion[]> {
  const pageBlock = pages.map(p => `- ${p.kind} (${p.url}): H1 "${p.tech.signals.h1IsQuestion ? "is question" : "not question"}", schema [${p.tech.signals.hasFAQ ? "FAQ" : ""}${p.tech.signals.hasHowTo ? " HowTo" : ""}${p.tech.signals.hasArticle ? " Article" : ""}].`).join("\n");
  const prompt = `You are an Answer-Engine-Optimization keyword strategist for ${siteUrl}.

The site was just scanned. Here are the page kinds we found:
${pageBlock}

Generate 10–14 AEO-focused keywords and questions this site should target to improve citation likelihood in Perplexity, Google AI Overviews, Bing Copilot, and ChatGPT Search. Favor question-form queries ("what is …", "how to …", "X vs Y", "best … for …"), comparison queries, and definition-style queries — those are the kinds engines cite.

Return STRICT JSON ONLY (no markdown fence):
{
  "keywords": [
    {
      "keyword": "<the exact query string a buyer would type>",
      "intent": "definition" | "comparison" | "how-to" | "transactional" | "navigational",
      "difficulty": "low" | "medium" | "high",
      "rationale": "<one sentence: why this keyword + what page should answer it>",
      "suggestedPage": "homepage" | "docs" | "api" | "pricing" | "integrations" | "blog" | "new-page"
    }
  ]
}

Mix intents. Include at least 3 comparison queries (e.g. "X vs Y"), at least 3 definition queries, at least 2 how-to queries, and 1 transactional ("pricing"/"buy"/"book demo" style).`;

  try {
    const res = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2200,
      messages: [{ role: "user", content: prompt }],
    });
    const text = res.content[0].type === "text" ? res.content[0].text : "";
    const json = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(json);
    return Array.isArray(parsed.keywords) ? parsed.keywords : [];
  } catch {
    return [];
  }
}

// ─── 7. REPORT GENERATOR + SUMMARY ────────────────────────────────────────────
async function summaryAgent(
  client: Anthropic,
  report: Omit<AeoReport, "summary">,
): Promise<string> {
  const prompt = `Write a tight 3-sentence executive summary for this AEO scan of ${report.siteUrl}.
Overall: ${report.overall.score}/100 (grade ${report.overall.grade}), citation likelihood ${report.overall.citationLikelihood}.
Dimensions: definition ${report.dimensions.definitionClarity}, schema ${report.dimensions.schemaCoverage}, structure ${report.dimensions.structure}, citability ${report.dimensions.citability}.
Top recommendations: ${report.recommendations.slice(0, 3).map(r => r.title).join("; ")}.
Pages scanned: ${report.pages.map(p => p.kind).join(", ")}.

Output plain text. No preamble. No banned words: "revolutionary", "cutting-edge", "seamless", "robust", "world-class".`;
  try {
    const res = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    });
    return res.content[0].type === "text" ? res.content[0].text.trim() : "";
  } catch {
    return `Site scored ${report.overall.score}/100 across ${report.pages.length} pages. Citation likelihood: ${report.overall.citationLikelihood}. Top fix: ${report.recommendations[0]?.title ?? "improve schema coverage"}.`;
  }
}

// ─── Pipeline orchestrator ────────────────────────────────────────────────────
async function runScan(siteUrl: string, send: SendFn) {
  if (!process.env.ANTHROPIC_API_KEY) {
    send("pipeline_error", { message: "Server is missing ANTHROPIC_API_KEY." });
    return;
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const normalized = normalizeUrl(siteUrl);
  const startedAt = new Date().toISOString();

  // Stage 1: Crawler
  send("skill_start", { skill: "crawler", label: "Crawler Engine" });
  const raw = await crawl(normalized, send);
  send("skill_done", { skill: "crawler" });
  if (raw.length === 0) {
    send("pipeline_error", { message: "Crawler couldn't fetch any page. Check the URL." });
    return;
  }

  // Stage 2: Extraction
  send("skill_start", { skill: "extract", label: "Page Extraction" });
  const extracted = raw.map(extractPage);
  for (const e of extracted) {
    send("page_signal", { kind: e.kind, url: e.url, h1: e.h1, schemaTypes: e.schemaTypes, wordCount: e.wordCount });
  }
  send("skill_done", { skill: "extract" });

  // Stage 3: Technical Analysis
  send("skill_start", { skill: "tech", label: "Technical Analysis" });
  const tech = extracted.map(e => ({ page: e, tech: technicalAnalyze(e) }));
  for (const t of tech) {
    send("page_tech", { kind: t.page.kind, url: t.page.url, tech: t.tech });
  }
  send("skill_done", { skill: "tech" });

  // Stage 4: Analyzer Agent (per page)
  send("skill_start", { skill: "analyzer", label: "Analyzer Agents" });
  const pageScores: PageScore[] = [];
  for (const t of tech) {
    send("pipeline_msg", { msg: `Analyzer agent grading ${t.page.kind}…` });
    const agent = await analyzerAgent(client, t.page, t.tech);
    const finalScore = Math.round(0.6 * t.tech.total + 0.4 * agent.score);
    const ps: PageScore = {
      kind: t.page.kind,
      url: t.page.url,
      tech: t.tech,
      agentScore: agent.score,
      agentNotes: agent.notes,
      finalScore,
    };
    pageScores.push(ps);
    send("page_analyzed", { kind: ps.kind, url: ps.url, agentScore: ps.agentScore, finalScore: ps.finalScore, notes: ps.agentNotes });
  }
  send("skill_done", { skill: "analyzer" });

  // Stage 5: Scoring Engine
  send("skill_start", { skill: "scoring", label: "Scoring Engine" });
  const agg = aggregateScores(pageScores);
  send("scoring_done", { ...agg });
  send("skill_done", { skill: "scoring" });

  // Stage 6: Recommendations + Keywords (parallel)
  send("skill_start", { skill: "recommend", label: "Recommendation Engine" });
  const [recommendations, keywords] = await Promise.all([
    recommendationAgent(client, normalized, pageScores, { total: agg.total, grade: agg.grade }),
    keywordAgent(client, normalized, pageScores),
  ]);
  send("skill_done", { skill: "recommend" });

  // Stage 7: Report Generator
  send("skill_start", { skill: "report", label: "Report Generator" });
  const reportNoSummary: Omit<AeoReport, "summary"> = {
    siteUrl: normalized,
    startedAt,
    finishedAt: new Date().toISOString(),
    overall: { score: agg.total, grade: agg.grade, citationLikelihood: agg.citationLikelihood },
    dimensions: {
      definitionClarity: agg.definitionClarity,
      schemaCoverage:    agg.schemaCoverage,
      structure:         agg.structure,
      citability:        agg.citability,
    },
    pages: pageScores,
    recommendations,
    keywords,
  };
  const summary = await summaryAgent(client, reportNoSummary);
  const report: AeoReport = { ...reportNoSummary, summary };
  send("skill_done", { skill: "report" });

  // Persist to MongoDB — upsert by siteUrl so re-scans overwrite the previous record.
  try {
    const db = await connectDB();
    const id = `aeo-${new URL(normalized).hostname}-${Date.now()}`;
    await db.collection(COLLECTIONS.aeoScans).updateOne(
      { siteUrl: normalized },
      {
        $set: {
          ...report,
          updatedAt: new Date().toISOString(),
        },
        $setOnInsert: { id, createdAt: new Date().toISOString() },
      },
      { upsert: true },
    );
    send("saved", { siteUrl: normalized });
  } catch (err) {
    send("save_error", { message: err instanceof Error ? err.message : "Failed to save scan" });
  }

  send("result", { report });
}

// ─── Handler ──────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { siteUrl } = await req.json();
    if (typeof siteUrl !== "string" || !siteUrl.trim()) {
      return new Response(JSON.stringify({ error: "siteUrl is required" }), { status: 400 });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send: SendFn = (event, data) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...(data as object) })}\n\n`));
        };
        try {
          await runScan(siteUrl, send);
        } catch (e) {
          send("pipeline_error", { message: e instanceof Error ? e.message : "Scan failed" });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Server error" }), { status: 500 });
  }
}
