"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StudioKind = "social" | "content" | "creative" | "email";

export type StudioJobStatus = "running" | "done" | "error";

export interface StudioJob {
  jobId: string;
  studioKind: StudioKind;
  name: string;
  input: Record<string, unknown>;
  status: StudioJobStatus;
  results?: unknown;
  error?: string;
  startedAt: string;
  completedAt?: string;
  savedId?: string;
  saveError?: string;
  decisionId?: string;
  visible: boolean;
  modalOpen: boolean;
}

const STUDIO_KIND_TO_DECISION: Record<StudioKind, string> = {
  social: "social-studio",
  content: "content-studio",
  creative: "creative-studio",
  email: "email-studio",
};

const STUDIO_KIND_TO_COLLECTION: Record<StudioKind, string> = {
  social: "social_studios",
  content: "content_studios",
  creative: "creative_studios",
  email: "email_studios",
};

function deriveSummary(job: StudioJob): string {
  const input = job.input ?? {};
  try {
    if (job.studioKind === "social") {
      const platforms = Array.isArray((input as { platforms?: unknown }).platforms)
        ? ((input as { platforms?: unknown[] }).platforms as unknown[])
        : [];
      return `${platforms.length} platform${platforms.length === 1 ? "" : "s"}`;
    }
    if (job.studioKind === "content") {
      const ct = (input as { contentType?: unknown }).contentType;
      return typeof ct === "string" ? ct : "Content";
    }
    if (job.studioKind === "email") {
      const types = Array.isArray((input as { emailTypes?: unknown }).emailTypes)
        ? ((input as { emailTypes?: unknown[] }).emailTypes as unknown[])
        : [];
      return types.filter((t) => typeof t === "string").join(", ") || "Email";
    }
    if (job.studioKind === "creative") {
      const at = Array.isArray((input as { assetTypes?: unknown }).assetTypes)
        ? ((input as { assetTypes?: unknown[] }).assetTypes as unknown[])
        : [];
      return `${at.length} asset${at.length === 1 ? "" : "s"}`;
    }
  } catch {
    // ignore
  }
  return "";
}

export interface OpenIntent {
  studioKind: StudioKind;
  jobId: string;
}

export interface StartJobArgs {
  studioKind: StudioKind;
  name: string;
  input: Record<string, unknown>;
  generateUrl: string;
  saveUrl: string;
  extractResults: (apiResponse: unknown) => unknown;
  buildSavePayload: (job: StudioJob, results: unknown) => Record<string, unknown>;
}

interface StudioJobsStore {
  jobs: Record<string, StudioJob>;
  openIntent: OpenIntent | null;

  startJob: (args: StartJobArgs) => string;
  setModalOpen: (jobId: string, open: boolean) => void;
  dismissJob: (jobId: string) => void;
  removeJob: (jobId: string) => void;
  setOpenIntent: (intent: OpenIntent | null) => void;
  clearOpenIntent: () => void;
  _patch: (jobId: string, patch: Partial<StudioJob>) => void;
}

// Module-level (not persisted) — abort controllers for in-flight requests
const controllers = new Map<string, AbortController>();

// Reuse a single store across HMR reloads in dev
const STORE_KEY = "__lyzr_studio_jobs_store__";

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_studio_jobs_store__: ReturnType<typeof createStudioJobsStore> | undefined;
}

function createStudioJobsStore() {
  return create<StudioJobsStore>()(
    persist(
      (set, get) => ({
        jobs: {},
        openIntent: null,

        _patch: (jobId, patch) => {
          set((s) => {
            const existing = s.jobs[jobId];
            if (!existing) return s;
            return { jobs: { ...s.jobs, [jobId]: { ...existing, ...patch } } };
          });
        },

        startJob: (args) => {
          const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          const startedAt = new Date().toISOString();
          const job: StudioJob = {
            jobId,
            studioKind: args.studioKind,
            name: args.name,
            input: args.input,
            status: "running",
            startedAt,
            visible: true,
            modalOpen: true,
          };
          set((s) => ({ jobs: { ...s.jobs, [jobId]: job } }));

          const ac = new AbortController();
          controllers.set(jobId, ac);

          // Fire generate (do not block)
          (async () => {
            try {
              const res = await fetch(args.generateUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(args.input),
                signal: ac.signal,
              });
              const data = await res.json().catch(() => ({}));
              if (!res.ok) {
                const msg =
                  (data && typeof data === "object" && "error" in data
                    ? String((data as { error?: unknown }).error)
                    : null) || "Generation failed";
                get()._patch(jobId, {
                  status: "error",
                  error: msg,
                  completedAt: new Date().toISOString(),
                });
                return;
              }
              const results = args.extractResults(data);
              get()._patch(jobId, {
                status: "done",
                results,
                completedAt: new Date().toISOString(),
              });

              // Auto-save
              try {
                const updated = get().jobs[jobId];
                if (!updated) return;
                const payload = args.buildSavePayload(updated, results);
                const saveRes = await fetch(args.saveUrl, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payload),
                });
                const saveData = await saveRes.json().catch(() => ({}));
                if (!saveRes.ok) {
                  const msg =
                    (saveData && typeof saveData === "object" && "error" in saveData
                      ? String((saveData as { error?: unknown }).error)
                      : null) || "Save failed";
                  get()._patch(jobId, { saveError: msg });
                  return;
                }
                const savedId =
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  (saveData as any)?.studio?.id ?? `studio-${Date.now()}`;
                get()._patch(jobId, { savedId, saveError: undefined });

                // Best-effort: submit a decision-inbox entry for CMO review.
                try {
                  const current = get().jobs[jobId];
                  if (current) {
                    const decRes = await fetch("/api/decisions", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        kind: STUDIO_KIND_TO_DECISION[current.studioKind],
                        title: `${STUDIO_LABEL[current.studioKind]}: ${current.name}`,
                        summary: deriveSummary(current),
                        payload: results,
                        refCollection: STUDIO_KIND_TO_COLLECTION[current.studioKind],
                        refId: savedId,
                      }),
                    });
                    if (decRes.ok) {
                      const decData = await decRes.json().catch(() => ({}));
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const decisionId = (decData as any)?.decision?.id;
                      if (typeof decisionId === "string") {
                        get()._patch(jobId, { decisionId });
                      }
                    }
                  }
                } catch {
                  // never break the parent flow
                }
              } catch (e) {
                get()._patch(jobId, {
                  saveError: e instanceof Error ? e.message : "Save failed",
                });
              }
            } catch (e) {
              if ((e as { name?: string })?.name === "AbortError") return;
              get()._patch(jobId, {
                status: "error",
                error: e instanceof Error ? e.message : "Generation failed",
                completedAt: new Date().toISOString(),
              });
            } finally {
              controllers.delete(jobId);
            }
          })();

          return jobId;
        },

        setModalOpen: (jobId, open) => {
          get()._patch(jobId, { modalOpen: open });
        },

        dismissJob: (jobId) => {
          get()._patch(jobId, { visible: false });
        },

        removeJob: (jobId) => {
          const ac = controllers.get(jobId);
          if (ac) {
            ac.abort();
            controllers.delete(jobId);
          }
          set((s) => {
            const next = { ...s.jobs };
            delete next[jobId];
            return { jobs: next };
          });
        },

        setOpenIntent: (intent) => set({ openIntent: intent }),
        clearOpenIntent: () => set({ openIntent: null }),
      }),
      {
        name: "lyzr-studio-jobs",
        // On rehydrate, flip stuck running jobs to error
        onRehydrateStorage: () => (state) => {
          if (!state) return;
          const TEN_MIN = 10 * 60 * 1000;
          const now = Date.now();
          const nextJobs: Record<string, StudioJob> = {};
          for (const [id, job] of Object.entries(state.jobs)) {
            if (
              job.status === "running" &&
              now - new Date(job.startedAt).getTime() > TEN_MIN
            ) {
              nextJobs[id] = {
                ...job,
                status: "error",
                error: "Lost connection — please retry",
                completedAt: new Date().toISOString(),
                modalOpen: false,
              };
            } else if (job.status === "running") {
              // Page reload killed the in-flight fetch — mark as error
              nextJobs[id] = {
                ...job,
                status: "error",
                error: "Lost connection — please retry",
                completedAt: new Date().toISOString(),
                modalOpen: false,
              };
            } else {
              nextJobs[id] = { ...job, modalOpen: false };
            }
          }
          state.jobs = nextJobs;
          state.openIntent = null;
        },
      },
    ),
  );
}

export const useStudioJobs =
  globalThis.__lyzr_studio_jobs_store__ ?? createStudioJobsStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_studio_jobs_store__ = useStudioJobs;
}

// Convenience hook
export function useStudioJob(jobId: string | null | undefined): StudioJob | null {
  return useStudioJobs((s) => (jobId ? s.jobs[jobId] ?? null : null));
}

// Helper: studio-specific routes
export const STUDIO_ROUTES: Record<StudioKind, string> = {
  social: "/social",
  content: "/content-studio",
  creative: "/creative-hub",
  email: "/email-crm",
};

export const STUDIO_LABEL: Record<StudioKind, string> = {
  social: "Social Studio",
  content: "Content Studio",
  creative: "Creative Hub",
  email: "Email Studio",
};
