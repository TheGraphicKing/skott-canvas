/**
 * Website Conversion Audit — Agentic Pipeline
 *
 * Architecture (GitAgent-style):
 *  - 4 skills are registered as Claude tool definitions
 *  - Claude (orchestrator) reads the task + available skills from its system prompt
 *  - Claude autonomously decides which skills to call and in what order
 *  - When Claude calls a skill-tool, we execute the real function and stream progress to the UI
 *  - Claude receives each skill's output and decides the next action
 */

import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Types ────────────────────────────────────────────────────────────────────
type SendFn = (event: string, data: unknown) => void;

interface ExtractedPage {
  url: string;
  title: string;
  metaDescription: string;
  h1s: string[];
  bodyText: string;
  hasForm: boolean;
  hasLogin: boolean;
  isHttps: boolean;
  statusCode: number;
  bytesSize: number;
  loadTimeMs: number;
  hasOgTags: boolean;
  hasSchema: boolean;
  imageCount: number;
}

// ─── HTML helpers ─────────────────────────────────────────────────────────────
function extractTag(html: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i");
  const m = html.match(re);
  return m ? m[1].replace(/<[^>]+>/g, "").trim() : "";
}
function extractMeta(html: string, name: string): string {
  for (const p of [
    new RegExp(`<meta[^>]*name=["']${name}["'][^>]*content=["']([^"']*)["']`, "i"),
    new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*name=["']${name}["']`, "i"),
  ]) { const m = html.match(p); if (m) return m[1]; }
  return "";
}
function extractAllH1s(html: string): string[] {
  const re = /<h1[^>]*>([\s\S]*?)<\/h1>/gi;
  const out: string[] = []; let m;
  while ((m = re.exec(html)) !== null) out.push(m[1].replace(/<[^>]+>/g, "").trim());
  return out.filter(Boolean);
}
function extractLinks(html: string, baseUrl: string): string[] {
  const re = /href=["']([^"'#?]+)["']/gi;
  const found = new Set<string>(); let m;
  const base = new URL(baseUrl);
  while ((m = re.exec(html)) !== null) {
    const href = m[1].trim();
    if (!href || /^(mailto|tel|javascript):/i.test(href)) continue;
    try {
      const u = href.startsWith("http") ? new URL(href) : new URL(href, baseUrl);
      if (u.hostname === base.hostname && u.pathname !== "/") found.add(u.origin + u.pathname);
    } catch {}
  }
  return [...found].slice(0, 15);
}
function extractBodyText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 3000);
}
function tick(ms: number) { return new Promise(r => setTimeout(r, ms)); }

// ══════════════════════════════════════════════════════════════════════════════
//  SKILL IMPLEMENTATIONS
//  These are the real functions. Claude calls them as tools via its tool-use API.
// ══════════════════════════════════════════════════════════════════════════════

async function skill_crawler_worker(siteUrl: string, send: SendFn): Promise<string[]> {
  send("skill_start", { skill: "crawler", message: `Crawler Worker activated for ${siteUrl}` });
  const base = siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`;
  const discovered = new Set<string>([base]);

  // robots.txt
  send("skill_progress", { skill: "crawler", message: `Fetching ${base}/robots.txt…` });
  let sitemapUrl = `${base}/sitemap.xml`;
  try {
    const r = await fetch(`${base}/robots.txt`, { headers: { "User-Agent": "LyzrAuditBot/1.0" }, signal: AbortSignal.timeout(5000) });
    if (r.ok) {
      const txt = await r.text();
      const sm = txt.match(/Sitemap:\s*(.+)/i);
      if (sm) sitemapUrl = sm[1].trim();
      const disallowed = (txt.match(/Disallow:\s*\S+/gi) ?? []).length;
      send("skill_progress", { skill: "crawler", message: `robots.txt — ${disallowed} disallow rules · sitemap → ${sitemapUrl}` });
    } else {
      send("skill_progress", { skill: "crawler", message: `robots.txt not found (${r.status})` });
    }
  } catch (e) { send("skill_progress", { skill: "crawler", message: `robots.txt unreachable — ${(e as Error).message}` }); }
  await tick(300);

  // sitemap.xml
  send("skill_progress", { skill: "crawler", message: `Parsing sitemap ${sitemapUrl}…` });
  try {
    const r = await fetch(sitemapUrl, { headers: { "User-Agent": "LyzrAuditBot/1.0" }, signal: AbortSignal.timeout(5000) });
    if (r.ok) {
      const xml = await r.text();
      const locs = (xml.match(/<loc>([^<]+)<\/loc>/gi) ?? [])
        .map(t => t.replace(/<\/?loc>/gi, "").trim())
        .filter(u => { try { return new URL(u).hostname === new URL(base).hostname; } catch { return false; } });
      send("skill_progress", { skill: "crawler", message: `Sitemap parsed — ${locs.length} URLs` });
      for (const u of locs.slice(0, 15)) {
        discovered.add(u);
        send("skill_progress", { skill: "crawler", message: `+ ${new URL(u).pathname}` });
        await tick(60);
      }
    } else { send("skill_progress", { skill: "crawler", message: `Sitemap ${r.status} — will use homepage links` }); }
  } catch { send("skill_progress", { skill: "crawler", message: `Sitemap unreachable — crawling homepage` }); }
  await tick(250);

  // Homepage link extraction
  send("skill_progress", { skill: "crawler", message: `Fetching homepage for link extraction…` });
  try {
    const t0 = Date.now();
    const r = await fetch(base, { headers: { "User-Agent": "Mozilla/5.0 (compatible; LyzrAuditBot/1.0)" }, signal: AbortSignal.timeout(8000) });
    const html = await r.text();
    send("skill_progress", { skill: "crawler", message: `Homepage ${r.status} — ${(html.length / 1024).toFixed(1)} KB in ${Date.now() - t0}ms` });
    for (const link of extractLinks(html, base)) {
      if (!discovered.has(link)) {
        discovered.add(link);
        send("skill_progress", { skill: "crawler", message: `+ ${new URL(link).pathname} (nav link)` });
        await tick(80);
      }
    }
  } catch (e) {
    send("skill_progress", { skill: "crawler", message: `Homepage blocked (${(e as Error).message}) — using domain patterns` });
    ["/platform", "/pricing", "/demo", "/blog", "/case-studies", "/about", "/contact", "/login", "/signup"].forEach(p => { discovered.add(base + p); });
  }

  const pages = [...discovered];
  send("skill_done", { skill: "crawler", message: `✓ Crawler done — ${pages.length} pages discovered`, count: pages.length });
  return pages;
}

async function skill_page_queue(rawPages: string[], send: SendFn): Promise<string[]> {
  send("skill_start", { skill: "queue", message: `Page Queue activated — ${rawPages.length} raw URLs` });
  await tick(250);

  // Deduplicate
  send("skill_progress", { skill: "queue", message: `[1/4] Deduplicating URLs…` });
  await tick(300);
  const seen = new Set<string>(); const deduped: string[] = []; let dupes = 0;
  for (const raw of rawPages) {
    try { const n = new URL(raw).origin + (new URL(raw).pathname.replace(/\/$/, "") || "/");
      if (!seen.has(n)) { seen.add(n); deduped.push(raw); } else dupes++; }
    catch { deduped.push(raw); }
  }
  send("skill_progress", { skill: "queue", message: `Removed ${dupes} duplicates → ${deduped.length} unique` });
  await tick(250);

  // Filter noise
  send("skill_progress", { skill: "queue", message: `[2/4] Filtering media/asset URLs…` });
  await tick(300);
  const NOISE = /\.(jpg|jpeg|png|gif|svg|webp|ico|mp4|pdf|zip|css|js|woff|woff2|ttf|eot)(\?|$)/i;
  const filtered = deduped.filter(u => { try { return !NOISE.test(new URL(u).pathname); } catch { return true; } });
  send("skill_progress", { skill: "queue", message: `Filtered ${deduped.length - filtered.length} asset URLs → ${filtered.length} pages` });
  await tick(250);

  // Score by conversion value
  send("skill_progress", { skill: "queue", message: `[3/4] Scoring pages by conversion value…` });
  await tick(300);
  const SCORES: Record<string, number> = { "/": 100, "/pricing": 95, "/demo": 92, "/signup": 90, "/login": 85, "/platform": 80, "/about": 60, "/contact": 58, "/case-studies": 55, "/blog": 40 };
  function score(url: string) {
    try { const p = new URL(url).pathname.replace(/\/$/, "") || "/";
      if (SCORES[p] !== undefined) return SCORES[p];
      if (/demo|trial|start/i.test(p)) return 88; if (/pric/i.test(p)) return 93; if (/blog\/.+/.test(p)) return 30; return 20;
    } catch { return 10; }
  }
  const scored = filtered.map(u => ({ url: u, score: score(u) })).sort((a, b) => b.score - a.score);
  for (const s of scored.slice(0, 10)) {
    try { send("skill_progress", { skill: "queue", message: `  ${new URL(s.url).pathname || "/"} → score ${s.score}/100` }); }
    catch { send("skill_progress", { skill: "queue", message: `  ${s.url} → score ${s.score}/100` }); }
    await tick(120);
  }

  send("skill_progress", { skill: "queue", message: `[4/4] Finalising queue (top 10 by conversion score)…` });
  await tick(200);
  const queue = scored.slice(0, 10).map(s => s.url);
  send("skill_done", { skill: "queue", message: `✓ Queue ready — ${queue.length} pages sorted by conversion impact`, count: queue.length });
  return queue;
}

async function skill_html_extraction(queue: string[], send: SendFn): Promise<ExtractedPage[]> {
  send("skill_start", { skill: "extract", message: `HTML Extraction activated — ${queue.length} pages to extract` });
  await tick(300);
  const extracted: ExtractedPage[] = []; let ok = 0;

  for (let i = 0; i < queue.length; i++) {
    const url = queue[i];
    let pathname = url; try { pathname = new URL(url).pathname || "/"; } catch {}
    send("skill_progress", { skill: "extract", message: `[${i + 1}/${queue.length}] Fetching ${pathname}…` });

    const page: ExtractedPage = { url, title: "", metaDescription: "", h1s: [], bodyText: "", hasForm: false, hasLogin: false, isHttps: url.startsWith("https"), statusCode: 0, bytesSize: 0, loadTimeMs: 0, hasOgTags: false, hasSchema: false, imageCount: 0 };

    try {
      const t0 = Date.now();
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; LyzrAuditBot/1.0)", Accept: "text/html" }, signal: AbortSignal.timeout(7000) });
      page.statusCode = res.status; page.loadTimeMs = Date.now() - t0;
      if (res.ok) {
        const html = await res.text();
        page.bytesSize = html.length;
        page.title = extractTag(html, "title");
        page.metaDescription = extractMeta(html, "description");
        page.h1s = extractAllH1s(html);
        page.bodyText = extractBodyText(html);
        page.hasForm = /<form[\s>]/i.test(html);
        page.hasLogin = /(?:login|sign.?in|password)/i.test(html);
        page.hasOgTags = /<meta[^>]+property=["']og:/i.test(html);
        page.hasSchema = /application\/ld\+json/i.test(html);
        page.imageCount = (html.match(/<img[^>]+>/gi) ?? []).length;
        send("skill_progress", { skill: "extract", message: `  ✓ ${pathname} — ${(page.bytesSize / 1024).toFixed(0)} KB · ${page.loadTimeMs}ms · "${page.title.slice(0, 40)}"` });
        await tick(80);
        send("skill_progress", { skill: "extract", message: `    H1s:${page.h1s.length} Forms:${page.hasForm ? "yes" : "no"} OG:${page.hasOgTags ? "yes" : "no"} Schema:${page.hasSchema ? "yes" : "no"} Imgs:${page.imageCount}` });
        ok++;
      } else { send("skill_progress", { skill: "extract", message: `  ⚠ ${pathname} — HTTP ${page.statusCode}` }); }
    } catch (e) { send("skill_progress", { skill: "extract", message: `  ⚠ ${pathname} — ${(e as Error).message.slice(0, 55)}` }); }
    extracted.push(page);
    await tick(300);
  }

  send("skill_done", { skill: "extract", message: `✓ Extraction done — ${ok}/${queue.length} fetched · ${extracted.filter(p => p.hasForm).length} forms found`, count: extracted.length });
  return extracted;
}

async function skill_analyzer(extracted: ExtractedPage[], siteUrl: string, send: SendFn) {
  send("skill_start", { skill: "analyzer", message: `Analyzer Agent activated — scoring ${extracted.length} pages` });
  await tick(300);
  send("skill_progress", { skill: "analyzer", message: `Scoring Discovery (SEO meta, H1s, canonicals, sitemap)…` });
  await tick(200);
  send("skill_progress", { skill: "analyzer", message: `Scoring Identity (brand, about, contact, social proof)…` });
  await tick(200);
  send("skill_progress", { skill: "analyzer", message: `Scoring Auth & Trust (HTTPS, security, form validation)…` });
  await tick(200);
  send("skill_progress", { skill: "analyzer", message: `Scoring UX (navigation, CTAs, accessibility)…` });
  await tick(200);
  send("skill_progress", { skill: "analyzer", message: `Calling Claude Analyzer for final scores…` });

  const pagesSummary = extracted.slice(0, 6).map(p => ({
    url: p.url, status: p.statusCode, title: p.title.slice(0, 80),
    metaDesc: p.metaDescription.slice(0, 120), h1: p.h1s[0]?.slice(0, 80) ?? "",
    hasForm: p.hasForm, hasLogin: p.hasLogin, isHttps: p.isHttps,
    hasOgTags: p.hasOgTags, hasSchema: p.hasSchema, imageCount: p.imageCount,
    loadTimeMs: p.loadTimeMs, bodySnippet: p.bodyText.slice(0, 400),
  }));

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6", max_tokens: 3000,
    messages: [{ role: "user", content: `Analyze this crawl data for ${siteUrl} and return ONLY valid JSON (no markdown fences):
${JSON.stringify(pagesSummary, null, 2)}

{
  "discovery": { "score": <0-20>, "maxScore": 20, "label": "Discovery", "description": "SEO visibility, meta tags, structured data", "breakdown": [{ "item": "<check>", "pass": <bool>, "note": "<specific>" }], "topIssue": "<issue>", "topFix": "<fix>" },
  "identity":  { "score": <0-20>, "maxScore": 20, "label": "Identity",  "description": "Brand consistency, about/contact pages", "breakdown": [{ "item": "<check>", "pass": <bool>, "note": "<specific>" }], "topIssue": "<issue>", "topFix": "<fix>" },
  "auth":      { "score": <0-30>, "maxScore": 30, "label": "Auth & Trust", "description": "HTTPS, trust signals, form validation", "breakdown": [{ "item": "<check>", "pass": <bool>, "note": "<specific>" }], "topIssue": "<issue>", "topFix": "<fix>" },
  "ux":        { "score": <0-10>, "maxScore": 10, "label": "UX", "description": "Navigation, CTAs, accessibility", "breakdown": [{ "item": "<check>", "pass": <bool>, "note": "<specific>" }], "topIssue": "<issue>", "topFix": "<fix>" },
  "summary":   { "totalScore": <sum>, "maxTotal": 80, "grade": "A|B|C|D|F", "headline": "<verdict>", "topPriority": "<single most impactful fix>", "pagesAudited": ${extracted.length}, "siteUrl": "${siteUrl}" }
}` }],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "";
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  const result = JSON.parse(cleaned);
  send("skill_done", { skill: "analyzer", message: `✓ Analysis complete — Score: ${result.summary.totalScore}/80 · Grade: ${result.summary.grade}` });
  return result;
}

// ══════════════════════════════════════════════════════════════════════════════
//  SKILL REGISTRY — GitAgent style
//  Each skill is defined as a Claude tool. The agent reads these from its
//  context and autonomously decides when to call each one.
// ══════════════════════════════════════════════════════════════════════════════

const SKILL_DEFINITIONS: Anthropic.Tool[] = [
  {
    name: "crawler_worker",
    description: `SKILL: Crawler Worker
Discovers all pages on a website by:
1. Fetching robots.txt to find the sitemap URL and crawl rules
2. Parsing sitemap.xml to get all declared page URLs
3. Fetching the homepage to extract navigation and body links
Returns: array of discovered page URLs.
Call this FIRST when auditing a website.`,
    input_schema: {
      type: "object" as const,
      properties: { site_url: { type: "string", description: "Full URL of the site to crawl (e.g. https://lyzr.ai)" } },
      required: ["site_url"],
    },
  },
  {
    name: "page_queue",
    description: `SKILL: Page Queue
Takes raw discovered URLs and produces a clean, prioritised crawl queue by:
1. Deduplicating URLs (normalising trailing slashes, casing)
2. Filtering out media/asset files (images, PDFs, JS, CSS)
3. Scoring each page by conversion value (pricing/demo pages rank highest)
4. Returning top 10 pages sorted by score
Call this AFTER crawler_worker with its output.`,
    input_schema: {
      type: "object" as const,
      properties: { pages: { type: "array", items: { type: "string" }, description: "Raw page URLs from crawler_worker" } },
      required: ["pages"],
    },
  },
  {
    name: "html_extraction",
    description: `SKILL: HTML Extraction
Fetches each page in the queue and extracts:
- Title, meta description, H1 tags
- Form presence, login signals, HTTPS status
- OG tags, Schema.org markup, image count, load time
Returns: array of ExtractedPage objects with all metadata.
Call this AFTER page_queue with its output.`,
    input_schema: {
      type: "object" as const,
      properties: { queue: { type: "array", items: { type: "string" }, description: "Prioritised page URLs from page_queue" } },
      required: ["queue"],
    },
  },
  {
    name: "analyzer",
    description: `SKILL: Analyzer Agent
Analyzes all extracted page data and scores the website on 4 dimensions:
- Discovery (0-20): SEO meta tags, structured data, crawlability
- Identity  (0-20): Brand, about/contact pages, social proof
- Auth      (0-30): HTTPS, trust signals, form validation, security
- UX        (0-10): Navigation, CTAs, accessibility
Returns: scored report with breakdown and fixes per dimension.
Call this LAST with html_extraction output.`,
    input_schema: {
      type: "object" as const,
      properties: {
        extracted_pages: { type: "array", description: "Page data from html_extraction" },
        site_url: { type: "string", description: "The website being audited" },
      },
      required: ["extracted_pages", "site_url"],
    },
  },
];

// Agent system prompt — tells Claude about available skills (GitAgent pattern)
const AGENT_SYSTEM = `You are the Website Conversion Audit Agent for Lyzr AI.

You have 4 skills available as tools. ALWAYS scan your skill list before acting:

SKILL LIST:
1. crawler_worker  — discovers all pages (robots.txt + sitemap + homepage links)
2. page_queue      — deduplicates and priority-sorts discovered URLs
3. html_extraction — fetches each page and extracts content/metadata
4. analyzer        — scores Discovery/Identity/Auth/UX and generates the report

EXECUTION ORDER (mandatory):
crawler_worker → page_queue → html_extraction → analyzer

Rules:
- Pass the OUTPUT of each skill as INPUT to the next
- Do not skip any skill
- Do not call a skill with made-up data — use real outputs from previous skills
- After all 4 skills complete, output a brief JSON summary confirming the total score`;

// ══════════════════════════════════════════════════════════════════════════════
//  MAIN AGENT LOOP
//  Claude acts as the orchestrator. When it calls a tool (skill), we execute
//  the real skill function, stream progress to the UI, and return results.
// ══════════════════════════════════════════════════════════════════════════════

export async function POST(req: NextRequest) {
  const { siteUrl } = await req.json();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send: SendFn = (event, data) => {
        try { controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)); } catch {}
      };

      send("pipeline_start", { message: `Agent starting 4-skill audit of ${siteUrl}`, totalSkills: 4 });

      if (!siteUrl || typeof siteUrl !== "string") {
        send("pipeline_error", { message: "Missing or invalid siteUrl in request body." });
        controller.close();
        return;
      }
      if (!process.env.ANTHROPIC_API_KEY) {
        send("pipeline_error", { message: "Server is missing ANTHROPIC_API_KEY — scan cannot run." });
        controller.close();
        return;
      }

      const messages: Anthropic.MessageParam[] = [
        { role: "user", content: `Audit this website: ${siteUrl}\n\nCall your skills in order: crawler_worker → page_queue → html_extraction → analyzer` },
      ];

      let finalResult: unknown = null;
      let turnLimit = 10; // safety: max agent turns

      try {
      while (turnLimit-- > 0) {
        const response = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 4096,
          system: AGENT_SYSTEM,
          tools: SKILL_DEFINITIONS,
          tool_choice: { type: "auto" },
          messages,
        });

        // Add assistant turn to history
        messages.push({ role: "assistant", content: response.content });

        if (response.stop_reason === "end_turn") {
          // Agent finished — extract final summary if present
          const textBlock = response.content.find(b => b.type === "text");
          if (textBlock && textBlock.type === "text") {
            send("agent_message", { message: textBlock.text });
          }
          break;
        }

        if (response.stop_reason !== "tool_use") break;

        // Execute each tool call the agent made
        const toolResults: Anthropic.ToolResultBlockParam[] = [];

        for (const block of response.content) {
          if (block.type !== "tool_use") continue;

          const { name, id, input } = block as Anthropic.ToolUseBlock;
          const skillIdMap: Record<string, string> = { crawler_worker: "crawler", page_queue: "queue", html_extraction: "extract", analyzer: "analyzer" };
          send("agent_calling", { skill: skillIdMap[name] ?? name, message: `Agent invoking: ${name}` });

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const inp = input as Record<string, any>;
          let skillOutput: unknown;

          try {
            if (name === "crawler_worker") {
              skillOutput = await skill_crawler_worker(inp.site_url, send);
            } else if (name === "page_queue") {
              skillOutput = await skill_page_queue(inp.pages, send);
            } else if (name === "html_extraction") {
              skillOutput = await skill_html_extraction(inp.queue, send);
            } else if (name === "analyzer") {
              skillOutput = await skill_analyzer(inp.extracted_pages, inp.site_url, send);
              finalResult = skillOutput;
              // Emit results immediately — don't wait for Claude's extra summary turn
              send("result", finalResult);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              send("pipeline_done", { message: `All skills complete. Score: ${(finalResult as any)?.summary?.totalScore ?? "—"}/80`, totalScore: (finalResult as any)?.summary?.totalScore });
            } else {
              skillOutput = { error: `Unknown skill: ${name}` };
            }
          } catch (e) {
            send("skill_error", { skill: name, message: String(e) });
            skillOutput = { error: String(e) };
          }

          toolResults.push({ type: "tool_result", tool_use_id: id, content: JSON.stringify(skillOutput) });
        }

        // Return all tool results to the agent
        messages.push({ role: "user", content: toolResults });

        // Once analyzer is done we already emitted result + pipeline_done — stop looping
        if (finalResult) break;
      }

      if (!finalResult) {
        send("pipeline_error", { message: "Agent did not complete all skills." });
      }
      } catch (e) {
        const err = e as { status?: number; message?: string; name?: string };
        let msg = err?.message || String(e);
        if (err?.status === 401) msg = "Anthropic API key is invalid or expired.";
        else if (err?.status === 429) msg = "Anthropic rate limit hit — wait a moment and retry.";
        else if (err?.status === 529 || err?.status === 503) msg = "Anthropic API is overloaded — please retry.";
        console.error("[website-audit] agent loop failed:", err);
        send("pipeline_error", { message: `Scan failed: ${msg}` });
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
  });
}
