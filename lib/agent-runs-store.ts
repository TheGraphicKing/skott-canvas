"use client";

import { create } from "zustand";
import type { RecipeReport } from "./seo-choreographer-script";

export type RunStatus = "success" | "failed" | "running";

export interface RunStep {
  skill: string;
  input: string;
  output: string;
  durationMs: number;
  status: "success" | "failed";
}

export interface AgentRun {
  id: string;
  agentName: string;
  workflowName: string;
  status: RunStatus;
  startedAt: string;
  durationMs: number;
  tokensUsed: number;
  triggeredBy: string;
  steps: RunStep[];
  deliverables?: { id: string; name: string; ext: string }[];
  source?: "manual" | "seo-workspace";
  seoScriptId?: string;
  seoTargetUrl?: string;
  seoTargetKeyword?: string;
  seoBeforeScore?: number;
  seoAfterScore?: number;
  seoFindingsCount?: number;
  seoReport?: RecipeReport;
}

const SEED_RUNS: AgentRun[] = [
  {
    id: "run_001",
    agentName: "Content Strategist",
    workflowName: "BFSI Blog Series — Week 3",
    status: "success",
    startedAt: "Today 09:14 AM",
    durationMs: 124000,
    tokensUsed: 42300,
    triggeredBy: "Campaign Chip",
    steps: [
      {
        skill: "web-search",
        input: "BFSI AI compliance trends 2025",
        output: "Found 12 relevant sources. Top topics: AI in lending, fraud detection ML, RBI guidelines.",
        durationMs: 8200,
        status: "success",
      },
      {
        skill: "content-generator",
        input: "Write 800-word blog on AI in BFSI compliance",
        output: "Generated article with 3 key sections: regulatory landscape, implementation risks, Lyzr differentiators.",
        durationMs: 38400,
        status: "success",
      },
      {
        skill: "brand-qc",
        input: "Review for brand voice compliance",
        output: "0 violations. Tone: professional, authoritative. Recommended 2 phrasing tweaks.",
        durationMs: 12100,
        status: "success",
      },
    ],
  },
  {
    id: "run_002",
    agentName: "SEO Intelligence",
    workflowName: "Weekly Keyword Cluster Refresh",
    status: "success",
    startedAt: "Today 08:30 AM",
    durationMs: 195000,
    tokensUsed: 61700,
    triggeredBy: "Scheduled (weekly)",
    steps: [
      {
        skill: "keyword-research",
        input: "Cluster: AI marketing automation, Q2 2025",
        output: "Identified 47 new keywords. 12 high-opportunity with KD < 40. Added to tracking.",
        durationMs: 52000,
        status: "success",
      },
      {
        skill: "serp-analyzer",
        input: "Top 10 SERP analysis for 'AI content automation'",
        output: "Competitors: Jasper, Copy.ai rank #1–3. Lyzr ranks #9. Gap: missing FAQ schema.",
        durationMs: 31000,
        status: "success",
      },
    ],
  },
  {
    id: "run_003",
    agentName: "Competitor Intel",
    workflowName: "Jasper Counter-Post Generation",
    status: "failed",
    startedAt: "Today 07:55 AM",
    durationMs: 43000,
    tokensUsed: 9800,
    triggeredBy: "Manual (counter-post button)",
    steps: [
      {
        skill: "web-fetch",
        input: "Fetch Jasper Enterprise announcement post",
        output: "Successfully fetched post content. Sentiment: promotional. Claim: 3× faster content.",
        durationMs: 4100,
        status: "success",
      },
      {
        skill: "counter-post-generator",
        input: "Generate LinkedIn counter-post for Jasper Enterprise claim",
        output: "Error: rate limit exceeded on language model endpoint. Retry in 60s.",
        durationMs: 38900,
        status: "failed",
      },
    ],
  },
  {
    id: "run_004",
    agentName: "Brand QC",
    workflowName: "LinkedIn Post Batch Review — May 23",
    status: "success",
    startedAt: "Yesterday 04:12 PM",
    durationMs: 47000,
    tokensUsed: 18200,
    triggeredBy: "Scheduled (daily)",
    steps: [
      {
        skill: "brand-qc",
        input: "Review 8 queued LinkedIn posts for brand compliance",
        output: "7/8 passed. 1 flagged: 'synergy' is on the banned vocabulary list. Suggested replacement: 'collaboration'.",
        durationMs: 47000,
        status: "success",
      },
    ],
  },
  {
    id: "run_005",
    agentName: "Campaign Strategist",
    workflowName: "Q3 Campaign Brief — AWS Partnership",
    status: "success",
    startedAt: "Yesterday 02:48 PM",
    durationMs: 84000,
    tokensUsed: 33400,
    triggeredBy: "Campaign Chip",
    steps: [
      {
        skill: "icp-research",
        input: "AWS partnership — identify target ICP segments",
        output: "Primary ICP: VP Engineering at cloud-native SaaS (500–5000 employees). Secondary: Director DevOps.",
        durationMs: 22100,
        status: "success",
      },
      {
        skill: "campaign-brief-generator",
        input: "Draft Q3 campaign brief for AWS partnership",
        output: "Brief generated: 3 channels (LinkedIn, PR, email), 6-week timeline, $28K budget allocation.",
        durationMs: 61900,
        status: "success",
      },
    ],
  },
  {
    id: "run_006",
    agentName: "Chief of Staff",
    workflowName: "Morning Marketing Brief",
    status: "success",
    startedAt: "Today 07:00 AM",
    durationMs: 78000,
    tokensUsed: 28100,
    triggeredBy: "Scheduled (daily 7am)",
    steps: [
      {
        skill: "data-aggregator",
        input: "Pull last 24h performance data: campaigns, SEO, social",
        output: "Aggregated 14 data sources. Highlights: BFSI campaign CTR up 0.4%; LinkedIn impressions +12%.",
        durationMs: 31000,
        status: "success",
      },
      {
        skill: "brief-generator",
        input: "Generate executive morning brief",
        output: "Brief ready: 3 wins, 2 risks, 1 decision needed. Sent to Slack #marketing-ops.",
        durationMs: 47000,
        status: "success",
      },
    ],
  },
];

interface AgentRunsStore {
  runs: AgentRun[];
  addRun: (run: AgentRun) => void;
  getRun: (id: string) => AgentRun | undefined;
  getRunsByScriptId: (scriptId: string) => AgentRun[];
}

function createStore() {
  return create<AgentRunsStore>((set, get) => ({
    runs: SEED_RUNS,
    addRun: (run) => set((s) => ({ runs: [run, ...s.runs] })),
    getRun: (id) => get().runs.find((r) => r.id === id),
    getRunsByScriptId: (scriptId) =>
      get().runs.filter((r) => r.source === "seo-workspace" && r.seoScriptId === scriptId),
  }));
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_agent_runs_store__: ReturnType<typeof createStore> | undefined;
}

export const useAgentRunsStore =
  globalThis.__lyzr_agent_runs_store__ ?? createStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_agent_runs_store__ = useAgentRunsStore;
}
