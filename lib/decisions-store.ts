"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Decision, DecisionStatus } from "@/lib/decisions-types";

interface DecisionsStore {
  decisions: Decision[];
  loadedAt: string | null;
  loading: boolean;

  reload: () => Promise<void>;
  applyPatch: (id: string, patch: Partial<Decision>) => void;
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_decisions_store__: ReturnType<typeof createDecisionsStore> | undefined;
}

function createDecisionsStore() {
  return create<DecisionsStore>()(
    persist(
      (set) => ({
        decisions: [],
        loadedAt: null,
        loading: false,

        reload: async () => {
          set({ loading: true });
          try {
            const res = await fetch("/api/decisions");
            const data = await res.json();
            if (res.ok && Array.isArray(data?.decisions)) {
              set({
                decisions: data.decisions as Decision[],
                loadedAt: new Date().toISOString(),
                loading: false,
              });
              return;
            }
          } catch {
            // ignore network errors, keep previous cache
          }
          set({ loading: false });
        },

        applyPatch: (id, patch) => {
          set((s) => ({
            decisions: s.decisions.map((d) =>
              d.id === id ? { ...d, ...patch } : d,
            ),
          }));
        },
      }),
      { name: "lyzr-decisions" },
    ),
  );
}

export const useDecisionsStore =
  globalThis.__lyzr_decisions_store__ ?? createDecisionsStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_decisions_store__ = useDecisionsStore;
}

export function useDecisionsByStatus(status: DecisionStatus | "all") {
  return useDecisionsStore((s) =>
    status === "all" ? s.decisions : s.decisions.filter((d) => d.status === status),
  );
}
