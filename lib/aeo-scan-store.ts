"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AeoStageId = "crawler" | "extract" | "tech" | "analyzer" | "scoring" | "recommend" | "report";
export type StageStatus = "idle" | "running" | "done" | "error";
export type ScanPhase = "idle" | "running" | "done" | "error";

export const AEO_STAGES: { id: AeoStageId; label: string; icon: string }[] = [
  { id: "crawler",   label: "Crawler Engine",         icon: "🕷️" },
  { id: "extract",   label: "Page Extraction",        icon: "🔬" },
  { id: "tech",      label: "Technical Analysis",     icon: "⚙️" },
  { id: "analyzer",  label: "Analyzer Agents",        icon: "🧠" },
  { id: "scoring",   label: "Scoring Engine",         icon: "📊" },
  { id: "recommend", label: "Recommendation Engine", icon: "💡" },
  { id: "report",    label: "Report Generator",       icon: "📄" },
];

export type PageKind = "homepage" | "docs" | "api" | "pricing" | "integrations" | "blog";

export interface PageRowLive {
  kind: PageKind;
  url: string;
  status: number;
  bytes?: number;
  loadMs?: number;
  missing?: boolean;
  h1?: string;
  schemaTypes?: string[];
  wordCount?: number;
  tech?: {
    definitionClarity: number;
    schemaCoverage: number;
    structure: number;
    citability: number;
    total: number;
    signals: Record<string, boolean>;
  };
  agentScore?: number;
  finalScore?: number;
  notes?: string;
}

export interface AeoReport {
  siteUrl: string;
  startedAt: string;
  finishedAt: string;
  overall: { score: number; grade: string; citationLikelihood: "low" | "medium" | "high" };
  dimensions: { definitionClarity: number; schemaCoverage: number; structure: number; citability: number };
  pages: Array<{
    kind: PageKind;
    url: string;
    tech: PageRowLive["tech"];
    agentScore: number;
    agentNotes: string;
    finalScore: number;
  }>;
  recommendations: Array<{
    title: string;
    priority: "critical" | "high" | "medium" | "low";
    effort: "low" | "medium" | "high";
    points: number;
    description: string;
    appliesTo: string[];
  }>;
  keywords: Array<{
    keyword: string;
    intent: "definition" | "comparison" | "how-to" | "transactional" | "navigational";
    difficulty: "low" | "medium" | "high";
    rationale: string;
    suggestedPage: PageKind | "new-page";
  }>;
  summary: string;
}

export interface AeoHistoryEntry {
  siteUrl: string;
  updatedAt: string;
  overall: AeoReport["overall"];
}

export interface AeoScanState {
  siteUrl: string;
  phase: ScanPhase;
  stages: Record<AeoStageId, StageStatus>;
  pipelineMsg: string;
  errorMsg: string | null;
  pages: PageRowLive[];
  report: AeoReport | null;
  startedAt: string | null;

  history: AeoHistoryEntry[];
  hydratedFromDB: boolean;
  saving: boolean;
  saveError: string | null;

  setSiteUrl: (u: string) => void;
  startScan: () => Promise<void>;
  cancel: () => void;
  reset: () => void;
  loadFromDB: (siteUrl?: string) => Promise<void>;
  loadHistory: () => Promise<void>;
  deleteScan: (siteUrl: string) => Promise<void>;
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_aeo_scan_store__: ReturnType<typeof createStore> | undefined;
}

const INITIAL_STAGES: Record<AeoStageId, StageStatus> = {
  crawler: "idle", extract: "idle", tech: "idle",
  analyzer: "idle", scoring: "idle", recommend: "idle", report: "idle",
};

let activeController: AbortController | null = null;

function upsertPage(pages: PageRowLive[], patch: Partial<PageRowLive> & { kind: PageKind }): PageRowLive[] {
  const idx = pages.findIndex(p => p.kind === patch.kind);
  if (idx === -1) return [...pages, { url: "", status: 0, ...patch } as PageRowLive];
  const next = pages.slice();
  next[idx] = { ...next[idx], ...patch };
  return next;
}

function createStore() {
  return create<AeoScanState>()(
    persist(
      (set, get) => ({
        siteUrl: "https://lyzr.ai",
        phase: "idle",
        stages: { ...INITIAL_STAGES },
        pipelineMsg: "Starting pipeline…",
        errorMsg: null,
        pages: [],
        report: null,
        startedAt: null,

        history: [],
        hydratedFromDB: false,
        saving: false,
        saveError: null,

        setSiteUrl: (u) => set({ siteUrl: u }),

        loadFromDB: async (siteUrl) => {
          try {
            const target = siteUrl ?? get().siteUrl;
            const res = await fetch(`/api/aeo-scans?siteUrl=${encodeURIComponent(target)}`);
            if (!res.ok) return;
            const { report } = await res.json();
            if (report) {
              set({ report, phase: "done", hydratedFromDB: true, pages: report.pages?.map((p: AeoReport["pages"][number]) => ({
                kind: p.kind, url: p.url, status: 200,
                tech: p.tech, agentScore: p.agentScore, finalScore: p.finalScore, notes: p.agentNotes,
              })) ?? [] });
            } else {
              set({ hydratedFromDB: true });
            }
          } catch {
            set({ hydratedFromDB: true });
          }
        },

        loadHistory: async () => {
          try {
            const res = await fetch("/api/aeo-scans");
            if (!res.ok) return;
            const { scans } = await res.json();
            set({ history: (scans as AeoReport[]).map(s => ({ siteUrl: s.siteUrl, updatedAt: (s as AeoReport & { updatedAt?: string }).updatedAt ?? s.finishedAt, overall: s.overall })) });
          } catch {}
        },

        deleteScan: async (siteUrl) => {
          try {
            await fetch(`/api/aeo-scans?siteUrl=${encodeURIComponent(siteUrl)}`, { method: "DELETE" });
            set((s) => ({
              history: s.history.filter(h => h.siteUrl !== siteUrl),
              report: s.report?.siteUrl === siteUrl ? null : s.report,
            }));
          } catch {}
        },

        reset: () => {
          if (activeController) { activeController.abort(); activeController = null; }
          set({
            phase: "idle",
            stages: { ...INITIAL_STAGES },
            pipelineMsg: "Starting pipeline…",
            errorMsg: null,
            pages: [],
            report: null,
            startedAt: null,
          });
        },

        cancel: () => {
          if (activeController) { activeController.abort(); activeController = null; }
          set({ phase: "idle", pipelineMsg: "Cancelled" });
        },

        startScan: async () => {
          const state = get();
          if (state.phase === "running") return;
          if (activeController) activeController.abort();
          const controller = new AbortController();
          activeController = controller;

          set({
            phase: "running",
            stages: { ...INITIAL_STAGES },
            pipelineMsg: "Starting pipeline…",
            errorMsg: null,
            pages: [],
            report: null,
            startedAt: new Date().toISOString(),
          });

          try {
            const res = await fetch("/api/aeo-scan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ siteUrl: state.siteUrl }),
              signal: controller.signal,
            });
            if (!res.ok || !res.body) {
              const txt = await res.text().catch(() => "");
              let msg = "Scan failed.";
              try { msg = JSON.parse(txt).error || msg; } catch {}
              set({ phase: "error", errorMsg: msg });
              activeController = null;
              return;
            }
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n\n");
              buffer = lines.pop() ?? "";
              for (const line of lines) {
                if (!line.startsWith("data: ")) continue;
                try {
                  const data = JSON.parse(line.slice(6));
                  switch (data.event) {
                    case "skill_start":
                      set((s) => ({ stages: { ...s.stages, [data.skill as AeoStageId]: "running" }, pipelineMsg: `${data.label}…` }));
                      break;
                    case "skill_done":
                      set((s) => ({ stages: { ...s.stages, [data.skill as AeoStageId]: "done" } }));
                      break;
                    case "pipeline_msg":
                      set({ pipelineMsg: data.msg });
                      break;
                    case "page_extracted":
                      set((s) => ({ pages: upsertPage(s.pages, { kind: data.kind, url: data.url, status: data.status, bytes: data.bytes, loadMs: data.loadMs, missing: data.missing }) }));
                      break;
                    case "page_signal":
                      set((s) => ({ pages: upsertPage(s.pages, { kind: data.kind, h1: data.h1, schemaTypes: data.schemaTypes, wordCount: data.wordCount }) }));
                      break;
                    case "page_tech":
                      set((s) => ({ pages: upsertPage(s.pages, { kind: data.kind, tech: data.tech }) }));
                      break;
                    case "page_analyzed":
                      set((s) => ({ pages: upsertPage(s.pages, { kind: data.kind, agentScore: data.agentScore, finalScore: data.finalScore, notes: data.notes }) }));
                      break;
                    case "result":
                      set({ report: data.report, phase: "done", pipelineMsg: "Scan complete." });
                      // Refresh history list now that this scan is saved server-side.
                      void get().loadHistory();
                      break;
                    case "saved":
                      set({ saving: false, saveError: null });
                      break;
                    case "save_error":
                      set({ saving: false, saveError: data.message });
                      break;
                    case "pipeline_error":
                      set({ phase: "error", errorMsg: data.message });
                      break;
                  }
                } catch {}
              }
            }
            if (get().phase === "running") set({ phase: "done" });
          } catch (e) {
            if ((e as Error).name === "AbortError") return;
            set({ phase: "error", errorMsg: (e as Error).message });
          } finally {
            if (activeController === controller) activeController = null;
          }
        },
      }),
      {
        name: "lyzr-aeo-scan",
        partialize: (s) => ({
          siteUrl: s.siteUrl,
          phase: s.phase,
          stages: s.stages,
          pipelineMsg: s.pipelineMsg,
          errorMsg: s.errorMsg,
          pages: s.pages,
          report: s.report,
          startedAt: s.startedAt,
        }),
        onRehydrateStorage: () => (state) => {
          if (!state) return;
          if (state.phase === "running") {
            state.phase = "error";
            state.errorMsg = "Scan was interrupted by a page reload — start again.";
          }
        },
      },
    ),
  );
}

export const useAeoScanStore =
  globalThis.__lyzr_aeo_scan_store__ ?? createStore();
if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_aeo_scan_store__ = useAeoScanStore;
}
