import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ViewStore {
  sampleData: boolean;
  toggleSampleData: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
}

export const useViewStore = create<ViewStore>()(
  persist(
    (set) => ({
      sampleData: true,
      toggleSampleData: () => set((s) => ({ sampleData: !s.sampleData })),
      sidebarCollapsed: false,
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
    }),
    { name: "skott-view-store" }
  )
);
