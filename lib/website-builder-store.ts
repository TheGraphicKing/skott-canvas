"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AssetType = "blog" | "landing" | "playbook";
export type BuilderPhase = "idle" | "generating" | "done" | "error";

export interface BlogForm {
  title: string; thesis: string; audience: string;
  wordCount: "800" | "1500" | "2000";
  products: string[]; customerStory: string; keywords: string; cta: string;
}
export interface LandingForm {
  headline: string; subhead: string; product: string; industry: string;
  audience: string; painPoints: string; primaryCta: string; trustLogos: string;
}
export interface PlaybookForm {
  title: string; useCase: string; persona: string;
  timeToShip: "30 days" | "60 days" | "90 days";
  stackAssumptions: string; successMetrics: string; cta: string;
}

export interface WebsiteBuilderState {
  assetType: AssetType;
  blog: BlogForm;
  landing: LandingForm;
  playbook: PlaybookForm;

  phase: BuilderPhase;
  output: string;
  errorMsg: string | null;
  published: boolean;
  startedAt: string | null;

  setAssetType: (t: AssetType) => void;
  setBlog: (patch: Partial<BlogForm>) => void;
  setLanding: (patch: Partial<LandingForm>) => void;
  setPlaybook: (patch: Partial<PlaybookForm>) => void;

  startGenerate: () => Promise<void>;
  cancelGenerate: () => void;
  reset: () => void;
  markPublished: () => void;
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_website_builder_store__: ReturnType<typeof createStore> | undefined;
}

const initialBlog: BlogForm = {
  title: "", thesis: "", audience: "", wordCount: "1500",
  products: [], customerStory: "", keywords: "", cta: "Book a 30-minute demo",
};
const initialLanding: LandingForm = {
  headline: "", subhead: "", product: "Lyzr Agent Studio", industry: "",
  audience: "", painPoints: "", primaryCta: "Book a 30-minute demo", trustLogos: "",
};
const initialPlaybook: PlaybookForm = {
  title: "", useCase: "Sales SDR Agent", persona: "", timeToShip: "30 days",
  stackAssumptions: "", successMetrics: "", cta: "Download the playbook",
};

// Module-scope: not persisted, survives unmounts.
let activeController: AbortController | null = null;

function buildPayload(s: WebsiteBuilderState) {
  if (s.assetType === "blog") return { assetType: "blog", brief: s.blog };
  if (s.assetType === "landing") return { assetType: "landing", brief: s.landing };
  return { assetType: "playbook", brief: s.playbook };
}

function requiredOk(s: WebsiteBuilderState): string | null {
  if (s.assetType === "blog") {
    if (!s.blog.title.trim() || !s.blog.thesis.trim()) return "Title and thesis are required.";
  } else if (s.assetType === "landing") {
    if (!s.landing.headline.trim() || !s.landing.product.trim()) return "Headline and product are required.";
  } else {
    if (!s.playbook.title.trim() || !s.playbook.useCase.trim()) return "Title and use case are required.";
  }
  return null;
}

function createStore() {
  return create<WebsiteBuilderState>()(
    persist(
      (set, get) => ({
        assetType: "blog",
        blog: initialBlog,
        landing: initialLanding,
        playbook: initialPlaybook,

        phase: "idle",
        output: "",
        errorMsg: null,
        published: false,
        startedAt: null,

        setAssetType: (t) => set({ assetType: t, output: "", errorMsg: null, published: false, phase: "idle" }),
        setBlog: (patch) => set((s) => ({ blog: { ...s.blog, ...patch } })),
        setLanding: (patch) => set((s) => ({ landing: { ...s.landing, ...patch } })),
        setPlaybook: (patch) => set((s) => ({ playbook: { ...s.playbook, ...patch } })),

        markPublished: () => set({ published: true }),

        reset: () => {
          if (activeController) { activeController.abort(); activeController = null; }
          set({ phase: "idle", output: "", errorMsg: null, published: false, startedAt: null });
        },

        cancelGenerate: () => {
          if (activeController) { activeController.abort(); activeController = null; }
          set({ phase: "idle" });
        },

        startGenerate: async () => {
          const state = get();
          if (state.phase === "generating") return;
          const err = requiredOk(state);
          if (err) { set({ errorMsg: err, phase: "error" }); return; }

          if (activeController) activeController.abort();
          const controller = new AbortController();
          activeController = controller;

          set({
            phase: "generating", output: "", errorMsg: null, published: false,
            startedAt: new Date().toISOString(),
          });

          try {
            const res = await fetch("/api/website-builder", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(buildPayload(state)),
              signal: controller.signal,
            });

            if (!res.ok || !res.body) {
              const txt = await res.text().catch(() => "");
              let msg = "Generation failed.";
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
                  if (data.event === "delta") set((s) => ({ output: s.output + data.text }));
                  if (data.event === "error") set({ phase: "error", errorMsg: data.message || "Generation failed." });
                } catch {}
              }
            }

            // If we made it here without setting error, mark done.
            const finalPhase = get().phase;
            if (finalPhase === "generating") set({ phase: "done" });
          } catch (e) {
            const name = (e as Error).name;
            if (name === "AbortError") return; // user-initiated cancel
            set({ phase: "error", errorMsg: (e as Error).message });
          } finally {
            if (activeController === controller) activeController = null;
          }
        },
      }),
      {
        name: "lyzr-website-builder",
        // Persist only the brief form fields. `output`, `phase`, and `errorMsg`
        // are intentionally NOT persisted — writing the streaming output to
        // localStorage on every token can hit quota and silently drop updates.
        // Generation already survives tab switches because the abort controller
        // and Zustand state live in module scope.
        partialize: (s) => ({
          assetType: s.assetType,
          blog: s.blog,
          landing: s.landing,
          playbook: s.playbook,
        }),
      },
    ),
  );
}

export const useWebsiteBuilderStore =
  globalThis.__lyzr_website_builder_store__ ?? createStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_website_builder_store__ = useWebsiteBuilderStore;
}
