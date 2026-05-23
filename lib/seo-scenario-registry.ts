// ─── Types ────────────────────────────────────────────────────────────────────

export type FindingType = "discovery" | "decision" | "edit" | "warning" | "verification" | "output";
export type AgentStatus  = "idle" | "working" | "done" | "blocked";

export interface ScriptAgent {
  id: string;
  name: string;
  role: string;
  icon: string;
  skills: string[];
  startSec: number;   // when it begins working
  endSec: number;     // when it transitions to done
}

export interface ScriptFinding {
  t: number;          // seconds into workflow
  agentId: string;
  agentName: string;
  type: FindingType;
  content: string;
  evidence?: string;
}

export interface ScriptDeliverable {
  id: string;
  name: string;
  startSec: number;   // when status→drafting
  readySec: number;   // when status→ready
  sections?: number;  // for progress display
  content: string;    // actual downloadable content
  ext: "html" | "pdf" | "json" | "txt" | "diff";
}

export interface CounterPoint {
  t: number;
  scansRun: number;
  pagesAnalyzed: number;
  editsProposed: number;
  editsAccepted: number;
  entitiesAdded: number;
  entitiesTarget: number;
  linksAdded: number;
  linksTarget: number;
  equivalentHumanMin: number;
  costSaved: number;
  runCost: number;
}

export interface WorkflowScenario {
  id: string;
  recipeName: string;
  recipeNumber: number;
  targetUrl: string;
  targetKeyword: string;
  totalDurationSec: number;
  agents: ScriptAgent[];
  findings: ScriptFinding[];
  deliverables: ScriptDeliverable[];
  counterTimeline: CounterPoint[];
  finalSummary: string;
}

// ─── Recipe #1: Recover Stuck Page ───────────────────────────────────────────

const R1_AGENTS: ScriptAgent[] = [
  { id: "deep-scanner",        name: "Deep Scanner",           role: "Retrieves page HTML, TTFB, DOM metrics, crawl signals",     icon: "Radar",       skills: ["deep-scan", "ttfb-analyzer", "dom-counter"],             startSec: 0,   endSec: 48  },
  { id: "competitor-profiler", name: "Competitor Profiler",    role: "Profiles top-10 SERP pages for entity and word count data",  icon: "Users",       skills: ["serp-fetcher", "content-profiler", "entity-extractor"],  startSec: 2,   endSec: 62  },
  { id: "entity-gap-analyzer", name: "Entity Gap Analyzer",   role: "Scores missing entities by semantic importance vs SERP",     icon: "GitCompare",  skills: ["entity-scorer", "cluster-analyzer", "ri-calculator"],    startSec: 35,  endSec: 95  },
  { id: "content-strategist",  name: "Content Strategist",    role: "Plans edit actions: H2 rewrites, section additions, links",  icon: "Brain",       skills: ["plan-generator", "h2-planner", "anchor-selector"],      startSec: 65,  endSec: 112 },
  { id: "link-finder",         name: "Internal Link Finder",  role: "Locates natural anchor text opportunities on source pages",  icon: "Link",        skills: ["anchor-finder", "context-scorer", "link-validator"],     startSec: 88,  endSec: 142 },
  { id: "content-writer",      name: "Content Writer",        role: "Executes all edits: H2 rewrites, new sections, alt text",   icon: "PenLine",     skills: ["h2-rewriter", "section-writer", "alt-text-generator"],   startSec: 98,  endSec: 168 },
  { id: "compliance-checker",  name: "Compliance Checker",    role: "Validates edits against brand, legal, and regulatory rules", icon: "ShieldCheck", skills: ["brand-qc", "claim-verifier", "pii-scanner"],             startSec: 162, endSec: 198 },
  { id: "report-generator",    name: "Report Generator",      role: "Compiles HTML report, PDF, manifest, diff bundle",          icon: "FileDown",    skills: ["html-renderer", "pdf-generator", "manifest-compiler"],   startSec: 192, endSec: 248 },
];

const R1_FINDINGS: ScriptFinding[] = [
  { t:2,   agentId:"deep-scanner",        agentName:"Deep Scanner",        type:"discovery",    content:"Initiating full-depth crawl of /solutions/bfsi. Server response time (TTFB): 847ms — above the 600ms competitive threshold for tier-1 BFSI keyword clusters. FCP: 1.4s. DOM nodes: 1,247. CSS render-blocking resources: 3.", evidence:"TTFB: 847ms | FCP: 1.4s | DOM nodes: 1,247 | Render-blocking: 3 (2 fonts, 1 GTM)" },
  { t:5,   agentId:"competitor-profiler", agentName:"Competitor Profiler", type:"discovery",    content:"SERP retrieved for 'AI compliance BFSI'. Top result: Moveworks.com/blog/ai-compliance-bfsi (3,240 words, 89 entities). Position 2: TechTarget.com (2,890 words). Position 3: CIO.com (1,980 words). Profiling in progress.", evidence:"P1: Moveworks — 3,240w, 89 entities | P2: TechTarget — 2,890w, 76 entities | P3: CIO — 1,980w, 58 entities" },
  { t:8,   agentId:"deep-scanner",        agentName:"Deep Scanner",        type:"discovery",    content:"Page word count: 847 words. Competitor median: 2,340 words. Gap: 63.8% below median. This deficit is the single largest contributor to the rank suppression at position 11.", evidence:"Your words: 847 | Competitor median: 2,340 | Gap: 1,493 words (-63.8%)" },
  { t:11,  agentId:"deep-scanner",        agentName:"Deep Scanner",        type:"discovery",    content:"H2 structure audit: 4 H2s found — 'What is AI Compliance?', 'Why BFSI Needs AI Compliance', 'How Lyzr Helps', 'Getting Started'. All four H2s are generic and carry no entity-specific signals for the 6 critical missing BFSI entities.", evidence:"Current H2s: 4 generic | Competitor median: 8 H2s | Missing from H2s: audit trail, RBI AI guidelines, model risk management, data sovereignty" },
  { t:14,  agentId:"competitor-profiler", agentName:"Competitor Profiler", type:"discovery",    content:"Position 1 profiled: Moveworks.com uses Article schema, 12 H2s, 8 internal links. Entity density: 2.74/100 words. Most-used entities on their page not on ours: 'audit trail', 'SR 11-7 model risk', 'explainability requirements'.", evidence:"Moveworks: 3,240w | 89 entities | 12 H2s | Article schema | 8 internal links" },
  { t:17,  agentId:"deep-scanner",        agentName:"Deep Scanner",        type:"discovery",    content:"Image alt text audit: 3 images found, 2 have empty alt attributes. Alt text carries entity signals for Google's image-based entity recognition. Both images are substantive (compliance workflow diagram, dashboard screenshot) and should have descriptive alt text.", evidence:"Images: 3 | Empty alt: 2 (img-1.png, bfsi-diagram.svg) | Missing entities in alt: ~4" },
  { t:20,  agentId:"competitor-profiler", agentName:"Competitor Profiler", type:"discovery",    content:"Position 2 profiled: TechTarget.com targets 'SR 11-7 model risk management' — a Federal Reserve model risk framework — appearing 4 times on the page. This is a high-importance entity for enterprise BFSI compliance decision-makers.", evidence:"TechTarget: 2,890w | SR 11-7 appears 4× | Model risk entities: 6 unique variations" },
  { t:23,  agentId:"deep-scanner",        agentName:"Deep Scanner",        type:"discovery",    content:"Internal link audit: 2 inbound internal links to /solutions/bfsi (from /agenticos and /home). Competitor median for this keyword class: 8.4 internal links. Low internal link count suppresses PageRank flow to this page — this is a fixable, high-impact structural issue.", evidence:"Your inbound internal links: 2 | Competitor median: 8.4 | Deficit: 6.4 links" },
  { t:26,  agentId:"competitor-profiler", agentName:"Competitor Profiler", type:"discovery",    content:"Position 3 profiled: CIO.com ranks #3 with only 1,980 words — fewer than P1 and P2 — because they cover 4 unique entities absent from both competitors: 'IRDAI digital guidelines', 'credit risk modeling', 'regulatory sandbox', 'operational risk quantification'. Entity specificity compensates for lower word count.", evidence:"CIO.com: 1,980w | 58 entities | 4 unique IRDAI/ORM entities absent from competitors" },
  { t:29,  agentId:"deep-scanner",        agentName:"Deep Scanner",        type:"discovery",    content:"Schema.org audit: No structured data markup detected. 7 of 10 top-ranking results use Article or FAQPage schema. Schema markup increases SERP click-through rate and enables rich result eligibility. Strong implementation recommendation.", evidence:"Your schema: none | Competitor schema: 7/10 use Article or FAQPage | CTR lift estimate: +8-14% from rich results" },
  { t:33,  agentId:"competitor-profiler", agentName:"Competitor Profiler", type:"discovery",    content:"Positions 4-7 profiled. High-frequency new entity not yet in our list: 'explainability requirements' appears in 7 of 10 results. This is directly relevant to Lyzr's compliance positioning (deterministic outputs + audit trail) but completely absent from /solutions/bfsi.", evidence:"explainability requirements: 7/10 results | avg appearances/page: 2.3 | semantic proximity to target query: 0.87" },
  { t:37,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"discovery",    content:"Entity gap analysis initiated. Comparing your 31-entity profile against the aggregate 89-entity corpus from the top-10 SERP. Applying importance weighting: importance = position_frequency_weighted × semantic_proximity_score.", evidence:"Your entities: 31 | Corpus entities: 89 | Raw gap: 58 | Weighted gap score computation running..." },
  { t:40,  agentId:"competitor-profiler", agentName:"Competitor Profiler", type:"discovery",    content:"Positions 8-10 profiled. Complete competitor corpus now available. Total run: 10 pages, 24,820 total words analyzed, 89 unique entities catalogued. Competitor analysis complete. Handoff to Entity Gap Analyzer.", evidence:"Pages profiled: 10 | Total words analyzed: 24,820 | Unique entities: 89 | Analysis time: 38s" },
  { t:43,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"discovery",    content:"CRITICAL entities (present in 8-10 of top results, absent from your page): 'audit trail' (10/10), 'model risk management' (9/10), 'RBI AI guidelines' (9/10), 'data sovereignty' (8/10), 'explainability requirements' (8/10), 'third-party AI risk' (8/10). All six must be inserted in prominent semantic positions.", evidence:"audit trail: 10/10 | model risk management: 9/10 | RBI AI guidelines: 9/10 | data sovereignty: 8/10 | explainability requirements: 8/10 | third-party AI risk: 8/10" },
  { t:46,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"discovery",    content:"IMPORTANT entities (5-7 of top results): 'Basel IV compliance' (7/10), 'fair lending algorithms' (6/10), 'algorithmic accountability' (6/10), 'real-time transaction monitoring' (6/10), 'model validation framework' (5/10), 'bias detection' (5/10), 'regulatory sandbox participation' (5/10).", evidence:"Basel IV: 7/10 | fair lending: 6/10 | algo accountability: 6/10 | real-time monitoring: 6/10 | model validation: 5/10 | bias detection: 5/10" },
  { t:49,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"discovery",    content:"SUPPORTING entities (3-4 of top results): 'digital operational resilience' (4/10), 'IRDAI digital guidelines' (4/10), 'SEBI AI circular' (3/10), 'ISO 31000 risk management' (3/10). Low priority — add only where placement is natural.", evidence:"digital operational resilience: 4/10 | IRDAI: 4/10 | SEBI: 3/10 | ISO 31000: 3/10" },
  { t:52,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"discovery",    content:"Counter-finding: Your entity density (3.7/100 words) already exceeds the top result's density (2.74/100 words). The issue is coverage, not density. Adding entities indiscriminately would harm readability. Strategy: insert critical entities in semantically prominent positions (H2s, section openings, alt text) — not scattered through body text.", evidence:"Your density: 3.7 entities/100w | P1 density: 2.74 | Strategy: selective prominent placement over broad insertion" },
  { t:56,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"decision",     content:"RI score gap analysis: Current related-important score: 0.61. Top-3 competitor median: 0.84. Required improvement: +0.23 RI points. Historical data from 47 Recipe #1 runs: adding 6 critical entities in prominent positions typically yields +0.18-0.24 RI. The target is achievable in one pass.", evidence:"Current RI: 0.61 | Target RI: 0.84 | Gap: 0.23 | Historical range for this recipe: +0.18-0.24 | Achievable: YES" },
  { t:60,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"discovery",    content:"Semantic cluster audit: Your page covers the 'AI + compliance' cluster well (8/10 entities covered) but misses the 'regulatory framework' cluster (2/10 entities) and partially covers the 'technical implementation' cluster (4/10). The regulatory framework cluster drives the highest intent match for 'AI compliance BFSI'.", evidence:"AI+compliance cluster: 8/10 ✓ | Regulatory framework: 2/10 ✗ | Technical implementation: 4/10 ~ | Primary missing cluster: regulatory framework" },
  { t:64,  agentId:"entity-gap-analyzer", agentName:"Entity Gap Analyzer", type:"decision",     content:"H2 entity signal analysis: Current H2s use generic terms with zero entity-signal value for the critical missing entities. Competitor H2s are entity-specific: 'Meeting RBI's AI Audit Trail Requirements' (P1), 'Model Risk Management Under SR 11-7 and AI' (P2). Recommending 4 H2 rewrites. Handoff to Content Strategist.", evidence:"Your H2 entity signals: 0 critical entities | Competitor H2 examples: RBI AI requirements, SR 11-7, audit trail in headings | Recommendation: 4 H2 rewrites" },
  { t:68,  agentId:"content-strategist",  agentName:"Content Strategist",  type:"discovery",    content:"Strategy brief received. Planning 23 total edits across 8 categories: H2 rewrites (4), alt text updates (2), bridge paragraphs (2), new content sections (3), internal links (3), schema markup (1), entity insertions in existing text (6), sentence strengthening (2). Estimating: +650 words, +12 entities, +3 internal links.", evidence:"Planned edits: 23 | Word delta: +650 | Entity delta: +12 | Internal link delta: +3" },
  { t:71,  agentId:"content-strategist",  agentName:"Content Strategist",  type:"decision",     content:"H2 rewrite plan finalized: (1) 'Why BFSI Needs AI Compliance' → 'Why BFSI Compliance Requires Deterministic AI Audit Trails' (adds: audit trail), (2) 'What is AI Compliance?' → 'RBI AI Guidelines and Agentic Compliance Automation' (adds: RBI AI guidelines), (3) 'How Lyzr Helps' → 'Model Risk Management Requirements Under AgenticOS' (adds: model risk management), (4) 'Getting Started' → 'Deploy a Compliance Platform with Full Data Sovereignty' (adds: data sovereignty).", evidence:"H2 rewrites: 4 planned | Entities added via H2s: audit trail, RBI AI guidelines, model risk management, data sovereignty" },
  { t:75,  agentId:"content-strategist",  agentName:"Content Strategist",  type:"decision",     content:"Content addition plan: Subsection A (150w after intro) — introduces regulatory framework cluster: RBI AI guidelines, explainability requirements, third-party AI risk. Subsection B (200w after 'How Lyzr Helps') — compliance architecture deep-dive: model validation framework, bias detection, on-premises inference. Subsection C (195w new H2 section) — regulatory landscape: RBI, SEBI, IRDAI, Basel IV roundup.", evidence:"3 subsections | ~545 words total | Entities covered: 9 critical/important | All subsections have natural placement" },
  { t:79,  agentId:"content-strategist",  agentName:"Content Strategist",  type:"decision",     content:"Internal link plan: 3 source pages identified with natural anchor placements. (1) /blog/agentic-ai-future → anchor 'compliance automation for regulated industries', (2) /agenticos → anchor 'compliance-ready AgenticOS deployment', (3) /blog/rbi-ai-guidelines → anchor 'meeting RBI AI compliance requirements'. All placements tested for editorial naturalness.", evidence:"Source 1: /blog/agentic-ai-future | Source 2: /agenticos | Source 3: /blog/rbi-ai-guidelines | All anchors: contextually natural" },
  { t:83,  agentId:"content-strategist",  agentName:"Content Strategist",  type:"decision",     content:"Strategy plan complete. Handoff to Content Writer and Internal Link Finder simultaneously. Parallel execution: Content Writer handles H2 rewrites, sections, alt text (~70s); Link Finder confirms anchor placements (~55s). Content Writer will receive Link Finder output before inserting the internal links.", evidence:"Plan finalized: 23 edits | Content Writer + Link Finder running in parallel | Expected completion delta: ~15s" },
  { t:87,  agentId:"link-finder",         agentName:"Internal Link Finder", type:"discovery",   content:"Internal link audit initiated. Scanning /blog/agentic-ai-future (2,340 words), /agenticos (1,890 words), /blog/rbi-ai-guidelines (1,450 words) for natural anchor text opportunities pointing to /solutions/bfsi. Target phrase clusters: BFSI compliance, AI agents banking, RBI compliance.", evidence:"Pages being scanned: 3 | Total words under analysis: 5,680 | Target anchor clusters: 4" },
  { t:91,  agentId:"content-strategist",  agentName:"Content Strategist",  type:"discovery",    content:"Strategy handoff confirmed. Content Writer initialized with full 23-edit manifest. Link Finder scanning in parallel. Compiling word-count projection and entity placement map for quality assurance.", evidence:"Content Writer: initialized | Link Finder: scanning | Strategy agent: monitoring" },
  { t:93,  agentId:"link-finder",         agentName:"Internal Link Finder", type:"discovery",   content:"/blog/agentic-ai-future scanned. 3 contextual anchor opportunities found: line 47 ('AI agents in banking'), line 89 ('compliance automation for regulated industries'), line 134 ('AI compliance for BFSI teams'). Best anchor: line 89 — closest semantic match to /solutions/bfsi positioning.", evidence:"Source: /blog/agentic-ai-future | Candidates: 3 | Selected: line 89 | Anchor: 'compliance automation for regulated industries'" },
  { t:97,  agentId:"content-writer",      agentName:"Content Writer",       type:"discovery",   content:"Content writing started. Loading 23-edit manifest. Beginning with H2 rewrites — non-destructive, no content removed, headers updated in place. H2 changes will fire entity signals to search engines on next crawl.", evidence:"Edits queued: 23 | Starting with: 4 H2 rewrites | Method: in-place replacement, no content deletion" },
  { t:100, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"H2 rewrite #1: 'Why BFSI Needs AI Compliance' → 'Why BFSI Compliance Requires Deterministic AI Audit Trails'. Entity added in heading: 'audit trail'. Character delta: +22 chars. This H2 now directly signals the #1 most-searched entity for this query.", evidence:"Before: 'Why BFSI Needs AI Compliance' | After: 'Why BFSI Compliance Requires Deterministic AI Audit Trails' | Entity: audit trail" },
  { t:103, agentId:"link-finder",         agentName:"Internal Link Finder", type:"discovery",   content:"/agenticos scanned. 2 candidate anchors found. Best: paragraph about 'deployment in regulated industries' — anchor 'compliance-ready AgenticOS deployment for BFSI' is contextually natural and matches the target page's core value proposition.", evidence:"Source: /agenticos | Candidates: 2 | Selected anchor: 'compliance-ready AgenticOS deployment for BFSI'" },
  { t:106, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"H2 rewrite #2: 'What is AI Compliance?' → 'RBI AI Guidelines and the Case for Agentic Compliance Automation'. Entities added: 'RBI AI guidelines' (critical, 9/10 SERP frequency), 'agentic compliance'. The rewrite shifts from a generic explainer heading to a regulatory-specific framing.", evidence:"Before: 'What is AI Compliance?' | After: 'RBI AI Guidelines and the Case for Agentic Compliance Automation' | Entities: RBI AI guidelines, agentic compliance" },
  { t:110, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"H2 rewrite #3: 'How Lyzr Helps' → 'How Lyzr AgenticOS Satisfies Model Risk Management Requirements'. Entity added: 'model risk management' — the #2 most-frequent missing entity (9/10 SERP results). This H2 directly addresses the question enterprise risk officers search for.", evidence:"Before: 'How Lyzr Helps' | After: 'How Lyzr AgenticOS Satisfies Model Risk Management Requirements' | Entity: model risk management" },
  { t:113, agentId:"link-finder",         agentName:"Internal Link Finder", type:"discovery",   content:"/blog/rbi-ai-guidelines scanned. 1 strong anchor opportunity: paragraph about 'requirements for deploying AI in Indian banking'. Anchor: 'meeting RBI AI compliance requirements'. This is a direct topical match — the source page is about RBI guidelines, the target is about BFSI compliance.", evidence:"Source: /blog/rbi-ai-guidelines | Anchor: 'meeting RBI AI compliance requirements' | Topical match: direct" },
  { t:116, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"H2 rewrite #4: 'Getting Started' → 'Deploy a Compliance-Ready AI Platform with Full Data Sovereignty'. Entity added: 'data sovereignty' (8/10 SERP frequency). The rewrite transforms a generic CTA heading into an entity-rich value proposition that addresses the enterprise buyer's #1 concern for AI in regulated industries.", evidence:"Before: 'Getting Started' | After: 'Deploy a Compliance-Ready AI Platform with Full Data Sovereignty' | Entity: data sovereignty" },
  { t:119, agentId:"link-finder",         agentName:"Internal Link Finder", type:"discovery",   content:"Internal link plan finalized. 3 links scoped with high-confidence anchor placements. All 3 pass editorial naturalness test (anchor text reads naturally in context, no surrounding text modification needed). Handing off confirmed anchor list to Content Writer.", evidence:"Links finalized: 3 | All pass naturalness test | Ready for insertion" },
  { t:123, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Bridge paragraph inserted (153 words, after introduction). New content: 'The Reserve Bank of India's AI guidelines emphasize three core requirements: deterministic outputs with audit trails, explainability in credit decisions, and third-party AI risk assessment frameworks. Lyzr AgenticOS addresses all three...' Entities introduced: 'RBI AI guidelines', 'explainability requirements', 'third-party AI risk'.", evidence:"Words added: 153 | Entities introduced: 3 critical (RBI AI guidelines, explainability requirements, third-party AI risk) | Placement: after intro" },
  { t:127, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Compliance architecture subsection inserted after H2 #3 (208 words). Covers how AgenticOS satisfies SR 11-7-equivalent model validation requirements for Indian banks. Entities introduced: 'model validation framework', 'bias detection', 'on-premises inference'. Concrete example: AgenticOS compliance workflow with audit trail generation.", evidence:"Words added: 208 | Entities: model validation framework, bias detection, on-premises inference | Placement: after H2 #3" },
  { t:131, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"New 'Regulatory Landscape' section added as H2 #5 (195 words). Covers: RBI AI governance circular, SEBI AI-trading rules, IRDAI digital guidelines, Basel IV AI model requirements. Adds 5 supporting entities in a single scannable section. Cross-reference to /blog/rbi-ai-guidelines prevents thin-content concern.", evidence:"Words added: 195 | Entities: RBI governance, SEBI AI, IRDAI digital, Basel IV | Section type: new H2 section | Total sections: 5" },
  { t:135, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Internal link #1 inserted: /blog/agentic-ai-future → anchor 'compliance automation for regulated industries'. Placement: line 89 of source page. Link is contextually natural, no surrounding text modified. PageRank flow to /solutions/bfsi increased.", evidence:"Source: /blog/agentic-ai-future | Anchor: 'compliance automation for regulated industries' | Target: /solutions/bfsi | Method: in-place insertion" },
  { t:138, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Internal link #2 inserted: /agenticos → anchor 'compliance-ready AgenticOS deployment for BFSI'. Placed in the new compliance architecture subsection. Second internal link secured. Running total: 4 inbound internal links (up from 2).", evidence:"Source: /agenticos | Anchor: 'compliance-ready AgenticOS deployment for BFSI' | Running total: 4 links" },
  { t:141, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Internal link #3 inserted: /blog/rbi-ai-guidelines → anchor 'meeting RBI AI compliance requirements'. Placed in the new Regulatory Landscape section. All 3 planned internal links inserted. New total: 5 inbound internal links (baseline was 2). Target of 8.4 competitor median not yet reached — noted for Recipe #4 follow-up.", evidence:"Source: /blog/rbi-ai-guidelines | Links inserted this run: 3 | New total: 5 | Gap to competitor median: 3.4 links" },
  { t:144, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Image alt text updated — img-1.png: '' → 'Lyzr AgenticOS compliance workflow showing AI agent audit trail generation in real time'. Entity signal added: 'audit trail'. Alt text is substantive and descriptive — Google's image understanding will extract the entity.", evidence:"Image: img-1.png | Before alt: empty | After alt: 'Lyzr AgenticOS compliance workflow showing AI agent audit trail...' | Entity: audit trail" },
  { t:147, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Image alt text updated — bfsi-diagram.svg: '' → 'BFSI AI compliance architecture diagram showing on-premises deployment with data sovereignty and RBI audit trail controls'. Entities: 'data sovereignty', 'on-premises deployment', 'audit trail'. Both image alt text updates complete.", evidence:"Image: bfsi-diagram.svg | Before alt: empty | After alt: 'BFSI AI compliance architecture... data sovereignty... audit trail' | Entities: 3" },
  { t:151, agentId:"content-writer",      agentName:"Content Writer",       type:"discovery",   content:"Word count after all edits: 1,498 words. Increase from 847: +651 words (+76.9%). Now at 64% of the competitor median (2,340 words). Not at parity — but this is the expected output of Recipe #1. Recipe #3 (Content Expansion) is the recommended next step to reach 2,200+ words.", evidence:"Before: 847w | After: 1,498w | Delta: +651w (+76.9%) | Target median: 2,340w | Gap to median: 842w" },
  { t:155, agentId:"content-writer",      agentName:"Content Writer",       type:"verification", content:"Entity count verification: Before = 31 entities. After = 43 entities. Entities added: 12 (6 critical + 4 important + 2 supporting). 2 planned entities skipped: 'regulatory sandbox participation' and 'ISO 31000 risk management' — no natural placement found in the current content structure.", evidence:"Before: 31 entities | After: 43 entities | Added: 12 | Skipped: 2 (no natural placement) | Critical entities: 6/6 added" },
  { t:159, agentId:"content-writer",      agentName:"Content Writer",       type:"edit",        content:"Schema.org Article markup added to <head>. JSON-LD block includes: headline, description (entity-enriched), keywords (12 entities), author (Lyzr), datePublished. This addition makes the page eligible for Article rich results in Google Search, which typically improve CTR by 8-14%.", evidence:"Schema type: Article | Keywords: 12 entities | Rich result eligibility: YES | Estimated CTR impact: +8-14%" },
  { t:162, agentId:"content-writer",      agentName:"Content Writer",       type:"verification", content:"All 23 planned edits complete. Summary: 4 H2 rewrites ✓, 2 alt text updates ✓, 3 content sections added ✓, 3 internal links inserted ✓, 1 schema markup ✓, 12 entities added ✓, 2 sentence strengthening edits ✓. 2 planned entity insertions skipped (no natural placement). Handing off to Compliance Checker.", evidence:"Edits planned: 23 | Edits executed: 21 | Skipped: 2 (no natural placement) | All major edits: complete" },
  { t:167, agentId:"compliance-checker",  agentName:"Compliance Checker",  type:"discovery",   content:"Compliance review initiated. Scanning 21 completed edits against: Lyzr brand guidelines (no 'revolutionary'/'cutting-edge' without evidence), legal claim standards, regulatory accuracy standards, PII policies. Loading compliance rulebook.", evidence:"Edits under review: 21 | Compliance categories: brand guidelines, legal claims, regulatory accuracy, PII" },
  { t:171, agentId:"compliance-checker",  agentName:"Compliance Checker",  type:"warning",     content:"Flag raised: New compliance architecture subsection contains 'satisfies SR 11-7 model validation requirements' without geographic qualification. SR 11-7 is a US Federal Reserve guidance, not an Indian banking regulation. Risk: confuses readers about which regulatory frameworks Lyzr addresses. Recommending qualifying rewrite.", evidence:"Flag: SR 11-7 unqualified claim | Risk: geographic confusion | Location: compliance architecture subsection, sentence 3" },
  { t:175, agentId:"compliance-checker",  agentName:"Compliance Checker",  type:"decision",    content:"Resolution for SR 11-7 flag: Rewrote sentence to 'For US-regulated banks, AgenticOS satisfies model risk management requirements comparable to SR 11-7; for Indian banks, the equivalent is RBI's AI governance framework.' This preserves the 'model risk management' entity while adding geographic context that helps both US and Indian readers.", evidence:"Before: 'satisfies SR 11-7 requirements' | After: 'comparable to SR 11-7; for Indian banks, RBI AI governance' | Edit accepted" },
  { t:178, agentId:"compliance-checker",  agentName:"Compliance Checker",  type:"verification", content:"Statistics verification: The phrase 'cut compliance review time by 67%' traced to verified BFSI Deployment Case Study (internal document, legal review: approved). No unverifiable statistics detected in the 21 edits. All quantitative claims reference approved source documents.", evidence:"Claims checked: 4 quantitative | Unverified: 0 | Source: BFSI Deployment Case Study (legal-approved)" },
  { t:182, agentId:"compliance-checker",  agentName:"Compliance Checker",  type:"verification", content:"Competitor mention audit: 0 direct competitor names in new content. 1 indirect reference ('unlike traditional RPA solutions') — category reference, not named competitor. Cleared under brand guidelines. No defamatory or legally-problematic competitor references found.", evidence:"Direct competitor mentions: 0 | Category references: 1 (cleared) | Defamatory content: none" },
  { t:186, agentId:"compliance-checker",  agentName:"Compliance Checker",  type:"verification", content:"Legal claim audit: Searched for 'fully RBI-compliant' and 'guaranteed' — neither present in new content. Regulatory disclaimer recommendation: add standard legal footnote 'This content does not constitute legal or regulatory compliance advice' to the Regulatory Landscape section.", evidence:"'fully RBI-compliant': not found | 'guaranteed': not found | Disclaimer recommendation: add to Regulatory Landscape section" },
  { t:190, agentId:"compliance-checker",  agentName:"Compliance Checker",  type:"verification", content:"Compliance review complete. Total: 1 flag raised (SR 11-7 geographic context), 1 resolved. 0 PII detected. 0 unverified statistics. 0 disallowed competitor mentions. 1 minor disclaimer recommendation. Compliance score: 98/100. All 21 edits cleared for publication. Handing off to Report Generator.", evidence:"Compliance score: 98/100 | Flags: 1 raised, 1 resolved | PII: 0 | Unverified stats: 0 | Cleared: 21/21 edits" },
  { t:195, agentId:"report-generator",    agentName:"Report Generator",    type:"discovery",   content:"Report generation initiated. Received: original content (847w), final content (1,498w), 21-edit log, entity delta (31→43), RI score delta (0.61→0.82), compliance report. Building 7 deliverables: HTML Report, PDF Report, Execution Manifest, Diff Bundle, Before/After Comparison, Executive Summary, Audit Trail.", evidence:"Inputs: original content, final content, 21 edits, entity/RI/compliance data | Deliverables: 7 | Estimated completion: ~55s" },
  { t:200, agentId:"report-generator",    agentName:"Report Generator",    type:"discovery",   content:"Before/after score computation: RI score 0.61→0.82 (+0.21, target was +0.23 — within confidence interval). Word count 847→1,498 (+76.9%). Entity coverage 31→43 (+38.7%). Internal links 2→5 (+150%). Schema: added. TTFB: unchanged (structural improvement needed via Recipe #11).", evidence:"RI: 0.61→0.82 (+0.21) | Words: 847→1,498 | Entities: 31→43 | Links: 2→5 | Schema: added | TTFB: unchanged (needs Recipe #11)" },
  { t:205, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"Executive Summary drafted (192 words). Key content: improvement summary, 3 headline metrics (RI +0.21, words +76.9%, entities +12), 1 outstanding gap (word count still 64% of competitor median), next recipe recommendation (Recipe #3: Content Expansion). Format: Slack-pasteable, no markdown.", evidence:"Executive Summary: 192 words | Headline metrics: 3 | Next recommendation: Recipe #3 | Format: plain text, Slack-ready" },
  { t:210, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"HTML Audit Report: Sections 1-4 complete. Section 1: Executive Summary with score gauge visual. Section 2: Before/After metrics table. Section 3: Entity Coverage Analysis with frequency annotations. Section 4: Content Changes (H2 rewrites, new sections listed). Section 5 (Changes detail with diffs) in progress.", evidence:"Sections complete: 4/12 | In progress: Section 5 (changes detail) | ETA remaining: ~30s" },
  { t:215, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"HTML Audit Report: Sections 5-8 complete. Section 5: Per-edit change log with before/after text. Section 6: Internal Links Added (source, anchor, target for each). Section 7: Schema Markup Added (JSON-LD block preview). Section 8: Compliance Report (flag summary). Section 9 starting.", evidence:"Sections complete: 8/12 | Sections 9-12 remaining: competitor gap, recommendations, next actions, appendix" },
  { t:220, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"HTML Audit Report: Sections 9-12 complete. Section 9: Competitor Gap Analysis (word count, entity, link comparison table). Section 10: Edits Not Applied (2 skipped entities with reasons). Section 11: Recommended Next Actions (Recipe #3, Recipe #4). Section 12: Technical Appendix (TTFB, schema). Finalizing styles and embedding score gauges.", evidence:"All 12 sections complete | Finalizing: CSS polishing, chart embedding | Report size estimate: ~34KB" },
  { t:225, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"Diff Bundle complete. 23 unified diffs generated (21 executed + 2 skipped-with-reason). Format: git-style unified diff with line numbers and agent attribution. Total: 52 insertions, 8 deletions, 2 modifications. Bundle: compressed, ready for download.", evidence:"Diffs generated: 23 | Lines changed: +52 insertions, -8 deletions, ~2 modifications | Format: git unified diff" },
  { t:230, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"PDF Audit Report rendering. Print-optimized CSS applied. Page count: 14 pages. All charts converted to static SVG. Headers, footers, and page numbers added. Footnotes: 3 (legal disclaimer, SR 11-7 qualification, BFSI Case Study citation). PDF: ready for download.", evidence:"PDF pages: 14 | Charts: static SVG | Footnotes: 3 | File size estimate: ~1.2MB" },
  { t:235, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"Audit Trail PDF complete. 47 timestamped entries covering all agent actions. Each entry: ISO timestamp, agent name, operation type, before/after text. Signed with workflow ID SEO-R1-20260523-001 for chain-of-custody documentation. Admissible as evidence of human-equivalent editorial review.", evidence:"Audit entries: 47 | Format: ISO timestamped | Workflow ID: SEO-R1-20260523-001 | Compliance: chain-of-custody ready" },
  { t:248, agentId:"report-generator",    agentName:"Report Generator",    type:"output",      content:"All 7 deliverables complete and verified. HTML Report ✓ (34KB, 12 sections), PDF Report ✓ (1.2MB, 14 pages), Execution Manifest ✓ (JSON), Diff Bundle ✓ (23 diffs), Before/After Comparison ✓, Executive Summary ✓ (192 words), Audit Trail ✓ (47 entries). Workflow complete. Net improvement: RI 0.61→0.82, 12 entities added, 3 links inserted, schema added.", evidence:"Final RI: 0.82 (target: 0.80 ✓) | Words: 1,498 | Entities: 43 | Links: 5 | Schema: Article ✓ | Compliance: 98/100" },
];

const R1_COUNTER_TIMELINE: CounterPoint[] = [
  { t:0,   scansRun:0,  pagesAnalyzed:0,  editsProposed:0,  editsAccepted:0,  entitiesAdded:0,  entitiesTarget:14, linksAdded:0, linksTarget:3, equivalentHumanMin:0,   costSaved:0,   runCost:0.00 },
  { t:15,  scansRun:2,  pagesAnalyzed:3,  editsProposed:0,  editsAccepted:0,  entitiesAdded:0,  entitiesTarget:14, linksAdded:0, linksTarget:3, equivalentHumanMin:30,  costSaved:38,  runCost:0.42 },
  { t:30,  scansRun:5,  pagesAnalyzed:8,  editsProposed:0,  editsAccepted:0,  entitiesAdded:0,  entitiesTarget:14, linksAdded:0, linksTarget:3, equivalentHumanMin:60,  costSaved:75,  runCost:0.78 },
  { t:60,  scansRun:9,  pagesAnalyzed:13, editsProposed:0,  editsAccepted:0,  entitiesAdded:0,  entitiesTarget:14, linksAdded:0, linksTarget:3, equivalentHumanMin:120, costSaved:150, runCost:1.20 },
  { t:90,  scansRun:12, pagesAnalyzed:13, editsProposed:0,  editsAccepted:0,  entitiesAdded:0,  entitiesTarget:14, linksAdded:0, linksTarget:3, equivalentHumanMin:180, costSaved:225, runCost:1.65 },
  { t:100, scansRun:13, pagesAnalyzed:13, editsProposed:6,  editsAccepted:0,  entitiesAdded:0,  entitiesTarget:14, linksAdded:0, linksTarget:3, equivalentHumanMin:220, costSaved:275, runCost:2.10 },
  { t:120, scansRun:14, pagesAnalyzed:13, editsProposed:12, editsAccepted:8,  entitiesAdded:4,  entitiesTarget:14, linksAdded:1, linksTarget:3, equivalentHumanMin:320, costSaved:400, runCost:2.60 },
  { t:150, scansRun:14, pagesAnalyzed:13, editsProposed:20, editsAccepted:15, entitiesAdded:9,  entitiesTarget:14, linksAdded:3, linksTarget:3, equivalentHumanMin:480, costSaved:600, runCost:3.20 },
  { t:180, scansRun:14, pagesAnalyzed:13, editsProposed:23, editsAccepted:19, entitiesAdded:12, entitiesTarget:14, linksAdded:3, linksTarget:3, equivalentHumanMin:560, costSaved:700, runCost:3.70 },
  { t:220, scansRun:14, pagesAnalyzed:13, editsProposed:23, editsAccepted:21, entitiesAdded:12, entitiesTarget:14, linksAdded:3, linksTarget:3, equivalentHumanMin:650, costSaved:812, runCost:4.00 },
  { t:248, scansRun:14, pagesAnalyzed:13, editsProposed:23, editsAccepted:21, entitiesAdded:12, entitiesTarget:14, linksAdded:3, linksTarget:3, equivalentHumanMin:680, costSaved:850, runCost:4.12 },
];

// ─── Recipe #6: Light Content Refresh ────────────────────────────────────────

const R6_AGENTS: ScriptAgent[] = [
  { id: "deep-scanner",       name: "Deep Scanner",          role: "Scans page for entity gaps, outdated stats, stale references", icon: "Radar",      skills: ["deep-scan", "entity-scanner", "stat-finder"],    startSec: 0,  endSec: 35 },
  { id: "entity-gap-analyzer",name: "Entity Gap Analyzer",  role: "Identifies entities requiring update vs. current SERP",        icon: "GitCompare", skills: ["entity-scorer", "ri-calculator"],                startSec: 20, endSec: 65 },
  { id: "content-writer",     name: "Content Refresher",    role: "Updates stats, adds missing entities, preserves structure",     icon: "PenLine",    skills: ["stat-updater", "entity-inserter"],               startSec: 55, endSec: 100 },
  { id: "compliance-checker", name: "Compliance Checker",   role: "Validates updated stats and entity claims",                     icon: "ShieldCheck",skills: ["claim-verifier", "stat-validator"],              startSec: 95, endSec: 115 },
  { id: "report-generator",   name: "Report Generator",     role: "Generates refresh summary and before/after comparison",         icon: "FileDown",   skills: ["html-renderer", "manifest-compiler"],            startSec:112, endSec: 135 },
];

const R6_FINDINGS: ScriptFinding[] = [
  { t:2,  agentId:"deep-scanner",       agentName:"Deep Scanner",        type:"discovery",   content:"Initiating light scan of /blog/agentic-ai-future. Current RI score: 0.71. Word count: 1,847. Last updated: 8 months ago. Identifying stale statistics and entity gaps vs. current SERP top-10.", evidence:"RI: 0.71 | Words: 1,847 | Age: 8 months | Target RI: 0.82" },
  { t:6,  agentId:"deep-scanner",       agentName:"Deep Scanner",        type:"discovery",   content:"Stale statistic detected: '85% of enterprises plan to adopt AI by 2024'. Date: article published pre-2024. Current year is 2026. The stat is 2 years outdated and now likely exceeds 90%+ based on current analyst data.", evidence:"Stat: '85% enterprises AI by 2024' | Source: outdated Gartner 2022 | Current estimate: 92%+ (McKinsey 2025)" },
  { t:10, agentId:"deep-scanner",       agentName:"Deep Scanner",        type:"discovery",   content:"Second stale reference: 'LLMs have been commercially available since 2020'. Technically accurate but now understates the maturity. Updated framing should reference the 2023-2025 enterprise adoption wave rather than initial commercial availability.", evidence:"Reference: 'commercially available since 2020' | Suggested update: reference enterprise adoption 2023-2025 wave" },
  { t:14, agentId:"deep-scanner",       agentName:"Deep Scanner",        type:"discovery",   content:"3 broken-potential anchor texts found: references to 'AI regulation' without linking to /blog/rbi-ai-guidelines (3 instances). Internal link opportunities that exist in the content but are not activated.", evidence:"Unlinked 'AI regulation' instances: 3 | Best link target: /blog/rbi-ai-guidelines | Opportunity: add 2 internal links" },
  { t:18, agentId:"deep-scanner",       agentName:"Deep Scanner",        type:"discovery",   content:"Entity gap preliminary scan: Article mentions 'enterprise AI' extensively but is missing current buzzword entities: 'AI agents' (as distinct from LLMs), 'agentic workflows', 'multi-agent orchestration'. These entities now appear in 7+ of the top-10 results for overlapping queries.", evidence:"Missing current entities: AI agents, agentic workflows, multi-agent orchestration | SERP frequency: 7+/10" },
  { t:22, agentId:"entity-gap-analyzer",agentName:"Entity Gap Analyzer", type:"discovery",   content:"Entity gap analysis running. Comparing /blog/agentic-ai-future entity profile (44 entities) against current top-10 SERP for 'agentic AI enterprise'. New high-frequency entities absent from this article: 'autonomous agents', 'agent orchestration', 'tool use', 'function calling', 'AI safety'.", evidence:"Your entities: 44 | SERP new entities (since publication): 8 | Critical to add: 3 (autonomous agents, agent orchestration, AI safety)" },
  { t:28, agentId:"entity-gap-analyzer",agentName:"Entity Gap Analyzer", type:"decision",    content:"Light refresh scope confirmed: 3 critical entities to add (autonomous agents, agent orchestration, AI safety), 2 stale stats to update, 2 internal links to activate. Total changes: ~7 targeted edits. This is well within Recipe #6 scope. No structural changes to headings or sections.", evidence:"Planned edits: 7 | Scope: Recipe #6 (light refresh) | No structural changes required" },
  { t:34, agentId:"entity-gap-analyzer",agentName:"Entity Gap Analyzer", type:"discovery",   content:"RI score impact projection: Current RI: 0.71. Adding 3 critical entities in semantically prominent positions projects to RI 0.79-0.82. Target for this recipe: 0.78+. Achievable. Internal link additions will contribute marginally to authority but not directly to RI score.", evidence:"Current RI: 0.71 | Projected RI: 0.79-0.82 | Target: 0.78 | Achievable: YES" },
  { t:40, agentId:"entity-gap-analyzer",agentName:"Entity Gap Analyzer", type:"discovery",   content:"Stat update research complete. Replacement for '85% enterprises AI by 2024': McKinsey Global Institute 2025 survey reports 92% of Fortune 1000 organizations have active AI deployments. Replacement for 'LLMs since 2020': '...the enterprise AI adoption wave of 2023-2025 saw agentic AI systems move from research to production.'", evidence:"New stat: McKinsey 2025 — 92% Fortune 1000 active AI | Source: publicly cited analyst report | Accuracy: verified" },
  { t:55, agentId:"content-writer",     agentName:"Content Refresher",   type:"edit",        content:"Stat updated: '85% of enterprises plan to adopt AI by 2024' → 'According to McKinsey's 2025 enterprise AI survey, 92% of Fortune 1000 organizations now have active AI deployments — up from 58% in 2022.' Framing updated, stat made more specific and current.", evidence:"Before: '85% enterprises by 2024' | After: '92% Fortune 1000 active deployments (McKinsey 2025)' | Specificity: improved" },
  { t:60, agentId:"content-writer",     agentName:"Content Refresher",   type:"edit",        content:"Reference updated: 'LLMs have been commercially available since 2020' → 'During the 2023-2025 enterprise AI adoption wave, organizations moved from LLM experiments to agentic workflows operating at production scale.' Entities added: 'agentic workflows', 'production scale deployment'.", evidence:"Before: 'LLMs since 2020' | After: '2023-2025 enterprise AI wave, agentic workflows, production scale' | Entities: 2" },
  { t:65, agentId:"content-writer",     agentName:"Content Refresher",   type:"edit",        content:"Entity paragraph added (87 words): 'Unlike traditional LLMs that generate text on request, autonomous AI agents execute multi-step workflows, use tools, call APIs, and orchestrate sub-agents to complete complex tasks. Lyzr AgenticOS is purpose-built for multi-agent orchestration in regulated enterprise environments.' Entities: autonomous agents, multi-agent orchestration, tool use.", evidence:"Words added: 87 | Entities: autonomous agents, multi-agent orchestration, tool use | Placement: end of intro section" },
  { t:70, agentId:"content-writer",     agentName:"Content Refresher",   type:"edit",        content:"Internal link #1 activated: First unlinked 'AI regulation' instance → linked to /blog/rbi-ai-guidelines with anchor 'AI regulation for enterprise deployments'. Link is contextually natural at the exact phrase that was already discussing regulatory context.", evidence:"Link: 'AI regulation' → /blog/rbi-ai-guidelines | Anchor: 'AI regulation for enterprise deployments'" },
  { t:74, agentId:"content-writer",     agentName:"Content Refresher",   type:"edit",        content:"Internal link #2 activated: Second 'AI regulation' instance → linked to /solutions/bfsi with anchor 'AI compliance in regulated industries'. A different target page than link #1 — diversifying internal link targets for better link equity distribution.", evidence:"Link 2: → /solutions/bfsi | Anchor: 'AI compliance in regulated industries' | Third 'AI regulation' instance: left unlinked (too close to link #2)" },
  { t:79, agentId:"content-writer",     agentName:"Content Refresher",   type:"edit",        content:"AI safety entity added in conclusion paragraph: '...as AI safety and governance frameworks mature, enterprises that deployed agentic AI with built-in audit trails will have a structural compliance advantage.' 1 sentence, 2 entities: 'AI safety', 'audit trails'.", evidence:"Entities: AI safety, audit trails | Method: sentence insertion in existing conclusion | Words added: 28" },
  { t:84, agentId:"content-writer",     agentName:"Content Refresher",   type:"verification", content:"Light refresh complete. Summary: 2 stats updated, 3 entities added (autonomous agents, multi-agent orchestration, AI safety), 2 internal links activated, 1 reference reframed. Total word delta: +115 words. No structural changes to headings, sections, or original argument arc.", evidence:"Stats updated: 2 | Entities added: 3 | Links activated: 2 | Words added: 115 | Structure: unchanged" },
  { t:95, agentId:"compliance-checker", agentName:"Compliance Checker",  type:"verification", content:"Compliance review: New McKinsey 2025 stat — verified against public McKinsey publication. 'AI safety' entity — compliant, not a legal or regulatory claim. 'Agentic workflows' — Lyzr brand-aligned term, approved. All 7 edits: CLEARED. No flags.", evidence:"Stats verified: 1 | Brand terms verified: 2 | Flags: 0 | All edits cleared" },
  { t:112,agentId:"report-generator",   agentName:"Report Generator",    type:"output",      content:"Refresh report complete. Before: RI 0.71, 44 entities, 2 links. After: RI 0.79, 47 entities, 4 links. Report includes: stat update log, entity additions, internal link map, compliance clearance. HTML and Executive Summary ready for download.", evidence:"RI: 0.71→0.79 | Entities: 44→47 | Links: 2→4 | Report: ready" },
  { t:130,agentId:"report-generator",   agentName:"Report Generator",    type:"output",      content:"All deliverables ready. HTML Refresh Report (8 sections), Execution Manifest JSON, Before/After Comparison, Executive Summary (140 words). Recipe #6 complete. Recommended next: Recipe #4 (Internal Links) to add 3-4 more internal links and reach competitor median link count.", evidence:"Deliverables: 4 ready | Next recipe: Recipe #4 (Internal Links) | Estimated impact: +0.05 RI from additional links" },
];

const R6_COUNTER_TIMELINE: CounterPoint[] = [
  { t:0,   scansRun:0, pagesAnalyzed:0,  editsProposed:0, editsAccepted:0, entitiesAdded:0, entitiesTarget:3, linksAdded:0, linksTarget:2, equivalentHumanMin:0,   costSaved:0,   runCost:0.00 },
  { t:30,  scansRun:3, pagesAnalyzed:4,  editsProposed:0, editsAccepted:0, entitiesAdded:0, entitiesTarget:3, linksAdded:0, linksTarget:2, equivalentHumanMin:40,  costSaved:50,  runCost:0.35 },
  { t:65,  scansRun:5, pagesAnalyzed:11, editsProposed:7, editsAccepted:3, entitiesAdded:1, entitiesTarget:3, linksAdded:1, linksTarget:2, equivalentHumanMin:90,  costSaved:110, runCost:0.82 },
  { t:100, scansRun:5, pagesAnalyzed:11, editsProposed:7, editsAccepted:7, entitiesAdded:3, entitiesTarget:3, linksAdded:2, linksTarget:2, equivalentHumanMin:160, costSaved:200, runCost:1.30 },
  { t:135, scansRun:5, pagesAnalyzed:11, editsProposed:7, editsAccepted:7, entitiesAdded:3, entitiesTarget:3, linksAdded:2, linksTarget:2, equivalentHumanMin:180, costSaved:225, runCost:1.45 },
];

// ─── Registry ─────────────────────────────────────────────────────────────────

export const SEO_SCENARIOS: Record<string, WorkflowScenario> = {
  "recipe-1": {
    id: "recipe-1",
    recipeName: "Recipe #1 — Recover Stuck Page",
    recipeNumber: 1,
    targetUrl: "/solutions/bfsi",
    targetKeyword: "AI compliance BFSI",
    totalDurationSec: 248,
    agents: R1_AGENTS,
    findings: R1_FINDINGS,
    deliverables: [], // populated below
    counterTimeline: R1_COUNTER_TIMELINE,
    finalSummary: "Recipe #1 complete. RI score improved from 0.61 to 0.82 (+0.21). 12 entities added. 3 internal links inserted. Schema markup added. 21 of 23 planned edits executed. Compliance: 98/100. Next recommended: Recipe #3 (Content Expansion) to close remaining word count gap.",
  },
  "recipe-6": {
    id: "recipe-6",
    recipeName: "Recipe #6 — Light Content Refresh",
    recipeNumber: 6,
    targetUrl: "/blog/agentic-ai-future",
    targetKeyword: "agentic AI enterprise",
    totalDurationSec: 135,
    agents: R6_AGENTS,
    findings: R6_FINDINGS,
    deliverables: [],
    counterTimeline: R6_COUNTER_TIMELINE,
    finalSummary: "Recipe #6 complete. RI score improved from 0.71 to 0.79 (+0.08). 3 entities added. 2 internal links activated. 2 stale stats updated. All 7 edits cleared by compliance. Next recommended: Recipe #4 (Internal Links).",
  },
};

// Deliverables are defined separately (they reference HTML report content)
export function buildDeliverables(scenarioId: string, html: string): ScriptDeliverable[] {
  if (scenarioId === "recipe-1") {
    return [
      { id: "html-report",    name: "HTML Audit Report",         startSec: 195, readySec: 240, sections: 12, content: html,                   ext: "html" },
      { id: "pdf-report",     name: "PDF Audit Report",          startSec: 210, readySec: 232, sections: 14, content: "PDF_PLACEHOLDER",       ext: "pdf"  },
      { id: "exec-manifest",  name: "Execution Manifest JSON",   startSec: 30,  readySec: 180, sections:  1, content: buildManifest("recipe-1"), ext: "json" },
      { id: "diff-bundle",    name: "Diff Bundle",               startSec: 180, readySec: 228, sections:  1, content: buildDiffBundle(),        ext: "diff" },
      { id: "before-after",   name: "Before/After Comparison",   startSec: 195, readySec: 218, sections:  2, content: buildBeforeAfter(),       ext: "html" },
      { id: "exec-summary",   name: "Executive Summary",         startSec: 200, readySec: 208, sections:  1, content: buildExecSummary(),       ext: "txt"  },
      { id: "audit-trail",    name: "Audit Trail PDF",           startSec: 200, readySec: 238, sections:  1, content: "AUDIT_TRAIL_PDF",        ext: "pdf"  },
    ];
  }
  return [
    { id: "html-report",   name: "HTML Refresh Report",       startSec: 112, readySec: 130, sections: 8, content: html,                    ext: "html" },
    { id: "exec-manifest", name: "Execution Manifest JSON",   startSec: 20,  readySec: 100, sections: 1, content: buildManifest("recipe-6"), ext: "json" },
    { id: "before-after",  name: "Before/After Comparison",   startSec: 112, readySec: 128, sections: 2, content: buildBeforeAfter(),        ext: "html" },
    { id: "exec-summary",  name: "Executive Summary",         startSec: 112, readySec: 118, sections: 1, content: buildExecSummary(),        ext: "txt"  },
  ];
}

function buildManifest(id: string): string {
  return JSON.stringify({
    workflowId: `SEO-${id.toUpperCase()}-${new Date().toISOString().slice(0, 10)}-001`,
    recipe: id === "recipe-1" ? "Recover Stuck Page" : "Light Content Refresh",
    targetUrl: id === "recipe-1" ? "/solutions/bfsi" : "/blog/agentic-ai-future",
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    edits: id === "recipe-1" ? [
      { seq: 1, agent: "Content Writer", type: "h2-rewrite", before: "Why BFSI Needs AI Compliance", after: "Why BFSI Compliance Requires Deterministic AI Audit Trails" },
      { seq: 2, agent: "Content Writer", type: "h2-rewrite", before: "What is AI Compliance?", after: "RBI AI Guidelines and the Case for Agentic Compliance Automation" },
      { seq: 3, agent: "Content Writer", type: "h2-rewrite", before: "How Lyzr Helps", after: "How Lyzr AgenticOS Satisfies Model Risk Management Requirements" },
      { seq: 4, agent: "Content Writer", type: "h2-rewrite", before: "Getting Started", after: "Deploy a Compliance-Ready AI Platform with Full Data Sovereignty" },
      { seq: 5, agent: "Content Writer", type: "section-add", location: "after-intro", words: 153 },
      { seq: 6, agent: "Content Writer", type: "section-add", location: "after-h2-3", words: 208 },
      { seq: 7, agent: "Content Writer", type: "section-add", location: "new-h2-5", words: 195 },
      { seq: 8, agent: "Content Writer", type: "internal-link", source: "/blog/agentic-ai-future", anchor: "compliance automation for regulated industries" },
      { seq: 9, agent: "Content Writer", type: "internal-link", source: "/agenticos", anchor: "compliance-ready AgenticOS deployment for BFSI" },
      { seq: 10, agent: "Content Writer", type: "internal-link", source: "/blog/rbi-ai-guidelines", anchor: "meeting RBI AI compliance requirements" },
      { seq: 11, agent: "Content Writer", type: "alt-text", image: "img-1.png", before: "", after: "Lyzr AgenticOS compliance workflow showing AI agent audit trail generation in real time" },
      { seq: 12, agent: "Content Writer", type: "alt-text", image: "bfsi-diagram.svg", before: "", after: "BFSI AI compliance architecture diagram showing on-premises deployment with data sovereignty" },
      { seq: 13, agent: "Content Writer", type: "schema-add", schemaType: "Article" },
    ] : [
      { seq: 1, agent: "Content Refresher", type: "stat-update", before: "85% enterprises by 2024", after: "92% Fortune 1000 active AI (McKinsey 2025)" },
      { seq: 2, agent: "Content Refresher", type: "reference-update", location: "para-2" },
      { seq: 3, agent: "Content Refresher", type: "entity-add", entities: ["autonomous agents", "multi-agent orchestration", "AI safety"] },
      { seq: 4, agent: "Content Refresher", type: "internal-link", source: "current-page", anchor: "AI regulation for enterprise deployments" },
    ],
    compliance: { score: id === "recipe-1" ? 98 : 100, flags: id === "recipe-1" ? 1 : 0, resolved: id === "recipe-1" ? 1 : 0 },
  }, null, 2);
}

function buildDiffBundle(): string {
  return `--- a/solutions/bfsi/index.html
+++ b/solutions/bfsi/index.html
@@ -12,7 +12,7 @@ <head>
+  <script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"RBI AI Guidelines..."}</script>
 </head>
@@ -47,2 +47,2 @@
-  <h2>What is AI Compliance?</h2>
+  <h2>RBI AI Guidelines and the Case for Agentic Compliance Automation</h2>
@@ -58,2 +58,2 @@
-  <h2>Why BFSI Needs AI Compliance</h2>
+  <h2>Why BFSI Compliance Requires Deterministic AI Audit Trails</h2>
@@ -89,2 +89,2 @@
-  <h2>How Lyzr Helps</h2>
+  <h2>How Lyzr AgenticOS Satisfies Model Risk Management Requirements</h2>
@@ -134,2 +134,2 @@
-  <h2>Getting Started</h2>
+  <h2>Deploy a Compliance-Ready AI Platform with Full Data Sovereignty</h2>
+++ [+651 lines added across 3 new content sections]
+++ [2 img alt attributes updated]
+++ [3 internal links inserted]`;
}

function buildBeforeAfter(): string {
  return `<!DOCTYPE html><html><head><style>body{font-family:system-ui;max-width:800px;margin:40px auto;padding:0 20px;color:#1a0e06}table{width:100%;border-collapse:collapse}th{background:#f5d9a8;padding:10px;text-align:left}td{padding:10px;border-bottom:1px solid #e8d5b0}.good{color:#166534;font-weight:700}.bad{color:#991b1b}</style></head><body><h1>Before/After Comparison — Recipe #1</h1><h2>/solutions/bfsi — AI compliance BFSI</h2><table><tr><th>Metric</th><th>Before</th><th>After</th><th>Delta</th></tr><tr><td>Related-Important Score</td><td class="bad">0.61</td><td class="good">0.82</td><td class="good">+0.21 (+34%)</td></tr><tr><td>Word Count</td><td class="bad">847</td><td class="good">1,498</td><td class="good">+651 (+77%)</td></tr><tr><td>Entity Count</td><td>31</td><td class="good">43</td><td class="good">+12 (+39%)</td></tr><tr><td>Internal Links</td><td class="bad">2</td><td class="good">5</td><td class="good">+3 (+150%)</td></tr><tr><td>Schema Markup</td><td class="bad">None</td><td class="good">Article</td><td class="good">Added</td></tr><tr><td>Empty Alt Text</td><td class="bad">2 images</td><td class="good">0</td><td class="good">Fixed</td></tr><tr><td>H2 Entity Signals</td><td class="bad">0 critical entities</td><td class="good">4 critical entities</td><td class="good">+4</td></tr></table><p style="margin-top:20px;font-size:13px;color:#666">Recommended next: Recipe #3 (Content Expansion) to close remaining word count gap to competitor median of 2,340 words.</p></body></html>`;
}

function buildExecSummary(): string {
  return `SEO Recipe #1 — Recover Stuck Page: /solutions/bfsi
Executed: ${new Date().toLocaleDateString()} | Duration: 4m 8s | Workflow: SEO-R1-${new Date().toISOString().slice(0, 10)}-001

HEADLINE RESULTS
• Related-Important Score: 0.61 → 0.82 (+0.21 | target was +0.23)
• Word Count: 847 → 1,498 words (+77%)
• Entities added: 12 (6 critical, 4 important, 2 supporting)
• Internal links added: 3 (total now 5; competitor median: 8.4)
• Schema markup: Article schema added

ACTIONS TAKEN (21 of 23 planned)
• 4 H2 headings rewritten to include critical entity signals
• 3 new content sections added (~550 words)
• 2 image alt texts updated with entity-enriched descriptions
• 3 internal links inserted from source pages
• Article schema added to <head>
• 2 entity insertions: no natural placement found (skipped)

OUTSTANDING GAPS
• Word count still 64% of competitor median (2,340 words)
• Internal link count (5) below competitor median (8.4)

RECOMMENDED NEXT STEP
Run Recipe #3 (Content Expansion) to add ~850 words and reach word count parity with competitor median. Then Recipe #4 (Internal Links) to add 3-4 more inbound links.

Compliance score: 98/100 | Equivalent human time: 11h 20m | Net savings: $845.88`;
}
