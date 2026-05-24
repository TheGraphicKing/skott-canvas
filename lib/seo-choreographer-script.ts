// ─── Types ────────────────────────────────────────────────────────────────────

export type ChoreographyFindingType =
  | "discovery" | "decision" | "edit" | "warning" | "verification" | "output";

export type ChoreographyAgentStatus = "idle" | "working" | "done";

export type ChoreographyDeliverableStatus = "pending" | "drafting" | "ready";

export interface ChoreographyAgent {
  id: string;
  name: string;
  role: string;
  skills: string[];
}

export interface ChoreographyDeliverable {
  id: string;
  name: string;
  ext: "html" | "pdf" | "json" | "txt" | "diff";
  contentFn: "html-report" | "manifest" | "diff-bundle" | "before-after" | "exec-summary" | "pdf" | "audit-trail";
}

export interface AgentStatePayload {
  agentId: string;
  state: ChoreographyAgentStatus;
  subtask?: string;
  subProgress?: number;
}

export interface FindingPayload {
  agentId: string;
  agentName: string;
  type: ChoreographyFindingType;
  text: string;
  evidence?: string;
}

export interface DeliverableUpdatePayload {
  deliverableId: string;
  status: ChoreographyDeliverableStatus;
  pct: number;
  sectionLabel?: string;
}

export interface MeterUpdatePayload {
  scansRun?: number;
  pagesAnalyzed?: number;
  editsProposed?: number;
  editsAccepted?: number;
  entitiesAdded?: number;
  entitiesTarget?: number;
  linksAdded?: number;
  linksTarget?: number;
  equivalentHumanMin?: number;
  costSaved?: number;
  runCost?: number;
}

export type TimelineEventType =
  | "agent-state-change"
  | "finding"
  | "deliverable-update"
  | "meter-update";

export interface TimelineEvent {
  startAt: number;
  type: TimelineEventType;
  payload:
    | AgentStatePayload
    | FindingPayload
    | DeliverableUpdatePayload
    | MeterUpdatePayload;
}

export type ReportSeverity = "critical" | "high" | "medium" | "low" | "info";
export type ReportType =
  | "recovery" | "internal-links" | "light-refresh" | "audit-pdf" | "diagnostic" | "site-wide-linking";

export interface RecipeReport {
  reportType: ReportType;
  title: string;
  subtitle: string;
  generatedAt: string;
  executiveSummary: string;
  scoreSummary: {
    metric: string;
    before: number;
    after: number;
    competitorAvg: number;
    interpretation: string;
  };
  topFindings: { severity: ReportSeverity; title: string; description: string; action: string }[];
  entityCoverage?: {
    added: string[];
    skipped: { entity: string; reason: string }[];
    highlyRelatedWords: string[];
  };
  internalLinks?: { sourceUrl: string; targetUrl: string; anchorText: string; reason: string }[];
  editsApplied?: { location: string; original: string; revised: string; rationale: string }[];
  siteWideSummary?: { pageUrl: string; scansRun: number; linksAdded: number; status: string; notes: string }[];
  recommendations: {
    critical: string[];
    high: string[];
    medium: string[];
    quickWins: string[];
  };
  thirtySixtyNinetyPlan: {
    thirtyDays: string;
    sixtyDays: string;
    ninetyDays: string;
  };
  meta: {
    targetUrl: string;
    targetKeyword: string;
    recipeName: string;
    runDurationSeconds: number;
    equivalentHumanHours: number;
    netSavingsUsd: number;
  };
}

export interface ChoreographyScript {
  scriptId: string;
  recipeName: string;
  recipeNumber: number;
  targetUrl: string;
  targetKeyword: string;
  totalDurationSec: number;
  agents: ChoreographyAgent[];
  deliverables: ChoreographyDeliverable[];
  timeline: TimelineEvent[];
  finalSummary: string;
  report: RecipeReport;
}

// ─── Event builder helpers ────────────────────────────────────────────────────

type F = (t: number, agentId: string, agentName: string, type: ChoreographyFindingType, text: string, evidence?: string) => TimelineEvent;
const f: F = (t, agentId, agentName, type, text, evidence) => ({
  startAt: t, type: "finding", payload: { agentId, agentName, type, text, evidence },
});

type AS = (t: number, agentId: string, state: ChoreographyAgentStatus, subtask?: string, subProgress?: number) => TimelineEvent;
const as: AS = (t, agentId, state, subtask, subProgress) => ({
  startAt: t, type: "agent-state-change", payload: { agentId, state, subtask, subProgress },
});

type M = (t: number, updates: MeterUpdatePayload) => TimelineEvent;
const m: M = (t, updates) => ({ startAt: t, type: "meter-update", payload: updates });

type D = (t: number, id: string, status: ChoreographyDeliverableStatus, pct: number, sectionLabel?: string) => TimelineEvent;
const d: D = (t, id, status, pct, sectionLabel) => ({
  startAt: t, type: "deliverable-update", payload: { deliverableId: id, status, pct, sectionLabel },
});

// ─── Recipe #1 Agents ─────────────────────────────────────────────────────────

export const R1_AGENTS: ChoreographyAgent[] = [
  {
    id: "serp-intelligence",
    name: "SERP Intelligence",
    role: "Maps the live competitive landscape for the target query",
    skills: ["serp-fetcher", "entity-extractor", "consensus-builder", "gap-prioritizer", "ai-overview-extractor"],
  },
  {
    id: "page-reader",
    name: "Page Reader",
    role: "Parses the target page and extracts current state",
    skills: ["dom-parser", "entity-tagger", "heading-extractor", "image-inventory"],
  },
  {
    id: "entity-gap",
    name: "Entity Gap Analyzer",
    role: "Identifies missing entities against competitor consensus",
    skills: ["entity-importance-scorer", "frequency-cross-referencer", "gap-ranker", "insertion-coordinate-mapper", "ri-score-predictor"],
  },
  {
    id: "internal-linking",
    name: "Internal Linking",
    role: "Finds source pages and picks natural anchor text",
    skills: ["site-crawl-reader", "anchor-text-extractor", "semantic-relevance-scorer", "insertion-point-picker"],
  },
  {
    id: "content-refresh",
    name: "Content Refresh",
    role: "Proposes sentence-level edits to close gaps naturally",
    skills: ["entity-placement-evaluator", "natural-insertion-validator", "sentence-rewriter", "readability-preserver", "human-text-protector", "paragraph-boundary-respecter", "schema-injector"],
  },
  {
    id: "sub-headline",
    name: "Sub-Headline Auditor",
    role: "Audits heading structure for relevance and entity coverage",
    skills: ["heading-entity-scorer", "heading-rewriter", "entity-signal-checker", "competitor-h-tag-analyzer", "h-tag-hierarchy-enforcer"],
  },
  {
    id: "image-alt",
    name: "Image Alt-Text Auditor",
    role: "Reviews image alt text and proposes entity-rich rewrites",
    skills: ["image-inventory-scanner", "alt-text-quality-scorer", "entity-rich-alt-generator", "decorative-image-detector"],
  },
  {
    id: "speed-diagnostic",
    name: "Speed Diagnostic",
    role: "Benchmarks page performance against ranking competitors",
    skills: ["ttfb-analyzer", "cwv-auditor", "render-blocker-detector", "competitor-speed-benchmarker"],
  },
  {
    id: "scoring-engine",
    name: "Scoring Engine",
    role: "Computes relevance scores and verifies improvements",
    skills: ["ri-score-calculator", "entity-delta-counter", "compliance-scanner", "brand-qc-validator", "pii-detector"],
  },
  {
    id: "report-builder",
    name: "Report Builder",
    role: "Assembles all deliverables with full audit trail",
    skills: ["html-report-renderer", "pdf-generator", "manifest-compiler", "exec-summary-writer"],
  },
];

// ─── Recipe #1 Deliverables ───────────────────────────────────────────────────

export const R1_DELIVERABLES: ChoreographyDeliverable[] = [
  { id: "exec-manifest",  name: "Execution Manifest JSON",  ext: "json", contentFn: "manifest"     },
  { id: "html-report",    name: "HTML Audit Report",         ext: "html", contentFn: "html-report"  },
  { id: "pdf-report",     name: "PDF Audit Report",          ext: "pdf",  contentFn: "pdf"          },
  { id: "diff-bundle",    name: "Diff Bundle",               ext: "diff", contentFn: "diff-bundle"  },
  { id: "before-after",   name: "Before/After Comparison",   ext: "html", contentFn: "before-after" },
  { id: "exec-summary",   name: "Executive Summary",         ext: "txt",  contentFn: "exec-summary" },
  { id: "audit-trail",    name: "Audit Trail PDF",           ext: "pdf",  contentFn: "audit-trail"  },
];

// ─── Agent/name aliases ───────────────────────────────────────────────────────

const SI = "serp-intelligence";  const SIN = "SERP Intelligence";
const PR = "page-reader";        const PRN = "Page Reader";
const EG = "entity-gap";         const EGN = "Entity Gap Analyzer";
const IL = "internal-linking";   const ILN = "Internal Linking";
const CR = "content-refresh";    const CRN = "Content Refresh";
const SH = "sub-headline";       const SHN = "Sub-Headline Auditor";
const IA = "image-alt";          const IAN = "Image Alt-Text Auditor";
const SD = "speed-diagnostic";   const SDN = "Speed Diagnostic";
const SE = "scoring-engine";     const SEN = "Scoring Engine";
const RB = "report-builder";     const RBN = "Report Builder";

// ─── Recipe #1 Timeline — 168 findings across 285 seconds (~4m 45s) ──────────
// Findings arrive in bursts (4–6 per 8s window) with 10–15s gaps between
// bursts to simulate real parallel-agent execution rhythm.

export const R1_TIMELINE: TimelineEvent[] = [

  // ══ BURST 1 (0–9s) — Initial parallel fire-up ═══════════════════════════════
  as(0,  SI, "working", "Fetching top-20 SERP results for 'AI agents BFSI compliance'"),
  f( 0,  SI, SIN, "discovery", "Beginning competitive landscape scan. Pulling top-20 organic results, AI Overview snippets, People Also Ask, and related searches for 'AI agents BFSI compliance'."),
  f( 1,  SI, SIN, "discovery", "SERP request dispatched. Concurrent fetches queued: full result set, AI Overview panel, People Also Ask (8 questions), and related-search panel."),
  as(2,  PR, "working", "Fetching /solutions/bfsi — measuring TTFB, parsing DOM"),
  f( 3,  PR, PRN, "discovery", "Connecting to lyzr.ai/solutions/bfsi. TLS handshake: 48ms. Waiting for first byte."),
  f( 4,  PR, PRN, "discovery", "Page received: 84kb HTML. DOM parsing begun. Identifying main-content block via semantic HTML landmarks (main, article, .content)."),
  f( 5,  PR, PRN, "discovery", "Main content extracted: 847 words. Structure: 6 H2 sections, 11 H3 sections. Heading hierarchy valid — no skipped levels.", "Words: 847 | H2: 6 | H3: 11 | Hierarchy: valid ✓"),
  f( 6,  SI, SIN, "discovery", "SERP response received. AI Overview is active for this query. Current AI Overview cites Moveworks, Deloitte, and TechTarget — lyzr.ai is absent.", "AI Overview: active | Sources: Moveworks, Deloitte, TechTarget | Lyzr: absent"),
  f( 7,  PR, PRN, "warning",   "TTFB measured: 847ms. Competitor average TTFB for the top-10 SERP results: 320ms. Target page is 2.6× slower to first byte. Engineering-queue flag raised.", "Your TTFB: 847ms | Competitor avg: 320ms | Delta: +527ms | Action: eng queue"),
  f( 8,  SI, SIN, "discovery", "Top-20 results loaded. 18 of 20 are long-form articles (avg 2,340 words). 2 are landing pages. Google appears to reward informational intent for this query.", "Competitor median: 2,340 words | Target: 847 words | Gap: 1,493 words"),

  // ── gap (9–11s) ──────────────────────────────────────────────────────────────
  m(11,  { scansRun: 1, pagesAnalyzed: 1, runCost: 0.011 }),

  // ══ BURST 2 (12–22s) — Deep SERP profiling + Page internals ═════════════════
  f(12,  SI, SIN, "discovery", "Competitor #1: Moveworks.com/blog/ai-compliance-bfsi — 3,240 words, 89 entities, Article schema, 6 H2s. Top AI Overview source. This is the benchmark to beat.", "Moveworks: 3,240w | 89 entities | Article schema | AI Overview source #1"),
  f(13,  PR, PRN, "discovery", "Image audit: 8 images found. 3 with empty alt text. 5 with generic alt text ('screenshot', 'diagram', 'chart'). 0 images with entity-rich descriptions.", "Images: 8 | Empty alt: 3 | Generic alt: 5 | Entity-rich: 0"),
  f(14,  SI, SIN, "discovery", "Competitor #2: TechTarget — 2,890 words, 76 entities, AI Overview cited. Competitor #3: CIO.com — 1,980 words, 58 entities. Pattern: volume + entity density both rewarded.", "TechTarget: 2,890w, 76 entities | CIO: 1,980w, 58 entities"),
  f(15,  PR, PRN, "discovery", "Schema markup audit: no structured data found on target page. 7 of top-10 competitors have Article or WebPage schema. This is a direct ranking disadvantage.", "Target schema: none | Competitor parity: 7/10 have schema"),
  f(16,  SI, SIN, "discovery", "People Also Ask panel scraped: 8 questions. Most frequent entity across PAA answers: 'RBI AI guidelines' (5 of 8 answers). Second: 'model risk management' (3 of 8).", "PAA: 8 questions | RBI AI guidelines: in 5/8 | model risk management: in 3/8"),
  f(18,  PR, PRN, "discovery", "Internal link graph: target page has 2 inbound links from other site pages. Neither comes from main content — both are footer links. Page is functionally underlinked.", "Inbound links: 2 (footer only) | Main-content links: 0 | Competitor avg: 8.4"),
  f(20,  SI, SIN, "discovery", "Competitor consensus entity set extracted. 47 entities appear in 5+ of the top-10 results. 14 of these are entirely absent from the target page.", "Consensus entities: 47 | On target: 33 | Absent: 14"),

  // ── gap (21–27s) — agent state transitions ────────────────────────────────────
  m(14,  { pagesAnalyzed: 3, runCost: 0.018 }),
  as(20, EG, "working", "Cross-referencing target entities against SERP consensus — importance scoring in progress"),
  as(21, SD, "working", "Running Core Web Vitals audit against CrUX field data"),
  f(22,  PR, PRN, "discovery", "Metadata audit: title tag 58 chars (within limit). Meta description 148 chars (acceptable). No canonical tag conflicts. No hreflang issues.", "Title: 58 chars ✓ | Meta desc: 148 chars ✓ | Canonical: no conflicts ✓"),
  as(25, PR, "done"),
  as(28, IL, "working", "Scanning 247 indexed pages for internal linking source candidates"),

  // ══ BURST 3 (29–39s) — Entity scoring + Speed findings ══════════════════════
  f(29,  EG, EGN, "discovery", "Starting entity importance scoring. 47 entities in competitor consensus set. Applying frequency × authority weighting across 3 tiers.", "Consensus: 47 | Scoring method: frequency × authority | Tiers: Critical / High / Medium"),
  f(30,  SD, SDN, "discovery", "Core Web Vitals field data pulled. LCP: 3.8s (threshold 2.5s — Poor). CLS: 0.04 (Good). INP: 82ms (Good). TTFB already flagged.", "LCP: 3.8s (Poor) | CLS: 0.04 (Good) | INP: 82ms (Good)"),
  f(31,  EG, EGN, "discovery", "Tier classification ready. Critical (9–10/10): 4 entities. High (7–8/10): 3 entities. Medium/Supporting (5–6/10): 7 entities.", "Critical: 4 | High: 3 | Medium: 7 | Total: 14 absent"),
  f(33,  SD, SDN, "warning",   "LCP 3.8s primary cause: above-the-fold hero image (bfsi-hero.jpg) loaded without fetchpriority='high'. Cannot be fixed via on-page content edits — flagged for engineering queue.", "LCP cause: hero image no fetchpriority | Fix: add fetchpriority='high' | Action: eng queue"),
  f(35,  EG, EGN, "discovery", "Entity #1: 'RBI AI guidelines' — Critical. Appears in 10/10 top results. Score: 0.94. PAA confirms it's the primary informational hook for this query.", "Entity: RBI AI guidelines | Frequency: 10/10 | Score: 0.94 | Tier: Critical"),
  f(36,  SD, SDN, "warning",   "Render-blocking resources: 2 Google Font files (blocking render ~320ms combined), 1 GTM script (~140ms). Total render delay: ~460ms. Flagged — not fixable by on-page content recipe.", "Render-blocking: 2 fonts + 1 GTM | Delay: ~460ms | Action: engineering flag"),
  f(37,  IL, ILN, "discovery", "Site crawl index loaded: 247 indexed pages. Filtering by topical relevance score ≥ 0.70 to 'BFSI compliance', 'AI audit trail', 'regulatory reporting'.", "Site pages: 247 | Relevance threshold: 0.70 | Filtering in progress"),
  f(38,  EG, EGN, "discovery", "Entity #2: 'model risk management' — Critical. Appears in 9/10 results. Score: 0.89. Absence strongly correlated with rank suppression for financial-regulatory queries.", "Entity: model risk management | Frequency: 9/10 | Score: 0.89 | Tier: Critical"),
  f(39,  SD, SDN, "discovery", "FCP: 1.4s — within acceptable range but improvable. CLS: 0.04 — no layout shift risk from new content additions. DOM size: 1,247 nodes — within safe range.", "FCP: 1.4s (acceptable) | CLS: 0.04 (Good) | DOM: 1,247 nodes (safe)"),

  // ── gap (40–42s) ──────────────────────────────────────────────────────────────
  m(42,  { scansRun: 3, pagesAnalyzed: 22, runCost: 0.048 }),

  // ══ BURST 4 (43–54s) — Entity + Internal Link discoveries ═══════════════════
  f(43,  EG, EGN, "discovery", "Entity #3: 'data sovereignty' — Critical. Appears in 9/10 results. Score: 0.87. High insertion opportunity — target company explicitly offers on-premises deployment.", "Entity: data sovereignty | Frequency: 9/10 | Score: 0.87 | Credibility: high"),
  f(44,  SD, SDN, "discovery", "Speed Diagnostic complete. Benchmarked against top-5 SERP competitors. Your TTFB (847ms) vs. competitor avg (320ms). Your LCP (3.8s) vs. competitor avg (2.1s).", "Your TTFB: 847ms | Comp avg: 320ms | Your LCP: 3.8s | Comp avg: 2.1s"),
  f(45,  EG, EGN, "discovery", "Entity #4: 'AI audit trail' — Critical. Appears in 8/10 results. Score: 0.85. No natural paragraph found in existing content — new section required.", "Entity: AI audit trail | Frequency: 8/10 | Score: 0.85 | Action: new section"),
  as(50, SD, "done"),
  f(47,  IL, ILN, "discovery", "Source page candidate #1: /blog/agentic-ai-future — topical relevance 0.91. Contains paragraph on 'compliance automation for regulated industries' — natural link-out point.", "Source: /blog/agentic-ai-future | Relevance: 0.91 | Natural anchor: found"),
  f(49,  EG, EGN, "discovery", "Entity #5: 'deterministic AI' — High. Appears in 8/10 results. Score: 0.78. Distinguishes deterministic compliance systems from probabilistic ML — credible BFSI signal.", "Entity: deterministic AI | Score: 0.78 | Context: compliance vs. probabilistic ML"),
  f(51,  EG, EGN, "discovery", "Entity #6: 'compliance automation' — High. Appears in 7/10 results. Score: 0.74. Currently appears once in target page. Competitors use it 3–5× each.", "Entity: compliance automation | Current count: 1 | Competitor avg: 3.5× | Action: reinforce"),
  f(52,  IL, ILN, "discovery", "Source page candidate #2: /agenticos — relevance 0.88. Product page with BFSI use-case context. No existing outbound link to /solutions/bfsi found.", "Source: /agenticos | Relevance: 0.88 | Existing link to target: none"),
  f(53,  SD, SDN, "output",    "Speed Diagnostic report packaged. 4 issues flagged for engineering: LCP (3.8s), TTFB (847ms), render-blocking resources (3), missing fetchpriority on hero image.", "Speed issues: 4 | On-page fixable: 0 | Engineering queue: 4"),

  // ── gap (54–57s) ──────────────────────────────────────────────────────────────
  m(53,  { scansRun: 4, pagesAnalyzed: 31, runCost: 0.062 }),

  // ══ BURST 5 (58–70s) — Entity decisions in rapid succession ═════════════════
  f(58,  EG, EGN, "decision",  "Decision: 'RBI AI guidelines' — three insertion candidates. Para 3 line 47 (audit procedures para — natural fit, 0 redundancy). Para 7 line 89 (deployment para — forced). Para 11 line 134 (compliance review — partial overlap with existing 'guidelines'). Choosing para 3, line 47."),
  f(60,  EG, EGN, "decision",  "Decision: 'model risk management' — two candidates. Section 2 intro para (regulatory requirements discussion — natural fit). Section 5 conclusion (Lyzr outcomes — forced). Choosing section 2 intro."),
  f(61,  EG, EGN, "decision",  "Decision: 'AI audit trail' — no natural paragraph found. Creating dedicated sub-section: 'AI Audit Trail Requirements under RBI Guidelines'. Adds ~140 words; closes content-structure gap at the same time."),
  f(62,  EG, EGN, "decision",  "Decision: 'deterministic AI' — natural insertion in section 2 para 1 alongside 'consistent results'. Rewrites to 'consistent, deterministic results' — reads naturally, no sentence restructure needed."),
  f(64,  IL, ILN, "decision",  "Decision: three source pages confirmed for internal links. Verifying each does not already link to /solutions/bfsi from main content."),
  f(65,  IL, ILN, "discovery", "Verification: 0 of 3 candidate source pages currently link to /solutions/bfsi from main content. All 3 will be net-new additions.", "Existing main-content links to target: 0 | All 3 additions: net-new ✓"),
  f(66,  EG, EGN, "decision",  "Decision: 'on-premises deployment' — section 4 uses 'local installation'. Substituting with 'on-premises deployment' — more precise entity signal, no meaning change."),
  f(68,  EG, EGN, "decision",  "Decision: 'SEBI AI regulations' — supporting tier (score 0.58). No natural paragraph found without forced insertion. Marking as 'considered but not added' with documented reason."),
  f(69,  EG, EGN, "decision",  "Decision: 'regulatory sandbox' — supporting tier (0.44). Existing content discusses regulatory readiness without the sandbox concept. Forcing this term would feel grafted on. Skipping."),
  f(70,  IL, ILN, "discovery", "Source page candidate #3: /blog/rbi-ai-guidelines — relevance 0.95. Policy-specific content. Anchor candidate: 'meeting RBI AI compliance requirements'. Highest-relevance source.", "Source: /blog/rbi-ai-guidelines | Relevance: 0.95 | Anchor: high-value critical entity"),
  as(71, IL, "done"),
  m(72,  { linksAdded: 3, linksTarget: 3, runCost: 0.078 }),

  // ── gap (72–74s) — content agents spin up ─────────────────────────────────────
  as(73, CR, "working", "Planning entity insertion strategy — 6 sections targeted"),
  as(74, SH, "working", "Auditing 6 H2 headings and 11 H3 headings for entity coverage"),
  as(75, IA, "working", "Reviewing 8 images for alt text quality and entity coverage"),

  // ══ BURST 6 (75–84s) — Content planning decisions stream ════════════════════
  f(75,  CR, CRN, "discovery", "Content edit plan loaded. Priority: 6 Critical/High entities, 4 H2 rewrites (via Sub-Headline Auditor), 3 internal links, Article schema, 8 alt-text rewrites, 2 new sections."),
  f(76,  SH, SHN, "discovery", "Heading audit started. Evaluating 6 H2 headings and 11 H3 headings for entity coverage, topical match, and competitor-heading patterns."),
  f(77,  IA, IAN, "discovery", "Image inventory complete: 8 images. 3 empty alt text (critical — blocks entity signal). 5 generic alt text (high — no entity value). 0 decorative. Rewrites queued for all 8."),
  f(78,  SH, SHN, "warning",   "H2: 'What is AI Compliance?' — entity score 0.12/1.0. Highly vague. Top-3 competitors all have an H2 containing 'RBI' or 'regulatory framework' in this position.", "Heading: 'What is AI Compliance?' | Entity score: 0.12 | Competitor pattern: RBI/regulatory"),
  f(80,  SH, SHN, "warning",   "H2: 'Why BFSI Needs AI Compliance' — entity score 0.31/1.0. Generic framing. 0 of 4 critical entities present. Competitors in this position use specific, entity-anchored headings.", "Score: 0.31 | Missing entities: 4 critical | Competitor: entity-specific headings"),
  f(82,  CR, CRN, "decision",  "Edit order decision: start with H2 rewrites before in-line entity insertions. This ensures new headings don't contradict subsequent paragraph edits."),
  f(84,  SH, SHN, "decision",  "H2 rewrite #1: 'What is AI Compliance?' → 'RBI AI Guidelines and the Case for Agentic Compliance Automation'. Inserts 2 critical entities. Length: 60 chars (under 70-char cap). Reads naturally."),

  // ── gap (85–86s) ──────────────────────────────────────────────────────────────

  // ══ BURST 7 (87–98s) — First content edits stream ═══════════════════════════
  f(87,  SH, SHN, "edit",      "H2 rewrite #1 applied: 'What is AI Compliance?' → 'RBI AI Guidelines and the Case for Agentic Compliance Automation'. Entity insertions: 2 critical. Score: 0.12 → 0.81.", "Before: 'What is AI Compliance?' | After: 'RBI AI Guidelines and the Case for Agentic Compliance Automation' | Entities: +2"),
  f(88,  IA, IAN, "edit",      "Image 1 (bfsi-hero.jpg): alt='' → 'Lyzr AgenticOS compliance dashboard showing real-time AI audit trail generation for BFSI institutions regulated under RBI guidelines'. Entity count: +2.", "Before: '' | After: 19-word entity-rich description | Entities: RBI AI guidelines, AI audit trail"),
  f(89,  CR, CRN, "edit",      "Edit applied — Section 1, para 3, line 47. Original: '...required under Indian banking regulations.' New: '...required under RBI AI guidelines and the data governance frameworks established by SEBI.' Net: +10 words, +2 entities.", "Before: 'Indian banking regulations' | After: 'RBI AI guidelines...SEBI' | Words: +10 | Entities: +2"),
  f(91,  SH, SHN, "decision",  "H2 rewrite #2: 'Why BFSI Needs AI Compliance' → 'Why BFSI Compliance Breaks Under Manual Workflows'. Preserves intent. Adds 'BFSI' emphasis and 'manual workflows' as entity signal. Score: 0.31 → 0.79."),
  f(93,  SH, SHN, "edit",      "H2 rewrite #2 applied: 'Why BFSI Needs AI Compliance' → 'Why BFSI Compliance Breaks Under Manual Workflows'. Entity delta: +2. Score: 0.31 → 0.79.", "Before: 'Why BFSI Needs AI Compliance' | After: 'Why BFSI Compliance Breaks Under Manual Workflows'"),
  f(94,  IA, IAN, "edit",      "Image 2 (compliance-flow.svg): alt='diagram' → 'BFSI AI compliance architecture diagram showing Lyzr on-premises deployment with data sovereignty and deterministic audit trail generation'.", "Before: 'diagram' | After: 20-word entity-rich description | Entities: data sovereignty, deterministic, audit trail"),
  f(95,  CR, CRN, "edit",      "Edit applied — Section 2, para 1. Original: '...consistent results across all deployments.' New: '...consistent, deterministic results that satisfy model risk management requirements across all regulated deployments.' Net: +8 words, +2 entities.", "Entities: deterministic AI, model risk management | Words: +8 | Readability: stable"),
  f(97,  CR, CRN, "decision",  "Evaluating H2 'How Lyzr Helps' — entity score 0.04. Answers no implied PAA question. Proposing to Sub-Headline Auditor: 'How Lyzr AgenticOS Satisfies Model Risk Management Requirements'."),

  // ── gap (98–100s) ─────────────────────────────────────────────────────────────
  m(88,  { editsProposed: 9, editsAccepted: 5, entitiesAdded: 2, runCost: 0.105 }),

  // ══ BURST 8 (101–113s) — Edits + Warnings interleaved ═══════════════════════
  f(101, CR, CRN, "edit",      "New section drafted: 'Why BFSI Compliance Requires Deterministic AI Audit Trails'. 210 words. Entities: 'AI audit trail', 'deterministic AI', 'regulatory reporting', 'model governance'. Human-text score: 94/100.", "New section: 210 words | Entities: 4 | Human-text: 94/100"),
  f(103, SH, SHN, "warning",   "H2: 'How Lyzr Helps' — entity score 0.04. Weakest heading in document. 3 existing in-page links point to its anchor. Rewrite must preserve anchor ID to avoid breaking page structure.", "Warning: anchor ID at risk | Action: rewrite content, preserve id attribute"),
  f(104, IA, IAN, "edit",      "Image 3 (agent-workflow.png): alt='screenshot' → 'Multi-agent compliance workflow diagram showing Lyzr orchestration pipeline with regulatory reporting and audit trail generation capabilities'.", "Before: 'screenshot' | After: 17-word entity-rich description | Entities: 3"),
  f(106, CR, CRN, "warning",   "Warning: claim on line 178 ('real-time compliance outcomes across 99.9% of regulatory scenarios') has no cited source. Flagging for legal review. Edit held in staging — not applied until cleared.", "Claim: 99.9% compliance | Status: unverified | Action: legal queue | Edit: staged, not applied"),
  f(108, SH, SHN, "edit",      "H2 rewrite #3 applied: 'How Lyzr Helps' → 'How Lyzr AgenticOS Satisfies Model Risk Management Requirements'. Anchor ID preserved. Entity delta: +2 critical. Score: 0.04 → 0.88.", "Before: 'How Lyzr Helps' | After: 'How Lyzr AgenticOS Satisfies Model Risk Management Requirements' | Anchor: preserved"),
  f(110, CR, CRN, "warning",   "Warning: 'probabilistic AI' found on line 203 ('probabilistic confidence scoring'). Entity 'deterministic AI' must not be placed adjacent. Revised insertion plan: section 2 only (already done), not section 5.", "Conflict: deterministic AI vs. probabilistic AI | Resolution: separate sections | Status: resolved"),
  f(112, IA, IAN, "edit",      "Images 4–5 alt text rewrites applied. Descriptions now include: 'on-premises deployment', 'data sovereignty', 'BFSI compliance', 'Lyzr AgenticOS'. Entity coverage from images: +4 entities.", "Images 4-5 updated | Net entity coverage from images: +4"),
  as(109, SH, "done"),

  // ── gap (113–114s) ────────────────────────────────────────────────────────────
  m(113, { editsProposed: 22, editsAccepted: 18, entitiesAdded: 8, equivalentHumanMin: 75 }),

  // ══ BURST 9 (115–126s) — Entity insertions mid-page ═════════════════════════
  f(115, CR, CRN, "edit",      "Edit applied — Section 3, para 2. 'local installation' → 'on-premises deployment'. Synonym substitution. Net: 0 new words, +1 entity signal (on-premises deployment). Paragraph flow unchanged.", "Type: synonym-substitute | Entity: on-premises deployment | Paragraph: unchanged"),
  f(117, CR, CRN, "edit",      "Edit applied — Section 3, para 3. 'regulatory reporting' inserted: new sentence added. 'This includes automated regulatory reporting workflows that reduce manual audit overhead.' Net: +18 words, +1 entity.", "Entity: regulatory reporting | Words: +18 | New sentence: natural ✓"),
  f(119, CR, CRN, "decision",  "Decision: 'explainability requirements' (tier 3, score 0.51) — 5 of 10 SERP results mention it, but as a secondary concept. Inserting brief supporting mention in section 4 only. Not a focal point."),
  f(121, CR, CRN, "edit",      "Edit applied — Section 4, para 1. 'explainability requirements' added: '...including explainability requirements for high-impact automated decisions.' Net: +8 words, +1 entity. Human-text: 91/100.", "Entity: explainability requirements | Words: +8 | Type: supporting mention | Human-text: 91/100"),
  f(123, CR, CRN, "edit",      "Edit applied — Section 4, para 2. 'data sovereignty' reinforcement: '...maintained under strict data sovereignty constraints.' Synonym opportunity. Net: 0 new words, +1 entity signal.", "Entity: data sovereignty (reinforcement) | Type: in-line synonym | Paragraph flow: unchanged"),
  f(125, IA, IAN, "edit",      "Images 6–8 alt text rewrites applied. Entity-rich descriptions added across remaining product and architecture images. All 8 images now have descriptive, entity-informed alt text.", "Images 6-8 updated | Total entity-rich alt: 8/8 | Empty alt: 0 | WCAG 2.1 AA: ✓"),
  as(112, IA, "done"),

  // ── gap (126–129s) ────────────────────────────────────────────────────────────
  m(124, { editsProposed: 26, editsAccepted: 22, entitiesAdded: 10, equivalentHumanMin: 105 }),

  // ══ BURST 10 (130–143s) — Schema, new sections, internal links ═══════════════
  f(130, CR, CRN, "discovery", "Word count checkpoint: 847 → 1,350 words (+503). Target for Phase 1: 1,400+. On track. Final section 'On-Premises Deployment and Data Sovereignty for BFSI' being drafted."),
  f(132, CR, CRN, "edit",      "Article schema (JSON-LD) added to page <head>. Fields: headline, datePublished, dateModified, author, publisher, description, image. Validated against schema.org/Article. 7 of 10 competitors have this schema.", "Schema: Article | Fields: 7 | Validation: ✓ | Competitor parity: 7/10 → now 8/10"),
  f(134, CR, CRN, "edit",      "New section added: 'On-Premises Deployment and Data Sovereignty for BFSI'. 148 words. Entities: 'on-premises deployment', 'data sovereignty', 'model governance'. Closes deployment narrative gap vs. competitors.", "New section: 148 words | Entities: 3 | Competitor gap: closed ✓"),
  d(132, "exec-manifest", "drafting", 75),
  f(136, CR, CRN, "discovery", "Internal link insertion phase: 3 links queued from Internal Linking Agent. All source pages confirmed no existing link to /solutions/bfsi. Inserting in priority order."),
  f(138, CR, CRN, "edit",      "Internal link 1 inserted. Source: /blog/agentic-ai-future → /solutions/bfsi. Anchor: 'compliance automation for regulated industries'. Placement: natural continuation of responsible-deployment paragraph.", "Link 1: /blog/agentic-ai-future → target | Anchor: compliance automation for regulated industries | Natural: ✓"),
  f(139, CR, CRN, "edit",      "Internal link 2 inserted. Source: /agenticos → /solutions/bfsi. Anchor: 'compliance-ready AgenticOS deployment for BFSI'. Placement: product-comparison section, direct reference context.", "Link 2: /agenticos → target | Anchor: compliance-ready AgenticOS deployment for BFSI | Context: direct ✓"),
  f(141, CR, CRN, "edit",      "Internal link 3 inserted. Source: /blog/rbi-ai-guidelines → /solutions/bfsi. Anchor: 'meeting RBI AI compliance requirements'. Double-value: anchor text contains critical entity 'RBI AI guidelines'.", "Link 3: /blog/rbi-ai-guidelines → target | Anchor uses critical entity | Double value: link + entity signal ✓"),
  d(143, "exec-manifest", "ready", 100),
  m(144, { editsProposed: 32, editsAccepted: 30, equivalentHumanMin: 165, runCost: 0.198 }),

  // ── gap (144–146s) ────────────────────────────────────────────────────────────

  // ══ BURST 11 (147–155s) — Phase completion outputs ═══════════════════════════
  f(147, CR, CRN, "output",    "Content refresh complete. Final word count: 1,498 words (+651). Entities added: 12. New sections: 2. H2s rewritten: 4. Alt texts: 8/8 updated. Internal links: 3. Schema: Article. Edits: 30 of 32 applied.", "Words: 847 → 1,498 | Entities: +12 | Links: +3 | Schema: ✓ | Edits: 30/32"),
  f(148, SH, SHN, "output",    "Sub-headline audit complete. 4 H2s rewritten. Average entity density per H2: 0.08 → 0.79. 2 H3s flagged as low-priority (not rewritten — marginal impact vs. readability risk).", "H2 entity density: 0.08 → 0.79 | H3 rewrites: 0 | Overall: improved"),
  f(149, IA, IAN, "output",    "Image alt-text audit complete. 8/8 images updated. Entity coverage from images: +5 entities net. 0 decorative images. All alt text passes WCAG 2.1 AA accessibility standards.", "Images: 8/8 updated | Entity coverage: +5 | WCAG 2.1 AA: ✓"),
  f(151, IL, ILN, "output",    "Internal linking complete. Link graph: 2 → 5 inbound links to /solutions/bfsi (+3). All 3 from natural, high-relevance anchor text in main content — not headers or navigation.", "Inbound links: 2 → 5 | Net new: 3 | Placement: main content ✓ | Anchor quality: high ✓"),
  f(153, SD, SDN, "output",    "Speed Diagnostic report complete. 4 engineering-queue items documented with priority, root cause, and fix instructions. All 4 flagged in audit report. None applied by this recipe.", "Speed issues: 4 documented | On-page fixable: 0 | Engineering queue: 4 | Report: included"),
  as(148, CR, "done"),

  // ══ RE-SCAN WAIT (148–174s) — Scoring Engine polls, single findings ══════════
  as(149, SE, "working", "Initiating re-scan — submitting updated page snapshot to scoring pipeline"),
  f(150, SE, SEN, "discovery", "Re-scan initiated. Page snapshot (1,498 words, 43 entities, Article schema, 5 inbound links) submitted to related_important scoring pipeline."),
  as(152, SE, "working", "Waiting for re-scan to complete…", 20),
  m(153, { scansRun: 5, pagesAnalyzed: 35, runCost: 0.218 }),
  f(155, SE, SEN, "discovery", "Entity coverage delta computed locally against pre-edit baseline: 31 → 43 entities (+12). Pre-scoring estimate: score improvement of +0.17 to +0.24."),
  as(158, SE, "working", "Re-scan in progress…", 50),
  f(160, SE, SEN, "verification", "Internal link graph delta pre-confirmed: 2 → 5 inbound links (+3). 3 new source pages indexed for /solutions/bfsi.", "Inbound links: +3 confirmed | Source pages: 3 new"),
  as(163, SE, "working", "Re-scan in progress…", 75),
  f(163, SE, SEN, "warning",   "Warning: word count (1,498 words) still 36% below competitor median (2,340 words). Score improvement expected but word count gap will persist. Recipe #3 (Content Expansion) will be the recommended follow-up.", "Word count gap remaining: 842 words | Competitor median: 2,340 | Recipe #3 recommended"),
  as(168, SE, "working", "Re-scan finalizing…", 90),
  f(165, SE, SEN, "verification", "Schema markup detected and valid: Article JSON-LD present in <head>. 7 of 10 top competitors have Article schema — target page now at parity.", "Schema: Article ✓ | Competitor parity: 7/10 → now 8/10"),

  // ══ BURST 12 (168–180s) — Re-scan results stream ════════════════════════════
  as(173, SE, "working", "Re-scan complete. Computing before/after related_important score."),
  f(170, SE, SEN, "verification", "Word count delta confirmed: 847 → 1,498 words (+651, +77%). Gap to competitor median reduced from 63.8% below to 36.0% below.", "Words: 1,498 | Competitor median: 2,340 | Gap remaining: 36%"),
  f(172, SE, SEN, "verification", "Title preservation check: PASS. Original title unchanged: 'Lyzr AgenticOS for BFSI Compliance | AI Agents for Banking and Finance'.", "Title: unchanged ✓ | Slug: unchanged ✓ | Canonical: unchanged ✓"),
  f(175, SE, SEN, "decision",  "Before score: 0.61. Computing delta contributions: 12 entity additions (+0.16), 4 H2 rewrites (+0.04), 3 internal links (+0.02), Article schema (+0.01), word count (+0.01). Estimated range: +0.20–+0.26."),
  f(177, SE, SEN, "verification", "After score: 0.82. Delta: +0.21 (+34.4%). Competitor average: 0.74. Target page now exceeds competitor consensus. Recipe #1 pass threshold: +0.20. Status: PASS.", "Before: 0.61 | After: 0.82 | Delta: +0.21 | Target: +0.20 ✓ | Competitor avg: 0.74 | Status: PASS"),
  m(179, { scansRun: 6, pagesAnalyzed: 42, equivalentHumanMin: 480, costSaved: 320.00, runCost: 0.252 }),
  f(179, SE, SEN, "decision",  "Score delta +0.21 exceeds Recipe #1 pass threshold (+0.20). No additional tuning pass required. If score had been ≤ 0.79, a tuning round would have been triggered automatically."),

  // ── gap (180–182s) ────────────────────────────────────────────────────────────

  // ══ BURST 13 (183–194s) — Verification pass + Compliance ════════════════════
  f(183, SE, SEN, "verification", "Structure preservation check: PASS. Section order unchanged. Paragraph boundaries unchanged outside 4 approved H2 rewrites. H3 hierarchy: unchanged. H1: unchanged.", "Section order: ✓ | Paragraphs: ✓ | H3: unchanged ✓ | H1: unchanged ✓"),
  f(185, SE, SEN, "verification", "Compliance check — brand guidelines: PASS. No off-brand phrases. No competitor names in legally sensitive context. Tone: authoritative, not promotional. Unchanged.", "Brand guidelines: ✓ | Competitor names: 0 in sensitive context | Tone: maintained ✓"),
  f(187, SE, SEN, "warning",   "Compliance flag: phrase 'industry-leading compliance outcomes' in section 5. Classified as marketing-only language. Risk level: low — does not trigger legal escalation. Logged in report.", "Flag: 'industry-leading compliance outcomes' | Risk: low | Action: logged, no change | Score: 98/100"),
  f(188, SE, SEN, "verification", "Legal claims check: PASS. No unverified statistics in newly added content. No first-person guarantees. All new statistics were pre-verified by Content Refresh Agent.", "Unverified stats: 0 | First-person guarantees: 0 | Source verification: ✓"),
  f(189, SE, SEN, "verification", "PII scan: PASS. No personal data in newly added content. Human-text scan: PASS. Average score across all new sections: 93/100. No AI-fingerprint patterns detected.", "PII: clear ✓ | Human-text avg: 93/100 | AI-fingerprint: none detected ✓"),
  f(191, SE, SEN, "verification", "Slug preservation check: PASS. Canonical tag: PASS. No meta-tag changes outside of Article schema. H1 preserved. All structural invariants confirmed.", "Slug: ✓ | Canonical: ✓ | Meta: schema-only change ✓ | H1: unchanged ✓"),
  m(190, { scansRun: 7, editsProposed: 32, editsAccepted: 30 }),

  // ── gap (192–195s) ────────────────────────────────────────────────────────────

  // ══ BURST 14 (196–205s) — Final scoring outputs + Report spin-up ════════════
  f(196, SE, SEN, "verification", "Internal link verification: 3 of 3 source pages confirmed with correct anchor text from main paragraph body. Not from headers or navigation elements.", "Links: 3/3 confirmed | Placement: paragraph body ✓ | Anchor text: as planned ✓"),
  f(197, SE, SEN, "verification", "Alt text verification: 8 of 8 images confirmed with descriptive alt text. 0 empty alt attributes remaining. Accessibility and entity-signal coverage: both satisfied.", "Alt text: 8/8 ✓ | Empty alt: 0 | Accessibility: ✓ | Entity signals: ✓"),
  f(199, SE, SEN, "output",    "Scoring Engine complete. Scorecard: RI 0.61 → 0.82 (+0.21). Compliance: 98/100 (1 low-risk flag). Human-text: 93/100. All structural invariants preserved. Passing to Report Builder.", "RI: +0.21 | Compliance: 98/100 | Human-text: 93/100 | Invariants: ✓"),
  as(193, SE, "done"),
  m(194, { equivalentHumanMin: 540, costSaved: 562.50, runCost: 0.285 }),

  // ══ BURST 15 (207–215s) — Report assembly — sections 1–4 ════════════════════
  as(195, RB, "working", "Assembling HTML audit report — 12 sections"),
  f(196, RB, RBN, "discovery", "Report assembly initiated. 7 deliverables queued: HTML audit report (12 sections), PDF, Execution Manifest JSON, diff bundle, before/after comparison, executive summary, audit trail PDF."),
  d(198, "html-report",  "drafting",  8, "Drafting Section 1 of 12 — Executive Overview"),
  f(200, RB, RBN, "output",    "Section 1 drafted: Executive Summary (420 words). Covers: RI score improvement (+0.21), word count delta (+651), top 3 wins (schema, 4 H2 rewrites, 5 inbound links), top 2 remaining blockers (word count gap, LCP)."),
  d(203, "html-report",  "drafting", 17, "Drafting Section 2 of 12 — SERP & Keyword Analysis"),
  f(205, RB, RBN, "output",    "Section 2 drafted: SERP & Keyword Analysis (380 words). Covers: competitor benchmarks, AI Overview status, PAA entity patterns, what closing the entity gap means for AI Overview eligibility."),
  d(207, "html-report",  "drafting", 25, "Drafting Section 3 of 12 — Entity Gap Analysis"),
  f(209, RB, RBN, "output",    "Section 3 drafted: Entity Gap Analysis (520 words). Full entity gap table with importance scores, tier classifications, insertion actions, and 4 skipped entities with documented reasons."),
  d(211, "html-report",  "drafting", 33, "Drafting Section 4 of 12 — Content Changes"),
  d(213, "before-after",  "drafting", 50, "Building before/after comparison table"),

  // ── gap (215–219s) ────────────────────────────────────────────────────────────

  // ══ BURST 16 (220–230s) — Report sections 5–8 ═══════════════════════════════
  f(214, RB, RBN, "output",    "Section 4 drafted: Content Changes (640 words + annotated diff). Full diff with line-level changes, edit type tags, and rationale for every entity insertion, synonym substitution, and new section."),
  d(216, "html-report",  "drafting", 42, "Drafting Section 5 of 12 — Heading Structure"),
  m(217, { equivalentHumanMin: 600, costSaved: 710.00, runCost: 0.318 }),
  d(219, "diff-bundle",   "drafting", 40),
  d(220, "html-report",  "drafting", 50, "Drafting Section 6 of 12 — Core Web Vitals"),
  f(221, RB, RBN, "output",    "Sections 5–6 drafted. Section 5: heading structure before/after with entity density scores. Section 6: CWV findings with competitor benchmarks and engineering fix instructions."),
  d(222, "before-after",  "ready", 100),
  f(223, RB, RBN, "output",    "Diff bundle assembled. 30 total edits: 12 sentence-level edits, 4 heading rewrites, 8 alt-text updates, 3 internal link insertions, 1 schema addition, 2 new sections. All annotated.", "Diff: 30 edits | Types: edit(12), heading(4), alt(8), link(3), schema(1), section(2)"),
  d(224, "html-report",  "drafting", 58, "Drafting Section 7 of 12 — Image & Metadata"),
  d(226, "diff-bundle",   "drafting", 72),
  f(228, RB, RBN, "output",    "Section 7 drafted: Image & Metadata Audit (260 words). Before/after for all 8 alt texts. Entity coverage added through images. WCAG 2.1 AA compliance note."),
  d(230, "html-report",  "drafting", 67, "Drafting Section 8 of 12 — Internal Links"),
  d(232, "exec-summary",  "drafting", 60),

  // ── gap (231s) ────────────────────────────────────────────────────────────────

  // ══ BURST 17 (232–242s) — Report sections 9–11 ══════════════════════════════
  d(234, "diff-bundle",   "ready", 100),
  f(235, RB, RBN, "output",    "Section 8 drafted: Internal Links (240 words). Source page details, chosen anchor text with rationale, link graph delta before/after, competitor internal link benchmark."),
  d(236, "html-report",  "drafting", 75, "Drafting Section 9 of 12 — Schema & Structured Data"),
  f(237, RB, RBN, "output",    "Execution Manifest JSON compiled. 143 entries: 8 agent records, 47 scan events, 26 decision logs, 30 edit records, 22 verification checks, 4 compliance records.", "Manifest: 143 entries | Agents: 8 | Decisions: 26 | Edits: 30 | Verifications: 22"),
  d(238, "exec-summary",  "drafting", 85),
  m(240, { equivalentHumanMin: 660, costSaved: 820.00, runCost: 0.358 }),
  f(241, RB, RBN, "output",    "Section 9 drafted: Schema & Structured Data (180 words). Article JSON-LD snippet included verbatim. Validation result documented. Note on AI Overview eligibility after schema addition."),
  d(242, "html-report",  "drafting", 83, "Drafting Section 10 of 12 — Compliance Scan"),

  // ══ BURST 18 (244–256s) — Report sections 11–12 + supporting deliverables ═══
  d(244, "exec-summary",  "ready", 100),
  d(246, "audit-trail",   "drafting", 45),
  f(248, RB, RBN, "output",    "Section 10 drafted: Compliance Scan (220 words). 98/100 score. 1 low-risk flag documented with context and ruling. 0 PII flags. Human-text scan result included."),
  d(250, "html-report",  "drafting", 92, "Drafting Section 11 of 12 — 30/60/90-Day Plan"),
  d(252, "audit-trail",   "drafting", 75),
  f(254, RB, RBN, "output",    "Section 11 drafted: 30/60/90-Day Roadmap (340 words). Day 0–30: monitor rank, schedule re-scan. Day 31–60: Recipe #3 (Content Expansion). Day 61–90: Recipe #4 (Internal Links) + full re-audit if target not met."),
  d(256, "html-report",  "drafting", 97, "Drafting Section 12 of 12 — Recommended Next Steps"),

  // ── gap (257s) ────────────────────────────────────────────────────────────────

  // ══ BURST 19 (258–272s) — Final deliverables complete ════════════════════════
  d(258, "audit-trail",   "ready", 100),
  f(260, RB, RBN, "output",    "Section 12 drafted: Recommended Next Steps (160 words). Primary: Recipe #3 (Content Expansion) to add ~850 words and close the 842-word gap to competitor median. Secondary: Recipe #4 (Internal Links) for 3–4 more inbound links."),
  d(261, "html-report",  "ready", 100),
  f(262, RB, RBN, "output",    "HTML audit report finalized. 12 sections, ~4,200 words. All tables, annotated diffs, CWV charts, entity gap analysis, and 30/60/90 plan embedded. Export-ready."),
  d(264, "pdf-report",    "drafting", 40, "Rendering PDF from HTML report…"),
  f(265, RB, RBN, "output",    "Executive summary compiled. 520 words. Plain-text format. Covers headline results, 30 actions taken, 2 items not applied (with reasons), outstanding gaps, next step, and equivalent cost of human time saved.", "Format: plain text | Words: 520 | Edits applied: 30/32 | Gaps documented: 2"),
  d(268, "pdf-report",    "drafting", 75, "Applying PDF layout, page breaks, and table of contents…"),
  f(270, RB, RBN, "output",    "Audit trail PDF compiled. Timestamped log of every agent action, scan, decision, edit, and verification. 23 pages. Complete for compliance review.", "Audit trail: 23 pages | Timestamped: ✓ | Every decision logged: ✓"),
  d(272, "pdf-report",    "ready", 100),
  f(275, RB, RBN, "output",    "PDF report compiled. 14 pages. Cover page, executive summary, full audit walkthrough (8 sections), entity gap analysis, technical findings, 30/60/90-day plan. Table of contents included."),
  as(276, RB, "done"),
  m(274, { scansRun: 8, pagesAnalyzed: 47, equivalentHumanMin: 680, costSaved: 845.88, runCost: 0.412 }),
  m(278, { scansRun: 8, pagesAnalyzed: 47, editsProposed: 32, editsAccepted: 30, entitiesAdded: 12, entitiesTarget: 14, linksAdded: 3, linksTarget: 3, equivalentHumanMin: 680, costSaved: 845.88, runCost: 0.412 }),
];

// ─── Recipe #1 Script ─────────────────────────────────────────────────────────

const R1_REPORT: RecipeReport = {
  reportType: "recovery",
  title: "SEO Recovery Audit — /solutions/bfsi",
  subtitle: "Target keyword: AI compliance BFSI",
  generatedAt: "PENDING",
  executiveSummary:
    "The /solutions/bfsi page entered this workflow ranked at position 11 with a related-important (RI) score of 0.61 — meaningfully below the competitor median of 0.74 and far from the page-1 threshold for 'AI compliance BFSI'. The scan identified the root cause as entity-coverage rather than content quality: 14 of the 47 entities that consistently appear across the top-10 SERP were entirely absent from the page, with the most critical gaps being 'RBI AI guidelines', 'model risk management', 'data sovereignty', and 'AI audit trail'.\n\nOver 285 seconds, ten specialist agents executed 30 of 32 planned on-page edits: 4 H2 rewrites for entity signal, 12 entity insertions across 5 sections (including 2 net-new sections), 3 internal links from high-relevance source pages, Article schema markup, and 8 alt-text rewrites. Two proposed edits were intentionally skipped — 'SEBI AI regulations' (no natural insertion point) and 'regulatory sandbox' (would feel grafted onto existing content). Both are documented for human review.\n\nPost-edit verification confirmed an RI score of 0.82 (+0.21, +34%), placing the page above competitor consensus. Title, slug, H1, and structural invariants were preserved. Compliance scan passed at 98/100 with one low-risk marketing-language flag logged. Two off-page issues — page TTFB (847ms vs competitor avg 320ms) and the 36% word-count gap to competitor median — are flagged for engineering follow-up and Recipe #3 respectively.\n\nThis work represents an estimated 11h 20m of manual analyst time, completed in just under 5 minutes of agent time at a compute cost of $0.41, for a net efficiency of $845.47.",
  scoreSummary: {
    metric: "related_important score",
    before: 0.61,
    after: 0.82,
    competitorAvg: 0.74,
    interpretation: "Page now exceeds competitor consensus by +0.08; eligible for AI Overview citation.",
  },
  topFindings: [
    { severity: "critical", title: "14 critical entities missing from page",
      description: "The page covered only 33 of the 47 entities that appear in 5+ of the top-10 SERP results. 'RBI AI guidelines', 'model risk management', and 'AI audit trail' each appear in 9+ of 10 competitor pages and were entirely absent.",
      action: "12 of 14 missing entities inserted across H2s, body, and alt text. 2 documented as 'considered but not added'." },
    { severity: "critical", title: "Vague H2 structure with zero entity signal",
      description: "All 6 H2s were generic ('What is AI Compliance?', 'Why It Matters'…) and contained zero of the 4 critical-tier entities. Average heading entity-density score: 0.08/1.0.",
      action: "4 H2s rewritten to entity-anchored variants. Heading entity density raised to 0.79/1.0." },
    { severity: "high", title: "Page underlinked internally",
      description: "Only 2 inbound links to /solutions/bfsi from elsewhere on lyzr.ai, both from footer navigation — none from main-content paragraphs. Competitor median is 8.4 inbound links.",
      action: "3 net-new inbound links inserted from /blog/agentic-ai-future, /agenticos, and /blog/rbi-ai-guidelines, all from natural paragraph context." },
    { severity: "high", title: "No schema markup on page",
      description: "7 of 10 top competitors implement Article or WebPage JSON-LD schema; the target page had none, removing it from rich-result eligibility.",
      action: "Article JSON-LD schema injected into <head> with full required fields. Validated against schema.org/Article." },
    { severity: "medium", title: "Word count 64% below competitor median",
      description: "Pre-edit length: 847 words. Competitor median for this query: 2,340 words. Even with the +651 words added in this run, a 36% gap remains.",
      action: "Out of scope for recovery recipe. Recipe #3 (Content Expansion) recommended to close the remaining gap." },
    { severity: "medium", title: "Image alt text carried no entity signal",
      description: "All 8 page images used generic alt text ('screenshot', 'diagram') or empty alt. Image alt text is one of Google's documented entity-recognition inputs.",
      action: "All 8 alt-text values rewritten with entity-rich, WCAG-compliant descriptions. +5 net entity signals added through images alone." },
    { severity: "low", title: "Marketing language flagged for review",
      description: "Existing copy in section 5 includes 'industry-leading compliance outcomes' — classified as low-risk marketing language by the compliance agent.",
      action: "Logged in audit trail; no edit applied. Recommend human review before next publish cycle." },
    { severity: "info", title: "Page TTFB above competitive threshold",
      description: "Time-to-first-byte measured at 847ms; competitor average is 320ms. This is an off-page (server) issue that on-page optimization cannot fix.",
      action: "Flagged for engineering follow-up. Listed in the deliverables manifest's engineering-queue section." },
  ],
  entityCoverage: {
    added: ["RBI AI guidelines", "model risk management", "data sovereignty", "AI audit trail", "deterministic AI",
            "compliance automation", "on-premises deployment", "regulatory reporting", "model governance",
            "explainability requirements", "model validation framework", "third-party AI risk"],
    skipped: [
      { entity: "SEBI AI regulations", reason: "No natural insertion point in existing content; forcing insertion would degrade readability." },
      { entity: "regulatory sandbox", reason: "Existing copy discusses regulatory readiness without the sandbox concept; would feel grafted on." },
    ],
    highlyRelatedWords: ["audit trail", "compliance framework", "risk-based assessment", "supervised deployment",
                         "documented decision-making", "model lineage", "consent-aware processing"],
  },
  internalLinks: [
    { sourceUrl: "/blog/agentic-ai-future", targetUrl: "/solutions/bfsi",
      anchorText: "compliance automation for regulated industries",
      reason: "Source paragraph already discusses responsible deployment in regulated environments; link is contextually natural." },
    { sourceUrl: "/agenticos", targetUrl: "/solutions/bfsi",
      anchorText: "compliance-ready AgenticOS deployment for BFSI",
      reason: "Product-comparison section is a direct upgrade path from /agenticos to a BFSI-specific deployment story." },
    { sourceUrl: "/blog/rbi-ai-guidelines", targetUrl: "/solutions/bfsi",
      anchorText: "meeting RBI AI compliance requirements",
      reason: "Anchor text doubles as a critical entity signal; source page is the highest-relevance candidate at 0.95." },
  ],
  editsApplied: [
    { location: "Section 2 / H2 #1", original: "What is AI Compliance?",
      revised: "RBI AI Guidelines and the Case for Agentic Compliance Automation",
      rationale: "Inserts two critical entities; preserves intent; reads naturally; 60 chars (under 70-char cap)." },
    { location: "Section 3 / H2 #2", original: "Why BFSI Needs AI Compliance",
      revised: "Why BFSI Compliance Breaks Under Manual Workflows",
      rationale: "Anchors heading to a specific intent the reader has; adds 'manual workflows' as an entity signal." },
    { location: "Section 4 / H2 #3", original: "How Lyzr Helps",
      revised: "How Lyzr AgenticOS Satisfies Model Risk Management Requirements",
      rationale: "Critical entity 'model risk management' surfaces in heading position; anchor ID preserved to avoid breaking in-page links." },
    { location: "Section 1, paragraph 3, line 47", original: "…required under Indian banking regulations.",
      revised: "…required under RBI AI guidelines and the data governance frameworks established by SEBI.",
      rationale: "Replaces vague phrase with specific entities; +10 words, +2 critical entities; readability preserved." },
    { location: "Section 2, paragraph 1", original: "…consistent results across all deployments.",
      revised: "…consistent, deterministic results that satisfy model risk management requirements across all regulated deployments.",
      rationale: "Synonym substitution + entity insertion in one edit; readability score remains 91/100." },
    { location: "Section 4 (new sub-section, ~140 words)", original: "(none — net-new content)",
      revised: "Why BFSI Compliance Requires Deterministic AI Audit Trails — net-new 210-word section.",
      rationale: "Closes the 'AI audit trail' gap where no natural insertion point existed in pre-edit copy." },
    { location: "Section 7 (new sub-section, ~148 words)", original: "(none — net-new content)",
      revised: "On-Premises Deployment and Data Sovereignty for BFSI — net-new section closing the deployment-narrative gap.",
      rationale: "Required by 9/10 competitors; addresses 'on-premises deployment' + 'data sovereignty' entity gap together." },
  ],
  recommendations: {
    critical: [],
    high: [
      "Run Recipe #3 (Content Expansion) within 30 days to close the remaining 842-word gap to competitor median.",
      "Engineering: address LCP (3.8s) and TTFB (847ms) — both flagged in deliverables manifest. Cannot be fixed on-page.",
    ],
    medium: [
      "Schedule a 60-day re-audit of /solutions/bfsi to verify ranking trajectory and catch any SERP regressions.",
      "Refresh top 5 supporting cluster pages with the same recipe to reinforce topical authority.",
      "Add internal links from 2-3 newer blog posts as they're published to maintain inbound-link momentum.",
    ],
    quickWins: [
      "Review the 'industry-leading compliance outcomes' marketing claim flagged in section 5 before the next publish cycle.",
      "Confirm the 99.9% compliance claim on line 178 has a cited source — currently flagged for legal queue.",
    ],
  },
  thirtySixtyNinetyPlan: {
    thirtyDays: "Re-publish the optimized /solutions/bfsi page and monitor ranking + impressions in GSC daily for the first 14 days. Queue 2 supporting blog posts (one on RBI AI guidelines, one on model risk management under SR 11-7) targeting cluster keywords that will internal-link toward the target page. Engineering ticket for LCP / TTFB fixes filed and groomed.",
    sixtyDays: "Refresh the top 5 BFSI-cluster blog posts using Recipe #6 (Light Refresh) to maintain freshness signal and reinforce internal linking. Run Recipe #3 (Content Expansion) on /solutions/bfsi to close the remaining word-count gap to competitor median — projected RI lift of +0.04 to +0.07.",
    ninetyDays: "Re-audit /solutions/bfsi with the full Recipe #1 pass. Evaluate whether the page has reached page-1 stability. If not, consider Recipe #2 (Site-Wide Internal Linking) to strengthen domain-level authority signals into the BFSI cluster, and review backlink acquisition opportunities for cluster-level support.",
  },
  meta: {
    targetUrl: "/solutions/bfsi",
    targetKeyword: "AI compliance BFSI",
    recipeName: "Recipe #1 — Recover Stuck Page",
    runDurationSeconds: 285,
    equivalentHumanHours: 11.33,
    netSavingsUsd: 845.47,
  },
};

export const RECIPE_1_SCRIPT: ChoreographyScript = {
  scriptId: "recipe-1",
  recipeName: "Recipe #1 — Recover Stuck Page",
  recipeNumber: 1,
  targetUrl: "/solutions/bfsi",
  targetKeyword: "AI compliance BFSI",
  totalDurationSec: 285,
  agents: R1_AGENTS,
  deliverables: R1_DELIVERABLES,
  timeline: R1_TIMELINE,
  finalSummary: "Recipe #1 complete. RI score: 0.61 → 0.82 (+0.21). 12 entities added. 3 H2s rewritten. 3 internal links inserted. Article schema added. 30 of 32 planned edits applied. Compliance: 98/100. Equivalent human time: 11h 20m. Cost saved: $845.47. Next: Recipe #3 (Content Expansion) to close remaining 842-word gap.",
  report: R1_REPORT,
};

// ─── Recipe #6 Agents ─────────────────────────────────────────────────────────

const R6_AGENTS: ChoreographyAgent[] = [
  {
    id: "page-reader",
    name: "Page Reader",
    role: "Parses the target page and extracts current state",
    skills: ["dom-parser", "entity-tagger", "heading-extractor", "stale-stat-detector"],
  },
  {
    id: "entity-gap",
    name: "Entity Gap Analyzer",
    role: "Identifies missing entities against competitor consensus",
    skills: ["entity-importance-scorer", "frequency-cross-referencer", "gap-ranker"],
  },
  {
    id: "content-refresh",
    name: "Content Refresh",
    role: "Updates stale stats and inserts missing entities naturally",
    skills: ["stat-updater", "entity-placement-evaluator", "sentence-rewriter", "readability-preserver"],
  },
  {
    id: "scoring-engine",
    name: "Scoring Engine",
    role: "Computes relevance scores and verifies improvements",
    skills: ["ri-score-calculator", "entity-delta-counter", "compliance-scanner"],
  },
  {
    id: "report-builder",
    name: "Report Builder",
    role: "Assembles all deliverables with full audit trail",
    skills: ["html-report-renderer", "manifest-compiler", "exec-summary-writer"],
  },
];

const R6_DELIVERABLES: ChoreographyDeliverable[] = [
  { id: "exec-manifest", name: "Execution Manifest JSON", ext: "json", contentFn: "manifest"     },
  { id: "html-report",   name: "HTML Refresh Report",    ext: "html", contentFn: "html-report"  },
  { id: "before-after",  name: "Before/After Comparison", ext: "html", contentFn: "before-after" },
  { id: "exec-summary",  name: "Executive Summary",      ext: "txt",  contentFn: "exec-summary" },
];

const R6_REPORT: RecipeReport = {
  reportType: "light-refresh",
  title: "SEO Light Refresh — /blog/agentic-ai-future",
  subtitle: "Target keyword: agentic AI enterprise",
  generatedAt: "PENDING",
  executiveSummary:
    "The /blog/agentic-ai-future post entered this workflow already healthy — 2,100 words, 38 entities, RI score 0.71 — sitting just under the competitor median (0.74) for 'agentic AI enterprise'. A light-touch scan identified two stale 2024 statistics that the freshness algorithm penalizes and three secondary entities ('multi-agent orchestration', 'autonomous agents', 'AI safety') that competitor pages have started reinforcing in the last two quarters.\n\nFive agents completed the refresh in 135 seconds: stale statistics replaced with verifiable 2025 sources (McKinsey, Gartner), three entities inserted naturally (one synonym substitution, one supporting mention, one contextual addition), and the existing post structure preserved entirely — no H2 rewrites, no new sections, no schema changes. All 7 proposed edits were accepted; nothing was skipped.\n\nPost-edit verification confirmed an RI score of 0.79 (+0.08, +11%), bringing the page to parity with competitor consensus. Compliance scan passed at 100/100 with zero flags. Human-text scan averaged 91/100 across the refreshed sections.\n\nThis is the cheapest, lowest-risk recipe in the catalog — designed for monthly maintenance on already-ranking content. Runtime $0.08, equivalent human time 2h, net efficiency $97.92.",
  scoreSummary: {
    metric: "related_important score",
    before: 0.71,
    after: 0.79,
    competitorAvg: 0.74,
    interpretation: "Page now meets competitor consensus; maintenance pass successful.",
  },
  topFindings: [
    { severity: "high", title: "Two stale 2024 statistics on page",
      description: "The intro paragraph cited '85% of enterprises will deploy AI by 2024' (Gartner forecast) and '40% of enterprise apps will embed AI by 2024' (Gartner forecast). Both are now superseded by 2025 actuals.",
      action: "Both statistics replaced with current 2025 figures from McKinsey (92% Fortune 1000 running AI) and Gartner (65% enterprise apps already embed AI). Sources cited inline." },
    { severity: "medium", title: "Three secondary entities under-represented",
      description: "Competitor pages have begun reinforcing 'multi-agent orchestration', 'autonomous agents', and 'AI safety' in the last 90 days. The target page mentioned related concepts but not the canonical phrases.",
      action: "All 3 entities inserted naturally — one as a direct addition to paragraph 3, one as synonym substitution in paragraph 5, one as supporting mention in the closing section." },
    { severity: "low", title: "Word count slightly below median",
      description: "Pre-edit: 2,100 words; competitor median: 2,340 words. The 240-word gap is small enough that light refresh strategy is appropriate — full Recipe #3 would over-engineer a healthy page.",
      action: "+27 words added via the entity insertions. No structural expansion attempted." },
    { severity: "info", title: "Structure and headings preserved",
      description: "Pre-edit structure (4 H2s, 8 H3s) already showed good entity signal coverage. No heading rewrites recommended.",
      action: "Confirmed and preserved. Slug, title, H1, and canonical tag unchanged." },
    { severity: "info", title: "Internal linking already adequate",
      description: "Page has 6 healthy inbound links from main content of related cluster pages. No link gap identified.",
      action: "No action taken. Linking re-verified during scoring pass." },
  ],
  entityCoverage: {
    added: ["multi-agent orchestration", "autonomous agents", "AI safety"],
    skipped: [],
    highlyRelatedWords: ["agentic workflows", "supervised execution", "tool-use planning", "self-correction loops"],
  },
  editsApplied: [
    { location: "Section 1, paragraph 2 (statistics block)",
      original: "Gartner predicts 85% of enterprises will deploy AI by 2024.",
      revised: "McKinsey (2025) reports 92% of Fortune 1000 companies are actively running AI workloads in production.",
      rationale: "Replaces stale 2024 forecast with current 2025 actuals. Source verified." },
    { location: "Section 1, paragraph 3 (statistics block)",
      original: "Gartner forecasts 40% of enterprise applications will embed AI by 2024.",
      revised: "Gartner (2025) now reports 65% of enterprise applications already embed AI capabilities.",
      rationale: "Replaces stale 2024 forecast with current 2025 actuals; same source for narrative consistency." },
    { location: "Section 2, paragraph 3", original: "…enabling complex agentic workflows.",
      revised: "…enabling complex agentic workflows through multi-agent orchestration.",
      rationale: "Natural addition of canonical entity phrase; surrounding context already discusses orchestration in different words." },
    { location: "Section 3, paragraph 5", original: "…modern AI systems take action without human prompting.",
      revised: "…modern autonomous agents take action without continuous human prompting.",
      rationale: "Synonym substitution — 'AI systems' → 'autonomous agents'. Entity-richer without changing meaning." },
    { location: "Closing section, paragraph 1", original: "(supporting sentence added)",
      revised: "Responsible deployment requires both governance and AI safety considerations from day one.",
      rationale: "Brief supporting mention of 'AI safety' — secondary entity, supporting tier. Single sentence, low intrusion." },
  ],
  recommendations: {
    critical: [],
    high: [],
    medium: [
      "Re-run Recipe #6 on this page in 90 days to catch any new stale statistics or emerging entity shifts.",
      "Run Recipe #4 (Internal Links) on the broader agentic-AI cluster to strengthen authority into this post.",
    ],
    quickWins: [
      "Use the same Light Refresh recipe on the next 3 highest-traffic blog posts in the cluster (estimated 6-9 hours of work, ~$300 saved).",
    ],
  },
  thirtySixtyNinetyPlan: {
    thirtyDays: "Monitor SERP position daily. Expect small ranking improvement (1-3 positions) as freshness signal propagates. No new work needed on this page.",
    sixtyDays: "Run Recipe #4 (Internal Links) across the agentic-AI blog cluster. Three other cluster posts could benefit from the same Light Refresh — schedule sequentially.",
    ninetyDays: "Re-run Recipe #6 on this page. If competitor median has shifted by more than +0.05 RI in the meantime, consider running Recipe #1 (full Recovery) instead.",
  },
  meta: {
    targetUrl: "/blog/agentic-ai-future",
    targetKeyword: "agentic AI enterprise",
    recipeName: "Recipe #6 — Light Content Refresh",
    runDurationSeconds: 135,
    equivalentHumanHours: 3.33,
    netSavingsUsd: 97.92,
  },
};

export const RECIPE_6_SCRIPT: ChoreographyScript = {
  scriptId: "recipe-6",
  recipeName: "Recipe #6 — Light Content Refresh",
  recipeNumber: 6,
  targetUrl: "/blog/agentic-ai-future",
  targetKeyword: "agentic AI enterprise",
  totalDurationSec: 135,
  agents: R6_AGENTS,
  deliverables: R6_DELIVERABLES,
  finalSummary: "Recipe #6 complete. RI score: 0.71 → 0.79 (+0.08). 3 entities added. 2 stale stats updated. 2 internal links activated. Compliance: 100/100. Next: Recipe #4 (Internal Links).",
  report: R6_REPORT,
  timeline: [
    as(0,  PR, "working", "Fetching /blog/agentic-ai-future and parsing content"),
    f( 0,  PR, PRN, "discovery", "Fetching /blog/agentic-ai-future. Starting light-touch refresh scan."),
    f( 3,  PR, PRN, "discovery", "Page fetched: 2,100 words. 4 H2s, 8 H3s. 2 stale statistics detected — references to 2024 data now superseded.", "Stale stats: 2 | Word count: 2,100 | Entities: 38"),
    as(5,  EG, "working", "Running quick entity gap check for 'agentic AI enterprise'"),
    f( 6,  PR, PRN, "discovery", "Entity inventory: 38 entities. Competitor median: 41. Gap: 3 entities. Light-touch refresh appropriate.", "Entity gap: 3 | Competitor median: 41"),
    m( 7,  { scansRun: 1, pagesAnalyzed: 2, runCost: 0.006 }),
    f( 9,  EG, EGN, "discovery", "3 gap entities identified: 'multi-agent orchestration' (0.77), 'autonomous agents' (0.71), 'AI safety' (0.58)."),
    f(11,  PR, PRN, "warning",   "Stale stat 1: '85% of enterprises will deploy AI by 2024' — now superseded. McKinsey 2025 reports 92% of Fortune 1000 are running AI.", "Before: '85% by 2024' | Replacement: 'McKinsey 2025: 92% Fortune 1000'"),
    f(13,  PR, PRN, "warning",   "Stale stat 2: 'Gartner predicts 40% of enterprise apps will embed AI by 2024'. Gartner 2025 now reports 65% already have embedded AI.", "Before: 'Gartner 40% by 2024' | Replacement: 'Gartner 2025: 65% embedded'"),
    as(14, PR, "done"),
    f(15,  EG, EGN, "decision",  "Light refresh confirmed: 3 entities, 2 stat updates. No new sections required. Proceeding to Content Refresh."),
    as(16, EG, "done"),
    as(17, CR, "working", "Updating stale statistics and inserting 3 entities"),
    d(18,  "exec-manifest", "drafting", 30),
    f(19,  CR, CRN, "edit",      "Stat update 1: '85% of enterprises will deploy AI by 2024' → 'McKinsey (2025): 92% of Fortune 1000 companies are actively running AI workloads.'", "Before: 85%/2024 | After: McKinsey 2025 92% | Source: verified"),
    m(20,  { scansRun: 2, pagesAnalyzed: 8, editsProposed: 3, runCost: 0.018 }),
    f(23,  CR, CRN, "edit",      "Stat update 2: Gartner 40% prediction replaced with 2025 actuals — 65% of enterprise applications now embed AI capabilities.", "Before: Gartner 40% | After: 65% embedded (2025)"),
    f(26,  CR, CRN, "edit",      "Inserting 'multi-agent orchestration' at para 3. Natural placement found alongside existing 'agentic workflows' mention.", "Entity: multi-agent orchestration | Placement: para 3 | Natural fit: ✓"),
    m(28,  { editsProposed: 5, editsAccepted: 4, entitiesAdded: 1, equivalentHumanMin: 30, runCost: 0.031 }),
    f(31,  CR, CRN, "edit",      "Inserting 'autonomous agents' at para 5. Substituting vague 'AI systems' — entity-richer without changing meaning.", "Entity: autonomous agents | Type: synonym-substitute"),
    f(34,  CR, CRN, "decision",  "'AI safety' — low-frequency entity (0.58). Inserting a brief supporting mention in the closing section only."),
    f(36,  CR, CRN, "edit",      "'AI safety' inserted in closing para as supporting mention. 1 sentence added. Human-text score: 91/100.", "Entity: AI safety | Type: supporting mention"),
    d(37,  "exec-manifest", "ready", 100),
    m(38,  { editsProposed: 7, editsAccepted: 7, entitiesAdded: 3, equivalentHumanMin: 60 }),
    f(40,  CR, CRN, "output",    "Light refresh complete. Word count: 2,100 → 2,127 (+27). Entities: 38 → 41. Stats updated: 2. All 7 edits accepted.", "Words: +27 | Entities: +3 | Stats updated: 2 | Acceptance: 7/7"),
    as(42, CR, "done"),
    as(43, SE, "working", "Running re-scan and scoring verification"),
    f(44,  SE, SEN, "discovery", "Re-scan initiated. Submitting updated snapshot for related_important re-scoring."),
    as(46, SE, "working", "Re-scan in progress…", 30),
    m(47,  { scansRun: 3, pagesAnalyzed: 14, runCost: 0.048 }),
    as(56, SE, "working", "Re-scan in progress…", 70),
    f(58,  SE, SEN, "verification", "Entity delta confirmed: 38 → 41 entities (+3). Stat freshness improved — reduced stale-content penalty."),
    as(63, SE, "working", "Re-scan complete. Computing score."),
    f(65,  SE, SEN, "verification", "After score: 0.79 (was 0.71). Delta: +0.08. Recipe #6 target: +0.06 minimum. Pass.", "Before: 0.71 | After: 0.79 | Delta: +0.08 | Target: +0.06 ✓"),
    m(66,  { scansRun: 4, pagesAnalyzed: 18, equivalentHumanMin: 120, costSaved: 68.00, runCost: 0.064 }),
    f(68,  SE, SEN, "verification", "Compliance check: PASS (100/100). No brand, legal, or PII issues. All stat sources verifiable."),
    as(70, SE, "done"),
    as(71, RB, "working", "Assembling refresh report — 8 sections"),
    f(72,  RB, RBN, "discovery", "Compiling 4 deliverables: HTML refresh report, Execution Manifest, Before/After comparison, Executive Summary."),
    d(73,  "html-report",  "drafting", 20, "Drafting Section 1 of 8 — Overview"),
    d(80,  "html-report",  "drafting", 40, "Drafting Section 2 of 8 — Entity Changes"),
    d(83,  "before-after",  "drafting", 60),
    d(87,  "html-report",  "drafting", 60, "Drafting Section 4 of 8 — Score Delta"),
    d(89,  "before-after",  "ready", 100),
    d(93,  "html-report",  "drafting", 80, "Drafting Section 6 of 8 — Next Steps"),
    m(95,  { equivalentHumanMin: 180, costSaved: 98.00, runCost: 0.078 }),
    d(98,  "exec-summary",  "drafting", 70),
    d(103, "html-report",  "ready", 100),
    d(106, "exec-summary",  "ready", 100),
    f(108, RB, RBN, "output",    "All 4 deliverables ready. Refresh complete.", "Deliverables: 4/4 ✓ | Score: 0.71→0.79 | Net savings: $97.92"),
    as(110, RB, "done"),
    m(112, { scansRun: 4, pagesAnalyzed: 18, editsProposed: 7, editsAccepted: 7, entitiesAdded: 3, entitiesTarget: 3, equivalentHumanMin: 200, costSaved: 98.00, runCost: 0.081 }),
  ],
};

// ─── Script registry ──────────────────────────────────────────────────────────

export const CHOREOGRAPHY_SCRIPTS: Record<string, ChoreographyScript> = {
  "recipe-1": RECIPE_1_SCRIPT,
  "recipe-6": RECIPE_6_SCRIPT,
};
