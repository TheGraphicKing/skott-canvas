import { create } from "zustand";
import { runStubWorkflow } from "./demo-runner";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CompoundingStatus = "refresh" | "expand" | "cluster" | "new" | "archive";
export type AuthorityGap = "critical" | "moderate" | "opportunity";

export interface ContentItem {
  id: string;
  title: string;
  url: string;
  status: CompoundingStatus;
  halfLifeMonths: number;
  authorityScore: number;
  organicSessions: number;
  backlinks: number;
  ageMonths: number;
  topicCluster: string;
  action: string;
  priorityScore: number;
  demandWaveAlignment: "rising" | "peak" | "declining" | "flat";
}

export interface TopicCluster {
  cluster: string;
  authorityScore: number;
  gap: AuthorityGap;
  contentCount: number;
  targetKeywords: string[];
  recommendedAction: string;
}

export interface CompoundingActionItem {
  week: number;
  action: string;
  contentId: string;
  contentTitle: string;
  expectedImpact: string;
  effort: "low" | "medium" | "high";
}

interface CompoundingStore {
  // run state
  running: boolean;
  runComplete: boolean;
  lastRun: number | null;

  // data
  contentItems: ContentItem[];
  topicClusters: TopicCluster[];
  actionPlan: CompoundingActionItem[];

  // kanban drag state
  dragOverStatus: CompoundingStatus | null;
  setDragOverStatus: (s: CompoundingStatus | null) => void;
  moveCard: (id: string, newStatus: CompoundingStatus) => void;

  // actions
  runCompoundingEngine: () => Promise<void>;
  downloadActionPlanPDF: () => void;
  downloadBoardJSON: () => void;
  downloadSlackDigest: () => void;
}

// ─── Demo data ────────────────────────────────────────────────────────────────

const DEMO_CONTENT_ITEMS: ContentItem[] = [
  {
    id: "ci1",
    title: "AI Agents for BFSI Compliance — Blog",
    url: "/blog/ai-agents-bfsi-compliance",
    status: "refresh",
    halfLifeMonths: 8,
    authorityScore: 74,
    organicSessions: 4200,
    backlinks: 23,
    ageMonths: 14,
    topicCluster: "AI Compliance",
    action: "Add 2024 RBI AI guidelines update + expand case study section",
    priorityScore: 92,
    demandWaveAlignment: "rising",
  },
  {
    id: "ci2",
    title: "Competitor Comparison: Lyzr vs Moveworks",
    url: "/blog/lyzr-vs-moveworks",
    status: "refresh",
    halfLifeMonths: 5,
    authorityScore: 61,
    organicSessions: 2800,
    backlinks: 14,
    ageMonths: 11,
    topicCluster: "Competitive Intel",
    action: "Update Q3 pricing data + add on-prem deployment section",
    priorityScore: 88,
    demandWaveAlignment: "peak",
  },
  {
    id: "ci3",
    title: "What is AgenticOS? An Enterprise Guide",
    url: "/blog/what-is-agentcos",
    status: "expand",
    halfLifeMonths: 18,
    authorityScore: 88,
    organicSessions: 8900,
    backlinks: 67,
    ageMonths: 6,
    topicCluster: "Agentic AI",
    action: "Create 3-post cluster series: RAG, multi-agent orchestration, memory",
    priorityScore: 95,
    demandWaveAlignment: "rising",
  },
  {
    id: "ci4",
    title: "AI in Financial Services: 2024 Trends",
    url: "/blog/ai-financial-services-2024",
    status: "expand",
    halfLifeMonths: 12,
    authorityScore: 71,
    organicSessions: 3400,
    backlinks: 31,
    ageMonths: 7,
    topicCluster: "BFSI Vertical",
    action: "Expand with 2025 RBI digital banking circular + ROI calculator embed",
    priorityScore: 79,
    demandWaveAlignment: "flat",
  },
  {
    id: "ci5",
    title: "LLM Evaluation: A Practical Framework",
    url: "/blog/llm-evaluation-framework",
    status: "cluster",
    halfLifeMonths: 24,
    authorityScore: 83,
    organicSessions: 6100,
    backlinks: 44,
    ageMonths: 9,
    topicCluster: "LLM Operations",
    action: "Create hub page + 4 spoke articles on evaluation dimensions",
    priorityScore: 86,
    demandWaveAlignment: "rising",
  },
  {
    id: "ci6",
    title: "Enterprise AI Deployment Checklist",
    url: "/blog/enterprise-ai-deployment-checklist",
    status: "cluster",
    halfLifeMonths: 16,
    authorityScore: 68,
    organicSessions: 2100,
    backlinks: 18,
    ageMonths: 12,
    topicCluster: "Enterprise AI",
    action: "Bundle into enterprise-ai cluster with 5 supporting articles",
    priorityScore: 72,
    demandWaveAlignment: "flat",
  },
  {
    id: "ci7",
    title: "AI Governance: What Boards Need to Know",
    url: "/blog/ai-governance-boards",
    status: "new",
    halfLifeMonths: 20,
    authorityScore: 0,
    organicSessions: 0,
    backlinks: 0,
    ageMonths: 0,
    topicCluster: "AI Governance",
    action: "Create new pillar page targeting 'AI governance frameworks' (3,400 searches/mo)",
    priorityScore: 94,
    demandWaveAlignment: "rising",
  },
  {
    id: "ci8",
    title: "Agentic AI vs Traditional Automation",
    url: "/blog/agentic-ai-vs-automation",
    status: "new",
    halfLifeMonths: 15,
    authorityScore: 0,
    organicSessions: 0,
    backlinks: 0,
    ageMonths: 0,
    topicCluster: "Agentic AI",
    action: "New comparison page targeting 'agentic AI definition' (5,100 searches/mo)",
    priorityScore: 91,
    demandWaveAlignment: "rising",
  },
  {
    id: "ci9",
    title: "Lyzr Platform Overview — 2022 Edition",
    url: "/blog/lyzr-platform-overview-2022",
    status: "archive",
    halfLifeMonths: 3,
    authorityScore: 22,
    organicSessions: 180,
    backlinks: 2,
    ageMonths: 36,
    topicCluster: "Platform",
    action: "301 redirect to current platform page and canonicalize",
    priorityScore: 34,
    demandWaveAlignment: "declining",
  },
];

const DEMO_TOPIC_CLUSTERS: TopicCluster[] = [
  { cluster: "Agentic AI",    authorityScore: 84, gap: "opportunity",  contentCount: 6,  targetKeywords: ["agentic AI", "AI agent framework", "multi-agent orchestration"], recommendedAction: "Expand to 12 pieces — demand wave rising +34% MoM" },
  { cluster: "AI Compliance", authorityScore: 67, gap: "critical",     contentCount: 3,  targetKeywords: ["AI compliance", "RBI AI guidelines", "deterministic AI audit"], recommendedAction: "Add 4 new articles on SEBI, DPDP Act, and audit trail requirements" },
  { cluster: "BFSI Vertical", authorityScore: 71, gap: "moderate",     contentCount: 5,  targetKeywords: ["BFSI AI", "banking AI agents", "AI lending"], recommendedAction: "Create sub-cluster on AI in lending + insurance" },
  { cluster: "LLM Operations",authorityScore: 83, gap: "opportunity",  contentCount: 4,  targetKeywords: ["LLM evaluation", "LLM observability", "prompt engineering"], recommendedAction: "Strong base — build spoke articles targeting long-tail variants" },
];

const DEMO_ACTION_PLAN: CompoundingActionItem[] = [
  { week: 1, action: "Refresh BFSI Compliance blog with 2025 RBI circular",        contentId: "ci1", contentTitle: "AI Agents for BFSI Compliance — Blog",          expectedImpact: "+28% organic sessions in 60 days",    effort: "medium" },
  { week: 1, action: "Create 'Agentic AI vs Traditional Automation' pillar page",  contentId: "ci8", contentTitle: "Agentic AI vs Traditional Automation",            expectedImpact: "+340 net new sessions from target keyword", effort: "high" },
  { week: 2, action: "Update Moveworks comparison with Q3 data",                   contentId: "ci2", contentTitle: "Competitor Comparison: Lyzr vs Moveworks",        expectedImpact: "+15% CTR from freshness signal",      effort: "low" },
  { week: 2, action: "Publish AI Governance: What Boards Need to Know",           contentId: "ci7", contentTitle: "AI Governance: What Boards Need to Know",          expectedImpact: "Capture 3,400 searches/mo within 90 days", effort: "high" },
  { week: 3, action: "Build LLM Evaluation cluster hub + 4 spoke articles",       contentId: "ci5", contentTitle: "LLM Evaluation: A Practical Framework",          expectedImpact: "+890 organic sessions per month",     effort: "high" },
  { week: 4, action: "301 redirect platform overview page, update internal links", contentId: "ci9", contentTitle: "Lyzr Platform Overview — 2022 Edition",           expectedImpact: "Recover 12 orphaned backlink equity",  effort: "low" },
];

// ─── Store ────────────────────────────────────────────────────────────────────

export const useContentCompoundingStore = create<CompoundingStore>((set, get) => ({
  running: false,
  runComplete: false,
  lastRun: null,

  contentItems: DEMO_CONTENT_ITEMS,
  topicClusters: DEMO_TOPIC_CLUSTERS,
  actionPlan: DEMO_ACTION_PLAN,

  dragOverStatus: null,
  setDragOverStatus: (s) => set({ dragOverStatus: s }),
  moveCard: (id, newStatus) =>
    set((s) => ({
      contentItems: s.contentItems.map((c) => c.id === id ? { ...c, status: newStatus } : c),
    })),

  runCompoundingEngine: async () => {
    set({ running: true, runComplete: false });

    const steps = [
      {
        agentName: "Content Inventory Builder",
        title: "Building complete content inventory",
        thinkingLines: [
          { type: "skill" as const, content: "Executing skill: cms-connector + analytics-connector", delayMs: 400 },
          { type: "input" as const, content: "Pulling 247 published pages from CMS. Merging GA4 + Search Console data.", delayMs: 600 },
          { type: "finding" as const, content: `Inventory complete: 247 pages. Avg age: 18 months. 34 pages have zero traffic in 90 days.`, delayMs: 700 },
          { type: "handoff" as const, content: "Inventory passed to Topical Authority Mapper.", delayMs: 300 },
        ],
        summary: "247 pages inventoried — 34 zero-traffic pages flagged",
      },
      {
        agentName: "Topical Authority Mapper",
        title: "Mapping topical authority clusters",
        thinkingLines: [
          { type: "skill" as const, content: "Executing skill: topic-cluster-builder + authority-scorer", delayMs: 500 },
          { type: "finding" as const, content: "Identified 11 topic clusters. Top cluster: Agentic AI (84/100 authority). Weakest: AI Compliance (67/100).", delayMs: 800 },
          { type: "finding" as const, content: "Cluster density gaps: AI Compliance needs 4 more articles to reach topical completeness threshold.", delayMs: 700 },
          { type: "handoff" as const, content: "Authority map forwarded to Authority Gap Analyzer.", delayMs: 300 },
        ],
        summary: "11 clusters mapped — AI Compliance identified as critical gap",
      },
      {
        agentName: "Authority Gap Analyzer",
        title: "Identifying authority gaps vs competitors",
        thinkingLines: [
          { type: "skill" as const, content: "Executing skill: competitor-seo-analyzer + gap-scorer", delayMs: 500 },
          { type: "input" as const, content: "Benchmarking vs 3 competitors: Moveworks, Glean, Ironclad.", delayMs: 600 },
          { type: "finding" as const, content: "Critical gap: AI Governance keyword cluster — competitors rank for 23 variants, Lyzr ranks for 4.", delayMs: 800 },
          { type: "finding" as const, content: "Opportunity gap: Agentic AI — Lyzr leads on 'AgenticOS' but misses 'multi-agent orchestration' (5,100 searches/mo).", delayMs: 700 },
          { type: "handoff" as const, content: "Gap analysis complete. Forwarding to Half-Life Profiler.", delayMs: 300 },
        ],
        summary: "Critical gap: AI Governance (23 competitor keywords vs 4). Opportunity: multi-agent orchestration.",
      },
      {
        agentName: "Half-Life Profiler",
        title: "Profiling content decay rates and freshness scores",
        thinkingLines: [
          { type: "skill" as const, content: "Executing skill: decay-rate-modeler + freshness-scorer", delayMs: 500 },
          { type: "finding" as const, content: "9 pages past half-life threshold. BFSI Compliance blog: 14 months old, half-life 8 months — urgency score 97.", delayMs: 800 },
          { type: "finding" as const, content: "Moveworks comparison page: CTR dropped 31% in 60 days — freshness decay confirmed.", delayMs: 700 },
          { type: "handoff" as const, content: "Half-life profiles forwarded to Refresh Recommender.", delayMs: 300 },
        ],
        summary: "9 pages past half-life — BFSI Compliance blog urgency score: 97/100",
      },
      {
        agentName: "Refresh Recommender",
        title: "Generating specific refresh recommendations",
        thinkingLines: [
          { type: "skill" as const, content: "Executing skill: content-refresh-planner + brief-writer", delayMs: 500 },
          { type: "finding" as const, content: "BFSI Compliance blog: Add 2025 RBI AI circular, expand case study, update statistics. Est. +28% sessions.", delayMs: 800 },
          { type: "finding" as const, content: "Moveworks comparison: Update pricing table (Q3 data), add on-prem deployment comparison column.", delayMs: 700 },
          { type: "finding" as const, content: "9 refresh briefs generated. Average effort estimate: 4 hours per refresh.", delayMs: 600 },
          { type: "handoff" as const, content: "Briefs forwarded to Demand Wave Predictor.", delayMs: 300 },
        ],
        summary: "9 refresh briefs generated — avg 4h effort, avg +22% projected sessions lift",
      },
      {
        agentName: "Demand Wave Predictor",
        title: "Predicting demand waves for new content opportunities",
        thinkingLines: [
          { type: "skill" as const, content: "Executing skill: trend-detector + keyword-demand-forecaster", delayMs: 500 },
          { type: "finding" as const, content: "Rising demand: 'AI governance framework' +89% YoY. 'Agentic AI definition' +134% in 90 days.", delayMs: 800 },
          { type: "finding" as const, content: "2 high-priority new content opportunities identified. Combined addressable search volume: 8,500/mo.", delayMs: 700 },
          { type: "finding" as const, content: "Triggering Repurpose Engine signal: BFSI Compliance blog refresh creates 5 format repurpose opportunities.", delayMs: 600 },
          { type: "handoff" as const, content: "Demand signals forwarded to Compounding Action Planner.", delayMs: 300 },
        ],
        summary: "2 new content opportunities — 8,500/mo addressable search. Repurpose signal triggered.",
      },
      {
        agentName: "Compounding Action Planner",
        title: "Building 90-day compounding action plan",
        thinkingLines: [
          { type: "skill" as const, content: "Executing skill: action-plan-builder + calendar-scheduler", delayMs: 500 },
          { type: "finding" as const, content: `90-day plan: 6 prioritized actions across ${DEMO_ACTION_PLAN.length} weeks. Expected compounding impact: +34% organic sessions by day 90.`, delayMs: 800 },
          { type: "finding" as const, content: "Kanban board populated: 2 Refresh, 2 Expand, 2 Cluster, 2 New, 1 Archive.", delayMs: 700 },
          { type: "finding" as const, content: "Monthly auto-schedule set. Next automated run: 30 days. Slack digest queued for Monday 9am.", delayMs: 600 },
          { type: "handoff" as const, content: "Action plan complete. Artifacts: 90-day PDF, board JSON, Slack digest ready.", delayMs: 300 },
        ],
        summary: "90-day plan built — 6 actions, +34% organic sessions projected by day 90",
      },
    ];

    await runStubWorkflow("Content Compounding Engine", steps);
    set({ running: false, runComplete: true, lastRun: Date.now() });
  },

  downloadActionPlanPDF: () => {
    const { actionPlan } = get();
    const html = `<!DOCTYPE html><html><head><title>90-Day Content Compounding Plan</title>
<style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;color:#3a1f0e;line-height:1.6}
h1{color:hsl(25,62%,25%)}table{width:100%;border-collapse:collapse;margin-top:20px}
th{background:hsl(25,62%,25%);color:#fff;padding:10px;text-align:left;font-size:12px}
td{padding:10px;border-bottom:1px solid #e5e0d8;font-size:12px}tr:nth-child(even){background:#f8f2e9}</style>
</head><body>
<h1>90-Day Content Compounding Action Plan</h1>
<p><strong>Generated by:</strong> Skott Content Compounding Engine (7-agent)</p>
<p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
<h2>Action Plan</h2>
<table><tr><th>Week</th><th>Action</th><th>Expected Impact</th><th>Effort</th></tr>
${actionPlan.map(a => `<tr><td>Week ${a.week}</td><td>${a.action}</td><td>${a.expectedImpact}</td><td style="text-transform:capitalize">${a.effort}</td></tr>`).join("")}
</table></body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "90-day-compounding-plan.html"; a.click();
    URL.revokeObjectURL(url);
  },

  downloadBoardJSON: () => {
    const { contentItems } = get();
    const blob = new Blob([JSON.stringify({ board: contentItems, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "compounding-board.json"; a.click();
    URL.revokeObjectURL(url);
  },

  downloadSlackDigest: () => {
    const { actionPlan, topicClusters } = get();
    const text = [
      "📊 *Weekly Content Compounding Digest* — Skott by Lyzr",
      "",
      "*Top Priority Actions This Week:*",
      ...actionPlan.slice(0, 3).map(a => `• ${a.action} → ${a.expectedImpact}`),
      "",
      "*Authority Gap Watch:*",
      ...topicClusters.filter(c => c.gap === "critical").map(c => `🔴 ${c.cluster}: ${c.recommendedAction}`),
      "",
      "_Next auto-run: 30 days. Full report in Content Compounding dashboard._",
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "compounding-slack-digest.txt"; a.click();
    URL.revokeObjectURL(url);
  },
}));
