import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export type WebsiteAuditStep = "scan" | "seo" | "content" | "experiments" | "funnel";

export interface Experiment {
  id: string;
  name: string;
  page: string;
  variantA: string;   // "Current"
  variantB: string;   // AI-optimized copy/headline
  metric: "Conversion Rate" | "Bounce Rate" | "Time on Page";
  duration: 7 | 14 | 30;
  status: "Draft" | "Running" | "Completed";
  startDate?: string;
  // Results (populated after experiment runs)
  variantAValue?: number;
  variantBValue?: number;
  confidence?: number;
  winner?: "A" | "B" | null;
  applied?: boolean;
}

export interface FunnelStage {
  label: string;
  value: number;
  pct?: number;
}

export interface FunnelData {
  before: FunnelStage[];
  after: FunnelStage[];
  conversionLift: number;    // e.g. 1.7 (percent points)
  revenueImpact: string;     // e.g. "$42K"
  generatedAt: string;
}

export interface ContentTask {
  id: string;
  page: string;          // e.g. "/pricing"
  title: string;         // e.g. "Rewrite /pricing page copy"
  type: "Rewrite" | "Add" | "Improve" | "Remove";
  priority: "Critical" | "High" | "Medium" | "Low";
  issue: string;         // what's wrong now
  suggestion: string;    // what to do
  aiDraft?: string;      // AI-generated draft copy
  status: "Pending" | "Editing" | "Approved" | "AB Testing";
  linkedAuditItem?: string;
}

export interface CreativeTask {
  id: string;
  page: string;
  title: string;         // e.g. "Hero image for /platform page"
  assetType: "Hero Image" | "Banner" | "Icon Set" | "Illustration" | "Screenshot";
  brief: string;         // auto-generated brief
  optimizationGoal: string; // e.g. "Optimize for conversion"
  priority: "High" | "Medium" | "Low";
  status: "Backlog" | "In Progress" | "Review" | "Done";
  linkedAuditItem?: string;
}

export interface WebsiteAuditWorkflow {
  id: string;
  siteUrl: string;
  createdAt: string;
  updatedAt: string;

  // Step progress
  currentStep: WebsiteAuditStep;
  completedSteps: WebsiteAuditStep[];

  // Step 1 — Health Scan results
  auditResult: Record<string, unknown> | null;

  // Step 2 — SEO Recommendations results
  seoData: Record<string, unknown> | null;

  // Step 3 — Content & Creative tasks
  contentTasks: ContentTask[];
  creativeTasks: CreativeTask[];

  // Step 4 — Experiments
  experiments: Experiment[];

  // Step 5 — Funnel data
  funnelData: FunnelData | null;

  // Display
  grade: string | null;
  totalScore: number | null;
}

// ─── Store ────────────────────────────────────────────────────────────────────

interface WebsiteOpsStore {
  workflows: WebsiteAuditWorkflow[];
  activeWorkflowId: string | null;
  hydrated: boolean;

  loadFromDB: () => Promise<void>;
  createWorkflow: (siteUrl: string) => string;
  saveAuditResult: (id: string, result: Record<string, unknown>) => void;
  saveSeoData: (id: string, seoData: Record<string, unknown>) => void;
  saveContentCreative: (id: string, contentTasks: ContentTask[], creativeTasks: CreativeTask[]) => void;
  updateContentTask: (workflowId: string, taskId: string, patch: Partial<ContentTask>) => void;
  updateCreativeTask: (workflowId: string, taskId: string, patch: Partial<CreativeTask>) => void;
  addExperiment: (workflowId: string, exp: Experiment) => void;
  updateExperiment: (workflowId: string, expId: string, patch: Partial<Experiment>) => void;
  saveFunnelData: (workflowId: string, data: FunnelData) => void;
  completeStep: (id: string, step: WebsiteAuditStep) => void;
  setActiveWorkflow: (id: string | null) => void;
  getActiveWorkflow: () => WebsiteAuditWorkflow | null;
  deleteWorkflow: (id: string) => void;
}

// Background sync to Mongo — fire-and-forget, never blocks UI
async function syncWorkflow(id: string, update: Partial<WebsiteAuditWorkflow>) {
  try {
    await fetch(`/api/website-ops-workflows/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    });
  } catch (e) {
    console.error("syncWorkflow failed:", e);
  }
}

export const useWebsiteOpsStore = create<WebsiteOpsStore>()((set, get) => ({
  workflows: [],
  activeWorkflowId: null,
  hydrated: false,

  loadFromDB: async () => {
    try {
      const res = await fetch("/api/website-ops-workflows");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as WebsiteAuditWorkflow[];
      set({ workflows: Array.isArray(data) ? data : [], hydrated: true });
    } catch (e) {
      console.error("loadFromDB (website ops) failed:", e);
      set({ hydrated: true });
    }
  },

  createWorkflow: (siteUrl) => {
    const id = `wfops-${Date.now()}`;
    const workflow: WebsiteAuditWorkflow = {
      id, siteUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      currentStep: "scan",
      completedSteps: [],
      auditResult: null,
      seoData: null,
      contentTasks: [],
      creativeTasks: [],
      experiments: [],
      funnelData: null,
      grade: null,
      totalScore: null,
    };
    set(s => ({ workflows: [workflow, ...s.workflows], activeWorkflowId: id }));
    // Insert in Mongo
    fetch("/api/website-ops-workflows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(workflow),
    }).catch((e) => console.error("createWorkflow POST failed:", e));
    return id;
  },

  saveAuditResult: (id, result) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const summary = (result as any)?.summary ?? {};
    set(s => ({
      workflows: s.workflows.map(w => w.id !== id ? w : {
        ...w, auditResult: result,
        grade: summary.grade ?? w.grade,
        totalScore: summary.totalScore ?? w.totalScore,
        updatedAt: new Date().toISOString(),
      }),
    }));
    const updated = get().workflows.find(w => w.id === id);
    if (updated) syncWorkflow(id, { auditResult: result, grade: updated.grade, totalScore: updated.totalScore });
  },

  saveSeoData: (id, seoData) => {
    set(s => ({
      workflows: s.workflows.map(w => w.id !== id ? w : {
        ...w, seoData, updatedAt: new Date().toISOString(),
      }),
    }));
    syncWorkflow(id, { seoData });
  },

  saveContentCreative: (id, contentTasks, creativeTasks) => {
    set(s => ({
      workflows: s.workflows.map(w => w.id !== id ? w : {
        ...w, contentTasks, creativeTasks, updatedAt: new Date().toISOString(),
      }),
    }));
    syncWorkflow(id, { contentTasks, creativeTasks });
  },

  updateContentTask: (workflowId, taskId, patch) => {
    let next: ContentTask[] = [];
    set(s => ({
      workflows: s.workflows.map(w => {
        if (w.id !== workflowId) return w;
        next = w.contentTasks.map(t => t.id !== taskId ? t : { ...t, ...patch });
        return { ...w, contentTasks: next, updatedAt: new Date().toISOString() };
      }),
    }));
    syncWorkflow(workflowId, { contentTasks: next });
  },

  updateCreativeTask: (workflowId, taskId, patch) => {
    let next: CreativeTask[] = [];
    set(s => ({
      workflows: s.workflows.map(w => {
        if (w.id !== workflowId) return w;
        next = w.creativeTasks.map(t => t.id !== taskId ? t : { ...t, ...patch });
        return { ...w, creativeTasks: next, updatedAt: new Date().toISOString() };
      }),
    }));
    syncWorkflow(workflowId, { creativeTasks: next });
  },

  addExperiment: (workflowId, exp) => {
    let next: Experiment[] = [];
    set(s => ({
      workflows: s.workflows.map(w => {
        if (w.id !== workflowId) return w;
        next = [...(w.experiments ?? []), exp];
        return { ...w, experiments: next, updatedAt: new Date().toISOString() };
      }),
    }));
    syncWorkflow(workflowId, { experiments: next });
  },

  updateExperiment: (workflowId, expId, patch) => {
    let next: Experiment[] = [];
    set(s => ({
      workflows: s.workflows.map(w => {
        if (w.id !== workflowId) return w;
        next = (w.experiments ?? []).map(e => e.id !== expId ? e : { ...e, ...patch });
        return { ...w, experiments: next, updatedAt: new Date().toISOString() };
      }),
    }));
    syncWorkflow(workflowId, { experiments: next });
  },

  saveFunnelData: (workflowId, data) => {
    set(s => ({
      workflows: s.workflows.map(w => w.id !== workflowId ? w : {
        ...w, funnelData: data, updatedAt: new Date().toISOString(),
      }),
    }));
    syncWorkflow(workflowId, { funnelData: data });
  },

  completeStep: (id, step) => {
    const NEXT: Record<WebsiteAuditStep, WebsiteAuditStep | null> = {
      scan: "seo", seo: "content", content: "experiments", experiments: "funnel", funnel: null,
    };
    let patched: { completedSteps: WebsiteAuditStep[]; currentStep: WebsiteAuditStep } | null = null;
    set(s => ({
      workflows: s.workflows.map(w => {
        if (w.id !== id) return w;
        const completedSteps = w.completedSteps.includes(step)
          ? w.completedSteps : [...w.completedSteps, step];
        const next = NEXT[step];
        patched = { completedSteps, currentStep: next ?? step };
        return { ...w, completedSteps, currentStep: next ?? step, updatedAt: new Date().toISOString() };
      }),
    }));
    if (patched) syncWorkflow(id, patched);
  },

  setActiveWorkflow: (id) => set({ activeWorkflowId: id }),

  getActiveWorkflow: () => {
    const { workflows, activeWorkflowId } = get();
    return workflows.find(w => w.id === activeWorkflowId) ?? null;
  },

  deleteWorkflow: (id) => {
    set(s => ({
      workflows: s.workflows.filter(w => w.id !== id),
      activeWorkflowId: s.activeWorkflowId === id ? null : s.activeWorkflowId,
    }));
    fetch(`/api/website-ops-workflows/${id}`, { method: "DELETE" })
      .catch((e) => console.error("deleteWorkflow failed:", e));
  },
}));
