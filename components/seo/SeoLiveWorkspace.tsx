"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Pause, Play, Minimize2, X, Download, CheckCircle2, Clock,
  Loader2, FileText, FileJson, FileCode, FileDown,
  AlignLeft, ChevronDown, ChevronRight, Diff, Gauge,
  Send, Sparkles, Calendar, GitCompare,
  Briefcase, Megaphone, ShieldCheck, FileBarChart, Globe,
} from "lucide-react";
import {
  useSeoWorkspaceStore,
  selectActiveRun,
  selectElapsedFormatted, selectTotalFormatted,
  selectProgressPct, selectIsCompleted,
  selectActiveAgentCount, selectReadyDeliverableCount,
  formatRunElapsed, runProgressPct,
  type LiveFinding, type LiveAgentState, type LiveDeliverableState,
  type RunInstance, type SpeedMultiplier,
} from "@/lib/seo-live-workspace-store";
import {
  type ChoreographyAgent, type ChoreographyDeliverable,
  type ChoreographyFindingType,
} from "@/lib/seo-choreographer-script";
import { useAgentRunsStore } from "@/lib/agent-runs-store";
import { toast } from "@/lib/toast-store";
import { buildSeoDeliverableContent } from "@/lib/artifacts/seo-content-builders";
import { SeoReportModal } from "./SeoReportModal";

// ─── Tokens ───────────────────────────────────────────────────────────────────
const BG      = "#0f1117";
const SURFACE = "#181c24";
const RAISED  = "#1e2330";
const BORDER  = "#2a2f3e";
const MUTED   = "#8892a4";
const TEXT    = "#e2e8f0";
const AMBER   = "#f59e0b";
const GREEN   = "#22c55e";
const RED     = "#ef4444";
const BLUE    = "#3b82f6";
const TEAL    = "#14b8a6";
const PURPLE  = "#a855f7";

const FINDING_COLOR: Record<ChoreographyFindingType, string> = {
  discovery: BLUE, decision: AMBER, edit: GREEN,
  warning: RED,    verification: TEAL, output: PURPLE,
};
const FINDING_LABEL: Record<ChoreographyFindingType, string> = {
  discovery: "DISCOVERY", decision: "DECISION", edit: "EDIT",
  warning: "WARNING",     verification: "VERIFIED", output: "OUTPUT",
};

function fmtSec(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

// Content generators now live in lib/artifacts/seo-content-builders.ts so the
// artifact resolver can reuse them. Local alias keeps callsites stable.
const buildDeliverableContent = buildSeoDeliverableContent;

// ─── SpinDot ──────────────────────────────────────────────────────────────────
function SpinDot() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
      style={{ width: 14, height: 14, flexShrink: 0, display: "flex" }}
    >
      <Loader2 size={14} style={{ color: AMBER }} />
    </motion.div>
  );
}

// ─── Agent row (expandable) ───────────────────────────────────────────────────
function AgentRow({
  agent, liveState, expanded, onToggle,
}: {
  agent: ChoreographyAgent;
  liveState: LiveAgentState;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { status, subtask, subProgress } = liveState;
  const isActive = status === "working";

  return (
    <div
      style={{
        borderRadius: 8,
        background: isActive ? `${AMBER}09` : RAISED,
        border: `1px solid ${isActive ? `${AMBER}30` : BORDER}`,
        transition: "background 0.4s, border-color 0.4s",
        opacity: status === "idle" ? 0.45 : 1,
      }}
    >
      <button
        onClick={onToggle}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          width: "100%", padding: "9px 10px",
          background: "none", border: "none", cursor: "pointer", textAlign: "left",
        }}
      >
        {status === "working" && <SpinDot />}
        {status === "done"    && <CheckCircle2 size={13} style={{ color: GREEN, flexShrink: 0 }} />}
        {status === "idle"    && <div style={{ width: 13, height: 13, borderRadius: "50%", border: `2px solid ${BORDER}`, flexShrink: 0 }} />}

        <span style={{ fontSize: 12, fontWeight: 700, color: isActive ? AMBER : TEXT, flex: 1, lineHeight: 1.3 }}>
          {agent.name}
        </span>

        <span style={{ fontSize: 9, color: MUTED, flexShrink: 0, fontFamily: "monospace" }}>
          {agent.skills.length} skills
        </span>
        {expanded
          ? <ChevronDown size={11} style={{ color: MUTED, flexShrink: 0 }} />
          : <ChevronRight size={11} style={{ color: MUTED, flexShrink: 0 }} />}
      </button>

      {subtask && (
        <p style={{ fontSize: 10, color: isActive ? "#94a3b8" : MUTED, margin: "0 10px 6px 31px", lineHeight: 1.5 }}>
          {subtask}
        </p>
      )}

      {isActive && typeof subProgress === "number" && (
        <div style={{ margin: "0 10px 8px 31px", height: 3, background: BORDER, borderRadius: 2, overflow: "hidden" }}>
          <motion.div
            animate={{ width: `${subProgress}%` }}
            transition={{ duration: 0.8 }}
            style={{ height: "100%", background: TEAL, borderRadius: 2 }}
          />
        </div>
      )}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "6px 10px 10px 31px", borderTop: `1px solid ${BORDER}` }}>
              <p style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 6px" }}>
                Skills invoked on this run
              </p>
              <p style={{ fontSize: 9, color: MUTED, margin: "0 0 6px", lineHeight: 1.6 }}>
                {agent.role}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {agent.skills.map(sk => (
                  <span key={sk} style={{
                    fontSize: 9, padding: "1px 6px", borderRadius: 4,
                    background: BORDER, color: MUTED, fontFamily: "monospace",
                  }}>{sk}</span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Finding card ─────────────────────────────────────────────────────────────
function FindingCard({ finding }: { finding: LiveFinding }) {
  const color = FINDING_COLOR[finding.type];
  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.28 }}
      style={{
        display: "flex", flexDirection: "column", gap: 5,
        padding: "9px 11px", borderRadius: 7,
        background: RAISED, border: `1px solid ${BORDER}`,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{
          fontSize: 8, fontWeight: 800, padding: "1px 5px", borderRadius: 3,
          background: `${color}20`, color, letterSpacing: "0.06em", flexShrink: 0,
        }}>
          {FINDING_LABEL[finding.type]}
        </span>
        <span style={{ fontSize: 10, color: MUTED, flexShrink: 0 }}>{finding.agentName}</span>
        <span style={{ fontSize: 9, color: BORDER, marginLeft: "auto", flexShrink: 0, fontFamily: "monospace" }}>
          {fmtSec(finding.appearedAt)}
        </span>
      </div>
      <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.6 }}>{finding.text}</p>
      {finding.evidence && (
        <p style={{
          fontSize: 10, color: MUTED, margin: 0, padding: "3px 7px", borderRadius: 4,
          background: "#0d1117", fontFamily: "monospace", lineHeight: 1.5,
        }}>
          {finding.evidence}
        </p>
      )}
    </motion.div>
  );
}

// ─── Deliverable row ──────────────────────────────────────────────────────────
const DELIV_ICON: Record<string, React.ElementType> = {
  html: FileCode, pdf: FileDown, json: FileJson, diff: Diff, txt: AlignLeft,
};

function DeliverableRow({
  scriptId, deliverable, liveState,
}: {
  scriptId: string;
  deliverable: ChoreographyDeliverable;
  liveState: LiveDeliverableState;
}) {
  const Icon = DELIV_ICON[deliverable.ext] ?? FileText;
  const isReady    = liveState.status === "ready";
  const isDrafting = liveState.status === "drafting";

  const handleDownload = useCallback(() => {
    if (!isReady) return;
    if (deliverable.ext === "pdf") {
      toast("PDF rendering — wire this to the pdf-exporter skill in a future session.", { type: "info" });
      return;
    }
    const mime = deliverable.ext === "html" ? "text/html" : deliverable.ext === "json" ? "application/json" : "text/plain";
    const content = buildDeliverableContent(scriptId, deliverable.contentFn);
    const blob = new Blob([content], { type: mime });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `seo-${deliverable.id}.${deliverable.ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }, [isReady, deliverable, scriptId]);

  return (
    <div style={{
      display: "flex", flexDirection: "column", gap: 5,
      padding: "9px 11px", borderRadius: 7,
      background: isReady ? `${GREEN}08` : RAISED,
      border: `1px solid ${isReady ? `${GREEN}40` : BORDER}`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <Icon size={12} style={{ color: isReady ? GREEN : MUTED, flexShrink: 0 }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: isReady ? TEXT : MUTED, flex: 1, lineHeight: 1.3 }}>
          {deliverable.name}
        </span>
        {isReady ? (
          <button
            onClick={handleDownload}
            style={{
              display: "flex", alignItems: "center", gap: 4,
              padding: "2px 7px", borderRadius: 4, border: "none",
              background: `${GREEN}20`, color: GREEN,
              cursor: "pointer", fontSize: 9, fontWeight: 800,
            }}
          >
            <Download size={8} /> .{deliverable.ext}
          </button>
        ) : (
          <span style={{ fontSize: 9, color: MUTED }}>{isDrafting ? `${liveState.pct}%` : "pending"}</span>
        )}
      </div>

      {isDrafting && liveState.sectionLabel && (
        <p style={{ fontSize: 9, color: TEAL, margin: 0, fontStyle: "italic" }}>{liveState.sectionLabel}</p>
      )}

      {(isDrafting || isReady) && (
        <div style={{ height: 3, background: BORDER, borderRadius: 2, overflow: "hidden" }}>
          <motion.div
            animate={{ width: `${liveState.pct}%` }}
            transition={{ duration: 0.5 }}
            style={{ height: "100%", background: isReady ? GREEN : AMBER, borderRadius: 2 }}
          />
        </div>
      )}
    </div>
  );
}

// ─── Speed toggle ─────────────────────────────────────────────────────────────
const SPEEDS: SpeedMultiplier[] = [1, 2, 4, 10];

function SpeedToggle({ runId, currentSpeed }: { runId: string; currentSpeed: SpeedMultiplier }) {
  const setSpeed = useSeoWorkspaceStore((s) => s.setSpeed);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <Gauge size={11} style={{ color: MUTED }} />
      {SPEEDS.map(s => (
        <button
          key={s}
          onClick={() => setSpeed(s, runId)}
          style={{
            padding: "2px 7px", borderRadius: 4, border: "none",
            background: currentSpeed === s ? `${AMBER}30` : "transparent",
            color: currentSpeed === s ? AMBER : MUTED,
            cursor: "pointer", fontSize: 10, fontWeight: 700,
          }}
        >
          {s}×
        </button>
      ))}
    </div>
  );
}

// ─── Background widget stack (bottom-right) ───────────────────────────────────
function BackgroundWidget({ run }: { run: RunInstance }) {
  const restore = useSeoWorkspaceStore((s) => s.restore);
  const abort = useSeoWorkspaceStore((s) => s.abort);
  const isCompleted = run.status === "completed";
  const isPaused = run.status === "paused";
  const pct = runProgressPct(run);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      style={{
        width: 280, background: SURFACE, borderRadius: 10,
        border: `1px solid ${isCompleted ? `${GREEN}40` : BORDER}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        {isCompleted
          ? <CheckCircle2 size={13} style={{ color: GREEN, flexShrink: 0 }} />
          : isPaused
            ? <Pause size={12} style={{ color: MUTED, flexShrink: 0 }} />
            : <SpinDot />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {run.script.recipeName}
          </div>
          <div style={{ fontSize: 9, color: MUTED, fontFamily: "monospace", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {run.script.targetUrl}
          </div>
        </div>
        <button
          onClick={() => abort(run.runId)}
          title="Dismiss"
          style={{ background: "transparent", border: "none", color: MUTED, cursor: "pointer", padding: 2 }}
        >
          <X size={11} />
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ fontSize: 9, color: isCompleted ? GREEN : isPaused ? MUTED : AMBER, fontWeight: 700, fontFamily: "monospace" }}>
          {isCompleted ? "DONE" : isPaused ? "PAUSED" : "RUNNING"}
        </span>
        <span style={{ fontSize: 9, color: MUTED, fontFamily: "monospace" }}>
          {formatRunElapsed(run)} / {fmtSec(run.script.totalDurationSec)}
        </span>
        <span style={{ marginLeft: "auto", fontSize: 9, color: MUTED, fontFamily: "monospace" }}>{pct}%</span>
      </div>

      <div style={{ height: 3, background: BORDER, borderRadius: 2, overflow: "hidden" }}>
        <motion.div
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5 }}
          style={{ height: "100%", background: isCompleted ? GREEN : AMBER, borderRadius: 2 }}
        />
      </div>

      <button
        onClick={() => restore(run.runId)}
        style={{
          padding: "5px 9px", borderRadius: 5, border: `1px solid ${AMBER}40`,
          background: `${AMBER}15`, color: AMBER, cursor: "pointer",
          fontSize: 10, fontWeight: 700,
        }}
      >
        {isCompleted ? "View results" : "Restore"}
      </button>
    </motion.div>
  );
}

function BackgroundStack() {
  // Subscribe to the primitive slices so the snapshot stays referentially
  // stable across renders; deriving the RunInstance[] inline would mint a
  // fresh array each call and trip Next's "getServerSnapshot should be cached"
  // guard.
  const backgroundIds = useSeoWorkspaceStore((s) => s.backgroundRunIds);
  const runs = useSeoWorkspaceStore((s) => s.runs);
  const backgrounds = useMemo(
    () => backgroundIds.map((id) => runs[id]).filter((r): r is RunInstance => Boolean(r)),
    [backgroundIds, runs],
  );
  if (backgrounds.length === 0) return null;
  return (
    <div style={{
      position: "fixed", right: 16, bottom: 16, zIndex: 1100,
      display: "flex", flexDirection: "column-reverse", gap: 8,
      pointerEvents: "none",
    }}>
      <AnimatePresence>
        {backgrounds.map((run) => (
          <div key={run.runId} style={{ pointerEvents: "auto" }}>
            <BackgroundWidget run={run} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── Apply All Changes — diff review modal ────────────────────────────────────
function ApplyChangesModal({
  run, onClose,
}: { run: RunInstance; onClose: () => void }) {
  const editFindings = useMemo(() => run.findings.filter((f) => f.type === "edit"), [run.findings]);
  const [rejected, setRejected] = useState<Set<number>>(new Set());

  const toggle = (idx: number) => {
    setRejected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx); else next.add(idx);
      return next;
    });
  };

  const accepted = editFindings.length - rejected.size;

  const handleConfirm = () => {
    toast(
      `Pushed ${accepted} edit${accepted === 1 ? "" : "s"} to CMS for ${run.script.targetUrl}. ${rejected.size > 0 ? `${rejected.size} rejected and queued for human review.` : "Zero rejections."}`,
      { type: "success", duration: 8000 },
    );
    onClose();
  };

  return (
    <ModalShell title="Review and apply edits" subtitle={`${run.script.recipeName} — ${run.script.targetUrl}`} onClose={onClose}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, padding: "0 4px" }}>
        <span style={{ fontSize: 12, color: TEXT }}>
          {editFindings.length} edits proposed · <span style={{ color: GREEN, fontWeight: 700 }}>{accepted} to apply</span>
          {rejected.size > 0 && <span style={{ color: RED }}> · {rejected.size} rejected</span>}
        </span>
        <button
          onClick={() => setRejected(new Set())}
          style={{ background: "transparent", border: "none", color: MUTED, cursor: "pointer", fontSize: 10, fontWeight: 700 }}
        >
          Reset
        </button>
      </div>
      <div style={{ maxHeight: "55vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, paddingRight: 4 }}>
        {editFindings.length === 0 && (
          <p style={{ fontSize: 12, color: MUTED, padding: 20, textAlign: "center" }}>
            This recipe didn&rsquo;t propose any inline edits.
          </p>
        )}
        {editFindings.map((finding, idx) => {
          const isRejected = rejected.has(idx);
          return (
            <div key={idx} style={{
              padding: 10, borderRadius: 6, background: RAISED,
              border: `1px solid ${isRejected ? `${RED}40` : `${GREEN}30`}`,
              opacity: isRejected ? 0.6 : 1,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 5 }}>
                <span style={{ fontSize: 9, color: MUTED }}>{finding.agentName}</span>
                <span style={{ fontSize: 9, color: BORDER, fontFamily: "monospace" }}>·</span>
                <span style={{ fontSize: 9, color: MUTED, fontFamily: "monospace" }}>{fmtSec(finding.appearedAt)}</span>
                <button
                  onClick={() => toggle(idx)}
                  style={{
                    marginLeft: "auto", padding: "2px 8px", borderRadius: 4, border: "none",
                    background: isRejected ? `${GREEN}20` : `${RED}20`,
                    color: isRejected ? GREEN : RED, fontSize: 9, fontWeight: 700, cursor: "pointer",
                  }}
                >
                  {isRejected ? "Restore" : "Reject"}
                </button>
              </div>
              <p style={{ fontSize: 11, color: TEXT, margin: 0, lineHeight: 1.5 }}>{finding.text}</p>
              {finding.evidence && (
                <p style={{
                  fontSize: 10, color: MUTED, margin: "5px 0 0", padding: "3px 6px", borderRadius: 4,
                  background: "#0d1117", fontFamily: "monospace", lineHeight: 1.4,
                }}>
                  {finding.evidence}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12, paddingTop: 12, borderTop: `1px solid ${BORDER}` }}>
        <button
          onClick={onClose}
          style={{ padding: "7px 14px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "transparent", color: TEXT, cursor: "pointer", fontSize: 11, fontWeight: 600 }}
        >
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          disabled={accepted === 0}
          style={{
            padding: "7px 14px", borderRadius: 6, border: "none",
            background: accepted === 0 ? BORDER : GREEN, color: accepted === 0 ? MUTED : "#0d1117",
            cursor: accepted === 0 ? "not-allowed" : "pointer", fontSize: 11, fontWeight: 800,
          }}
        >
          Push {accepted} edit{accepted === 1 ? "" : "s"} to CMS
        </button>
      </div>
    </ModalShell>
  );
}

// ─── Compare against last run modal ───────────────────────────────────────────
function CompareLastRunModal({
  run, onClose,
}: { run: RunInstance; onClose: () => void }) {
  const allRuns = useAgentRunsStore((s) => s.runs);
  const priorRuns = useMemo(() => {
    return allRuns
      .filter((r) => r.source === "seo-workspace" && r.seoScriptId === run.script.scriptId && r.id !== run.runId)
      .slice(0, 5);
  }, [allRuns, run]);

  const currentScore = parseScoreFromSummary(run.script.finalSummary);

  return (
    <ModalShell title="Compare against last run" subtitle={`${run.script.recipeName} — history`} onClose={onClose}>
      {priorRuns.length === 0 ? (
        <div style={{ padding: 24, textAlign: "center", color: MUTED, fontSize: 12 }}>
          <GitCompare size={20} style={{ color: BORDER, marginBottom: 8 }} />
          <p style={{ margin: 0 }}>No prior runs of this recipe in the history yet.</p>
          <p style={{ margin: "6px 0 0", fontSize: 10 }}>
            Run this recipe again to start building a comparison baseline.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{
            padding: 10, borderRadius: 6, background: `${AMBER}10`, border: `1px solid ${AMBER}40`,
          }}>
            <div style={{ fontSize: 10, color: AMBER, fontWeight: 800, letterSpacing: "0.07em", marginBottom: 5 }}>
              THIS RUN
            </div>
            <div style={{ fontSize: 11, color: TEXT }}>
              {run.findings.length} findings · {run.meter.editsAccepted}/{run.meter.editsProposed} edits applied
              {currentScore && (
                <> · score <span style={{ fontFamily: "monospace", color: GREEN, fontWeight: 700 }}>
                  {currentScore[0].toFixed(2)} → {currentScore[1].toFixed(2)}
                </span></>
              )}
            </div>
          </div>
          <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em", marginTop: 6 }}>
            Prior runs ({priorRuns.length})
          </div>
          {priorRuns.map((r) => (
            <div key={r.id} style={{
              padding: 10, borderRadius: 6, background: RAISED, border: `1px solid ${BORDER}`,
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, color: TEXT, fontWeight: 600 }}>{r.startedAt}</div>
                <div style={{ fontSize: 9, color: MUTED, fontFamily: "monospace" }}>{r.seoTargetUrl}</div>
              </div>
              {(typeof r.seoBeforeScore === "number" && typeof r.seoAfterScore === "number") && (
                <div style={{ fontSize: 10, color: TEXT, fontFamily: "monospace" }}>
                  {r.seoBeforeScore.toFixed(2)} → <span style={{ color: GREEN, fontWeight: 700 }}>{r.seoAfterScore.toFixed(2)}</span>
                </div>
              )}
              <span style={{ fontSize: 9, color: MUTED }}>{r.seoFindingsCount ?? 0} findings</span>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12, paddingTop: 12, borderTop: `1px solid ${BORDER}` }}>
        <button
          onClick={onClose}
          style={{ padding: "7px 14px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "transparent", color: TEXT, cursor: "pointer", fontSize: 11, fontWeight: 600 }}
        >
          Close
        </button>
      </div>
    </ModalShell>
  );
}

function parseScoreFromSummary(summary: string): [number, number] | null {
  const match = summary.match(/(\d\.\d{1,2})\s*[→\->]+\s*(\d\.\d{1,2})/);
  if (!match) return null;
  return [parseFloat(match[1]), parseFloat(match[2])];
}

// ─── Run on different page modal ──────────────────────────────────────────────
function RunOnDifferentPageModal({
  run, onClose,
}: { run: RunInstance; onClose: () => void }) {
  const [url, setUrl] = useState("");
  const startWorkflow = useSeoWorkspaceStore((s) => s.startWorkflow);

  const handleRun = () => {
    if (!url.trim()) return;
    toast(`Queued ${run.script.recipeName} for ${url}. Running now.`, { type: "info" });
    const newRunId = startWorkflow(run.scenarioId);
    if (!newRunId) {
      toast("Could not start the new run. Check the recipe scenario.", { type: "error" });
    }
    onClose();
  };

  return (
    <ModalShell title="Re-run on a different page" subtitle={`Reuse ${run.script.recipeName}`} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{ fontSize: 12, color: MUTED, margin: 0, lineHeight: 1.6 }}>
          This will spin up a fresh execution of the same recipe against the URL below. The current run stays in the
          background and remains available.
        </p>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em" }}>Target URL</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/solutions/healthcare"
            autoFocus
            style={{
              padding: "8px 11px", borderRadius: 6, border: `1px solid ${BORDER}`,
              background: BG, color: TEXT, fontSize: 12, fontFamily: "monospace", outline: "none",
            }}
          />
        </label>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 14, paddingTop: 12, borderTop: `1px solid ${BORDER}` }}>
        <button
          onClick={onClose}
          style={{ padding: "7px 14px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "transparent", color: TEXT, cursor: "pointer", fontSize: 11, fontWeight: 600 }}
        >
          Cancel
        </button>
        <button
          onClick={handleRun}
          disabled={!url.trim()}
          style={{
            padding: "7px 14px", borderRadius: 6, border: "none",
            background: !url.trim() ? BORDER : AMBER, color: !url.trim() ? MUTED : "#0d1117",
            cursor: !url.trim() ? "not-allowed" : "pointer", fontSize: 11, fontWeight: 800,
          }}
        >
          Run recipe →
        </button>
      </div>
    </ModalShell>
  );
}

// ─── Modal shell ──────────────────────────────────────────────────────────────
function ModalShell({
  title, subtitle, onClose, children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 1200,
        display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 12 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(680px, 100%)", maxHeight: "85vh", overflow: "hidden",
          background: SURFACE, borderRadius: 12, border: `1px solid ${BORDER}`,
          display: "flex", flexDirection: "column", padding: 18,
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 14, color: TEXT, fontWeight: 700 }}>{title}</h2>
            {subtitle && (
              <p style={{ margin: "3px 0 0", fontSize: 11, color: MUTED, fontFamily: "monospace" }}>{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ padding: 4, background: "transparent", border: "none", color: MUTED, cursor: "pointer" }}
          >
            <X size={14} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

// ─── Actions Bar ──────────────────────────────────────────────────────────────
type ActionModal = "apply" | "compare" | "rerun" | "report" | null;

function ActionsBar({ run }: { run: RunInstance }) {
  const close = useSeoWorkspaceStore((s) => s.close);
  const [modal, setModal] = useState<ActionModal>(null);

  const handleAuditOnly = () => {
    toast(`Saved audit for ${run.script.targetUrl}. Edit proposals discarded.`, { type: "info" });
    close(run.runId);
  };
  const handleSchedule = () => {
    const next = new Date(Date.now() + 30 * 24 * 3600 * 1000);
    toast(`Re-audit scheduled for ${next.toLocaleDateString()}. ${run.script.recipeName} will re-run on ${run.script.targetUrl}.`, { type: "success", duration: 8000 });
  };
  const handleCmoApproval = () => {
    toast(`Sent ${run.script.recipeName} deliverables to the CMO approval queue in Command Centre.`, { type: "success", duration: 8000 });
  };
  const handleSales = () => {
    toast(`Battle card update queued for the Sales team. Competitive intel from this run is included.`, { type: "success", duration: 8000 });
  };

  const reportReady = Boolean(run.completedReport);

  const buttons: { label: string; icon: React.ElementType; onClick: () => void; primary?: boolean; disabled?: boolean; title?: string }[] = [
    {
      label: "View Full Report",
      icon: FileBarChart,
      onClick: () => setModal("report"),
      primary: true,
      disabled: !reportReady,
      title: reportReady ? undefined : "Report assembles once the run completes.",
    },
    { label: "Apply All Changes", icon: Sparkles, onClick: () => setModal("apply") },
    { label: "Save as Audit Only", icon: ShieldCheck, onClick: handleAuditOnly },
    { label: "Schedule Re-Audit (30d)", icon: Calendar, onClick: handleSchedule },
    { label: "Run on Different Page", icon: Globe, onClick: () => setModal("rerun") },
    { label: "Send to CMO Approval", icon: Send, onClick: handleCmoApproval },
    { label: "Send to Sales (Battle Card)", icon: Megaphone, onClick: handleSales },
    { label: "Compare Against Last Run", icon: GitCompare, onClick: () => setModal("compare") },
  ];

  return (
    <>
      <div style={{
        flexShrink: 0, background: `${GREEN}08`, borderTop: `1px solid ${GREEN}30`,
        padding: "10px 18px", display: "flex", alignItems: "center", gap: 10, overflowX: "auto",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, flexShrink: 0 }}>
          <Briefcase size={12} style={{ color: GREEN }} />
          <span style={{ fontSize: 10, fontWeight: 800, color: GREEN, letterSpacing: "0.07em", textTransform: "uppercase" }}>
            Next steps
          </span>
        </div>
        <div style={{ width: 1, height: 18, background: BORDER, flexShrink: 0 }} />
        {buttons.map(({ label, icon: Icon, onClick, primary, disabled, title }) => (
          <button
            key={label}
            onClick={onClick}
            disabled={disabled}
            title={title}
            style={{
              display: "flex", alignItems: "center", gap: 5, flexShrink: 0,
              padding: "6px 11px", borderRadius: 6,
              border: `1px solid ${primary ? GREEN : BORDER}`,
              background: primary ? `${GREEN}20` : "transparent",
              color: primary ? GREEN : TEXT,
              cursor: disabled ? "not-allowed" : "pointer",
              fontSize: 11, fontWeight: primary ? 800 : 600,
              whiteSpace: "nowrap",
              opacity: disabled ? 0.5 : 1,
            }}
          >
            <Icon size={11} /> {label}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {modal === "apply" && <ApplyChangesModal key="apply" run={run} onClose={() => setModal(null)} />}
        {modal === "compare" && <CompareLastRunModal key="compare" run={run} onClose={() => setModal(null)} />}
        {modal === "rerun" && <RunOnDifferentPageModal key="rerun" run={run} onClose={() => setModal(null)} />}
        {modal === "report" && run.completedReport && (
          <SeoReportModal key="report" report={run.completedReport} onClose={() => setModal(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Main overlay ─────────────────────────────────────────────────────────────
function WorkspaceOverlay() {
  const run = useSeoWorkspaceStore(selectActiveRun);
  const pause = useSeoWorkspaceStore((s) => s.pause);
  const resume = useSeoWorkspaceStore((s) => s.resume);
  const minimize = useSeoWorkspaceStore((s) => s.minimize);
  const close = useSeoWorkspaceStore((s) => s.close);

  const elapsed  = useSeoWorkspaceStore(selectElapsedFormatted);
  const total    = useSeoWorkspaceStore(selectTotalFormatted);
  const pct      = useSeoWorkspaceStore(selectProgressPct);
  const done     = useSeoWorkspaceStore(selectIsCompleted);
  const active   = useSeoWorkspaceStore(selectActiveAgentCount);
  const readyN   = useSeoWorkspaceStore(selectReadyDeliverableCount);

  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);
  const [showSpeed, setShowSpeed] = useState(false);
  const findingsEndRef = useRef<HTMLDivElement>(null);

  const isRunning = run?.status === "running";

  useEffect(() => {
    findingsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [run?.findings.length]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "D" || e.key === "d")) {
        e.preventDefault();
        setShowSpeed(v => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!run) return null;

  const script = run.script;
  const totalSkills = script.agents.reduce((n, a) => n + a.skills.length, 0);
  const delivList   = script.deliverables;
  const scoreParts  = parseScoreFromSummary(script.finalSummary);
  const netSavings  = Math.max(0, run.meter.costSaved - run.meter.runCost);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      style={{
        position: "fixed", inset: 0, zIndex: 1050,
        background: BG, display: "flex", flexDirection: "column",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* ── Header ───────────────────────────────────────────── */}
      <div style={{
        height: 62, flexShrink: 0, background: SURFACE, borderBottom: `1px solid ${BORDER}`,
        display: "flex", alignItems: "center", gap: 14, padding: "0 18px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, flex: 1, minWidth: 0 }}>
          <div style={{
            padding: "2px 8px", borderRadius: 5, background: `${AMBER}20`,
            fontSize: 10, fontWeight: 800, color: AMBER, flexShrink: 0,
          }}>
            R{script.recipeNumber}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: TEXT, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {script.recipeName}
            </p>
            <p style={{ margin: 0, fontSize: 10, color: MUTED, fontFamily: "monospace" }}>
              {script.targetUrl} · {script.targetKeyword}
            </p>
          </div>
        </div>

        {done ? (
          <div style={{ flex: 2, display: "flex", flexDirection: "column", gap: 3, maxWidth: 460 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: GREEN, fontWeight: 700 }}>
              <CheckCircle2 size={11} /> Workflow complete · {elapsed}
            </div>
            <div style={{ fontSize: 10, color: MUTED, display: "flex", gap: 12 }}>
              {scoreParts && (
                <span>
                  Score <span style={{ color: GREEN, fontWeight: 700, fontFamily: "monospace" }}>
                    {scoreParts[0].toFixed(2)} → {scoreParts[1].toFixed(2)}
                  </span>
                </span>
              )}
              <span>Net savings <span style={{ color: GREEN, fontWeight: 700, fontFamily: "monospace" }}>${netSavings.toFixed(2)}</span></span>
            </div>
          </div>
        ) : (
          <div style={{ flex: 2, display: "flex", flexDirection: "column", gap: 4, maxWidth: 360 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: MUTED }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                {isRunning ? (
                  <><motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} style={{ display: "inline-flex" }}><Loader2 size={10} style={{ color: AMBER }} /></motion.span> {active} agent{active !== 1 ? "s" : ""} running</>
                ) : (
                  <><Pause size={10} /> Paused</>
                )}
              </span>
              <span style={{ fontFamily: "monospace", display: "flex", alignItems: "center", gap: 4 }}>
                <Clock size={9} /> {elapsed} / {total}
              </span>
            </div>
            <div style={{ height: 4, background: BORDER, borderRadius: 2, overflow: "hidden" }}>
              <motion.div
                animate={{ width: `${pct}%` }} transition={{ duration: 0.7 }}
                style={{ height: "100%", background: done ? GREEN : AMBER, borderRadius: 2 }}
              />
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 6, flexShrink: 0, alignItems: "center" }}>
          <AnimatePresence>
            {showSpeed && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <SpeedToggle runId={run.runId} currentSpeed={run.speedMultiplier} />
              </motion.div>
            )}
          </AnimatePresence>
          {!done && (
            <button onClick={() => isRunning ? pause(run.runId) : resume(run.runId)} style={{
              display: "flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 6,
              background: `${AMBER}15`, border: `1px solid ${AMBER}40`, color: AMBER,
              cursor: "pointer", fontSize: 11, fontWeight: 700,
            }}>
              {isRunning ? <><Pause size={10} /> Pause</> : <><Play size={10} /> Resume</>}
            </button>
          )}
          <button
            onClick={() => minimize(run.runId)}
            title={done ? "Send to background" : "Minimize"}
            style={{ padding: "5px 7px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, cursor: "pointer" }}
          >
            <Minimize2 size={12} />
          </button>
          <button
            onClick={() => close(run.runId)}
            title="Close"
            style={{ padding: "5px 7px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "transparent", color: RED, cursor: "pointer" }}
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        <div style={{ width: 320, flexShrink: 0, borderRight: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ padding: "10px 13px 9px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: TEXT, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Agents on this job
            </span>
            <span style={{ fontSize: 9, color: MUTED }}>{active} active · {totalSkills} skills</span>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 8, display: "flex", flexDirection: "column", gap: 5 }}>
            {script.agents.map(agent => (
              <AgentRow
                key={agent.id}
                agent={agent}
                liveState={run.agentStates[agent.id] ?? { status: "idle" }}
                expanded={expandedAgentId === agent.id}
                onToggle={() => setExpandedAgentId(prev => prev === agent.id ? null : agent.id)}
              />
            ))}
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", borderRight: `1px solid ${BORDER}` }}>
          <div style={{ padding: "10px 13px 9px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: TEXT, textTransform: "uppercase", letterSpacing: "0.08em" }}>Live Findings</span>
              <span style={{ fontSize: 9, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: `${BLUE}20`, color: BLUE }}>
                {run.findings.length}
              </span>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {(Object.keys(FINDING_COLOR) as ChoreographyFindingType[]).map(type => {
                const count = run.findings.filter(f => f.type === type).length;
                if (!count) return null;
                return (
                  <span key={type} style={{ fontSize: 9, color: FINDING_COLOR[type], fontWeight: 700 }}>
                    {FINDING_LABEL[type]}: {count}
                  </span>
                );
              })}
            </div>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "8px 10px", display: "flex", flexDirection: "column", gap: 5 }}>
            {run.findings.length === 0 && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 10, opacity: 0.4 }}>
                <Loader2 size={22} style={{ color: AMBER }} />
                <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>Awaiting first scan results…</p>
              </div>
            )}
            {run.findings.map((f, i) => <FindingCard key={i} finding={f} />)}
            <div ref={findingsEndRef} />
          </div>
        </div>

        <div style={{ width: 340, flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ padding: "10px 13px 9px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: TEXT, textTransform: "uppercase", letterSpacing: "0.08em" }}>Deliverables</span>
            <span style={{ fontSize: 9, color: readyN > 0 ? GREEN : MUTED }}>{readyN}/{delivList.length} ready</span>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 8, display: "flex", flexDirection: "column", gap: 5 }}>
            {delivList.map(d => (
              <DeliverableRow
                key={d.id}
                scriptId={script.scriptId}
                deliverable={d}
                liveState={run.deliverableStates[d.id] ?? { status: "pending", pct: 0 }}
              />
            ))}
          </div>

          <AnimatePresence>
            {done && (
              <motion.div
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.25 }}
                style={{ margin: 8, padding: 11, borderRadius: 8, background: `${GREEN}12`, border: `1px solid ${GREEN}40`, flexShrink: 0 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                  <CheckCircle2 size={12} style={{ color: GREEN }} />
                  <span style={{ fontSize: 9, fontWeight: 800, color: GREEN, textTransform: "uppercase", letterSpacing: "0.07em" }}>
                    Workflow Complete
                  </span>
                </div>
                <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, lineHeight: 1.6 }}>
                  {script.finalSummary}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Actions Bar (only when complete) ─────────────────── */}
      {done && <ActionsBar run={run} />}

      {/* ── Meter bar (48px) ─────────────────────────────────── */}
      <div style={{
        height: 48, flexShrink: 0, background: SURFACE, borderTop: `1px solid ${BORDER}`,
        display: "flex", alignItems: "center", padding: "0 18px", overflow: "hidden",
      }}>
        {[
          { label: "Scans",           value: String(run.meter.scansRun) },
          { label: "Pages",           value: String(run.meter.pagesAnalyzed) },
          { label: "Edits Proposed",  value: String(run.meter.editsProposed) },
          { label: "Accepted",        value: String(run.meter.editsAccepted) },
          { label: "Entities",        value: `${run.meter.entitiesAdded}${run.meter.entitiesTarget ? `/${run.meter.entitiesTarget}` : ""}` },
          { label: "Links",           value: `${run.meter.linksAdded}${run.meter.linksTarget ? `/${run.meter.linksTarget}` : ""}` },
          { label: "Human Equiv",     value: `${Math.floor(run.meter.equivalentHumanMin / 60)}h ${run.meter.equivalentHumanMin % 60}m`, accent: run.meter.equivalentHumanMin > 0 },
          { label: "Cost Saved",      value: `$${run.meter.costSaved.toFixed(2)}`, color: GREEN },
          { label: "Run Cost",        value: `$${run.meter.runCost.toFixed(3)}`, color: MUTED },
        ].map((item, i, arr) => (
          <div key={i} style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            padding: "0 14px", borderRight: i < arr.length - 1 ? `1px solid ${BORDER}` : "none",
            minWidth: 76, height: "100%",
          }}>
            <span style={{ fontSize: 14, fontWeight: 800, lineHeight: 1, fontFamily: "monospace",
              color: item.color ?? (item.accent ? AMBER : TEXT) }}>
              {item.value}
            </span>
            <span style={{ fontSize: 8, color: MUTED, marginTop: 2, textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center" }}>
              {item.label}
            </span>
          </div>
        ))}

        <div style={{ marginLeft: "auto", flexShrink: 0 }}>
          <button
            onClick={() => setShowSpeed(v => !v)}
            title="Ctrl+Shift+D — speed controls"
            style={{ padding: "3px 7px", borderRadius: 4, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, cursor: "pointer", fontSize: 9 }}
          >
            {run.speedMultiplier}× speed
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Root export ──────────────────────────────────────────────────────────────
export function SeoLiveWorkspace() {
  const activeRunId = useSeoWorkspaceStore((s) => s.activeRunId);
  return (
    <>
      <AnimatePresence>
        {activeRunId && <WorkspaceOverlay key={activeRunId} />}
      </AnimatePresence>
      <BackgroundStack />
    </>
  );
}
