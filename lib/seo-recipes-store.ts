"use client";

import { create } from "zustand";
import type { StubStepConfig } from "./demo-runner";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SeoPage {
  url: string;
  primaryKeyword: string;
  currentRank: number | null;
  wordCount: number;
  relatedImportantScore: number;
  lastAudited: string | null;
  status: "healthy" | "needs-attention" | "critical" | "not-audited" | "optimized";
  ttfb: number;
  cls: number;
  competitorAvgWordCount: number;
  traffic: number;
}

export interface AuditRun {
  id: string;
  date: string;
  recipe: string;
  recipeNumber: number;
  pagesAffected: string[];
  status: "complete" | "failed";
  beforeScore: number;
  afterScore: number;
  beforeWordCount: number;
  afterWordCount: number;
  changes: string[];
  notAdded?: string[];
  reportHtml: string;
  manifestJson: string;
}

export interface SeoRecipe {
  id: number;
  name: string;
  shortDesc: string;
  longDesc: string;
  estimatedTime: string;
  isFullyImplemented: boolean;
  agentCount: number;
  steps: StubStepConfig[];
}

// ─── Step builder ─────────────────────────────────────────────────────────────

type LineType = StubStepConfig["thinkingLines"][0]["type"];

function s(
  agentName: string,
  title: string,
  lines: Array<[LineType, string, number]>,
  summary: string,
): StubStepConfig {
  return {
    agentName,
    title,
    thinkingLines: lines.map(([type, content, delayMs]) => ({ type, content, delayMs })),
    summary,
  };
}

// ─── Synthetic SERP pages (40 pages) ─────────────────────────────────────────

export const SYNTHETIC_PAGES: SeoPage[] = [
  { url: "/", primaryKeyword: "agentic AI platform", currentRank: 8, wordCount: 2400, relatedImportantScore: 0.78, lastAudited: "2026-05-10", status: "healthy", ttfb: 210, cls: 0.02, competitorAvgWordCount: 2800, traffic: 4200 },
  { url: "/platform", primaryKeyword: "autonomous AI agents", currentRank: 11, wordCount: 3200, relatedImportantScore: 0.72, lastAudited: "2026-05-08", status: "needs-attention", ttfb: 280, cls: 0.03, competitorAvgWordCount: 3400, traffic: 2800 },
  { url: "/solutions", primaryKeyword: "AI agent solutions", currentRank: 14, wordCount: 1800, relatedImportantScore: 0.65, lastAudited: "2026-04-20", status: "needs-attention", ttfb: 240, cls: 0.02, competitorAvgWordCount: 2200, traffic: 1900 },
  { url: "/solutions/bfsi", primaryKeyword: "AI agents BFSI", currentRank: 19, wordCount: 1420, relatedImportantScore: 0.62, lastAudited: "2026-04-15", status: "needs-attention", ttfb: 380, cls: 0.04, competitorAvgWordCount: 2340, traffic: 1400 },
  { url: "/solutions/healthcare", primaryKeyword: "AI in healthcare", currentRank: 38, wordCount: 1100, relatedImportantScore: 0.42, lastAudited: null, status: "critical", ttfb: 510, cls: 0.11, competitorAvgWordCount: 2800, traffic: 620 },
  { url: "/solutions/marketing", primaryKeyword: "AI marketing agents", currentRank: 22, wordCount: 2100, relatedImportantScore: 0.71, lastAudited: "2026-05-01", status: "needs-attention", ttfb: 260, cls: 0.03, competitorAvgWordCount: 2600, traffic: 1650 },
  { url: "/solutions/retail", primaryKeyword: "AI agents for retail", currentRank: 27, wordCount: 1650, relatedImportantScore: 0.58, lastAudited: null, status: "critical", ttfb: 310, cls: 0.05, competitorAvgWordCount: 2100, traffic: 890 },
  { url: "/solutions/insurance", primaryKeyword: "AI insurance automation", currentRank: 31, wordCount: 1540, relatedImportantScore: 0.61, lastAudited: null, status: "needs-attention", ttfb: 290, cls: 0.04, competitorAvgWordCount: 1900, traffic: 760 },
  { url: "/agenticos", primaryKeyword: "agentic AI operating system", currentRank: 12, wordCount: 2800, relatedImportantScore: 0.71, lastAudited: "2026-05-05", status: "needs-attention", ttfb: 250, cls: 0.02, competitorAvgWordCount: 3100, traffic: 2100 },
  { url: "/enterprise", primaryKeyword: "enterprise AI agent platform", currentRank: 23, wordCount: 2400, relatedImportantScore: 0.68, lastAudited: "2026-04-28", status: "needs-attention", ttfb: 270, cls: 0.03, competitorAvgWordCount: 2900, traffic: 1100 },
  { url: "/pricing", primaryKeyword: "Lyzr AI pricing", currentRank: 15, wordCount: 890, relatedImportantScore: 0.59, lastAudited: "2026-03-12", status: "needs-attention", ttfb: 320, cls: 0.03, competitorAvgWordCount: 1240, traffic: 1800 },
  { url: "/compare", primaryKeyword: "Lyzr vs competitors", currentRank: 9, wordCount: 1600, relatedImportantScore: 0.74, lastAudited: "2026-05-12", status: "healthy", ttfb: 230, cls: 0.02, competitorAvgWordCount: 1900, traffic: 2200 },
  { url: "/compare/vs-jasper", primaryKeyword: "Lyzr vs Jasper AI", currentRank: 6, wordCount: 2200, relatedImportantScore: 0.82, lastAudited: "2026-05-15", status: "healthy", ttfb: 220, cls: 0.02, competitorAvgWordCount: 2400, traffic: 3100 },
  { url: "/compare/vs-writer", primaryKeyword: "Lyzr vs Writer", currentRank: 8, wordCount: 2100, relatedImportantScore: 0.79, lastAudited: "2026-05-14", status: "healthy", ttfb: 225, cls: 0.02, competitorAvgWordCount: 2300, traffic: 2400 },
  { url: "/compare/vs-chatgpt", primaryKeyword: "Lyzr vs ChatGPT", currentRank: 5, wordCount: 1900, relatedImportantScore: 0.81, lastAudited: "2026-05-16", status: "healthy", ttfb: 215, cls: 0.02, competitorAvgWordCount: 2100, traffic: 2800 },
  { url: "/blog/agentic-ai-future", primaryKeyword: "agentic AI future", currentRank: 18, wordCount: 1840, relatedImportantScore: 0.68, lastAudited: "2026-03-20", status: "needs-attention", ttfb: 260, cls: 0.03, competitorAvgWordCount: 2100, traffic: 1200 },
  { url: "/blog/ai-agents-bfsi", primaryKeyword: "AI agents banking", currentRank: 7, wordCount: 2600, relatedImportantScore: 0.83, lastAudited: "2026-05-20", status: "optimized", ttfb: 230, cls: 0.02, competitorAvgWordCount: 2800, traffic: 3400 },
  { url: "/blog/responsible-ai-banking", primaryKeyword: "responsible AI banking", currentRank: 13, wordCount: 2200, relatedImportantScore: 0.76, lastAudited: "2026-05-18", status: "healthy", ttfb: 240, cls: 0.02, competitorAvgWordCount: 2500, traffic: 1800 },
  { url: "/blog/ai-marketing-automation", primaryKeyword: "AI marketing automation", currentRank: 14, wordCount: 2400, relatedImportantScore: 0.73, lastAudited: "2026-04-30", status: "needs-attention", ttfb: 255, cls: 0.03, competitorAvgWordCount: 2700, traffic: 2100 },
  { url: "/blog/what-is-agentic-ai", primaryKeyword: "what is agentic AI", currentRank: 3, wordCount: 3100, relatedImportantScore: 0.88, lastAudited: "2026-05-22", status: "optimized", ttfb: 210, cls: 0.02, competitorAvgWordCount: 3400, traffic: 4800 },
  { url: "/blog/enterprise-ai-guide", primaryKeyword: "enterprise AI guide", currentRank: 19, wordCount: 2800, relatedImportantScore: 0.71, lastAudited: "2026-04-25", status: "needs-attention", ttfb: 260, cls: 0.03, competitorAvgWordCount: 3100, traffic: 1500 },
  { url: "/blog/ai-for-healthcare", primaryKeyword: "AI for healthcare", currentRank: 24, wordCount: 1900, relatedImportantScore: 0.64, lastAudited: "2026-04-10", status: "needs-attention", ttfb: 280, cls: 0.04, competitorAvgWordCount: 2400, traffic: 980 },
  { url: "/blog/ai-workflow-automation", primaryKeyword: "AI workflow automation", currentRank: 17, wordCount: 2100, relatedImportantScore: 0.72, lastAudited: "2026-05-03", status: "needs-attention", ttfb: 245, cls: 0.02, competitorAvgWordCount: 2400, traffic: 1700 },
  { url: "/blog/lyzr-vs-chatgpt", primaryKeyword: "Lyzr vs ChatGPT comparison", currentRank: 11, wordCount: 1800, relatedImportantScore: 0.77, lastAudited: "2026-05-19", status: "healthy", ttfb: 235, cls: 0.02, competitorAvgWordCount: 2000, traffic: 2200 },
  { url: "/case-studies", primaryKeyword: "AI agent case studies", currentRank: 16, wordCount: 1400, relatedImportantScore: 0.62, lastAudited: "2026-04-22", status: "needs-attention", ttfb: 270, cls: 0.03, competitorAvgWordCount: 1700, traffic: 1100 },
  { url: "/case-studies/top-indian-bank", primaryKeyword: "AI banking automation case study", currentRank: 9, wordCount: 1900, relatedImportantScore: 0.79, lastAudited: "2026-05-11", status: "healthy", ttfb: 235, cls: 0.02, competitorAvgWordCount: 2100, traffic: 2600 },
  { url: "/case-studies/infosys", primaryKeyword: "Infosys AI automation", currentRank: 11, wordCount: 1700, relatedImportantScore: 0.76, lastAudited: "2026-05-09", status: "healthy", ttfb: 240, cls: 0.02, competitorAvgWordCount: 1900, traffic: 2100 },
  { url: "/case-studies/hdfc", primaryKeyword: "HDFC AI compliance", currentRank: 14, wordCount: 1600, relatedImportantScore: 0.71, lastAudited: "2026-05-07", status: "needs-attention", ttfb: 255, cls: 0.03, competitorAvgWordCount: 1800, traffic: 1600 },
  { url: "/integrations", primaryKeyword: "AI platform integrations", currentRank: 21, wordCount: 1200, relatedImportantScore: 0.58, lastAudited: null, status: "critical", ttfb: 340, cls: 0.05, competitorAvgWordCount: 1800, traffic: 880 },
  { url: "/integrations/salesforce", primaryKeyword: "Lyzr Salesforce integration", currentRank: 12, wordCount: 1400, relatedImportantScore: 0.72, lastAudited: "2026-05-04", status: "needs-attention", ttfb: 260, cls: 0.03, competitorAvgWordCount: 1700, traffic: 1400 },
  { url: "/integrations/hubspot", primaryKeyword: "Lyzr HubSpot integration", currentRank: 15, wordCount: 1300, relatedImportantScore: 0.69, lastAudited: "2026-05-02", status: "needs-attention", ttfb: 270, cls: 0.03, competitorAvgWordCount: 1600, traffic: 1200 },
  { url: "/integrations/slack", primaryKeyword: "Lyzr Slack integration", currentRank: 18, wordCount: 1100, relatedImportantScore: 0.63, lastAudited: null, status: "needs-attention", ttfb: 290, cls: 0.04, competitorAvgWordCount: 1400, traffic: 980 },
  { url: "/about", primaryKeyword: "Lyzr AI company", currentRank: 4, wordCount: 1600, relatedImportantScore: 0.82, lastAudited: "2026-05-21", status: "optimized", ttfb: 215, cls: 0.02, competitorAvgWordCount: 1800, traffic: 3200 },
  { url: "/security", primaryKeyword: "AI platform security compliance", currentRank: 17, wordCount: 1900, relatedImportantScore: 0.68, lastAudited: "2026-04-18", status: "needs-attention", ttfb: 265, cls: 0.03, competitorAvgWordCount: 2300, traffic: 1300 },
  { url: "/careers", primaryKeyword: "Lyzr AI careers", currentRank: 3, wordCount: 1200, relatedImportantScore: 0.74, lastAudited: "2026-05-17", status: "healthy", ttfb: 230, cls: 0.02, competitorAvgWordCount: 1400, traffic: 2800 },
  { url: "/compliance", primaryKeyword: "AI compliance framework", currentRank: 22, wordCount: 1800, relatedImportantScore: 0.66, lastAudited: "2026-04-08", status: "needs-attention", ttfb: 280, cls: 0.04, competitorAvgWordCount: 2200, traffic: 1100 },
  { url: "/docs", primaryKeyword: "Lyzr AI documentation", currentRank: 6, wordCount: 2400, relatedImportantScore: 0.79, lastAudited: "2026-05-13", status: "healthy", ttfb: 225, cls: 0.02, competitorAvgWordCount: 2700, traffic: 3600 },
  { url: "/docs/getting-started", primaryKeyword: "Lyzr AI getting started", currentRank: 4, wordCount: 2800, relatedImportantScore: 0.83, lastAudited: "2026-05-20", status: "optimized", ttfb: 210, cls: 0.02, competitorAvgWordCount: 3100, traffic: 4100 },
  { url: "/docs/api-reference", primaryKeyword: "Lyzr AI API reference", currentRank: 5, wordCount: 3200, relatedImportantScore: 0.86, lastAudited: "2026-05-21", status: "optimized", ttfb: 215, cls: 0.02, competitorAvgWordCount: 3500, traffic: 3800 },
  { url: "/docs/agents", primaryKeyword: "Lyzr AI agents API", currentRank: 8, wordCount: 2900, relatedImportantScore: 0.81, lastAudited: "2026-05-22", status: "optimized", ttfb: 218, cls: 0.02, competitorAvgWordCount: 3200, traffic: 3200 },
];

// ─── Report / Manifest generators ────────────────────────────────────────────

export function generateAuditReportHtml(p: {
  url: string; keyword: string; recipe: string; recipeNumber: number;
  date: string; beforeScore: number; afterScore: number;
  beforeWc: number; afterWc: number;
  changes: string[]; notAdded?: string[];
  prioritized: string[]; plan30: string[]; plan60: string[]; plan90: string[];
}): string {
  const scoreColor = (s: number) => s >= 0.75 ? "#16a34a" : s >= 0.55 ? "#d97706" : "#dc2626";
  const scoreLabel = (s: number) => s >= 0.75 ? "PASS" : s >= 0.55 ? "WARN" : "FAIL";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>SEO Audit — ${p.url}</title>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { font-family:Georgia,serif; max-width:880px; margin:0 auto; padding:40px; color:#3a1f0e; background:#faf7f2; font-size:14px; line-height:1.7; }
.cover { background:linear-gradient(135deg,#5c3d2e,#8b5e3c); color:white; padding:48px; border-radius:16px; margin-bottom:28px; }
.cover h1 { font-size:26px; font-weight:700; margin-bottom:6px; }
.cover h2 { font-size:14px; opacity:0.8; font-weight:400; margin-bottom:20px; }
.meta { display:flex; gap:32px; flex-wrap:wrap; }
.meta-item label { font-size:10px; text-transform:uppercase; letter-spacing:0.1em; opacity:0.7; display:block; margin-bottom:4px; }
.meta-item span { font-size:15px; font-weight:700; }
.scores { display:grid; grid-template-columns:1fr 48px 1fr; gap:12px; align-items:center; margin-bottom:24px; }
.score-box { background:white; border-radius:12px; padding:20px; text-align:center; border:1px solid #e5ddd5; }
.score-box .lbl { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.07em; color:#8a6a4f; margin-bottom:8px; }
.score-box .val { font-size:48px; font-weight:800; }
.score-box .tag { font-size:11px; font-weight:700; display:inline-block; padding:2px 8px; border-radius:999px; margin-top:6px; }
.arrow { font-size:28px; text-align:center; color:#5c3d2e; }
.section { background:white; border-radius:12px; padding:24px; margin-bottom:18px; border:1px solid #e5ddd5; }
.section h2 { font-size:16px; font-weight:700; padding-bottom:10px; border-bottom:2px solid #f0e8df; margin-bottom:16px; }
table { width:100%; border-collapse:collapse; font-size:13px; }
th { background:#f5ece3; padding:8px 12px; text-align:left; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:#8a6a4f; }
td { padding:8px 12px; border-bottom:1px solid #f5ece3; vertical-align:top; }
.badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
.added { background:#dcfce7; color:#166534; }
.skipped { background:#fee2e2; color:#991b1b; }
.improved { background:#dbeafe; color:#1e40af; }
ul { padding-left:20px; } li { margin-bottom:5px; font-size:13px; }
.plan-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; }
.plan-col { background:#f5ece3; border-radius:10px; padding:16px; }
.plan-col h3 { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; color:#5c3d2e; margin-bottom:10px; }
.footer { text-align:center; font-size:11px; color:#8a6a4f; margin-top:28px; padding-top:16px; border-top:1px solid #e5ddd5; }
</style>
</head>
<body>
<div class="cover">
  <h1>SEO Audit Report</h1>
  <h2>Recipe #${p.recipeNumber}: ${p.recipe} &nbsp;|&nbsp; ${p.url}</h2>
  <div class="meta">
    <div class="meta-item"><label>Keyword</label><span>${p.keyword}</span></div>
    <div class="meta-item"><label>Generated</label><span>${p.date}</span></div>
    <div class="meta-item"><label>Word Count Δ</label><span>${p.beforeWc.toLocaleString()} → ${p.afterWc.toLocaleString()}</span></div>
  </div>
</div>

<div class="scores">
  <div class="score-box">
    <div class="lbl">Before</div>
    <div class="val" style="color:${scoreColor(p.beforeScore)}">${p.beforeScore.toFixed(2)}</div>
    <div class="tag" style="background:${scoreColor(p.beforeScore)}18;color:${scoreColor(p.beforeScore)}">${scoreLabel(p.beforeScore)}</div>
    <div style="font-size:11px;color:#8a6a4f;margin-top:6px">related_important score</div>
  </div>
  <div class="arrow">→</div>
  <div class="score-box">
    <div class="lbl">After</div>
    <div class="val" style="color:${scoreColor(p.afterScore)}">${p.afterScore.toFixed(2)}</div>
    <div class="tag" style="background:${scoreColor(p.afterScore)}18;color:${scoreColor(p.afterScore)}">${scoreLabel(p.afterScore)}</div>
    <div style="font-size:11px;color:#8a6a4f;margin-top:6px">related_important score</div>
  </div>
</div>

<div class="section">
  <h2>Changes Log</h2>
  <table>
    <thead><tr><th>#</th><th>Change</th><th>Status</th></tr></thead>
    <tbody>
      ${p.changes.map((c, i) => `<tr><td>${i + 1}</td><td>${c}</td><td><span class="badge added">Applied</span></td></tr>`).join("")}
      ${(p.notAdded ?? []).map((n, i) => `<tr><td>${p.changes.length + i + 1}</td><td>${n}</td><td><span class="badge skipped">Not Added</span></td></tr>`).join("")}
    </tbody>
  </table>
</div>

<div class="section">
  <h2>Prioritized Follow-up Items</h2>
  <ul>${p.prioritized.map((item) => `<li>${item}</li>`).join("")}</ul>
</div>

<div class="section">
  <h2>30 / 60 / 90 Day Plan</h2>
  <div class="plan-grid">
    <div class="plan-col"><h3>30 Days</h3><ul>${p.plan30.map((i) => `<li>${i}</li>`).join("")}</ul></div>
    <div class="plan-col"><h3>60 Days</h3><ul>${p.plan60.map((i) => `<li>${i}</li>`).join("")}</ul></div>
    <div class="plan-col"><h3>90 Days</h3><ul>${p.plan90.map((i) => `<li>${i}</li>`).join("")}</ul></div>
  </div>
</div>

<div class="footer">Generated by Lyzr SEO Orchestrator · ${p.date} · lyzr.ai</div>
</body>
</html>`;
}

export function generateManifestJson(p: {
  url: string; keyword: string; recipe: string; recipeNumber: number;
  beforeScore: number; afterScore: number; beforeWc: number; afterWc: number;
  changes: string[]; notAdded?: string[];
}): string {
  return JSON.stringify({
    version: "1.0",
    generatedAt: new Date().toISOString(),
    target: { url: p.url, keyword: p.keyword },
    recipe: { number: p.recipeNumber, name: p.recipe },
    before: { relatedImportantScore: p.beforeScore, wordCount: p.beforeWc },
    after: { relatedImportantScore: p.afterScore, wordCount: p.afterWc },
    delta: { scoreImprovement: +(p.afterScore - p.beforeScore).toFixed(2), wordsAdded: p.afterWc - p.beforeWc },
    changes: p.changes.map((c, i) => ({ id: i + 1, status: "applied", description: c })),
    notAdded: (p.notAdded ?? []).map((n, i) => ({ id: i + 1, status: "skipped", reason: n })),
    agents: ["seo-orchestrator", "deep-scan-agent", "entity-gap-agent", "content-refresh-agent", "rescan-verifier", "audit-report-generator"],
  }, null, 2);
}

// ─── Pre-seeded audit runs ────────────────────────────────────────────────────

const R1_HTML = generateAuditReportHtml({
  url: "/solutions/bfsi", keyword: "AI agents BFSI", recipe: "Recover Stuck Page", recipeNumber: 1,
  date: "May 20, 2026", beforeScore: 0.62, afterScore: 0.81, beforeWc: 1420, afterWc: 1790,
  changes: [
    "Added entity \"data governance\" in paragraph 3 (compliance section)",
    "Added entity \"audit trail\" in intro paragraph",
    "Added entity \"model risk management\" in H2 section",
    "Added entity \"RBI compliance\" — new paragraph, section 4",
    "Added entity \"explainable AI\" — existing sentence expanded",
    "Added entity \"on-prem deployment\" — new bullet in features list",
    "Added entity \"SOC 2\" — security section, sentence 2",
    "Added entity \"ISO 27001\" — security section, sentence 3",
    "Added entity \"GDPR\" — compliance paragraph",
    "Added entity \"encryption at rest\" — security section",
    "Added entity \"role-based access control\" — features list",
    "Added entity \"human-in-the-loop\" — existing paragraph expanded",
    "Improved H2: \"Why It Matters\" → \"Why BFSI Compliance Breaks Under Manual Workflows\"",
    "Improved H2: \"How It Works\" → \"Inside Lyzr's Multi-Agent Compliance Engine\"",
    "Inserted internal link: \"agentic AI for banking compliance\" from /blog/responsible-ai-banking",
    "Inserted internal link: \"BFSI deployment patterns\" from /agenticos",
    "Inserted internal link: \"see how a top Indian bank deployed Lyzr\" from /case-studies/top-indian-bank",
    "Rewrote alt-text: \"diagram.png\" → \"Lyzr AgenticOS architecture diagram showing compliance audit trail\"",
    "Rewrote alt-text: \"chart.png\" → \"ROI chart showing 40% compliance cost reduction with Lyzr agents\"",
    "Rewrote alt-text: \"process.png\" → \"Multi-agent BFSI compliance workflow diagram\"",
  ],
  notAdded: [
    "\"regulatory sandbox\" — no natural placement found without distorting existing sentences",
    "\"deterministic outputs\" — would conflict with probabilistic AI claim in paragraph 2",
  ],
  prioritized: [
    "TTFB 380ms — file engineering ticket to optimize server response time (target: <250ms)",
    "Word count still 450 words below competitor average — plan one more content expansion pass",
    "Add 22 remaining highly-related words in next refresh cycle",
    "Internal link from /solutions/banking (not yet created) once published",
  ],
  plan30: ["Monitor rank movement for 'AI agents BFSI'", "File TTFB optimization ticket", "A/B test new H2 vs original"],
  plan60: ["Run Recipe #6 Light Refresh if rank stalls", "Add 3 more internal links from new blog posts", "Commission professional diagram for audit trail section"],
  plan90: ["Full re-audit if rank < 10 not achieved", "Expand word count to 2,200+", "Add structured data (FAQ schema) to boost SERP feature capture"],
});

const R1_MANIFEST = generateManifestJson({
  url: "/solutions/bfsi", keyword: "AI agents BFSI", recipe: "Recover Stuck Page", recipeNumber: 1,
  beforeScore: 0.62, afterScore: 0.81, beforeWc: 1420, afterWc: 1790,
  changes: ["Added 12 missing entities", "Improved 2 H2 sub-headlines", "Inserted 3 internal links", "Rewrote 3 image alt-texts"],
  notAdded: ["\"regulatory sandbox\" — no natural placement", "\"deterministic outputs\" — conflicts with existing claim"],
});

const R4_HTML = generateAuditReportHtml({
  url: "/agenticos", keyword: "agentic AI operating system", recipe: "Internal Linking", recipeNumber: 4,
  date: "May 18, 2026", beforeScore: 0.71, afterScore: 0.76, beforeWc: 2800, afterWc: 2800,
  changes: [
    "Inserted link: \"agentic AI operating system\" → /agenticos from /solutions (how it works section)",
    "Inserted link: \"how agentic AI works in practice\" → /agenticos from /blog/agentic-ai-future",
    "Inserted link: \"deploy AgenticOS at enterprise scale\" → /agenticos from /enterprise",
  ],
  notAdded: ["Link from /docs/getting-started declined — anchor context too close to existing link"],
  prioritized: [
    "Add internal links from 3 more blog posts once published",
    "Homepage anchor text could be strengthened — currently linking with page title only",
  ],
  plan30: ["Monitor crawl frequency improvement", "Publish 2 more blog posts that naturally reference AgenticOS"],
  plan60: ["Run batch internal linking across pages 26–40", "Add /solutions/bfsi → /agenticos link"],
  plan90: ["Full site-wide link audit to ensure no orphan pages", "Implement hub-and-spoke architecture for /agenticos"],
});

const R4_MANIFEST = generateManifestJson({
  url: "/agenticos", keyword: "agentic AI operating system", recipe: "Internal Linking", recipeNumber: 4,
  beforeScore: 0.71, afterScore: 0.76, beforeWc: 2800, afterWc: 2800,
  changes: ["3 contextual internal links inserted from /solutions, /blog/agentic-ai-future, /enterprise"],
  notAdded: ["/docs/getting-started declined — poor anchor context"],
});

const R6_HTML = generateAuditReportHtml({
  url: "/blog/agentic-ai-future", keyword: "agentic AI future", recipe: "Light Content Refresh", recipeNumber: 6,
  date: "May 15, 2026", beforeScore: 0.68, afterScore: 0.77, beforeWc: 1840, afterWc: 1910,
  changes: [
    "Updated stat: '2024 Gartner prediction' → '2026 Gartner actual report: 40% of enterprise orgs use agentic AI'",
    "Updated stat: '18% of companies' → '31% of companies' (2026 data)",
    "Updated stat: 'projected $45B market' → '$62B actual market size (2026)'",
    "Added entity \"Claude 4\" in AI model comparison paragraph",
    "Added entity \"GPT-5\" in AI model comparison paragraph",
    "Added entity \"multi-agent swarms\" — new sentence in section 3",
    "Added entity \"agentic reasoning\" — expanded existing paragraph",
  ],
  prioritized: [
    "Word count still 190 words below competitor average — one more expansion pass recommended",
    "Add FAQ section to capture featured snippet opportunity for 'what will agentic AI look like in 2027?'",
  ],
  plan30: ["Monitor impressions for 'agentic AI future' keyword cluster", "Commission updated infographic with 2026 stats"],
  plan60: ["Add 200-word FAQ section targeting 3 common questions", "Build internal links from new blog posts"],
  plan90: ["Schedule annual refresh for early 2027 with updated statistics"],
});

const R6_MANIFEST = generateManifestJson({
  url: "/blog/agentic-ai-future", keyword: "agentic AI future", recipe: "Light Content Refresh", recipeNumber: 6,
  beforeScore: 0.68, afterScore: 0.77, beforeWc: 1840, afterWc: 1910,
  changes: ["3 outdated stats updated to 2026 figures", "4 missing entities added naturally"],
});

export const SEEDED_AUDITS: AuditRun[] = [
  {
    id: "audit_001", date: "May 20, 2026", recipe: "Recover Stuck Page", recipeNumber: 1,
    pagesAffected: ["/solutions/bfsi"], status: "complete", beforeScore: 0.62, afterScore: 0.81, beforeWordCount: 1420, afterWordCount: 1790,
    changes: ["Added 12 missing entities", "Improved 2 H2s", "Inserted 3 internal links", "3 alt-texts rewritten"],
    notAdded: ["regulatory sandbox", "deterministic outputs"],
    reportHtml: R1_HTML, manifestJson: R1_MANIFEST,
  },
  {
    id: "audit_002", date: "May 18, 2026", recipe: "Internal Linking", recipeNumber: 4,
    pagesAffected: ["/agenticos", "/solutions", "/blog/agentic-ai-future", "/enterprise"], status: "complete", beforeScore: 0.71, afterScore: 0.76, beforeWordCount: 2800, afterWordCount: 2800,
    changes: ["3 internal links inserted across source pages"], notAdded: ["1 link declined — poor anchor context"],
    reportHtml: R4_HTML, manifestJson: R4_MANIFEST,
  },
  {
    id: "audit_003", date: "May 15, 2026", recipe: "Light Content Refresh", recipeNumber: 6,
    pagesAffected: ["/blog/agentic-ai-future"], status: "complete", beforeScore: 0.68, afterScore: 0.77, beforeWordCount: 1840, afterWordCount: 1910,
    changes: ["3 outdated stats updated", "4 missing entities added"],
    reportHtml: R6_HTML, manifestJson: R6_MANIFEST,
  },
  {
    id: "audit_004", date: "May 10, 2026", recipe: "Single Page Audit PDF", recipeNumber: 10,
    pagesAffected: ["/pricing"], status: "complete", beforeScore: 0.59, afterScore: 0.69, beforeWordCount: 890, afterWordCount: 1120,
    changes: ["2 H2s improved", "11 missing entities identified", "3 internal links added", "2 alt-texts rewritten", "PDF report generated"],
    reportHtml: generateAuditReportHtml({
      url: "/pricing", keyword: "Lyzr AI pricing", recipe: "Single Page Audit PDF", recipeNumber: 10,
      date: "May 10, 2026", beforeScore: 0.59, afterScore: 0.69, beforeWc: 890, afterWc: 1120,
      changes: ["Improved H2: 'Our Plans' → 'AgenticOS Pricing for Enterprise AI Teams'", "Improved H2: 'FAQ' → 'Common Questions About Lyzr Pricing and Billing'", "Added entity: annual billing", "Added entity: monthly billing", "Added entity: enterprise agreement", "Added entity: SLA", "Added entity: SSO", "Added entity: SOC 2 certification", "Added entity: dedicated support", "Added entity: custom integrations", "Inserted 3 internal links from /enterprise, /compare, /solutions", "Rewrote alt-text: pricing-table.png → Lyzr AgenticOS pricing comparison table", "Rewrote alt-text: enterprise-badge.png → SOC 2 and ISO 27001 certified badge"],
      prioritized: ["Word count still 120 below competitor avg — add pricing FAQ section", "TTFB 320ms — marginal, monitor", "Add structured data (PriceSpecification schema) for SERP feature capture"],
      plan30: ["Publish pricing FAQ section (8 questions)", "Monitor CTR for 'Lyzr AI pricing' after H2 changes"],
      plan60: ["Add annual vs monthly billing comparison table", "A/B test CTA button copy on pricing page"],
      plan90: ["Full pricing page redesign with new tier structure if conversion rate < 3%"],
    }),
    manifestJson: generateManifestJson({
      url: "/pricing", keyword: "Lyzr AI pricing", recipe: "Single Page Audit PDF", recipeNumber: 10,
      beforeScore: 0.59, afterScore: 0.69, beforeWc: 890, afterWc: 1120,
      changes: ["2 H2s improved", "11 entities added", "3 internal links", "2 alt-texts"],
    }),
  },
];

// ─── Recipe definitions (17 total) ───────────────────────────────────────────

// Recipe #1: Recover Stuck Page (14 steps — fully implemented)
const R1_STEPS: StubStepConfig[] = [
  s("DEEP SCAN AGENT", "Step 1/14 — Deep Scan", [
    ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
    ["input", "Target: https://lyzr.ai/solutions/bfsi  |  Keyword: \"AI agents BFSI\"", 400],
    ["finding", "related_important score = 0.62. 14 entities missing at importance 9–10.", 900],
    ["finding", "Word count = 1,420 vs competitor avg 2,340. TTFB = 380ms. CLS = 0.04.", 700],
    ["finding", "Google category aligned with top 3.", 400],
  ], "Deep scan: related_important = 0.62, 14 missing entities, word count 920 below avg"),
  s("PAGE READER", "Step 2/14 — Page Reader", [
    ["skill", "Fetching https://lyzr.ai/solutions/bfsi", 500],
    ["finding", "Page fetched, parsed. 6 H2s, 11 H3s, 8 images.", 600],
    ["finding", "Main content: 1,420 words.", 400],
  ], "Page fetched — 6 H2s, 11 H3s, 8 images, 1,420 words"),
  s("ENTITY GAP AGENT", "Step 3/14 — Entity Gap Analyzer", [
    ["skill", "Executing skill: entity-gap-finder", 700],
    ["input", "Comparing /solutions/bfsi entities vs top 3 competitor pages", 600],
    ["finding", "Missing entities (importance 9–10): \"data governance\", \"audit trail\", \"model risk management\", \"RBI compliance\", \"explainable AI\",", 1000],
    ["finding", "  \"on-prem deployment\", \"SOC 2\", \"ISO 27001\", \"GDPR\", \"encryption at rest\", \"role-based access control\", \"human-in-the-loop\",", 900],
    ["finding", "  \"deterministic outputs\", \"regulatory sandbox\".", 500],
    ["finding", "Highly Related Words missing: 22.", 400],
  ], "Entity gap: 14 high-importance entities missing, 22 highly-related words absent"),
  s("SUB-HEADLINE AGENT", "Step 4/14 — Sub-Headline Auditor", [
    ["skill", "Executing skill: entity-analyzer on H-tags", 600],
    ["finding", "4 of 6 H2s already contain important entities.", 700],
    ["finding", "2 H2s are vague and will be improved.", 500],
  ], "H2 audit: 4/6 pass, 2 vague headlines queued for improvement"),
  s("SPEED DIAGNOSTIC AGENT", "Step 5/14 — Speed Diagnostic", [
    ["skill", "Executing skill: speed-checker", 600],
    ["finding", "TTFB 380ms — slightly above competitor avg (290ms). Not critical.", 700],
    ["finding", "CLS healthy at 0.04. Flagged for engineering follow-up.", 500],
  ], "Speed: TTFB 380ms vs 290ms avg — flagged, not blocking"),
  s("INTERNAL LINKING AGENT", "Step 6/14 — Internal Link Finder", [
    ["skill", "Executing skill: internal-link-finder", 700],
    ["finding", "3 strong source pages identified:", 600],
    ["finding", "  /blog/responsible-ai-banking, /agenticos, /case-studies/top-indian-bank.", 700],
    ["finding", "None currently link to /solutions/bfsi from main content.", 500],
  ], "3 source pages found — zero currently link to /solutions/bfsi"),
  s("INTERNAL LINKING AGENT", "Step 7/14 — Anchor Picker", [
    ["skill", "Executing skill: anchor-picker", 700],
    ["finding", "Anchor 1 = \"agentic AI for banking compliance\" from /blog/responsible-ai-banking.", 700],
    ["finding", "Anchor 2 = \"BFSI deployment patterns\" from /agenticos.", 600],
    ["finding", "Anchor 3 = \"see how a top Indian bank deployed Lyzr\" from /case-studies/top-indian-bank.", 600],
  ], "3 natural, entity-rich anchors selected"),
  s("CONTENT REFRESH AGENT", "Step 8/14 — Content Editor — Entities Pass", [
    ["skill", "Executing skill: content-editor", 800],
    ["finding", "Added 12 of 14 missing entities naturally.", 900],
    ["finding", "Skipped 2: \"regulatory sandbox\" (no natural placement),", 600],
    ["finding", "  \"deterministic outputs\" (would conflict with existing claim). Logged.", 500],
  ], "Entities pass: 12/14 added, 2 skipped with logged reasons"),
  s("SUB-HEADLINE AGENT", "Step 9/14 — Content Editor — Sub-Headlines Pass", [
    ["skill", "Executing skill: content-editor", 700],
    ["finding", "Old: \"Why It Matters.\" → New: \"Why BFSI Compliance Breaks Under Manual Workflows.\"", 800],
    ["finding", "Old: \"How It Works.\" → New: \"Inside Lyzr's Multi-Agent Compliance Engine.\"", 700],
  ], "2 vague H2s replaced with entity-rich versions"),
  s("INTERNAL LINKING AGENT", "Step 10/14 — Content Editor — Internal Links Pass", [
    ["skill", "Executing skill: content-editor", 600],
    ["finding", "Inserted 3 contextual internal links from main content of the 3 source pages.", 800],
  ], "3 internal links inserted across source pages"),
  s("IMAGE ALT-TEXT AGENT", "Step 11/14 — Image Alt-Text Auditor", [
    ["skill", "Executing skill: entity-analyzer on img alt-text", 700],
    ["finding", "8 images checked. 3 had weak alt-text.", 700],
    ["finding", "Rewrote 3 with entity-rich descriptions.", 600],
    ["finding", "Example: \"diagram.png\" → \"Lyzr AgenticOS architecture showing compliance audit trail.\"", 700],
  ], "Alt-text: 3/8 rewritten with entity-rich descriptions"),
  s("RESCAN VERIFIER", "Step 12/14 — Re-scan Verifier", [
    ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer (re-scan)", 700],
    ["finding", "Re-running Deep Scan on /solutions/bfsi after all edits.", 600],
    ["finding", "New related_important = 0.81 (was 0.62). Above competitor threshold 0.74.", 900],
    ["finding", "Word count = 1,790. PASS.", 500],
  ], "Re-scan PASS — related_important 0.62 → 0.81, cleared competitor threshold 0.74"),
  s("AUDIT REPORT GENERATOR", "Step 13/14 — Audit Report Generator", [
    ["skill", "Executing skill: html-report-generator", 700],
    ["finding", "Generating HTML report with before/after scores, full change diff.", 600],
    ["finding", "\"Not added\" log with reasons included. Prioritized follow-up items.", 700],
    ["finding", "30/60/90 day action plan generated.", 600],
  ], "HTML audit report generated — diff, not-added log, 30/60/90 plan"),
  s("COMPLIANCE CHECK", "Step 14/14 — Compliance Check", [
    ["skill", "Executing skill: compliance-checker", 500],
    ["finding", "All claims verifiable from Lyzr KB. No regulatory red flags.", 700],
    ["finding", "Final deliverables ready: HTML audit report, PDF export, JSON manifest.", 600],
  ], "PASS — all claims verified. HTML report, PDF, manifest ready for download"),
];

// Recipe #4: Simple Internal Linking (6 steps — fully implemented)
const R4_STEPS: StubStepConfig[] = [
  s("DEEP SCAN AGENT", "Step 1/6 — Deep Scan: /agenticos", [
    ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
    ["input", "Target: https://lyzr.ai/agenticos  |  Keyword: \"agentic AI operating system\"", 400],
    ["finding", "related_important = 0.71. 6 source pages have no internal link to /agenticos.", 800],
    ["finding", "Internal link equity is weak. No ranking risk, but 15–20% crawl gain possible.", 600],
  ], "Baseline: related_important 0.71, 6 source pages missing inbound links"),
  s("INTERNAL LINKING AGENT", "Step 2/6 — Internal Link Finder", [
    ["skill", "Executing skill: internal-link-finder", 700],
    ["finding", "Scanned all 40 indexed pages for /agenticos link opportunities.", 600],
    ["finding", "8 candidate source pages found. Top 3: /solutions, /blog/agentic-ai-future, /enterprise.", 800],
    ["finding", "5 pages low-priority (thin content or off-topic). Proceeding with top 3.", 500],
  ], "3 high-priority source pages selected from 8 candidates"),
  s("INTERNAL LINKING AGENT", "Step 3/6 — Anchor Picker", [
    ["skill", "Executing skill: anchor-picker", 700],
    ["finding", "Anchor 1: \"agentic AI operating system\" from /solutions (fits 'how it works' section).", 700],
    ["finding", "Anchor 2: \"how agentic AI works in practice\" from /blog/agentic-ai-future.", 700],
    ["finding", "Anchor 3: \"deploy AgenticOS at enterprise scale\" from /enterprise.", 600],
    ["finding", "Diversity check: 3 distinct anchors, varied phrasing, no keyword stuffing.", 400],
  ], "3 natural, entity-rich anchors selected — diversity check passed"),
  s("CONTENT REFRESH AGENT", "Step 4/6 — Content Editor — Links Pass", [
    ["skill", "Executing skill: content-editor", 600],
    ["finding", "Inserting 3 contextual internal links. All accepted — natural sentence context.", 700],
    ["finding", "Manifest saved: agenticos_links_2026-05-23.json (3 changes logged).", 500],
  ], "3 links inserted. Manifest saved with full change log"),
  s("RESCAN VERIFIER", "Step 5/6 — Re-scan Verifier", [
    ["skill", "Executing skill: synthetic-serp-fetcher (re-scan)", 600],
    ["finding", "related_important improved: 0.71 → 0.76 (above competitor avg 0.74). PASS.", 800],
  ], "Re-scan PASS — related_important 0.71 → 0.76"),
  s("AUDIT REPORT GENERATOR", "Step 6/6 — Audit Report Generator", [
    ["skill", "Executing skill: html-report-generator", 600],
    ["finding", "HTML report: 3 links added, 1 candidate declined (poor anchor context on /docs).", 800],
    ["finding", "JSON manifest ready for version control. PDF export available.", 500],
  ], "Audit complete: 3 links added. HTML report + manifest ready for download"),
];

// Recipe #6: Light Content Refresh (5 steps — fully implemented)
const R6_STEPS: StubStepConfig[] = [
  s("DEEP SCAN AGENT", "Step 1/5 — Deep Scan: /blog/agentic-ai-future", [
    ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
    ["input", "Target: https://lyzr.ai/blog/agentic-ai-future  |  Keyword: \"agentic AI future\"", 400],
    ["finding", "related_important = 0.68. 8 entities outdated (references to 2024).", 800],
    ["finding", "Word count: 1,840. Competitor avg: 2,100. 4 highly-related words missing.", 600],
  ], "Baseline: related_important 0.68, 8 outdated entities, light refresh scope confirmed"),
  s("ENTITY GAP AGENT", "Step 2/5 — Entity Gap Analyzer", [
    ["skill", "Executing skill: entity-gap-finder", 700],
    ["finding", "Missing entities: \"Claude 4\", \"GPT-5\", \"multi-agent swarms\", \"agentic reasoning\".", 800],
    ["finding", "3 outdated statistics found (2024 data). 2026 replacements sourced.", 700],
    ["finding", "Light refresh confirmed: 4 entity additions, 3 stat updates, no H2 restructure needed.", 500],
  ], "Gap: 4 new entities, 3 outdated stats — light refresh scope confirmed"),
  s("CONTENT REFRESH AGENT", "Step 3/5 — Content Editor — Refresh Pass", [
    ["skill", "Executing skill: content-editor (light mode)", 700],
    ["finding", "Updated 3 outdated statistics with 2026 figures.", 700],
    ["finding", "Added 4 missing entities naturally in existing paragraphs.", 700],
    ["finding", "No H2 changes needed — existing structure strong.", 400],
  ], "Refresh: 3 stats updated, 4 entities added, H2 structure preserved"),
  s("RESCAN VERIFIER", "Step 4/5 — Re-scan Verifier", [
    ["skill", "Executing skill: synthetic-serp-fetcher (re-scan)", 600],
    ["finding", "related_important improved: 0.68 → 0.77. Above competitor avg 0.74.", 800],
    ["finding", "Word count: 1,840 → 1,910 (4 additions). PASS.", 500],
  ], "Re-scan PASS — related_important 0.68 → 0.77"),
  s("AUDIT REPORT GENERATOR", "Step 5/5 — Audit Report Generator", [
    ["skill", "Executing skill: html-report-generator", 600],
    ["finding", "Light refresh complete. 7 changes logged in audit trail.", 700],
    ["finding", "HTML report + JSON manifest ready for download.", 400],
  ], "Refresh audit complete: 7 changes. HTML report + manifest ready"),
];

// Recipe #7: Deep Content Refresh (8 steps — fully implemented)
const R7_STEPS: StubStepConfig[] = [
  s("DEEP SCAN AGENT", "Step 1/8 — Deep Scan", [
    ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
    ["input", "Full deep scan with competitor entity benchmarking", 500],
    ["finding", "related_important = 0.58. 16 entities missing. Word count 800 below avg.", 900],
    ["finding", "Content structure weak: only 4 H2s vs competitor avg 7. Thin sections detected.", 700],
  ], "Deep scan: related_important 0.58, 16 missing entities, structural gaps identified"),
  s("ENTITY GAP AGENT", "Step 2/8 — Entity Gap Analyzer (Deep Mode)", [
    ["skill", "Executing skill: entity-gap-finder (deep)", 700],
    ["finding", "16 missing entities across importance levels 7–10 identified.", 800],
    ["finding", "28 highly-related words absent. Deep refresh required.", 600],
  ], "Deep gap analysis: 16 entities, 28 related words — full refresh warranted"),
  s("SUB-HEADLINE AGENT", "Step 3/8 — Sub-Headline Restructure", [
    ["skill", "Executing skill: entity-analyzer + content-editor", 700],
    ["finding", "Restructuring 3 weak H2s and adding 2 new H2 sections.", 800],
    ["finding", "New sections: 'Integration Architecture' and 'Security & Compliance'.", 600],
  ], "H2 restructure: 3 improved, 2 new sections added"),
  s("CONTENT REFRESH AGENT", "Step 4/8 — Content Editor — Entities Pass", [
    ["skill", "Executing skill: content-editor (deep mode)", 800],
    ["finding", "Adding 14 of 16 entities. 2 skipped (require original research).", 900],
    ["finding", "+380 words of new content in 2 new sections.", 600],
  ], "Entity injection: 14/16 added, 2 new sections, +380 words"),
  s("CONTENT REFRESH AGENT", "Step 5/8 — Content Editor — Expansion Pass", [
    ["skill", "Executing skill: content-editor (expansion mode)", 700],
    ["finding", "Expanding 3 thin sections with supporting paragraphs.", 700],
    ["finding", "Adding concrete examples and technical depth.", 600],
    ["finding", "+290 words of expansion content.", 500],
  ], "Expansion: 3 thin sections expanded, +290 words"),
  s("IMAGE ALT-TEXT AGENT", "Step 6/8 — Image Alt-Text Audit", [
    ["skill", "Executing skill: entity-analyzer on img", 600],
    ["finding", "All images checked. 4 alt-texts rewritten with entity-rich descriptions.", 700],
  ], "4 image alt-texts rewritten with entity-rich descriptions"),
  s("RESCAN VERIFIER", "Step 7/8 — Re-scan Verifier", [
    ["skill", "Executing skill: synthetic-serp-fetcher (re-scan)", 600],
    ["finding", "related_important = 0.79. Competitor threshold: 0.74. PASS.", 800],
    ["finding", "Word count = 2,640. One tuning pass sufficient.", 500],
  ], "Re-scan PASS — related_important 0.58 → 0.79 in one pass"),
  s("AUDIT REPORT GENERATOR", "Step 8/8 — Audit Report Generator", [
    ["skill", "Executing skill: html-report-generator", 600],
    ["finding", "Deep refresh audit report generated with full before/after diff.", 700],
    ["finding", "30/60/90 day plan. HTML report + JSON manifest ready.", 500],
  ], "Deep refresh audit complete. HTML report + manifest ready for download"),
];

// Recipe #10: Single Page Audit PDF (7 steps — fully implemented)
const R10_STEPS: StubStepConfig[] = [
  s("DEEP SCAN AGENT", "Step 1/7 — Deep Scan: /pricing", [
    ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
    ["input", "Target: https://lyzr.ai/pricing  |  Keyword: \"Lyzr AI pricing\"", 400],
    ["finding", "related_important = 0.59. 11 missing entities. Word count: 890 vs competitor avg 1,240.", 900],
    ["finding", "TTFB = 320ms (competitor avg 270ms). CLS = 0.03.", 600],
  ], "Baseline: related_important 0.59, 11 missing entities, 350 words below avg"),
  s("SUB-HEADLINE AGENT", "Step 2/7 — Sub-Headline Auditor", [
    ["skill", "Executing skill: entity-analyzer on H-tags", 600],
    ["finding", "4 H2s audited. 2 vague H2s identified.", 700],
    ["finding", "Old: \"Our Plans\" → New: \"AgenticOS Pricing for Enterprise AI Teams\".", 700],
    ["finding", "Old: \"FAQ\" → New: \"Common Questions About Lyzr Pricing and Billing\".", 600],
  ], "H2 audit: 2 vague H2s improved with entity-rich alternatives"),
  s("ENTITY GAP AGENT", "Step 3/7 — Entity Gap Analyzer", [
    ["skill", "Executing skill: entity-gap-finder", 700],
    ["finding", "11 missing entities: \"annual billing\", \"monthly billing\", \"enterprise agreement\", \"SLA\",", 900],
    ["finding", "  \"SSO\", \"SOC 2\", \"API access\", \"dedicated support\", \"onboarding\",", 800],
    ["finding", "  \"custom integrations\", \"data residency\".", 500],
  ], "11 high-relevance entities missing from /pricing page"),
  s("SPEED DIAGNOSTIC AGENT", "Step 4/7 — Speed Diagnostic", [
    ["skill", "Executing skill: speed-checker", 600],
    ["finding", "TTFB = 320ms (competitor avg 270ms). Marginal — not critical.", 700],
    ["finding", "CLS = 0.03. No critical speed issues. Flagged for monitoring.", 400],
  ], "Speed: TTFB 320ms vs 270ms avg — marginal, logged for engineering"),
  s("INTERNAL LINKING AGENT", "Step 5/7 — Internal Link Finder", [
    ["skill", "Executing skill: internal-link-finder", 700],
    ["finding", "5 pages should link to /pricing. Currently 2 do.", 700],
    ["finding", "3 source pages identified: /enterprise, /compare, /solutions.", 600],
    ["finding", "Adding 3 contextual internal links.", 500],
  ], "3 missing inbound links identified — inserting from /enterprise, /compare, /solutions"),
  s("IMAGE ALT-TEXT AGENT", "Step 6/7 — Image Alt-Text Auditor", [
    ["skill", "Executing skill: entity-analyzer on img alt-text", 600],
    ["finding", "4 images checked. 2 had generic alt-text.", 700],
    ["finding", "Rewrite: \"pricing-table.png\" → \"Lyzr AgenticOS pricing comparison table: Starter, Growth, Enterprise\".", 800],
    ["finding", "Rewrite: \"enterprise-badge.png\" → \"SOC 2 and ISO 27001 certified enterprise AI platform badge\".", 700],
  ], "Alt-text: 2/4 rewritten with entity-rich descriptions"),
  s("AUDIT REPORT GENERATOR", "Step 7/7 — Audit Report Generator + PDF Export", [
    ["skill", "Executing skill: html-report-generator + pdf-exporter", 700],
    ["finding", "PDF-ready audit report generated: 14 pages, 22 actionable items.", 700],
    ["finding", "Sections: Executive Summary, Before/After Scores, Entity Gap, H2 Audit, Internal Links, Speed, 30/60/90 Plan.", 800],
    ["finding", "Deliverables: HTML report, PDF export, JSON manifest — all ready for download.", 500],
  ], "PDF audit report: 14 pages, 22 actionable items. HTML + PDF + manifest ready"),
];

// Recipe #11: Diagnostic (6 steps — fully implemented)
const R11_STEPS: StubStepConfig[] = [
  s("DEEP SCAN AGENT", "Step 1/6 — Deep Scan: /solutions/healthcare", [
    ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
    ["input", "Target: https://lyzr.ai/solutions/healthcare  |  Keyword: \"AI in healthcare\"", 400],
    ["finding", "related_important = 0.42 (CRITICAL — below 0.50 threshold).", 900],
    ["finding", "18 missing entities at importance 9–10. Word count: 1,100 vs avg 2,800.", 800],
    ["finding", "TTFB = 510ms (HIGH). CLS = 0.11 (marginal).", 700],
  ], "CRITICAL: related_important 0.42, 18 missing entities, TTFB 510ms"),
  s("ENTITY GAP AGENT", "Step 2/6 — Entity Gap Analyzer", [
    ["skill", "Executing skill: entity-gap-finder", 800],
    ["finding", "18 missing entities (importance 9–10): \"HIPAA compliance\", \"clinical decision support\",", 1000],
    ["finding", "  \"EHR integration\", \"FDA 21 CFR Part 11\", \"HL7 FHIR\", \"prior authorization AI\",", 900],
    ["finding", "  \"revenue cycle management\", \"clinical trial matching\", \"patient data privacy\",", 800],
    ["finding", "  \"predictive diagnostics\", \"care coordination\", \"population health\",", 700],
    ["finding", "  \"interoperability\", \"value-based care\", \"clinical NLP\",", 600],
    ["finding", "  \"drug discovery AI\", \"remote patient monitoring\", \"medical imaging AI\".", 600],
  ], "18 critical healthcare entities missing — page is topically thin"),
  s("CANNIBALIZATION AGENT", "Step 3/6 — Cannibalization Check", [
    ["skill", "Executing skill: cannibalization-finder", 700],
    ["finding", "ALERT: /blog/ai-for-healthcare competing with /solutions/healthcare for same intent.", 900],
    ["finding", "Both target 'AI in healthcare' cluster. Google alternating between pages.", 800],
    ["finding", "Cannibalization risk: HIGH. Consolidation or differentiation required.", 600],
  ], "Cannibalization detected: /blog/ai-for-healthcare vs /solutions/healthcare — HIGH risk"),
  s("SPEED DIAGNOSTIC AGENT", "Step 4/6 — Speed Diagnostic", [
    ["skill", "Executing skill: speed-checker", 600],
    ["finding", "TTFB 510ms — significantly above competitor avg 270ms. CRITICAL.", 800],
    ["finding", "CLS 0.11 (marginal — at threshold). Speed hurting rankings for this competitive keyword.", 700],
  ], "CRITICAL: TTFB 510ms vs 270ms avg — direct ranking impact"),
  s("DEEP SCAN AGENT", "Step 5/6 — Competitor Authority Analysis", [
    ["skill", "Executing skill: synthetic-serp-fetcher (competitor mode)", 700],
    ["finding", "Top 3: healthtech.ai (DA 61, 3,200 words), IBM (DA 94, 2,800 words), Microsoft (DA 99, 4,100 words).", 1000],
    ["finding", "Lyzr.ai DA: 45. Significant authority gap. Content gap: 2,140 words.", 700],
  ], "Authority gap: Lyzr DA 45 vs competitors DA 61–99. Content gap: 2,140 words short"),
  s("AUDIT REPORT GENERATOR", "Step 6/6 — Diagnostic Report", [
    ["skill", "Executing skill: html-report-generator", 700],
    ["finding", "Diagnostic report: 4 root causes identified:", 600],
    ["finding", "  (1) TTFB 510ms — engineering ticket required.", 700],
    ["finding", "  (2) Cannibalization with /blog/ai-for-healthcare — consolidate or differentiate.", 700],
    ["finding", "  (3) 18 missing entities — run Recipe #7 Deep Content Refresh.", 700],
    ["finding", "  (4) Authority gap vs top 3 — 6–8 month link building campaign required.", 600],
  ], "Diagnostic complete: 4 root causes. Engineering ticket + Recipe #7 + link building needed"),
];

// Stub recipes 2, 3, 5, 8, 9, 12–17
function stubSteps(recipeName: string, n: number): StubStepConfig[] {
  return [
    s("SEO ORCHESTRATOR", `Step 1/${n} — Orchestrating ${recipeName}`, [
      ["skill", `Executing skill: synthetic-serp-fetcher`, 600],
      ["input", `Running ${recipeName} recipe`, 500],
      ["finding", "Page data loaded. Baseline scores captured.", 700],
    ], `${recipeName} baseline established`),
    s("DEEP SCAN AGENT", `Step 2/${n} — Analysis`, [
      ["skill", "Executing skill: entity-analyzer", 700],
      ["finding", "Key issues identified and prioritized.", 900],
    ], `Analysis complete — issues ranked by impact`),
    s("AUDIT REPORT GENERATOR", `Step ${n}/${n} — Report`, [
      ["skill", "Executing skill: html-report-generator", 600],
      ["finding", `${recipeName} report generated. HTML report + manifest ready.`, 700],
    ], `${recipeName} complete — report and manifest ready for download`),
  ];
}

// Recipe #2 (stub): New Page Optimization — 3 steps
const R2_STEPS = stubSteps("New Page Optimization", 3);
// Recipe #3 (stub): Batch Title Tag Optimization — 3 steps
const R3_STEPS = stubSteps("Batch Title Tag Optimization", 3);
// Recipe #5 (stub): Content Architecture Restructure — 3 steps
const R5_STEPS = stubSteps("Content Architecture Restructure", 3);
// Recipe #8 (stub): Sub-Headline Optimization — 3 steps
const R8_STEPS = stubSteps("Sub-Headline Optimization", 3);
// Recipe #9 (stub): Image & Media Optimization — 3 steps
const R9_STEPS = stubSteps("Image & Media Optimization", 3);
// Recipe #12 (stub): Featured Snippet Targeting — 3 steps
const R12_STEPS = stubSteps("Featured Snippet Targeting", 3);
// Recipe #13 (stub): Core Web Vitals Fix — 3 steps
const R13_STEPS = stubSteps("Core Web Vitals Fix", 3);
// Recipe #14 (stub): Local SEO — GMB — 3 steps
const R14_STEPS = stubSteps("Local SEO — GMB Profile", 3);
// Recipe #15 (stub): Local SEO — Citation Building — 3 steps
const R15_STEPS = stubSteps("Local SEO — Citation Building", 3);
// Recipe #16 (stub): Local SEO — Local Content — 3 steps
const R16_STEPS = stubSteps("Local SEO — Local Content Creation", 3);
// Recipe #17 (stub): Cannibalization Audit — 3 steps
const R17_STEPS = stubSteps("Cannibalization Audit & Fix", 3);

export const SEO_RECIPES: SeoRecipe[] = [
  { id: 1, name: "Recover Stuck Page", shortDesc: "Full recovery for a page that has stalled in ranking", longDesc: "Runs deep scan → entity gap → sub-headline audit → speed check → internal links → content edit → re-scan → report. The most comprehensive single-page optimization recipe.", estimatedTime: "8–12 min", isFullyImplemented: true, agentCount: 8, steps: R1_STEPS },
  { id: 2, name: "New Page Optimization", shortDesc: "Baseline optimization for a freshly published page", longDesc: "Sets up a new page for success from day one: entity seeding, H-tag structure, initial internal links, alt-text, and speed baseline.", estimatedTime: "4–6 min", isFullyImplemented: false, agentCount: 4, steps: R2_STEPS },
  { id: 3, name: "Batch Title Tag Optimization", shortDesc: "Rewrite title tags across multiple pages in one pass", longDesc: "Analyzes CTR data, identifies underperforming titles, rewrites using power words and keyword placement, and validates character counts.", estimatedTime: "3–5 min", isFullyImplemented: false, agentCount: 2, steps: R3_STEPS },
  { id: 4, name: "Simple Internal Linking", shortDesc: "Add contextual internal links to a single target page", longDesc: "Finds source pages with relevant content, picks natural anchor text, inserts links, and verifies the change in the manifest.", estimatedTime: "3–5 min", isFullyImplemented: true, agentCount: 3, steps: R4_STEPS },
  { id: 5, name: "Content Architecture Restructure", shortDesc: "Rebuild a page's H-tag hierarchy for entity coverage", longDesc: "Analyzes competitor H-tag structures, identifies missing topic clusters, rewrites the heading hierarchy, and adds supporting paragraphs.", estimatedTime: "6–9 min", isFullyImplemented: false, agentCount: 3, steps: R5_STEPS },
  { id: 6, name: "Light Content Refresh", shortDesc: "Update outdated stats and add missing entities (light touch)", longDesc: "Updates stale statistics, adds up to 6 missing entities naturally, and runs a re-scan to verify improvement. Preserves existing voice and structure.", estimatedTime: "4–6 min", isFullyImplemented: true, agentCount: 4, steps: R6_STEPS },
  { id: 7, name: "Deep Content Refresh", shortDesc: "Full entity injection, section expansion, and H-tag restructure", longDesc: "The heavy-duty version of Recipe #6. Adds all missing entities, expands thin sections, restructures H-tags, and runs up to 2 re-scan passes.", estimatedTime: "8–14 min", isFullyImplemented: true, agentCount: 6, steps: R7_STEPS },
  { id: 8, name: "Sub-Headline Audit & Fix", shortDesc: "Audit and rewrite H2/H3 tags for entity coverage", longDesc: "Standalone recipe to fix vague or keyword-poor sub-headlines. Checks all H-tags against entity importance scores and rewrites underperformers.", estimatedTime: "3–4 min", isFullyImplemented: false, agentCount: 2, steps: R8_STEPS },
  { id: 9, name: "Image & Media Optimization", shortDesc: "Rewrite all alt-text and compress images site-wide", longDesc: "Audits all images on a page or across the site, rewrites alt-text with entity-rich descriptions, flags over-large images for compression.", estimatedTime: "3–5 min", isFullyImplemented: false, agentCount: 2, steps: R9_STEPS },
  { id: 10, name: "Single Page Audit PDF", shortDesc: "Generate a client-ready PDF audit report for one page", longDesc: "Runs a full diagnostic scan and produces a polished, downloadable PDF audit report with executive summary, before/after scores, and 30/60/90 day plan.", estimatedTime: "5–8 min", isFullyImplemented: true, agentCount: 7, steps: R10_STEPS },
  { id: 11, name: "Diagnostic — Why Not Ranking?", shortDesc: "Identify root causes for a page that isn't ranking", longDesc: "Runs a full diagnostic: entity gap, cannibalization check, speed audit, competitor authority analysis. Outputs a prioritized list of blocking issues.", estimatedTime: "5–7 min", isFullyImplemented: true, agentCount: 5, steps: R11_STEPS },
  { id: 12, name: "Featured Snippet Targeting", shortDesc: "Optimize a page to capture a featured snippet", longDesc: "Identifies featured snippet opportunities, restructures the winning paragraph into the optimal 40–60 word format, and adds FAQ schema markup.", estimatedTime: "3–5 min", isFullyImplemented: false, agentCount: 2, steps: R12_STEPS },
  { id: 13, name: "Core Web Vitals Fix", shortDesc: "Diagnose and fix LCP, CLS, and INP issues", longDesc: "Runs a CWV audit, identifies root causes (unoptimized images, layout shift, heavy JS), and generates a prioritized engineering fix list.", estimatedTime: "4–6 min", isFullyImplemented: false, agentCount: 2, steps: R13_STEPS },
  { id: 14, name: "Local SEO — GMB Profile", shortDesc: "Optimize a Google Business Profile for local search", longDesc: "Audits GMB completeness, suggests category updates, generates review response templates, and identifies local keyword opportunities.", estimatedTime: "3–4 min", isFullyImplemented: false, agentCount: 2, steps: R14_STEPS },
  { id: 15, name: "Local SEO — Citation Building", shortDesc: "Find and fix NAP inconsistencies across directories", longDesc: "Scrapes major directories (Yelp, Yellow Pages, etc.), flags NAP inconsistencies, and generates a submission list for missing citations.", estimatedTime: "4–6 min", isFullyImplemented: false, agentCount: 2, steps: R15_STEPS },
  { id: 16, name: "Local SEO — Local Content", shortDesc: "Create locally-targeted landing pages and blog content", longDesc: "Identifies local search opportunities, generates page briefs for city/region landing pages, and creates a local link-building prospect list.", estimatedTime: "4–6 min", isFullyImplemented: false, agentCount: 2, steps: R16_STEPS },
  { id: 17, name: "Cannibalization Audit & Fix", shortDesc: "Find and resolve pages competing for the same keyword", longDesc: "Clusters all indexed pages by intent, identifies cannibalizing pairs, and recommends whether to consolidate, differentiate, or 301 redirect.", estimatedTime: "5–7 min", isFullyImplemented: false, agentCount: 3, steps: R17_STEPS },
];

// ─── Site-wide Internal Linking workflow (for chip #6) ────────────────────────

export const SITEWIDE_LINKING_STEPS: StubStepConfig[] = [
  s("MANIFEST MANAGER", "Step 1/5 — Loading 25-Page Manifest", [
    ["skill", "Executing skill: manifest-manager", 600],
    ["finding", "Loading 25-page manifest from synthetic-seo-data/. Pages 1–25 queued.", 700],
    ["finding", "Estimated internal link opportunities: 60–90 across all page pairs.", 500],
  ], "Manifest loaded: 25 pages queued for site-wide internal link analysis"),
  s("INTERNAL LINKING AGENT", "Step 2/5 — Batch Internal Link Finder", [
    ["skill", "Executing skill: internal-link-finder (batch mode)", 700],
    ["input", "Analyzing all 25 pages for source → target link opportunities", 500],
    ["finding", "78 internal link opportunities found across 22 source/target pairs.", 1000],
    ["finding", "Top priority targets: /solutions/bfsi (8 missing inbound), /pricing (6), /agenticos (5).", 800],
    ["finding", "Top priority sources: /blog/what-is-agentic-ai (12 opportunities), /platform (9).", 700],
  ], "78 internal link opportunities across 25 pages — top targets identified"),
  s("INTERNAL LINKING AGENT", "Step 3/5 — Batch Anchor Picker", [
    ["skill", "Executing skill: anchor-picker (batch mode)", 700],
    ["finding", "78 anchors selected. Diversity check passed.", 700],
    ["finding", "Anchor cluster: 'agentic AI' × 14, 'AgenticOS' × 11, 'BFSI compliance' × 8.", 700],
    ["finding", "No keyword stuffing detected. Max 2 links per source page per target.", 500],
  ], "78 anchors selected — diversity check passed, no stuffing detected"),
  s("CONTENT REFRESH AGENT", "Step 4/5 — Batch Content Editor — Links Pass", [
    ["skill", "Executing skill: content-editor (batch mode)", 800],
    ["finding", "Inserting 78 links across 25 pages. Processing...", 600],
    ["finding", "68 of 78 links accepted.", 900],
    ["finding", "10 declined: poor sentence context (7), would duplicate anchor on same page (3).", 700],
    ["finding", "Manifest saved: sitewide_links_2026-05-23.json (68 changes logged).", 500],
  ], "68/78 links inserted. 10 declined with reasons. Manifest saved."),
  s("AUDIT REPORT GENERATOR", "Step 5/5 — Site-Wide Audit Report", [
    ["skill", "Executing skill: html-report-generator", 700],
    ["finding", "Site-wide report: 68 links added across 25 pages.", 700],
    ["finding", "Estimated impact: +12% crawl equity improvement.", 700],
    ["finding", "3 stuck pages projected to improve ranking within 6–8 weeks.", 600],
    ["finding", "HTML report + JSON manifest ready for download.", 500],
  ], "Site-wide audit: 68 links, +12% crawl equity gain projected. Report + manifest ready"),
];

// ─── Store ────────────────────────────────────────────────────────────────────

interface SeoRecipesState {
  pages: SeoPage[];
  audits: AuditRun[];
  recipes: SeoRecipe[];
  selectedUrls: string[];
  contextMenu: { x: number; y: number; url: string } | null;
  activeAuditId: string | null;
  runDialog: { recipe: SeoRecipe; url: string } | null;

  toggleSelectUrl: (url: string) => void;
  clearSelection: () => void;
  setContextMenu: (m: { x: number; y: number; url: string } | null) => void;
  setActiveAuditId: (id: string | null) => void;
  openRunDialog: (recipe: SeoRecipe, url?: string) => void;
  closeRunDialog: () => void;
  addAudit: (audit: AuditRun) => void;
}

export const useSeoRecipesStore = create<SeoRecipesState>((set) => ({
  pages: SYNTHETIC_PAGES,
  audits: SEEDED_AUDITS,
  recipes: SEO_RECIPES,
  selectedUrls: [],
  contextMenu: null,
  activeAuditId: null,
  runDialog: null,

  toggleSelectUrl: (url) =>
    set((s) => ({
      selectedUrls: s.selectedUrls.includes(url)
        ? s.selectedUrls.filter((u) => u !== url)
        : [...s.selectedUrls, url],
    })),
  clearSelection: () => set({ selectedUrls: [] }),
  setContextMenu: (m) => set({ contextMenu: m }),
  setActiveAuditId: (id) => set({ activeAuditId: id }),
  openRunDialog: (recipe, url) => set({ runDialog: { recipe, url: url ?? "" } }),
  closeRunDialog: () => set({ runDialog: null }),
  addAudit: (audit) => set((s) => ({ audits: [audit, ...s.audits] })),
}));
