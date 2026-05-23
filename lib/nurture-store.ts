import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export type NurtureStepKey =
  | "segment"    // Lead Ops — Segment Builder
  | "nurture"    // Email & CRM Hub — Nurture Sequence
  | "abm"        // ABM — Account Sequence
  | "sales"      // Sales Enablement — Sales Handoff
  | "monitor";   // Command Centre — Live Monitoring

export type NurtureStatus = "draft" | "active" | "paused" | "complete";

export interface SegmentCondition {
  id: string;
  field: string;
  op: string;
  value: string;
}

export interface NurtureSegment {
  name: string;
  conditions: SegmentCondition[];
  logic: "AND" | "OR";
  matchingCount: number;
  savedAt: string;
}

export interface NurtureSequenceData {
  templateId: string;
  templateName: string;
  enrolledCount: number;
  status: "draft" | "active" | "paused";
  createdAt: string;
}

export interface ABMSequenceData {
  templateId: string;
  templateName: string;
  accountIds: string[];
  accountCount: number;
  createdAt: string;
}

export interface SalesHandoffData {
  assignedTo: string;
  hotLeadsCount: number;
  notes: string;
  handoffDate: string;
  leadStatuses?: Record<string, string>; // leadId → status (unclaimed/claimed/contacted/qualified)
}

export interface MonitorData {
  startedAt: string;
  openRate?: number;
  clickRate?: number;
  conversions?: number;
  mqls?: number;
}

export interface NurtureWorkflow {
  id: string;
  status: NurtureStatus;
  progress: number;
  createdAt: string;
  updatedAt: string;

  // Step data — each page fills its own slice
  segment: NurtureSegment;
  nurtureSequence?: NurtureSequenceData;
  abmSequence?: ABMSequenceData;
  salesHandoff?: SalesHandoffData;
  monitor?: MonitorData;

  completedSteps: NurtureStepKey[];
  currentStep: NurtureStepKey;
}

// ─── Step metadata ────────────────────────────────────────────────────────────

export const NURTURE_STEPS: { key: NurtureStepKey; label: string; sub: string; href: string; icon: string }[] = [
  { key: "segment",  label: "Segment",        sub: "Audience builder",          href: "/lead-ops",           icon: "👥" },
  { key: "nurture",  label: "Nurture",         sub: "Email sequence",            href: "/email-crm",          icon: "📧" },
  { key: "abm",      label: "ABM",             sub: "Account-based sequence",    href: "/growth/abm",         icon: "🎯" },
  { key: "sales",    label: "Sales Handoff",   sub: "Route hot leads to sales",  href: "/sales-enablement",   icon: "🤝" },
  { key: "monitor",  label: "Monitor",         sub: "Command centre tracking",   href: "/command-centre",     icon: "📊" },
];

const STEP_PROGRESS: Record<NurtureStepKey, number> = {
  segment: 20, nurture: 40, abm: 60, sales: 80, monitor: 100,
};

const STEP_ORDER: NurtureStepKey[] = ["segment", "nurture", "abm", "sales", "monitor"];

// ─── API helpers ──────────────────────────────────────────────────────────────

async function persistWorkflow(wf: NurtureWorkflow) {
  try {
    await fetch("/api/nurture-workflows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(wf),
    });
  } catch (e) {
    console.error("Failed to persist nurture workflow:", e);
  }
}

async function syncWorkflow(id: string, update: Partial<NurtureWorkflow>) {
  try {
    await fetch(`/api/nurture-workflows/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    });
  } catch (e) {
    console.error("Failed to sync nurture workflow:", e);
  }
}

// ─── Store ────────────────────────────────────────────────────────────────────

interface NurtureStore {
  workflows: NurtureWorkflow[];
  activeWorkflowId: string | null;
  hydrated: boolean;

  loadFromDB: () => Promise<void>;
  createWorkflow: (segment: NurtureSegment) => string;
  updateNurtureSequence: (id: string, data: NurtureSequenceData) => void;
  updateABMSequence: (id: string, data: ABMSequenceData) => void;
  updateSalesHandoff: (id: string, data: SalesHandoffData) => void;
  updateMonitor: (id: string, data: MonitorData) => void;
  completeStep: (id: string, step: NurtureStepKey) => void;
  setActiveWorkflow: (id: string | null) => void;
  getActiveWorkflow: () => NurtureWorkflow | null;
}

export const useNurtureStore = create<NurtureStore>()(
  persist(
    (set, get) => ({
      workflows: [],
      activeWorkflowId: null,
      hydrated: false,

      loadFromDB: async () => {
        try {
          const res = await fetch("/api/nurture-workflows");
          if (!res.ok) return;
          const data: NurtureWorkflow[] = await res.json();
          set({ workflows: data, hydrated: true });
        } catch (e) {
          console.error("loadFromDB (nurture) failed:", e);
          set({ hydrated: true });
        }
      },

      createWorkflow: (segment) => {
        const id = `nurture-${Date.now()}`;
        const now = new Date().toISOString();
        const wf: NurtureWorkflow = {
          id, status: "draft",
          progress: STEP_PROGRESS["segment"],
          createdAt: now, updatedAt: now,
          segment,
          completedSteps: ["segment"],
          currentStep: "nurture",
        };
        set(s => ({ workflows: [wf, ...s.workflows], activeWorkflowId: id }));
        persistWorkflow(wf);
        return id;
      },

      updateNurtureSequence: (id, data) => {
        set(s => ({ workflows: s.workflows.map(w => w.id === id ? { ...w, nurtureSequence: data, updatedAt: new Date().toISOString() } : w) }));
        syncWorkflow(id, { nurtureSequence: data });
      },

      updateABMSequence: (id, data) => {
        set(s => ({ workflows: s.workflows.map(w => w.id === id ? { ...w, abmSequence: data, updatedAt: new Date().toISOString() } : w) }));
        syncWorkflow(id, { abmSequence: data });
      },

      updateSalesHandoff: (id, data) => {
        set(s => ({ workflows: s.workflows.map(w => w.id === id ? { ...w, salesHandoff: data, updatedAt: new Date().toISOString() } : w) }));
        syncWorkflow(id, { salesHandoff: data });
      },

      updateMonitor: (id, data) => {
        set(s => ({ workflows: s.workflows.map(w => w.id === id ? { ...w, monitor: data, updatedAt: new Date().toISOString() } : w) }));
        syncWorkflow(id, { monitor: data });
      },

      completeStep: (id, step) => {
        const idx = STEP_ORDER.indexOf(step);
        const nextStep = STEP_ORDER[idx + 1] ?? "monitor";
        set(s => ({
          workflows: s.workflows.map(w => {
            if (w.id !== id) return w;
            const completedSteps = w.completedSteps.includes(step) ? w.completedSteps : [...w.completedSteps, step];
            return {
              ...w, completedSteps,
              currentStep: nextStep,
              progress: STEP_PROGRESS[nextStep] ?? 100,
              status: nextStep === "monitor" ? "active" : "draft",
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
        const updated = get().workflows.find(w => w.id === id);
        if (updated) syncWorkflow(id, { completedSteps: updated.completedSteps, currentStep: updated.currentStep, progress: updated.progress, status: updated.status });
      },

      setActiveWorkflow: (id) => set({ activeWorkflowId: id }),

      getActiveWorkflow: () => {
        const { workflows, activeWorkflowId } = get();
        return workflows.find(w => w.id === activeWorkflowId) ?? null;
      },
    }),
    {
      name: "lyzr-nurture-store",
      partialize: (s) => ({ workflows: s.workflows, activeWorkflowId: s.activeWorkflowId }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    }
  )
);
