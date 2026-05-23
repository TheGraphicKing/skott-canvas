import { create } from "zustand";

export type StepStatus = "pending" | "running" | "done" | "failed" | "skipped";
export type WorkflowStatus = "running" | "paused" | "completed" | "failed" | "aborted";

export interface ThinkingEntry {
  type: "skill" | "input" | "finding" | "handoff" | "text";
  content: string;
  timestamp: number;
}

export interface WorkflowStep {
  id: string;
  stepNumber: number;
  agentName: string;
  title: string;
  status: StepStatus;
  elapsedMs: number | null;
  thinkingLog: ThinkingEntry[];
  summary: string | null;
  artifactUrl: string | null;
  expanded: boolean;
}

export interface WorkflowRun {
  id: string;
  name: string;
  steps: WorkflowStep[];
  status: WorkflowStatus;
  startedAt: number;
  completedAt: number | null;
}

interface AgentThinkingStore {
  isOpen: boolean;
  workflow: WorkflowRun | null;
  openPanel: (workflow: WorkflowRun) => void;
  closePanel: () => void;
  togglePanel: () => void;
  pauseWorkflow: () => void;
  resumeWorkflow: () => void;
  abortWorkflow: () => void;
  setStepStatus: (stepId: string, status: StepStatus) => void;
  setStepExpanded: (stepId: string, expanded: boolean) => void;
  appendThinking: (stepId: string, entry: ThinkingEntry) => void;
  setStepSummary: (stepId: string, summary: string, artifactUrl?: string) => void;
  setStepElapsed: (stepId: string, elapsedMs: number) => void;
  completeWorkflow: () => void;
  failWorkflow: (failedStepId?: string) => void;
}

export const useAgentThinkingStore = create<AgentThinkingStore>((set) => ({
  isOpen: false,
  workflow: null,

  openPanel: (workflow) => set({ isOpen: true, workflow }),
  closePanel: () => set({ isOpen: false }),
  togglePanel: () => set((s) => ({ isOpen: !s.isOpen })),

  pauseWorkflow: () =>
    set((s) =>
      s.workflow ? { workflow: { ...s.workflow, status: "paused" } } : {}
    ),
  resumeWorkflow: () =>
    set((s) =>
      s.workflow ? { workflow: { ...s.workflow, status: "running" } } : {}
    ),
  abortWorkflow: () =>
    set((s) =>
      s.workflow
        ? { workflow: { ...s.workflow, status: "aborted", completedAt: Date.now() } }
        : {}
    ),

  setStepStatus: (stepId, status) =>
    set((s) => {
      if (!s.workflow) return {};
      return {
        workflow: {
          ...s.workflow,
          steps: s.workflow.steps.map((step) =>
            step.id === stepId ? { ...step, status } : step
          ),
        },
      };
    }),

  setStepExpanded: (stepId, expanded) =>
    set((s) => {
      if (!s.workflow) return {};
      return {
        workflow: {
          ...s.workflow,
          steps: s.workflow.steps.map((step) =>
            step.id === stepId ? { ...step, expanded } : step
          ),
        },
      };
    }),

  appendThinking: (stepId, entry) =>
    set((s) => {
      if (!s.workflow) return {};
      return {
        workflow: {
          ...s.workflow,
          steps: s.workflow.steps.map((step) =>
            step.id === stepId
              ? { ...step, thinkingLog: [...step.thinkingLog, entry] }
              : step
          ),
        },
      };
    }),

  setStepSummary: (stepId, summary, artifactUrl) =>
    set((s) => {
      if (!s.workflow) return {};
      return {
        workflow: {
          ...s.workflow,
          steps: s.workflow.steps.map((step) =>
            step.id === stepId
              ? { ...step, summary, artifactUrl: artifactUrl ?? null }
              : step
          ),
        },
      };
    }),

  setStepElapsed: (stepId, elapsedMs) =>
    set((s) => {
      if (!s.workflow) return {};
      return {
        workflow: {
          ...s.workflow,
          steps: s.workflow.steps.map((step) =>
            step.id === stepId ? { ...step, elapsedMs } : step
          ),
        },
      };
    }),

  completeWorkflow: () =>
    set((s) =>
      s.workflow
        ? { workflow: { ...s.workflow, status: "completed", completedAt: Date.now() } }
        : {}
    ),

  failWorkflow: (failedStepId) =>
    set((s) => {
      if (!s.workflow) return {};
      return {
        workflow: {
          ...s.workflow,
          status: "failed",
          completedAt: Date.now(),
          steps: failedStepId
            ? s.workflow.steps.map((step) =>
                step.id === failedStepId ? { ...step, status: "failed" } : step
              )
            : s.workflow.steps,
        },
      };
    }),
}));
