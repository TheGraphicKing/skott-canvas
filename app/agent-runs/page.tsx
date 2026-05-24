"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot, CheckCircle, XCircle, Clock, ChevronDown, ChevronRight,
  Search, Zap, AlertCircle, RotateCcw, FileText, FileBarChart,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAgentRunsStore, type AgentRun, type RunStatus } from "@/lib/agent-runs-store";
import { SeoReportModal } from "@/components/seo/SeoReportModal";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";
const DARK_TEXT = "#3a1f0e";
const MONO_BG   = "hsl(25,30%,15%)";
const MONO_TEXT = "hsl(36,60%,82%)";

// Types and seed data now live in lib/agent-runs-store.ts.


const STATUS_COLORS: Record<RunStatus, string> = {
  success: GREEN,
  failed: RED,
  running: AMBER,
};

const STATUS_LABELS: Record<RunStatus, string> = {
  success: "Success",
  failed: "Failed",
  running: "Running",
};

function formatDuration(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

function RunRow({ run }: { run: AgentRun }) {
  const [expanded, setExpanded] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const color = STATUS_COLORS[run.status];

  return (
    <div style={{ borderTop: `1px solid ${BORDER}` }}>
      <AnimatePresence>
        {reportOpen && run.seoReport && (
          <SeoReportModal report={run.seoReport} onClose={() => setReportOpen(false)} />
        )}
      </AnimatePresence>
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{
          width: "100%", display: "grid",
          gridTemplateColumns: "1fr 160px 100px 100px 120px 80px",
          alignItems: "center", gap: 12, padding: "12px 20px",
          background: "transparent", border: "none", cursor: "pointer",
          textAlign: "left",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {expanded
            ? <ChevronDown size={14} style={{ color: MUTED, flexShrink: 0 }} />
            : <ChevronRight size={14} style={{ color: MUTED, flexShrink: 0 }} />
          }
          <Bot size={14} style={{ color: MUTED, flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT }}>{run.agentName}</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 1 }}>{run.workflowName}</div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: MUTED }}>{run.startedAt}</div>
        <div style={{ fontSize: 12, color: MUTED, fontFamily: "monospace" }}>{formatDuration(run.durationMs)}</div>
        <div style={{ fontSize: 12, color: MUTED }}>{(run.tokensUsed / 1000).toFixed(1)}K</div>
        <div style={{ fontSize: 11, color: MUTED }}>{run.triggeredBy}</div>
        <div>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 999,
            background: color + "15", color,
          }}>
            {run.status === "success" ? <CheckCircle size={10} /> : run.status === "failed" ? <XCircle size={10} /> : <Clock size={10} />}
            {STATUS_LABELS[run.status]}
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="steps"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 20px 16px 48px", display: "flex", flexDirection: "column", gap: 10 }}>
              {run.source === "seo-workspace" && (
                <div style={{
                  borderRadius: 10, border: `1px solid ${BORDER}`, background: CARD,
                  padding: "10px 14px", display: "flex", flexDirection: "column", gap: 6,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 4, background: `${AMBER}20`, color: AMBER, letterSpacing: "0.06em" }}>
                      SEO WORKSPACE
                    </span>
                    {run.seoTargetUrl && (
                      <span style={{ fontSize: 11, color: DARK_TEXT, fontFamily: "monospace" }}>
                        {run.seoTargetUrl}
                      </span>
                    )}
                    {run.seoTargetKeyword && (
                      <span style={{ fontSize: 11, color: MUTED }}>· {run.seoTargetKeyword}</span>
                    )}
                  </div>
                  {(typeof run.seoBeforeScore === "number" && typeof run.seoAfterScore === "number") && (
                    <div style={{ fontSize: 11, color: DARK_TEXT }}>
                      RI score:{" "}
                      <span style={{ fontFamily: "monospace" }}>
                        {run.seoBeforeScore.toFixed(2)} → <span style={{ color: GREEN, fontWeight: 700 }}>{run.seoAfterScore.toFixed(2)}</span>{" "}
                        (+{(run.seoAfterScore - run.seoBeforeScore).toFixed(2)})
                      </span>
                    </div>
                  )}
                  {typeof run.seoFindingsCount === "number" && (
                    <div style={{ fontSize: 11, color: MUTED }}>
                      {run.seoFindingsCount} findings streamed across {run.steps.length} phase{run.steps.length === 1 ? "" : "s"}
                    </div>
                  )}
                  {run.deliverables && run.deliverables.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 2 }}>
                      {run.deliverables.map((d) => (
                        <span key={d.id} style={{
                          display: "inline-flex", alignItems: "center", gap: 4,
                          padding: "2px 7px", borderRadius: 4, fontSize: 10,
                          background: PAGE_BG, border: `1px solid ${BORDER}`, color: MUTED,
                        }}>
                          <FileText size={9} /> {d.name}
                        </span>
                      ))}
                    </div>
                  )}
                  {run.seoReport && (
                    <button
                      onClick={() => setReportOpen(true)}
                      style={{
                        marginTop: 4, alignSelf: "flex-start",
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "5px 11px", borderRadius: 5,
                        border: `1px solid ${AMBER}40`, background: `${AMBER}15`,
                        color: AMBER, cursor: "pointer",
                        fontSize: 11, fontWeight: 700,
                      }}
                    >
                      <FileBarChart size={11} /> View Full Report
                    </button>
                  )}
                </div>
              )}
              {run.steps.map((step, i) => (
                <div key={i} style={{ borderRadius: 10, overflow: "hidden", border: `1px solid ${BORDER}` }}>
                  <div style={{ background: MONO_BG, padding: "8px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: MONO_TEXT, fontFamily: "monospace" }}>
                      skill: {step.skill}
                    </span>
                    <span style={{ fontSize: 10, color: step.status === "success" ? GREEN : RED, fontWeight: 600 }}>
                      {step.status === "success" ? "success" : "failed"} · {formatDuration(step.durationMs)}
                    </span>
                  </div>
                  <div style={{ padding: "10px 14px", background: CARD, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ fontSize: 11, color: MUTED }}>
                      <span style={{ fontWeight: 700, color: DARK_TEXT }}>Input: </span>{step.input}
                    </div>
                    <div style={{ fontSize: 11, color: MUTED }}>
                      <span style={{ fontWeight: 700, color: DARK_TEXT }}>Output: </span>{step.output}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AgentRunsPage() {
  const runs = useAgentRunsStore((s) => s.runs);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | RunStatus>("all");

  const filtered = runs.filter((r) => {
    const matchSearch = !search ||
      r.agentName.toLowerCase().includes(search.toLowerCase()) ||
      r.workflowName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const successCount = runs.filter((r) => r.status === "success").length;
  const failedCount  = runs.filter((r) => r.status === "failed").length;
  const totalTokens  = runs.reduce((s, r) => s + r.tokensUsed, 0);

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "24px" }}>
      <PageHeader
        icon={<Zap size={20} />}
        title="Agent Runs"
        description="Full execution history — step-level traces, token usage, and error logs for every agent run."
      />

      {/* Summary KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Runs (7d)", value: String(runs.length), icon: Bot, color: PRIMARY },
          { label: "Successful", value: String(successCount), icon: CheckCircle, color: GREEN },
          { label: "Failed", value: String(failedCount), icon: AlertCircle, color: RED },
          { label: "Tokens Used (7d)", value: `${(totalTokens / 1000).toFixed(0)}K`, icon: Zap, color: MUTED },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Icon size={14} style={{ color }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif" }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
        {/* Toolbar */}
        <div style={{ padding: "12px 20px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "6px 12px", flex: "1 1 200px", maxWidth: 300 }}>
            <Search size={13} style={{ color: MUTED }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search runs…"
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 12, color: DARK_TEXT }}
            />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {(["all", "success", "failed"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                style={{
                  padding: "5px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  border: `1px solid ${BORDER}`,
                  background: statusFilter === s ? PRIMARY : CARD,
                  color: statusFilter === s ? "#fff" : MUTED,
                }}
              >
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: MUTED }}>
            <RotateCcw size={12} />
            <span>Auto-refresh every 30s</span>
          </div>
        </div>

        {/* Header */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 160px 100px 100px 120px 80px",
          gap: 12, padding: "8px 20px", background: PAGE_BG,
        }}>
          {["Run / Agent", "Started", "Duration", "Tokens", "Triggered By", "Status"].map((h) => (
            <span key={h} style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</span>
          ))}
        </div>

        {/* Rows */}
        {filtered.map((run) => (
          <motion.div key={run.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <RunRow run={run} />
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <div style={{ padding: "48px 0", textAlign: "center", color: MUTED }}>
            <Bot size={36} style={{ color: BORDER, marginBottom: 12 }} />
            <p style={{ fontSize: 14 }}>No runs match your filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
