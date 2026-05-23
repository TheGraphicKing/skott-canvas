"use client";

/**
 * In-memory cache for the four Channel pages' "saved studios" grids.
 *
 * Each page (Social / Content / Creative / Email) previously held its own
 * `useState([])` and re-fetched from MongoDB on every mount. Switching tabs
 * cleared that state, causing a flash + refetch every time.
 *
 * This module-level Zustand store keeps the lists in memory for the whole
 * session. First mount triggers `load(kind)` which fetches once; subsequent
 * mounts read the cached array immediately. Explicit `refresh(kind)` is used
 * after a save/delete to keep the cache fresh.
 */

import { create } from "zustand";

export type StudioKind = "social" | "content" | "creative" | "email";

const ENDPOINTS: Record<StudioKind, string> = {
  social:   "/api/social-studios",
  content:  "/api/content-studios",
  creative: "/api/creative-studios",
  email:    "/api/email-studios",
};

// We hold the studios as `unknown[]` and let each page cast to its own type.
// All four endpoints return `{ studios: T[] }`.
interface StudioCacheState {
  byKind:   Record<StudioKind, unknown[]>;
  loaded:   Record<StudioKind, boolean>;
  loading:  Record<StudioKind, boolean>;
  inFlight: Record<StudioKind, Promise<void> | null>;

  load:    (kind: StudioKind) => Promise<void>;
  refresh: (kind: StudioKind) => Promise<void>;
  removeOne: (kind: StudioKind, id: string) => Promise<void>;
  setAll:  (kind: StudioKind, studios: unknown[]) => void;
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_studio_cache_store__: ReturnType<typeof createStore> | undefined;
}

function createStore() {
  return create<StudioCacheState>((set, get) => ({
    byKind:   { social: [], content: [], creative: [], email: [] },
    loaded:   { social: false, content: false, creative: false, email: false },
    loading:  { social: false, content: false, creative: false, email: false },
    inFlight: { social: null,  content: null,  creative: null,  email: null  },

    setAll: (kind, studios) =>
      set((s) => ({ byKind: { ...s.byKind, [kind]: studios } })),

    load: async (kind) => {
      const s = get();
      if (s.loaded[kind]) return;             // already cached
      if (s.inFlight[kind]) return s.inFlight[kind]!; // dedupe parallel calls
      const p = (async () => {
        set((st) => ({ loading: { ...st.loading, [kind]: true } }));
        try {
          const res = await fetch(ENDPOINTS[kind]);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data?.studios)) {
              set((st) => ({ byKind: { ...st.byKind, [kind]: data.studios } }));
            }
          }
        } catch {
          // swallow — page will show empty state
        } finally {
          set((st) => ({
            loaded:   { ...st.loaded,   [kind]: true  },
            loading:  { ...st.loading,  [kind]: false },
            inFlight: { ...st.inFlight, [kind]: null  },
          }));
        }
      })();
      set((st) => ({ inFlight: { ...st.inFlight, [kind]: p } }));
      return p;
    },

    refresh: async (kind) => {
      set((s) => ({ loaded: { ...s.loaded, [kind]: false } }));
      await get().load(kind);
    },

    removeOne: async (kind, id) => {
      try {
        await fetch(ENDPOINTS[kind], {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
      } catch {
        // ignore — refresh will reconcile
      }
      await get().refresh(kind);
    },
  }));
}

export const useStudioCache =
  globalThis.__lyzr_studio_cache_store__ ?? createStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_studio_cache_store__ = useStudioCache;
}
