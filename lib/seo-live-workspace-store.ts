"use client";

import { create } from "zustand";
import {
  CHOREOGRAPHY_SCRIPTS,
  type ChoreographyScript,
  type ChoreographyAgentStatus,
  type ChoreographyDeliverableStatus,
  type ChoreographyFindingType,
  type AgentStatePayload,
  type FindingPayload,
  type DeliverableUpdatePayload,
  type MeterUpdatePayload,
  type RecipeReport,
} from "./seo-choreographer-script";
import { useAgentRunsStore, type AgentRun, type RunStep } from "./agent-runs-store";

// ─── Public types ─────────────────────────────────────────────────────────────

export type SpeedMultiplier = 1 | 2 | 4 | 10;
export type RunStatus = "running" | "paused" | "completed" | "aborted";

export interface LiveFinding {
  agentId: string;
  agentName: string;
  type: ChoreographyFindingType;
  text: string;
  evidence?: string;
  appearedAt: number;
}

export interface LiveAgentState {
  status: ChoreographyAgentStatus;
  subtask?: string;
  subProgress?: number;
}

export interface LiveDeliverableState {
  status: ChoreographyDeliverableStatus;
  pct: number;
  sectionLabel?: string;
}

export interface LiveMeter {
  scansRun: number;
  pagesAnalyzed: number;
  editsProposed: number;
  editsAccepted: number;
  entitiesAdded: number;
  entitiesTarget: number;
  linksAdded: number;
  linksTarget: number;
  equivalentHumanMin: number;
  costSaved: number;
  runCost: number;
}

const EMPTY_METER: LiveMeter = {
  scansRun: 0, pagesAnalyzed: 0,
  editsProposed: 0, editsAccepted: 0,
  entitiesAdded: 0, entitiesTarget: 0,
  linksAdded: 0, linksTarget: 0,
  equivalentHumanMin: 0, costSaved: 0, runCost: 0,
};

export interface RunInstance {
  runId: string;
  scenarioId: string;
  script: ChoreographyScript;
  status: RunStatus;
  startedAtIso: string;
  elapsedSec: number;
  speedMultiplier: SpeedMultiplier;
  findings: LiveFinding[];
  agentStates: Record<string, LiveAgentState>;
  deliverableStates: Record<string, LiveDeliverableState>;
  meter: LiveMeter;
  pushedToAgentRuns: boolean;
  completedReport: RecipeReport | null;
}

// ─── Store state / actions ────────────────────────────────────────────────────

interface SeoWorkspaceState {
  runs: Record<string, RunInstance>;
  activeRunId: string | null;
  backgroundRunIds: string[];

  startWorkflow: (scenarioId: string) => string | null;
  pause: (runId?: string) => void;
  resume: (runId?: string) => void;
  abort: (runId?: string) => void;
  close: (runId?: string) => void;
  minimize: (runId?: string) => void;
  restore: (runId: string) => void;
  setSpeed: (speed: SpeedMultiplier, runId?: string) => void;
  tick: () => void;
}

// ─── Module-level ticker (singleton, ticks all live runs at 1Hz) ─────────────

let _intervalId: ReturnType<typeof setInterval> | null = null;

function ensureTimer(store: ReturnType<typeof buildStore>) {
  if (_intervalId !== null) return;
  _intervalId = setInterval(() => store.getState().tick(), 1000);
}

function stopTimerIfIdle(state: SeoWorkspaceState) {
  const anyLive = Object.values(state.runs).some((r) => r.status === "running");
  if (!anyLive && _intervalId !== null) {
    clearInterval(_intervalId);
    _intervalId = null;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildInitialAgentStates(script: ChoreographyScript): Record<string, LiveAgentState> {
  const out: Record<string, LiveAgentState> = {};
  for (const a of script.agents) out[a.id] = { status: "idle" };
  return out;
}

function buildInitialDeliverableStates(script: ChoreographyScript): Record<string, LiveDeliverableState> {
  const out: Record<string, LiveDeliverableState> = {};
  for (const d of script.deliverables) out[d.id] = { status: "pending", pct: 0 };
  return out;
}

function newRunId(): string {
  return `seo_run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function applyEventsToRun(run: RunInstance, prevSec: number, nextSec: number): RunInstance {
  const events = run.script.timeline.filter((e) => e.startAt > prevSec && e.startAt <= nextSec);
  if (events.length === 0) return { ...run, elapsedSec: nextSec };

  let findings = run.findings;
  let agentStates = run.agentStates;
  let deliverableStates = run.deliverableStates;
  let meter = run.meter;

  for (const ev of events) {
    if (ev.type === "finding") {
      const p = ev.payload as FindingPayload;
      findings = [
        ...findings,
        { agentId: p.agentId, agentName: p.agentName, type: p.type, text: p.text, evidence: p.evidence, appearedAt: nextSec },
      ];
    } else if (ev.type === "agent-state-change") {
      const p = ev.payload as AgentStatePayload;
      agentStates = {
        ...agentStates,
        [p.agentId]: { status: p.state, subtask: p.subtask, subProgress: p.subProgress },
      };
    } else if (ev.type === "deliverable-update") {
      const p = ev.payload as DeliverableUpdatePayload;
      deliverableStates = {
        ...deliverableStates,
        [p.deliverableId]: { status: p.status, pct: p.pct, sectionLabel: p.sectionLabel },
      };
    } else if (ev.type === "meter-update") {
      const p = ev.payload as MeterUpdatePayload;
      meter = {
        scansRun: p.scansRun ?? meter.scansRun,
        pagesAnalyzed: p.pagesAnalyzed ?? meter.pagesAnalyzed,
        editsProposed: p.editsProposed ?? meter.editsProposed,
        editsAccepted: p.editsAccepted ?? meter.editsAccepted,
        entitiesAdded: p.entitiesAdded ?? meter.entitiesAdded,
        entitiesTarget: p.entitiesTarget ?? meter.entitiesTarget,
        linksAdded: p.linksAdded ?? meter.linksAdded,
        linksTarget: p.linksTarget ?? meter.linksTarget,
        equivalentHumanMin: p.equivalentHumanMin ?? meter.equivalentHumanMin,
        costSaved: p.costSaved ?? meter.costSaved,
        runCost: p.runCost ?? meter.runCost,
      };
    }
  }

  return { ...run, elapsedSec: nextSec, findings, agentStates, deliverableStates, meter };
}

function buildAgentRunFromInstance(run: RunInstance): AgentRun {
  const script = run.script;
  const editFindings = run.findings.filter((f) => f.type === "edit");
  const warnings = run.findings.filter((f) => f.type === "warning");

  const steps: RunStep[] = [
    {
      skill: "serp-and-page-scan",
      input: `${script.targetUrl} · ${script.targetKeyword}`,
      output: `Scanned ${run.meter.pagesAnalyzed} page(s) across ${run.meter.scansRun} scans. ${run.findings.length} findings produced. ${warnings.length} warnings raised for follow-up.`,
      durationMs: Math.round(run.script.totalDurationSec * 0.35 * 1000),
      status: "success",
    },
    {
      skill: "edit-and-apply",
      input: `${run.meter.editsProposed} proposed edits across ${Object.keys(run.agentStates).length} agents`,
      output: `Applied ${run.meter.editsAccepted} of ${run.meter.editsProposed} edits. ${run.meter.entitiesAdded}/${run.meter.entitiesTarget || run.meter.entitiesAdded} entities placed. ${run.meter.linksAdded}/${run.meter.linksTarget || run.meter.linksAdded} internal links added.`,
      durationMs: Math.round(run.script.totalDurationSec * 0.45 * 1000),
      status: "success",
    },
    {
      skill: "verify-and-report",
      input: `re-scan + deliverable assembly (${script.deliverables.length} artifacts)`,
      output: `${editFindings.length} edits documented. Verification passed. ${script.deliverables.length} deliverables ready for download.`,
      durationMs: Math.round(run.script.totalDurationSec * 0.2 * 1000),
      status: "success",
    },
  ];

  const beforeAfter = parseScoreFromSummary(script.finalSummary);

  return {
    id: run.runId,
    agentName: "SEO Workspace",
    workflowName: `${script.recipeName} — ${script.targetUrl}`,
    status: "success",
    startedAt: formatStartedAt(run.startedAtIso),
    durationMs: run.elapsedSec * 1000,
    tokensUsed: Math.round(run.meter.runCost * 100000),
    triggeredBy: "SEO Recipe Chip",
    steps,
    deliverables: script.deliverables.map((d) => ({ id: d.id, name: d.name, ext: d.ext })),
    source: "seo-workspace",
    seoScriptId: script.scriptId,
    seoTargetUrl: script.targetUrl,
    seoTargetKeyword: script.targetKeyword,
    seoBeforeScore: beforeAfter?.[0],
    seoAfterScore: beforeAfter?.[1],
    seoFindingsCount: run.findings.length,
    seoReport: run.completedReport ?? undefined,
  };
}

function parseScoreFromSummary(summary: string): [number, number] | null {
  const match = summary.match(/(\d\.\d{1,2})\s*[→\->]+\s*(\d\.\d{1,2})/);
  if (!match) return null;
  return [parseFloat(match[1]), parseFloat(match[2])];
}

function formatStartedAt(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return sameDay ? `Today ${time}` : d.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + time;
}

// ─── Store factory ────────────────────────────────────────────────────────────

function buildStore() {
  return create<SeoWorkspaceState>((set, get) => ({
    runs: {},
    activeRunId: null,
    backgroundRunIds: [],

    startWorkflow(scenarioId) {
      const script = CHOREOGRAPHY_SCRIPTS[scenarioId];
      if (!script) return null;

      const state = get();
      const runId = newRunId();
      const newRun: RunInstance = {
        runId,
        scenarioId,
        script,
        status: "running",
        startedAtIso: new Date().toISOString(),
        elapsedSec: 0,
        speedMultiplier: 1,
        findings: [],
        agentStates: buildInitialAgentStates(script),
        deliverableStates: buildInitialDeliverableStates(script),
        meter: { ...EMPTY_METER },
        pushedToAgentRuns: false,
        completedReport: null,
      };

      // If there's already an active run, push it into background widgets.
      const nextBackground = state.activeRunId && !state.backgroundRunIds.includes(state.activeRunId)
        ? [...state.backgroundRunIds, state.activeRunId]
        : state.backgroundRunIds;

      set({
        runs: { ...state.runs, [runId]: newRun },
        activeRunId: runId,
        backgroundRunIds: nextBackground,
      });

      ensureTimer(useSeoWorkspaceStore);
      return runId;
    },

    pause(runId) {
      const target = runId ?? get().activeRunId;
      if (!target) return;
      const run = get().runs[target];
      if (!run || run.status !== "running") return;
      set((s) => ({ runs: { ...s.runs, [target]: { ...run, status: "paused" } } }));
      stopTimerIfIdle(get());
    },

    resume(runId) {
      const target = runId ?? get().activeRunId;
      if (!target) return;
      const run = get().runs[target];
      if (!run || run.status !== "paused") return;
      set((s) => ({ runs: { ...s.runs, [target]: { ...run, status: "running" } } }));
      ensureTimer(useSeoWorkspaceStore);
    },

    abort(runId) {
      const target = runId ?? get().activeRunId;
      if (!target) return;
      const { [target]: _gone, ...rest } = get().runs;
      void _gone;
      set((s) => ({
        runs: rest,
        activeRunId: s.activeRunId === target ? null : s.activeRunId,
        backgroundRunIds: s.backgroundRunIds.filter((id) => id !== target),
      }));
      stopTimerIfIdle(get());
    },

    close(runId) {
      // Used to dismiss completed runs from the workspace without "aborting" semantically.
      const target = runId ?? get().activeRunId;
      if (!target) return;
      const { [target]: _gone, ...rest } = get().runs;
      void _gone;
      set((s) => ({
        runs: rest,
        activeRunId: s.activeRunId === target ? null : s.activeRunId,
        backgroundRunIds: s.backgroundRunIds.filter((id) => id !== target),
      }));
      stopTimerIfIdle(get());
    },

    minimize(runId) {
      const target = runId ?? get().activeRunId;
      if (!target) return;
      set((s) => ({
        activeRunId: s.activeRunId === target ? null : s.activeRunId,
        backgroundRunIds: s.backgroundRunIds.includes(target) ? s.backgroundRunIds : [...s.backgroundRunIds, target],
      }));
    },

    restore(runId) {
      const state = get();
      if (!state.runs[runId]) return;
      // The currently active run, if any, gets pushed into the background.
      const previousActive = state.activeRunId;
      const newBackgrounds = state.backgroundRunIds.filter((id) => id !== runId);
      if (previousActive && previousActive !== runId && !newBackgrounds.includes(previousActive)) {
        newBackgrounds.push(previousActive);
      }
      set({ activeRunId: runId, backgroundRunIds: newBackgrounds });
    },

    setSpeed(speed, runId) {
      const target = runId ?? get().activeRunId;
      if (!target) return;
      const run = get().runs[target];
      if (!run) return;
      set((s) => ({ runs: { ...s.runs, [target]: { ...run, speedMultiplier: speed } } }));
    },

    tick() {
      const state = get();
      const updates: Record<string, RunInstance> = {};
      const newlyCompleted: RunInstance[] = [];

      for (const run of Object.values(state.runs)) {
        if (run.status !== "running") continue;

        const prev = run.elapsedSec;
        const next = prev + run.speedMultiplier;
        const total = run.script.totalDurationSec;

        if (next >= total) {
          // Drain remaining events and complete. Stamp completedReport onto
          // the run so the View Full Report button (and the agent-runs detail
          // card) have a single source of truth that survives unmount.
          const drained = applyEventsToRun(run, prev, total);
          const completedReport: RecipeReport = {
            ...run.script.report,
            generatedAt: new Date().toISOString(),
          };
          const completed: RunInstance = { ...drained, status: "completed", elapsedSec: total, completedReport };
          updates[run.runId] = completed;
          if (!completed.pushedToAgentRuns) {
            newlyCompleted.push(completed);
          }
        } else {
          updates[run.runId] = applyEventsToRun(run, prev, next);
        }
      }

      if (Object.keys(updates).length === 0) return;

      set((s) => ({ runs: { ...s.runs, ...updates } }));

      // Push newly-completed runs to the Agent Runs store and mark them as pushed.
      if (newlyCompleted.length > 0) {
        for (const run of newlyCompleted) {
          try {
            const agentRun = buildAgentRunFromInstance(run);
            useAgentRunsStore.getState().addRun(agentRun);
          } catch {
            // Pushing to agent-runs is best-effort; never break the live workspace if it fails.
          }
        }
        set((s) => {
          const next = { ...s.runs };
          for (const run of newlyCompleted) {
            if (next[run.runId]) {
              next[run.runId] = { ...next[run.runId], pushedToAgentRuns: true };
            }
          }
          return { runs: next };
        });
      }

      stopTimerIfIdle(get());
    },
  }));
}

// ─── HMR-safe singleton ───────────────────────────────────────────────────────

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_seo_workspace_store__: ReturnType<typeof buildStore> | undefined;
}

export const useSeoWorkspaceStore =
  globalThis.__lyzr_seo_workspace_store__ ?? buildStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_seo_workspace_store__ = useSeoWorkspaceStore;
}

// ─── Selectors (default to the active run) ────────────────────────────────────

export function selectActiveRun(s: SeoWorkspaceState): RunInstance | null {
  return s.activeRunId ? s.runs[s.activeRunId] ?? null : null;
}

export function selectRun(s: SeoWorkspaceState, runId: string): RunInstance | null {
  return s.runs[runId] ?? null;
}

export function selectBackgroundRuns(s: SeoWorkspaceState): RunInstance[] {
  return s.backgroundRunIds.map((id) => s.runs[id]).filter((r): r is RunInstance => Boolean(r));
}

function formatSec(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(Math.max(0, sec) % 60).padStart(2, "0")}`;
}

export const selectElapsedFormatted = (s: SeoWorkspaceState): string => {
  const run = selectActiveRun(s);
  return run ? formatSec(run.elapsedSec) : "0:00";
};

export const selectTotalFormatted = (s: SeoWorkspaceState): string => {
  const run = selectActiveRun(s);
  return run ? formatSec(run.script.totalDurationSec) : "0:00";
};

export const selectProgressPct = (s: SeoWorkspaceState): number => {
  const run = selectActiveRun(s);
  if (!run) return 0;
  return Math.min(100, Math.round((run.elapsedSec / run.script.totalDurationSec) * 100));
};

export const selectIsCompleted = (s: SeoWorkspaceState): boolean => {
  const run = selectActiveRun(s);
  return !!run && run.status === "completed";
};

export const selectActiveAgentCount = (s: SeoWorkspaceState): number => {
  const run = selectActiveRun(s);
  if (!run) return 0;
  return Object.values(run.agentStates).filter((a) => a.status === "working").length;
};

export const selectReadyDeliverableCount = (s: SeoWorkspaceState): number => {
  const run = selectActiveRun(s);
  if (!run) return 0;
  return Object.values(run.deliverableStates).filter((d) => d.status === "ready").length;
};

// Helpers for the runId-targeted minimized widgets.
export function formatRunElapsed(run: RunInstance): string {
  return formatSec(run.elapsedSec);
}
export function runProgressPct(run: RunInstance): number {
  return Math.min(100, Math.round((run.elapsedSec / run.script.totalDurationSec) * 100));
}
