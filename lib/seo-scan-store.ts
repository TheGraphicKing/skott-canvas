"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SkillId = "crawler" | "queue" | "extract" | "analyzer";
export type SkillStatus = "idle" | "running" | "done";
export type ScanPhase = "idle" | "running" | "done" | "error";

const SKILL_ID_MAP: Record<string, SkillId> = {
  crawler_worker: "crawler",
  page_queue: "queue",
  html_extraction: "extract",
  analyzer: "analyzer",
  crawler: "crawler",
  queue: "queue",
  extract: "extract",
};

export type RecoPhase = "idle" | "loading" | "done" | "error";

export interface SeoScanState {
  siteUrl: string;
  phase: ScanPhase;
  skills: Record<SkillId, SkillStatus>;
  pipelineMsg: string;
  errorMsg: string | null;
  auditResult: unknown | null;
  startedAt: string | null;

  // Opportunities
  recoPhase: RecoPhase;
  recoData: unknown | null;
  recoChecked: Record<string, boolean>;
  recoErrorMsg: string | null;
  recoStartedAt: string | null;

  setSiteUrl: (url: string) => void;
  startScan: () => Promise<void>;
  reset: () => void;

  startRecos: () => Promise<void>;
  resetRecos: () => void;
  toggleRecoChecked: (title: string) => void;
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_seo_scan_store__: ReturnType<typeof createSeoScanStore> | undefined;
}

const INITIAL_SKILLS: Record<SkillId, SkillStatus> = {
  crawler: "idle", queue: "idle", extract: "idle", analyzer: "idle",
};

// Track in-flight abort controllers in module scope (not persisted)
let activeController: AbortController | null = null;
let activeRecoController: AbortController | null = null;

function createSeoScanStore() {
  return create<SeoScanState>()(
    persist(
      (set, get) => ({
        siteUrl: "https://lyzr.ai",
        phase: "idle",
        skills: INITIAL_SKILLS,
        pipelineMsg: "Starting pipeline…",
        errorMsg: null,
        auditResult: null,
        startedAt: null,

        recoPhase: "idle",
        recoData: null,
        recoChecked: {},
        recoErrorMsg: null,
        recoStartedAt: null,

        setSiteUrl: (url) => set({ siteUrl: url }),

        resetRecos: () => {
          activeRecoController?.abort();
          activeRecoController = null;
          set({ recoPhase: "idle", recoData: null, recoChecked: {}, recoErrorMsg: null, recoStartedAt: null });
        },

        toggleRecoChecked: (title) => {
          set((s) => ({ recoChecked: { ...s.recoChecked, [title]: !s.recoChecked[title] } }));
        },

        startRecos: async () => {
          const { auditResult, siteUrl, recoPhase } = get();
          if (!auditResult) return;
          if (recoPhase === "loading") return;

          activeRecoController?.abort();
          activeRecoController = new AbortController();

          set({
            recoPhase: "loading",
            recoData: null,
            recoChecked: {},
            recoErrorMsg: null,
            recoStartedAt: new Date().toISOString(),
          });

          try {
            const res = await fetch("/api/website-seo-recommendations", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ auditResult, siteUrl }),
              signal: activeRecoController.signal,
            });

            const reader = res.body?.getReader();
            if (!reader) throw new Error("No response body");
            const decoder = new TextDecoder();
            let buffer = "";
            let currentEvent = "";

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() ?? "";

              for (const line of lines) {
                if (line.startsWith("event:")) {
                  currentEvent = line.slice(6).trim();
                } else if (line.startsWith("data:")) {
                  const raw = line.slice(5).trim();
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  let payload: any = {};
                  try { payload = JSON.parse(raw); } catch { /* ignore */ }

                  if (currentEvent === "recommendations") {
                    set({ recoData: payload, recoPhase: "done" });
                  }
                  currentEvent = "";
                }
              }
            }
            if (get().recoPhase !== "done") set({ recoPhase: "done" });
          } catch (err) {
            if ((err as Error).name !== "AbortError") {
              set({
                recoPhase: "error",
                recoErrorMsg: (err as Error).message || "Failed to generate recommendations.",
              });
            }
          } finally {
            activeRecoController = null;
          }
        },

        reset: () => {
          activeController?.abort();
          activeRecoController?.abort();
          activeController = null;
          activeRecoController = null;
          set({
            phase: "idle",
            skills: INITIAL_SKILLS,
            pipelineMsg: "Starting pipeline…",
            errorMsg: null,
            auditResult: null,
            startedAt: null,
            recoPhase: "idle",
            recoData: null,
            recoChecked: {},
            recoErrorMsg: null,
            recoStartedAt: null,
          });
        },

        startScan: async () => {
          const { siteUrl } = get();
          if (!siteUrl.trim()) return;
          if (get().phase === "running") return;

          activeController?.abort();
          activeController = new AbortController();

          set({
            phase: "running",
            skills: INITIAL_SKILLS,
            pipelineMsg: "Starting pipeline…",
            errorMsg: null,
            auditResult: null,
            startedAt: new Date().toISOString(),
          });

          try {
            const res = await fetch("/api/website-audit", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ siteUrl: siteUrl.trim() }),
              signal: activeController.signal,
            });

            const reader = res.body?.getReader();
            if (!reader) throw new Error("No response body");

            const decoder = new TextDecoder();
            let buffer = "";
            let currentEvent = "";

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() ?? "";

              for (const line of lines) {
                if (line.startsWith("event:")) {
                  currentEvent = line.slice(6).trim();
                } else if (line.startsWith("data:")) {
                  const raw = line.slice(5).trim();
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  let payload: any = {};
                  try { payload = JSON.parse(raw); } catch { /* ignore */ }

                  if (currentEvent === "agent_calling") {
                    const sid = SKILL_ID_MAP[payload.skill as string];
                    if (sid) set((s) => ({ skills: { ...s.skills, [sid]: "running" } }));
                    if (payload.message) set({ pipelineMsg: payload.message });
                  } else if (currentEvent === "skill_done") {
                    const sid = SKILL_ID_MAP[payload.skill as string];
                    if (sid) set((s) => ({ skills: { ...s.skills, [sid]: "done" } }));
                    if (payload.message) set({ pipelineMsg: payload.message });
                  } else if (currentEvent === "result") {
                    set({ auditResult: payload });
                  } else if (currentEvent === "pipeline_done") {
                    set({ phase: "done" });
                  } else if (currentEvent === "pipeline_error") {
                    set({
                      phase: "error",
                      errorMsg: typeof payload?.message === "string" ? payload.message : "Pipeline failed.",
                    });
                  }
                  currentEvent = "";
                }
              }
            }
          } catch (err) {
            if ((err as Error).name !== "AbortError") {
              set({
                phase: "error",
                errorMsg: (err as Error).message || "Network error while running scan.",
              });
            }
          } finally {
            activeController = null;
          }
        },
      }),
      {
        name: "lyzr-seo-scan",
        // On rehydrate, mark a stale running scan (>10 min) as errored.
        // A running scan after a full reload is lost (the fetch died with the page) — flip to idle.
        onRehydrateStorage: () => (state) => {
          if (!state) return;
          if (state.phase === "running") {
            const age = state.startedAt ? Date.now() - new Date(state.startedAt).getTime() : Infinity;
            state.phase = "idle";
            state.skills = INITIAL_SKILLS;
            state.pipelineMsg = "Starting pipeline…";
            state.errorMsg = age > 10 * 60 * 1000
              ? "Previous scan timed out — start a new one."
              : "Scan was interrupted by a page reload — start a new one.";
          }
          if (state.recoPhase === "loading") {
            state.recoPhase = "idle";
            state.recoErrorMsg = "Recommendations generation was interrupted by a page reload — start again.";
          }
        },
      },
    ),
  );
}

export const useSeoScanStore =
  globalThis.__lyzr_seo_scan_store__ ?? createSeoScanStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_seo_scan_store__ = useSeoScanStore;
}
