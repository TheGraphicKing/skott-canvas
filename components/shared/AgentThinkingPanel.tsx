"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Pause, Play, StopCircle, ChevronDown, ChevronRight,
  CheckCircle, XCircle, Loader2, Clock, Minus, FileText,
  Zap, Search, Brain, Terminal, ArrowRight,
} from "lucide-react";
import { useAgentThinkingStore, type WorkflowStep, type ThinkingEntry } from "@/lib/agent-thinking-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const DARK_TEXT = "#3a1f0e";
const MONO_BG   = "hsl(25,30%,15%)";
const MONO_TEXT = "hsl(36,20%,80%)";
const OUTPUT_BG = "hsl(152,30%,92%)";
const OUTPUT_TEXT = "hsl(152,40%,20%)";

function fmtElapsed(ms: number | null): string {
  if (ms === null) return "";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function estimateRemaining(steps: WorkflowStep[], currentIdx: number): string {
  const remaining = steps.slice(currentIdx + 1).filter((s) => s.status !== "done" && s.status !== "skipped");
  const secs = remaining.length * 45;
  if (secs <= 0) return "finishing…";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `~${m}m ${s}s remaining` : `~${s}s remaining`;
}

function StepStatusIcon({ status }: { status: WorkflowStep["status"] }) {
  if (status === "done")
    return <CheckCircle size={14} style={{ color: GREEN, flexShrink: 0 }} />;
  if (status === "failed")
    return <XCircle size={14} style={{ color: RED, flexShrink: 0 }} />;
  if (status === "skipped")
    return <Minus size={14} style={{ color: MUTED, flexShrink: 0 }} />;
  if (status === "running")
    return (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        style={{ flexShrink: 0, display: "flex" }}
      >
        <Loader2 size={14} style={{ color: PRIMARY }} />
      </motion.div>
    );
  return (
    <div
      style={{
        width: 14, height: 14, borderRadius: "50%",
        border: `2px solid ${MUTED}`, flexShrink: 0,
      }}
    />
  );
}

function ThinkingIcon({ type }: { type: ThinkingEntry["type"] }) {
  const props = { size: 11, style: { flexShrink: 0 } };
  if (type === "skill")   return <Zap {...props} style={{ ...props.style, color: PRIMARY }} />;
  if (type === "input")   return <Terminal {...props} style={{ ...props.style, color: MUTED }} />;
  if (type === "finding") return <Search {...props} style={{ ...props.style, color: GREEN }} />;
  if (type === "handoff") return <ArrowRight {...props} style={{ ...props.style, color: "#2563eb" }} />;
  return <Brain {...props} style={{ ...props.style, color: MUTED }} />;
}

function ThinkingLine({ entry }: { entry: ThinkingEntry }) {
  const isCode = entry.type === "skill" || entry.type === "input";
  const isOutput = entry.type === "finding";

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      style={{
        display: "flex",
        gap: 7,
        alignItems: "flex-start",
        padding: "5px 10px",
        borderRadius: 6,
        background: isCode ? MONO_BG : isOutput ? OUTPUT_BG : "transparent",
        marginBottom: 3,
      }}
    >
      <ThinkingIcon type={entry.type} />
      <span
        style={{
          fontSize: 12,
          lineHeight: 1.55,
          fontFamily: isCode || isOutput ? "'JetBrains Mono', 'Fira Code', monospace" : "inherit",
          color: isCode ? MONO_TEXT : isOutput ? OUTPUT_TEXT : MUTED,
          wordBreak: "break-word",
        }}
      >
        {entry.content}
      </span>
    </motion.div>
  );
}

function StepRow({ step }: { step: WorkflowStep }) {
  const { setStepExpanded } = useAgentThinkingStore();
  const canExpand = step.thinkingLog.length > 0 || step.status === "running";
  const isActive = step.status === "running" || step.status === "done" || step.status === "failed";

  return (
    <div style={{ borderBottom: `1px solid ${BORDER}` }}>
      <button
        onClick={() => canExpand && setStepExpanded(step.id, !step.expanded)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 10,
          padding: "10px 14px", background: "transparent", border: "none",
          cursor: canExpand ? "pointer" : "default",
          textAlign: "left",
        }}
      >
        {/* Step number */}
        <span
          style={{
            fontSize: 10, fontWeight: 700, color: MUTED,
            width: 18, textAlign: "center", flexShrink: 0,
            opacity: isActive ? 1 : 0.45,
          }}
        >
          {step.stepNumber}
        </span>

        {/* Status icon */}
        <StepStatusIcon status={step.status} />

        {/* Agent + title */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 10, fontWeight: 700, color: PRIMARY,
                textTransform: "uppercase", letterSpacing: "0.05em",
                opacity: isActive ? 1 : 0.45,
              }}
            >
              {step.agentName}
            </span>
          </div>
          {step.status === "done" && step.summary ? (
            <p style={{ fontSize: 12, color: DARK_TEXT, lineHeight: 1.4, marginTop: 1 }}>
              {step.summary}
            </p>
          ) : (
            <p
              style={{
                fontSize: 12, color: step.status === "running" ? DARK_TEXT : MUTED,
                lineHeight: 1.4, marginTop: 1,
                opacity: isActive ? 1 : 0.55,
              }}
            >
              {step.title}
            </p>
          )}
        </div>

        {/* Elapsed time */}
        {step.elapsedMs !== null && (
          <span style={{ fontSize: 10, color: MUTED, flexShrink: 0, fontFamily: "monospace" }}>
            {fmtElapsed(step.elapsedMs)}
          </span>
        )}

        {/* View output link */}
        {step.status === "done" && step.artifactUrl && (
          <a
            href={step.artifactUrl}
            style={{ fontSize: 11, color: PRIMARY, textDecoration: "underline", flexShrink: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            View output
          </a>
        )}

        {/* Expand caret */}
        {canExpand && (
          step.expanded
            ? <ChevronDown size={13} style={{ color: MUTED, flexShrink: 0 }} />
            : <ChevronRight size={13} style={{ color: MUTED, flexShrink: 0 }} />
        )}
      </button>

      {/* Thinking log */}
      <AnimatePresence>
        {step.expanded && step.thinkingLog.length > 0 && (
          <motion.div
            key="thinking"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden", paddingBottom: 8, paddingLeft: 42, paddingRight: 14 }}
          >
            {step.thinkingLog.map((entry, i) => (
              <ThinkingLine key={i} entry={entry} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AgentThinkingPanel() {
  const { isOpen, workflow, closePanel, pauseWorkflow, resumeWorkflow, abortWorkflow } =
    useAgentThinkingStore();

  const [abortConfirm, setAbortConfirm] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the running step
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [workflow?.steps]);

  const completedSteps = workflow?.steps.filter((s) => s.status === "done" || s.status === "skipped").length ?? 0;
  const totalSteps = workflow?.steps.length ?? 0;
  const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const runningIdx = workflow?.steps.findIndex((s) => s.status === "running") ?? -1;
  const isPaused = workflow?.status === "paused";
  const isComplete = workflow?.status === "completed";
  const isAborted = workflow?.status === "aborted";
  const isFailed = workflow?.status === "failed";
  const isDone = isComplete || isAborted || isFailed;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop (mobile only — desktop panel is side-by-side) */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closePanel}
              style={{
                position: "fixed", inset: 0, zIndex: 79,
                background: "rgba(0,0,0,0.2)",
              }}
              className="md:hidden"
            />

            {/* Panel */}
            <motion.aside
              key="panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 30 }}
              style={{
                position: "fixed",
                top: 0,
                right: 0,
                bottom: 0,
                width: "min(40vw, 520px)",
                zIndex: 80,
                display: "flex",
                flexDirection: "column",
                background: PAGE_BG,
                borderLeft: `1px solid ${BORDER}`,
                boxShadow: "-20px 0 60px rgba(58,31,14,0.15)",
              }}
              // Make panel responsive: full width on small screens
              className="max-md:!w-full"
            >
              {/* ── Header ─────────────────────────────────────────────────── */}
              <div
                style={{
                  padding: "14px 16px",
                  background: `linear-gradient(135deg, ${PRIMARY} 0%, hsl(25,62%,32%) 100%)`,
                  color: "#fff",
                  flexShrink: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <motion.div
                      animate={!isDone && !isPaused ? { rotate: 360 } : {}}
                      transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                    >
                      <Brain size={16} />
                    </motion.div>
                    <span style={{ fontSize: 13.5, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {workflow?.name ?? "Agent Thinking Panel"}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    {/* Pause / Resume */}
                    {!isDone && (
                      <button
                        onClick={isPaused ? resumeWorkflow : pauseWorkflow}
                        title={isPaused ? "Resume" : "Pause"}
                        style={{
                          background: "rgba(255,255,255,0.18)", border: "none", borderRadius: 7,
                          padding: 6, cursor: "pointer", color: "#fff", display: "flex",
                        }}
                      >
                        {isPaused ? <Play size={13} /> : <Pause size={13} />}
                      </button>
                    )}
                    {/* Abort */}
                    {!isDone && (
                      <button
                        onClick={() => setAbortConfirm(true)}
                        title="Abort workflow"
                        style={{
                          background: "rgba(255,255,255,0.18)", border: "none", borderRadius: 7,
                          padding: 6, cursor: "pointer", color: "#fff", display: "flex",
                        }}
                      >
                        <StopCircle size={13} />
                      </button>
                    )}
                    {/* Close (doesn't cancel) */}
                    <button
                      onClick={closePanel}
                      title="Minimize (workflow continues)"
                      style={{
                        background: "rgba(255,255,255,0.18)", border: "none", borderRadius: 7,
                        padding: 6, cursor: "pointer", color: "#fff", display: "flex",
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <div
                    style={{
                      flex: 1, height: 6, background: "rgba(255,255,255,0.25)",
                      borderRadius: 99, overflow: "hidden",
                    }}
                  >
                    <motion.div
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      style={{ height: "100%", background: "#fff", borderRadius: 99 }}
                    />
                  </div>
                  <span style={{ fontSize: 11, opacity: 0.9, fontWeight: 600, whiteSpace: "nowrap" }}>
                    {completedSteps} / {totalSteps}
                  </span>
                </div>

                {/* Status / estimated time */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, opacity: 0.8 }}>
                  <Clock size={11} />
                  <span>
                    {isDone
                      ? (isComplete ? "Workflow complete" : isAborted ? "Aborted" : "Failed")
                      : isPaused
                      ? "Paused"
                      : runningIdx >= 0
                      ? estimateRemaining(workflow!.steps, runningIdx)
                      : "Starting…"}
                  </span>
                </div>
              </div>

              {/* ── Steps list ─────────────────────────────────────────────── */}
              <div ref={scrollRef} style={{ flex: 1, overflowY: "auto" }}>
                {workflow?.steps.map((step) => (
                  <StepRow key={step.id} step={step} />
                ))}
              </div>

              {/* ── Footer ─────────────────────────────────────────────────── */}
              {isComplete && (
                <div
                  style={{
                    padding: "12px 16px",
                    borderTop: `1px solid ${BORDER}`,
                    background: CARD,
                    flexShrink: 0,
                  }}
                >
                  <button
                    style={{
                      width: "100%", padding: "10px 16px",
                      background: PRIMARY, color: "#fff",
                      border: "none", borderRadius: 10,
                      fontSize: 13, fontWeight: 700,
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    }}
                  >
                    <FileText size={14} />
                    View Full Report
                  </button>
                </div>
              )}

              {isFailed && (
                <div style={{ padding: "12px 16px", borderTop: `1px solid ${BORDER}`, background: CARD, flexShrink: 0 }}>
                  <p style={{ fontSize: 12, color: RED, fontWeight: 600, marginBottom: 8 }}>
                    Workflow failed. Check the step above for details.
                  </p>
                  <button
                    onClick={closePanel}
                    style={{
                      padding: "8px 14px", background: PAGE_BG, color: DARK_TEXT,
                      border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12,
                      fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Abort confirmation modal ───────────────────────────────────────────── */}
      <AnimatePresence>
        {abortConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed", inset: 0, zIndex: 90,
              background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 12 }}
              style={{
                background: "hsl(36,33%,97%)", border: `1px solid ${BORDER}`,
                borderRadius: 16, padding: 24, maxWidth: 360, width: "90%",
                boxShadow: "0 20px 60px rgba(58,31,14,0.18)",
              }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 700, color: DARK_TEXT, marginBottom: 8, fontFamily: "serif" }}>
                Abort workflow?
              </h3>
              <p style={{ fontSize: 13, color: MUTED, lineHeight: 1.55, marginBottom: 20 }}>
                This will stop <strong style={{ color: DARK_TEXT }}>{workflow?.name}</strong> immediately. Work completed so far will be preserved.
              </p>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button
                  onClick={() => setAbortConfirm(false)}
                  style={{
                    padding: "9px 18px", background: PAGE_BG, border: `1px solid ${BORDER}`,
                    borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", color: DARK_TEXT,
                  }}
                >
                  Keep running
                </button>
                <button
                  onClick={() => { abortWorkflow(); setAbortConfirm(false); }}
                  style={{
                    padding: "9px 18px", background: RED, border: "none",
                    borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", color: "#fff",
                  }}
                >
                  Abort
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
