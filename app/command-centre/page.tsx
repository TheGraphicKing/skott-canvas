"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw, Download, TrendingUp, Zap, Brain,
  ChevronRight, CircleDot, BarChart3, Activity,
  Rocket, PenTool, DollarSign, CheckCircle, X, LayoutDashboard,
  ListChecks, Forward, Drill, RotateCcw,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { COMMAND_CENTRE_CHIPS } from "@/lib/demo-chips";
import {
  AreaChart, Area, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ComposedChart,
} from "recharts";
import { useNurtureStore, NURTURE_STEPS, NurtureWorkflow } from "@/lib/nurture-store";
import { Users, Target, Mail, Handshake, Eye, MousePointer, UserCheck, Flame } from "lucide-react";
import { useContentCompoundingStore } from "@/lib/content-compounding-store";

// ─── Brand Colors ─────────────────────────────────────────────────────────────
const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";
const DARK_TEXT = "#3a1f0e";

// ─── Pipeline Trend Data ──────────────────────────────────────────────────────
const pipelineData = [
  { month: "Nov", pipeline: 4.2, target: 8.5 },
  { month: "Dec", pipeline: 4.8, target: 8.5 },
  { month: "Jan", pipeline: 5.1, target: 8.5 },
  { month: "Feb", pipeline: 5.6, target: 8.5 },
  { month: "Mar", pipeline: 5.9, target: 8.5 },
  { month: "Apr", pipeline: 6.2, target: 8.5 },
];

// ─── Campaign Data ────────────────────────────────────────────────────────────
const campaigns = [
  {
    name: "Agentic OS for BFSI",
    statusLabel: "High Risk",
    statusColor: RED,
    note: "Launch tomorrow — 3 assets pending",
    avatars: ["EW", "MS"],
    roas: "3.4×",
  },
  {
    name: "LinkedIn ABM Enterprise",
    statusLabel: "On Track",
    statusColor: GREEN,
    note: "8 accounts engaged this week",
    avatars: ["PS", "RK"],
    roas: "4.8×",
  },
  {
    name: "AWS Partnership Announcement",
    statusLabel: "On Track",
    statusColor: GREEN,
    note: "Press release approved",
    avatars: ["RP"],
    roas: "4.2×",
  },
  {
    name: "OGI Whitepaper Campaign",
    statusLabel: "At Risk",
    statusColor: AMBER,
    note: "2 days behind schedule",
    avatars: ["EW", "DK"],
    roas: "2.8×",
  },
];

// ─── Stub Tab ─────────────────────────────────────────────────────────────────
function CommandCentreStubTab({ title, description }: { title: string; description: string }) {
  return (
    <div style={{ textAlign: "center", padding: "64px 24px", color: MUTED }}>
      <div style={{ width: 56, height: 56, borderRadius: "50%", background: `${PRIMARY}12`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
        <BarChart3 size={24} style={{ color: PRIMARY }} />
      </div>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif", margin: "0 0 10px" }}>{title}</h2>
      <p style={{ fontSize: 13, color: MUTED, maxWidth: 480, margin: "0 auto 24px", lineHeight: 1.6 }}>{description}</p>
      <button style={{ padding: "10px 24px", borderRadius: 9, border: "none", background: PRIMARY, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
        Coming Soon — Run a Workflow to Generate Data
      </button>
    </div>
  );
}

// ─── Funnel Data ──────────────────────────────────────────────────────────────
const funnelStages = [
  { label: "Leads",      count: 12400, widthPct: 100, conv: null },
  { label: "MQL",        count: 5208,  widthPct: 42,  conv: "42% conversion" },
  { label: "SQL",        count: 2232,  widthPct: 32,  conv: "43% conversion" },
  { label: "Opportunity",count: 992,   widthPct: 22,  conv: "44% conversion" },
  { label: "Customer",   count: 373,   widthPct: 13,  conv: "38% conversion" },
];

// ─── AI Recommendations ───────────────────────────────────────────────────────
const recommendations = [
  {
    id: 1,
    dot: PRIMARY,
    headline: "Reallocate $15K: Display → LinkedIn ABM",
    desc: "Projected +$180K pipeline uplift",
    action: "Apply",
  },
  {
    id: 2,
    dot: AMBER,
    headline: "BFSI launch: 3 assets still pending",
    desc: "Assign Morgan Blake — due tomorrow",
    action: "Assign",
  },
  {
    id: 3,
    dot: BLUE,
    headline: "Moveworks comparison blog published",
    desc: "Recommend counter-content within 48h",
    action: "Brief",
  },
];

// ─── Active Agents ────────────────────────────────────────────────────────────
const activeAgents = [
  { name: "Campaign Strategist", task: "Generating BFSI Q3 strategy",    pct: 92,  indeterminate: false },
  { name: "Email Sequencer",     task: "Sending to 1,200 contacts",       pct: 78,  indeterminate: false },
  { name: "SEO Optimizer",       task: "Updating 14 meta descriptions",   pct: 45,  indeterminate: false },
  { name: "Competitor Monitor",  task: "Tracking Moveworks blog",         pct: 0,   indeterminate: true  },
];

// ─── Avatar Bubble ────────────────────────────────────────────────────────────
function AvatarBubble({ initials, idx }: { initials: string; idx: number }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 24,
        height: 24,
        borderRadius: "50%",
        background: PRIMARY,
        color: "#fff",
        fontSize: 9,
        fontWeight: 700,
        border: "2px solid #fff",
        marginLeft: idx === 0 ? 0 : -6,
        position: "relative",
        zIndex: 10 - idx,
      }}
    >
      {initials}
    </span>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div
      style={{
        height: 6,
        background: BORDER,
        borderRadius: 99,
        overflow: "hidden",
      }}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{ height: "100%", background: color, borderRadius: 99 }}
      />
    </div>
  );
}

// ─── Quick Actions Data ───────────────────────────────────────────────────────
const quickActions = [
  {
    id: "launch-campaign",
    label: "Launch Campaign",
    icon: Rocket,
    color: PRIMARY,
    subtitle: "Start a new campaign from template",
    badge: null,
  },
  {
    id: "create-content",
    label: "Create Content",
    icon: PenTool,
    color: BLUE,
    subtitle: "Generate blog post, email, or ad copy",
    badge: null,
  },
  {
    id: "run-report",
    label: "Run Report",
    icon: BarChart3,
    color: GREEN,
    subtitle: "Generate performance snapshot",
    badge: null,
  },
  {
    id: "budget-check",
    label: "Budget Check",
    icon: DollarSign,
    color: AMBER,
    subtitle: "Review spend vs budget across channels",
    badge: null,
  },
  {
    id: "approve-pending",
    label: "Approve Pending",
    icon: CheckCircle,
    color: GREEN,
    subtitle: "4 items waiting for your review",
    badge: "4",
  },
  {
    id: "ai-brief",
    label: "AI Brief",
    icon: Brain,
    color: PRIMARY,
    subtitle: "Ask AI for strategic recommendations",
    badge: null,
  },
  {
    id: "hot-leads",
    label: "Hot Leads",
    icon: Rocket,
    color: RED,
    subtitle: "5 generated yesterday — 3 unclaimed",
    badge: "3",
  },
];

const budgetRows = [
  { channel: "LinkedIn", spent: "$28K", budget: "$35K", pct: 80 },
  { channel: "Email", spent: "$4K", budget: "$5K", pct: 80 },
  { channel: "Paid Search", spent: "$18K", budget: "$20K", pct: 90 },
  { channel: "Display", spent: "$8K", budget: "$15K", pct: 53 },
];

const pendingItems = [
  { id: "p1", label: "OGI Whitepaper final copy" },
  { id: "p2", label: "BFSI campaign brief" },
  { id: "p3", label: "Email sequence #3" },
  { id: "p4", label: "LinkedIn ad variant B" },
];

// ─── Quick Action Panel ───────────────────────────────────────────────────────
function QuickActionPanel({
  activeAction,
  onClose,
}: {
  activeAction: string | null;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [reportProgress, setReportProgress] = useState(0);
  const [campaignName, setCampaignName] = useState("");
  const [template, setTemplate] = useState("Product Launch");
  const [contentType, setContentType] = useState("Blog");
  const [topic, setTopic] = useState("");
  const [aiQuestion, setAiQuestion] = useState("What should I focus on today?");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [pendingStatuses, setPendingStatuses] = useState<Record<string, string>>({});

  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setLoading(false);
    setToast(null);
    setReportProgress(0);
    setAiAnswer(null);
    if (progressRef.current) clearInterval(progressRef.current);
    return () => {
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, [activeAction]);

  function showToast(msg: string) {
    setLoading(false);
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  function handleLaunch() {
    setLoading(true);
    setTimeout(() => showToast("Campaign queued for launch"), 2000);
  }

  function handleGenerate() {
    setLoading(true);
    setTimeout(() => showToast("Content sent to Content Studio"), 2000);
  }

  function handleRunReport() {
    setReportProgress(0);
    progressRef.current = setInterval(() => {
      setReportProgress((p) => {
        if (p >= 100) {
          clearInterval(progressRef.current!);
          showToast("Weekly report generated — check your inbox");
          return 100;
        }
        return p + 4;
      });
    }, 120);
  }

  function handleAIBrief() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setAiAnswer(
        "Focus on the BFSI campaign launch — it's your highest-risk item. Approve the 3 pending assets, then reallocate $15K from Display to LinkedIn ABM for a projected $180K pipeline uplift. Check in with Morgan Blake on the creative delivery."
      );
    }, 2000);
  }

  function handlePending(id: string, status: "approved" | "rejected") {
    setPendingStatuses((prev) => ({ ...prev, [id]: status }));
  }

  if (!activeAction) return null;

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "8px 10px",
    fontSize: 12,
    border: `1px solid ${BORDER}`,
    borderRadius: 8,
    background: PAGE_BG,
    color: DARK_TEXT,
    outline: "none",
    boxSizing: "border-box",
  };

  const primaryBtn: React.CSSProperties = {
    marginTop: 12,
    width: "100%",
    padding: "8px",
    fontSize: 12,
    fontWeight: 600,
    color: "#fff",
    background: PRIMARY,
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  };

  const actionBtn = (color: string): React.CSSProperties => ({
    fontSize: 11,
    fontWeight: 600,
    color: "#fff",
    background: color,
    border: "none",
    borderRadius: 6,
    padding: "3px 10px",
    cursor: "pointer",
  });

  return (
    <AnimatePresence>
      <motion.div
        key={activeAction}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.22 }}
        style={{
          background: CARD,
          border: `1px solid ${BORDER}`,
          borderRadius: 12,
          padding: "20px",
          marginBottom: 24,
          position: "relative",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: MUTED,
            padding: 0,
          }}
        >
          <X size={16} />
        </button>

        {/* Toast */}
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginBottom: 14,
              padding: "8px 14px",
              background: GREEN + "18",
              border: `1px solid ${GREEN}`,
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              color: GREEN,
            }}
          >
            ✓ {toast}
          </motion.div>
        )}

        {/* ── Launch Campaign ── */}
        {activeAction === "launch-campaign" && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>
              Launch Campaign
            </div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 4 }}>
              Campaign Name
            </label>
            <input
              style={inputStyle}
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="e.g. Q3 BFSI Push"
            />
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginTop: 10, marginBottom: 4 }}>
              Template
            </label>
            <select
              style={inputStyle}
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
            >
              <option>Product Launch</option>
              <option>ABM Outbound</option>
              <option>Content Drive</option>
            </select>
            <button style={primaryBtn} onClick={handleLaunch} disabled={loading}>
              {loading ? "Launching…" : "Launch"}
            </button>
          </div>
        )}

        {/* ── Create Content ── */}
        {activeAction === "create-content" && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>
              Create Content
            </div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 4 }}>
              Content Type
            </label>
            <select
              style={inputStyle}
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
            >
              <option>Blog</option>
              <option>Email</option>
              <option>Social</option>
              <option>Ad</option>
            </select>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginTop: 10, marginBottom: 4 }}>
              Topic
            </label>
            <input
              style={inputStyle}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. AI for enterprise HR"
            />
            <button style={primaryBtn} onClick={handleGenerate} disabled={loading}>
              {loading ? "Generating…" : "Generate"}
            </button>
          </div>
        )}

        {/* ── Run Report ── */}
        {activeAction === "run-report" && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>
              Run Report
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 14 }}>
              Generates a full performance snapshot for the current week.
            </div>
            {reportProgress > 0 && reportProgress <= 100 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: MUTED, marginBottom: 6 }}>
                  Generating… {reportProgress}%
                </div>
                <div style={{ height: 6, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                  <motion.div
                    animate={{ width: `${reportProgress}%` }}
                    transition={{ duration: 0.1 }}
                    style={{ height: "100%", background: GREEN, borderRadius: 99 }}
                  />
                </div>
              </div>
            )}
            {!toast && (
              <button
                style={{ ...primaryBtn, background: GREEN }}
                onClick={handleRunReport}
                disabled={reportProgress > 0 && reportProgress < 100}
              >
                Generate Report
              </button>
            )}
          </div>
        )}

        {/* ── Budget Check ── */}
        {activeAction === "budget-check" && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>
              Budget Check
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr>
                  {["Channel", "Spent", "Budget", "Usage"].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: "left",
                        padding: "4px 8px",
                        fontSize: 11,
                        color: MUTED,
                        fontWeight: 600,
                        borderBottom: `1px solid ${BORDER}`,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {budgetRows.map((row) => (
                  <tr key={row.channel}>
                    <td style={{ padding: "8px 8px", color: DARK_TEXT, fontWeight: 500 }}>
                      {row.channel}
                    </td>
                    <td style={{ padding: "8px 8px", color: DARK_TEXT }}>{row.spent}</td>
                    <td style={{ padding: "8px 8px", color: MUTED }}>{row.budget}</td>
                    <td style={{ padding: "8px 8px", minWidth: 80 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ flex: 1, height: 5, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                          <div
                            style={{
                              height: "100%",
                              width: `${row.pct}%`,
                              background: row.pct >= 85 ? RED : AMBER,
                              borderRadius: 99,
                            }}
                          />
                        </div>
                        <span style={{ fontSize: 10, color: MUTED, flexShrink: 0 }}>{row.pct}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button style={{ ...primaryBtn, background: AMBER }}>Rebalance Budget</button>
          </div>
        )}

        {/* ── Approve Pending ── */}
        {activeAction === "approve-pending" && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>
              Approve Pending
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {pendingItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    background: PAGE_BG,
                    borderRadius: 8,
                    gap: 10,
                  }}
                >
                  <span style={{ fontSize: 12, color: DARK_TEXT, flex: 1 }}>{item.label}</span>
                  {pendingStatuses[item.id] ? (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: pendingStatuses[item.id] === "approved" ? GREEN : RED,
                      }}
                    >
                      {pendingStatuses[item.id] === "approved" ? "✓ Approved" : "✕ Rejected"}
                    </span>
                  ) : (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        style={actionBtn(GREEN)}
                        onClick={() => handlePending(item.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        style={actionBtn(RED)}
                        onClick={() => handlePending(item.id, "rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── AI Brief ── */}
        {activeAction === "ai-brief" && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>
              AI Brief
            </div>
            <label style={{ fontSize: 11, color: MUTED, display: "block", marginBottom: 4 }}>
              Ask the AI anything…
            </label>
            <textarea
              style={{
                ...inputStyle,
                resize: "vertical",
                minHeight: 64,
                fontFamily: "inherit",
              }}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
            />
            <button style={primaryBtn} onClick={handleAIBrief} disabled={loading}>
              {loading ? "Thinking…" : "Get Recommendation"}
            </button>
            {aiAnswer && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  marginTop: 14,
                  padding: "12px 14px",
                  background: PRIMARY + "10",
                  border: `1px solid ${PRIMARY}30`,
                  borderRadius: 8,
                  fontSize: 12,
                  color: DARK_TEXT,
                  lineHeight: 1.65,
                }}
              >
                <span style={{ fontWeight: 700, color: PRIMARY }}>AI: </span>
                {aiAnswer}
              </motion.div>
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
// ─── Lead Op Monitor ──────────────────────────────────────────────────────────
function deriveMetrics(wf: NurtureWorkflow) {
  // Deterministic fake-but-consistent metrics seeded from workflow id
  const seed = wf.id.charCodeAt(0) + wf.id.charCodeAt(wf.id.length - 1);
  const rand = (min: number, max: number, offset = 0) =>
    Math.floor(((seed + offset) * 31337) % (max - min + 1)) + min;

  const totalLeads   = rand(80, 320, 1);
  const emailsSent   = Math.round(totalLeads * rand(3, 7, 2));
  const openRate     = wf.monitor?.openRate  ?? rand(28, 55, 3);
  const clickRate    = wf.monitor?.clickRate ?? rand(8, 22, 4);
  const hotLeads     = rand(3, 18, 5);
  const claimed      = rand(1, hotLeads, 6);
  const contacted    = rand(0, claimed, 7);
  const mqls         = wf.monitor?.mqls ?? rand(2, 10, 8);
  const pipeline     = rand(40, 380, 9) * 1000;
  const abmAccounts  = wf.abmSequence?.accountCount ?? rand(2, 8, 10);
  const abmEngaged   = rand(1, abmAccounts, 11);
  const completedPct = Math.round((wf.completedSteps.length / NURTURE_STEPS.length) * 100);

  const trend: { day: string; opens: number; clicks: number; leads: number }[] = [];
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((day, i) => {
    trend.push({
      day,
      opens:  rand(20, 60, seed + i),
      clicks: rand(5, 25, seed + i + 1),
      leads:  rand(0, 4, seed + i + 2),
    });
  });

  return { totalLeads, emailsSent, openRate, clickRate, hotLeads, claimed, contacted, mqls, pipeline, abmAccounts, abmEngaged, completedPct, trend };
}

function LeadOpMonitor() {
  const { workflows, activeWorkflowId, loadFromDB, hydrated } = useNurtureStore();
  useEffect(() => { if (!hydrated) loadFromDB(); }, [hydrated, loadFromDB]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Auto-select active or first workflow
  useEffect(() => {
    if (!selectedId && (activeWorkflowId || workflows.length > 0)) {
      setSelectedId(activeWorkflowId ?? workflows[0]?.id ?? null);
    }
  }, [workflows, activeWorkflowId, selectedId]);

  if (!hydrated) return (
    <div style={{ marginTop: 32, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "24px", textAlign: "center", color: MUTED, fontSize: 13 }}>
      Loading Lead Op data…
    </div>
  );

  if (workflows.length === 0) return (
    <div style={{ marginTop: 32, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "24px 28px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <Activity size={16} style={{ color: PRIMARY }} />
        <span style={{ fontSize: 16, fontWeight: 800, color: DARK_TEXT }}>Lead Op Monitor</span>
      </div>
      <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
        No Lead Ops created yet. <a href="/lead-ops" style={{ color: PRIMARY, fontWeight: 600 }}>Create your first Lead Op →</a>
      </p>
    </div>
  );

  const wf = workflows.find(w => w.id === selectedId) ?? workflows[0];
  const m  = deriveMetrics(wf);

  const stepStatus = (key: string) => {
    if (wf.completedSteps.includes(key as never)) return "done";
    if (wf.currentStep === key) return "active";
    return "pending";
  };

  return (
    <div style={{ marginTop: 32 }}>
      {/* Section Header + Workflow Picker */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Activity size={16} style={{ color: PRIMARY }} />
          <span style={{ fontSize: 16, fontWeight: 800, color: DARK_TEXT }}>Lead Op Monitor</span>
          <span style={{ fontSize: 11, color: MUTED, fontWeight: 600 }}>— live workflow analytics</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {workflows.map(w => (
            <button
              key={w.id}
              onClick={() => setSelectedId(w.id)}
              style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: `1px solid ${w.id === selectedId ? PRIMARY : BORDER}`,
                background: w.id === selectedId ? `${PRIMARY}12` : CARD,
                color: w.id === selectedId ? PRIMARY : MUTED,
                transition: "all 0.15s",
              }}
            >
              <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: w.status === "active" ? GREEN : MUTED, marginRight: 6, verticalAlign: "middle" }} />
              {w.segment.name}
            </button>
          ))}
        </div>
      </div>

      {/* Workflow step progress strip */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 20px", marginBottom: 18, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: MUTED, marginRight: 4 }}>STAGES</span>
        {NURTURE_STEPS.map((step, i) => {
          const st = stepStatus(step.key);
          return (
            <span key={step.key} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {i > 0 && <ChevronRight size={11} style={{ color: MUTED }} />}
              <span style={{
                padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                background: st === "done" ? `${GREEN}15` : st === "active" ? `${PRIMARY}12` : PAGE_BG,
                color: st === "done" ? GREEN : st === "active" ? PRIMARY : MUTED,
                border: `1px solid ${st === "done" ? `${GREEN}30` : st === "active" ? `${PRIMARY}25` : BORDER}`,
              }}>
                {st === "done" ? "✓ " : st === "active" ? "● " : ""}{step.label}
              </span>
            </span>
          );
        })}
        <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 700, color: m.completedPct === 100 ? GREEN : PRIMARY }}>
          {m.completedPct}% complete
        </span>
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, marginBottom: 18 }}>
        {[
          { icon: Users,       label: "Total Leads",     val: m.totalLeads.toLocaleString(),    color: PRIMARY },
          { icon: Mail,        label: "Emails Sent",     val: m.emailsSent.toLocaleString(),    color: BLUE    },
          { icon: Eye,         label: "Open Rate",       val: `${m.openRate}%`,                 color: AMBER   },
          { icon: MousePointer,label: "Click Rate",      val: `${m.clickRate}%`,                color: AMBER   },
          { icon: Flame,       label: "Hot Leads",       val: m.hotLeads.toString(),            color: RED     },
          { icon: UserCheck,   label: "Claimed",         val: `${m.claimed}/${m.hotLeads}`,     color: GREEN   },
          { icon: Handshake,   label: "Contacted",       val: m.contacted.toString(),           color: GREEN   },
          { icon: Target,      label: "MQLs",            val: m.mqls.toString(),                color: PRIMARY },
        ].map(({ icon: Icon, label, val, color }) => (
          <div key={label} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <Icon size={13} style={{ color }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: DARK_TEXT }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Two-column: trend chart + ABM + pipeline */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        {/* Engagement Trend (7-day) */}
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>7-Day Engagement Trend</div>
          <ResponsiveContainer width="100%" height={180}>
            <ComposedChart data={m.trend} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: MUTED }} />
              <YAxis tick={{ fontSize: 10, fill: MUTED }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: `1px solid ${BORDER}` }} />
              <Area type="monotone" dataKey="opens"  fill={`${PRIMARY}18`} stroke={PRIMARY} strokeWidth={2} name="Opens"  />
              <Area type="monotone" dataKey="clicks" fill={`${BLUE}15`}    stroke={BLUE}    strokeWidth={2} name="Clicks" />
              <Line type="monotone" dataKey="leads"  stroke={RED}           strokeWidth={2}  dot={{ r: 3 }}  name="Hot Leads" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Right column: ABM + Pipeline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px", flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>ABM Accounts</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: PRIMARY, marginBottom: 4 }}>
              {m.abmEngaged}<span style={{ fontSize: 16, color: MUTED, fontWeight: 600 }}>/{m.abmAccounts}</span>
            </div>
            <div style={{ fontSize: 11, color: MUTED, marginBottom: 10 }}>accounts engaged</div>
            <div style={{ height: 6, background: BORDER, borderRadius: 3 }}>
              <div style={{ height: "100%", width: `${Math.round((m.abmEngaged / Math.max(m.abmAccounts, 1)) * 100)}%`, background: PRIMARY, borderRadius: 3 }} />
            </div>
          </div>
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px", flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Pipeline Influenced</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: GREEN }}>${(m.pipeline / 1000).toFixed(0)}K</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>from this Lead Op</div>
          </div>
        </div>
      </div>

      {/* Lead status breakdown */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 20px", marginTop: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 12 }}>Lead Status Breakdown</div>
        <div style={{ display: "flex", gap: 0, height: 12, borderRadius: 6, overflow: "hidden" }}>
          {[
            { label: "Contacted",   val: m.contacted,                       color: GREEN  },
            { label: "Claimed",     val: m.claimed - m.contacted,           color: AMBER  },
            { label: "Hot (unclaimed)", val: m.hotLeads - m.claimed,        color: RED    },
            { label: "In nurture",  val: m.totalLeads - m.hotLeads,         color: BORDER },
          ].filter(s => s.val > 0).map(seg => (
            <div key={seg.label} style={{ flex: seg.val, background: seg.color, transition: "flex 0.5s" }} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
          {[
            { label: "In Nurture",      val: m.totalLeads - m.hotLeads, color: MUTED  },
            { label: "Hot (unclaimed)", val: m.hotLeads - m.claimed,    color: RED    },
            { label: "Claimed",         val: m.claimed - m.contacted,   color: AMBER  },
            { label: "Contacted",       val: m.contacted,               color: GREEN  },
            { label: "MQLs",            val: m.mqls,                    color: PRIMARY},
          ].map(({ label, val, color }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
              <span style={{ fontSize: 11, color: MUTED }}>{label}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Compounding Forecast Widget ──────────────────────────────────────────────
function CompoundingForecastWidget() {
  const { runComplete, contentItems, topicClusters, runCompoundingEngine, running } = useContentCompoundingStore();

  const refreshCount  = contentItems.filter(c => c.status === "refresh").length;
  const newCount      = contentItems.filter(c => c.status === "new").length;
  const criticalGaps  = topicClusters.filter(c => c.gap === "critical").length;
  const avgAuthority  = Math.round(topicClusters.reduce((s, c) => s + c.authorityScore, 0) / (topicClusters.length || 1));

  return (
    <div style={{ padding: "24px 32px", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <TrendingUp size={18} style={{ color: PRIMARY }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif" }}>
            Content Compounding Forecast
          </span>
        </div>
        <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>
          AI-driven content compounding signals, authority gaps, and 90-day organic growth projections
        </p>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Projected Session Lift", value: "+34%",            color: GREEN,   sub: "in 90 days (if actioned)" },
          { label: "Refresh Queue",          value: `${refreshCount}`, color: AMBER,   sub: "pages past half-life" },
          { label: "New Content Targets",    value: `${newCount}`,     color: BLUE,    sub: "demand-wave aligned" },
          { label: "Avg Authority Score",    value: `${avgAuthority}`, color: PRIMARY, sub: "across topic clusters" },
        ].map((s) => (
          <div key={s.label} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, marginTop: 2 }}>{s.label}</div>
            <div style={{ fontSize: 10, color: MUTED }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Authority gap table */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden", marginBottom: 20 }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Topic Authority Status</span>
          {criticalGaps > 0 && (
            <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: `${RED}12`, color: RED }}>
              {criticalGaps} critical gap{criticalGaps > 1 ? "s" : ""}
            </span>
          )}
        </div>
        {topicClusters.map((c, i) => {
          const gapColor = c.gap === "critical" ? RED : c.gap === "moderate" ? AMBER : GREEN;
          return (
            <div key={c.cluster} style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: i < topicClusters.length - 1 ? `1px solid ${BORDER}` : "none", gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{c.cluster}</div>
                <div style={{ fontSize: 10, color: MUTED, marginTop: 1 }}>{c.recommendedAction}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <div style={{ width: 80, height: 5, background: BORDER, borderRadius: 3 }}>
                  <div style={{ width: `${c.authorityScore}%`, height: "100%", background: c.authorityScore >= 80 ? GREEN : c.authorityScore >= 65 ? BLUE : AMBER, borderRadius: 3 }} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, width: 36, textAlign: "right" }}>{c.authorityScore}</span>
                <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: `${gapColor}12`, color: gapColor, textTransform: "capitalize", width: 64, textAlign: "center" }}>
                  {c.gap}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={runCompoundingEngine}
          disabled={running}
          style={{
            display: "flex", alignItems: "center", gap: 7, padding: "10px 20px", borderRadius: 10,
            border: "none", background: running ? `${PRIMARY}60` : PRIMARY,
            color: "#fff", fontSize: 12, fontWeight: 700, cursor: running ? "not-allowed" : "pointer",
          }}
        >
          {running ? <Zap size={13} style={{ animation: "spin 1s linear infinite" }} /> : <TrendingUp size={13} />}
          {running ? "Running Engine…" : "Run Compounding Engine"}
        </button>
        <button
          onClick={() => window.location.href = "/seo"}
          style={{
            display: "flex", alignItems: "center", gap: 7, padding: "10px 20px", borderRadius: 10,
            border: `1px solid ${BORDER}`, background: CARD,
            color: PRIMARY, fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}
        >
          Open Compounding Board →
        </button>
      </div>
    </div>
  );
}

// ─── Morning Brief Actions ────────────────────────────────────────────────────
function MorningBriefActions() {
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2200); };

  const actions = [
    { label: "Approve Today's Plan", icon: <CheckCircle size={11} />, color: GREEN,   bg: `${GREEN}15`,   onClick: () => showToast("Today's plan approved — team notified") },
    { label: "Generate Action Items", icon: <ListChecks size={11} />, color: PRIMARY,  bg: `${PRIMARY}12`, onClick: () => showToast("Action items generated and added to inbox") },
    { label: "Forward to Team",       icon: <Forward size={11} />,    color: BLUE,     bg: `${BLUE}12`,    onClick: () => showToast("Morning Brief forwarded to team Slack channel") },
    { label: "Drill into Item",       icon: <Drill size={11} />,      color: AMBER,    bg: `${AMBER}12`,   onClick: () => showToast("Drill-down view opened for Pipeline gap item") },
    { label: "Regenerate",            icon: <RotateCcw size={11} />,  color: MUTED,    bg: `${MUTED}12`,   onClick: () => showToast("Regenerating Morning Brief…") },
  ];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
      {actions.map((a) => (
        <button
          key={a.label}
          onClick={a.onClick}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "6px 13px", borderRadius: 8, border: "none",
            background: a.bg, color: a.color,
            fontSize: 11, fontWeight: 700, cursor: "pointer",
          }}
        >
          {a.icon} {a.label}
        </button>
      ))}
      {toast && (
        <span style={{ fontSize: 11, color: GREEN, fontWeight: 600, marginLeft: 4 }}>✓ {toast}</span>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CommandCentrePage() {
  const [doneRecs, setDoneRecs] = useState<Set<number>>(new Set());
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<"overview" | "performance" | "analytics" | "revenue" | "forecast" | "compliance">("overview");

  function markDone(id: number) {
    setDoneRecs((prev) => new Set([...prev, id]));
  }

  function handleActionClick(id: string) {
    if (id === "hot-leads") {
      window.location.href = "/sales-enablement";
      return;
    }
    setActiveAction((prev) => (prev === id ? null : id));
  }

  const SUB_TABS = [
    { id: "overview" as const,     label: "Overview" },
    { id: "performance" as const,  label: "Performance" },
    { id: "analytics" as const,    label: "Analytics" },
    { id: "revenue" as const,      label: "Revenue Influence" },
    { id: "forecast" as const,     label: "Forecast" },
    { id: "compliance" as const,   label: "Compliance Queue" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "24px" }}>
      {/* ── 1. Header (always visible) ── */}
      <PageHeader
        icon={<LayoutDashboard size={20} />}
        title="Command Centre"
        description="Real-time marketing intelligence — powered by Lyzr AI"
        chips={COMMAND_CENTRE_CHIPS}
        primaryCta={{
          label: "Run Morning Brief",
          icon: <Zap size={14} />,
          onClick: () => {},
        }}
      />

      {/* ── Sub-tabs ── */}
      <div style={{ display: "flex", gap: 2, borderBottom: `1px solid ${BORDER}`, marginBottom: 24 }}>
        {SUB_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            style={{
              position: "relative", padding: "9px 16px", fontSize: 12.5, fontWeight: 600,
              background: "none", border: "none", cursor: "pointer",
              color: activeView === tab.id ? PRIMARY : MUTED,
            }}
          >
            {tab.label}
            {activeView === tab.id && (
              <motion.div
                layoutId="cc-subtab-indicator"
                style={{ position: "absolute", bottom: -1, left: 0, right: 0, height: 2, background: PRIMARY, borderRadius: "2px 2px 0 0" }}
              />
            )}
          </button>
        ))}
      </div>

      {activeView === "overview" && <>

      {/* ── 2. Morning Brief ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          background: PRIMARY,
          borderRadius: 14,
          padding: "18px 22px",
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "rgba(255,255,255,0.7)",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Morning Brief — AI Generated
          </div>
          <p style={{ margin: 0, fontSize: 13, color: "#fff", lineHeight: 1.65 }}>
            Good morning, Sarah. Pipeline is{" "}
            <strong>27% behind plan</strong> at{" "}
            <strong>$6.2M vs $8.5M target</strong>. Paid media CAC improved{" "}
            <strong>8%</strong> this week to{" "}
            <strong>$284</strong>.{" "}
            <strong>5 hot leads</strong> were generated from your nurture workflows yesterday —{" "}
            <strong>3 are unclaimed</strong> and waiting for a rep.{" "}
            <strong>4 items</strong> need your approval before end of day. The{" "}
            &lsquo;Agentic OS for BFSI&rsquo; campaign launches tomorrow — 3 creative
            assets still pending Morgan Blake&rsquo;s delivery.
          </p>
        </div>
        <div
          style={{
            flexShrink: 0,
            textAlign: "right",
            fontSize: 11,
            color: "rgba(255,255,255,0.7)",
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 700, color: "#fff" }}>Sarah Chen</div>
          <div>CMO, Lyzr AI</div>
        </div>
      </motion.div>

      {/* ── Morning Brief Actions ── */}
      <MorningBriefActions />

      {/* ── Brand Alert Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{ background: "rgba(239,68,68,0.06)", border: "1.5px solid rgba(239,68,68,0.25)",
          borderRadius: 12, padding: "14px 18px", marginBottom: 20,
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: RED, flexShrink: 0,
            boxShadow: `0 0 8px ${RED}` }} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: RED }}>Brand Alert — Action Required</div>
            <div style={{ fontSize: 12, color: DARK_TEXT, marginTop: 2 }}>
              Competitor Moveworks published comparison blog. Sentiment: <strong>-12% in 4 hours.</strong> Threat level: HIGH.
            </div>
          </div>
        </div>
        <a href="/brand-reputation" style={{ padding: "7px 14px", borderRadius: 8, background: RED,
          color: "#fff", fontSize: 12, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}>
          View Brand Alert →
        </a>
      </motion.div>
      {/* ── Hot Leads Alert ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        style={{ background: "rgba(220,38,38,0.05)", border: "1.5px solid rgba(220,38,38,0.2)",
          borderRadius: 12, padding: "14px 18px", marginBottom: 16,
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: RED, flexShrink: 0,
            boxShadow: `0 0 8px ${RED}80`, animation: "pulse 2s infinite" }} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: RED }}>🔥 Hot Leads — Action Required</div>
            <div style={{ fontSize: 12, color: DARK_TEXT, marginTop: 2 }}>
              <strong>5 hot leads</strong> generated from nurture workflows yesterday — <strong>3 unclaimed</strong> and waiting to be assigned to a rep.
            </div>
          </div>
        </div>
        <a href="/sales-enablement" style={{ padding: "7px 14px", borderRadius: 8, background: RED,
          color: "#fff", fontSize: 12, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}>
          Review Hot Leads →
        </a>
      </motion.div>

      {/* ── Intelligence Widgets Grid (3×2) ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        {/* 1. Performance Pulse */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
          style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 12 }}>
            <TrendingUp size={13} style={{ color: GREEN }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Performance Pulse</span>
          </div>
          {[
            { label: "Pipeline", value: "$6.2M", delta: "+8%", color: GREEN },
            { label: "MQLs today", value: "47", delta: "+12%", color: GREEN },
            { label: "CAC", value: "$284", delta: "-8%", color: GREEN },
            { label: "ROAS", value: "4.2×", delta: "+0.3×", color: GREEN },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7 }}>
              <span style={{ fontSize: 11, color: MUTED }}>{row.label}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{row.value}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: row.color, background: row.color + "15", borderRadius: 999, padding: "1px 6px" }}>{row.delta}</span>
              </div>
            </div>
          ))}
        </motion.div>

        {/* 2. Competitor Signals */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
          style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 12 }}>
            <Activity size={13} style={{ color: AMBER }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Competitor Signals</span>
            <span style={{ fontSize: 9, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: `${RED}15`, color: RED, marginLeft: "auto" }}>7 new</span>
          </div>
          {[
            { company: "Moveworks", signal: "Enterprise Plus tier launched — $45/user", severity: RED },
            { company: "Adept AI", signal: "Series C $350M announced", severity: AMBER },
            { company: "Sierra AI", signal: "HIPAA compliance certification", severity: AMBER },
          ].map((s) => (
            <div key={s.company} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 8, paddingBottom: 8, borderBottom: `1px solid ${BORDER}` }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: s.severity, marginTop: 4, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: DARK_TEXT }}>{s.company}</div>
                <div style={{ fontSize: 10, color: MUTED, lineHeight: 1.4 }}>{s.signal}</div>
              </div>
            </div>
          ))}
          <a href="/competitor-intelligence" style={{ fontSize: 10, fontWeight: 700, color: PRIMARY, textDecoration: "none" }}>View all signals →</a>
        </motion.div>

        {/* 3. Reputation Alerts */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}
          style={{ background: CARD, border: `1px solid ${"#7c3aed"}25`, borderRadius: 12, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 12 }}>
            <CircleDot size={13} style={{ color: "#7c3aed" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Reputation Alerts</span>
            <span style={{ fontSize: 9, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: "#7c3aed15", color: "#7c3aed", marginLeft: "auto" }}>1 critical</span>
          </div>
          {[
            { platform: "G2", text: "Crisis: 'refund' in 2-star review (47 votes)", color: "#7c3aed", isNew: true },
            { platform: "Capterra", text: "Onboarding theme cluster forming — 3 reviews", color: RED, isNew: true },
            { platform: "LinkedIn", text: "API docs criticism trending", color: AMBER, isNew: false },
          ].map((a) => (
            <div key={a.platform} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 8, paddingBottom: 8, borderBottom: `1px solid ${BORDER}` }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: a.color, marginTop: 4, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                  <span style={{ fontSize: 9, fontWeight: 700, color: a.color }}>{a.platform}</span>
                  {a.isNew && <span style={{ fontSize: 8, padding: "0 4px", borderRadius: 999, background: `${RED}15`, color: RED, fontWeight: 800 }}>NEW</span>}
                </div>
                <div style={{ fontSize: 10, color: MUTED, lineHeight: 1.4 }}>{a.text}</div>
              </div>
            </div>
          ))}
          <a href="/brand-reputation" style={{ fontSize: 10, fontWeight: 700, color: "#7c3aed", textDecoration: "none" }}>Manage alerts →</a>
        </motion.div>

        {/* 4. SEO Movers */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 12 }}>
            <BarChart3 size={13} style={{ color: BLUE }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>SEO Movers</span>
          </div>
          {[
            { page: "/solutions/bfsi", kw: "AI agents BFSI", pos: "8 → 5", dir: "up" },
            { page: "/agenticos", kw: "agentic AI platform", pos: "11 → 7", dir: "up" },
            { page: "/enterprise", kw: "enterprise AI", pos: "14 → 19", dir: "down" },
            { page: "/pricing", kw: "AI marketing pricing", pos: "22 → 18", dir: "up" },
          ].map((r) => (
            <div key={r.page} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 600, color: DARK_TEXT }}>{r.page}</div>
                <div style={{ fontSize: 9, color: MUTED }}>{r.kw}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: r.dir === "up" ? GREEN : RED }}>
                {r.dir === "up" ? "↑" : "↓"} {r.pos}
              </span>
            </div>
          ))}
        </motion.div>

        {/* 5. Workflow Activity */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}
          style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 12 }}>
            <Zap size={13} style={{ color: PRIMARY }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Workflow Activity</span>
            <span style={{ fontSize: 9, fontWeight: 700, color: GREEN, marginLeft: "auto" }}>20 running</span>
          </div>
          {[
            { name: "BFSI Content Pipeline", status: "Running", pct: 78, color: GREEN },
            { name: "SEO Refresh Sprint", status: "Running", pct: 45, color: BLUE },
            { name: "Competitor Monitor", status: "Polling", pct: 0, indeterminate: true },
            { name: "Email Sequencer", status: "Sending", pct: 92, color: AMBER },
          ].map((wf) => (
            <div key={wf.name} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: DARK_TEXT }}>{wf.name}</span>
                <span style={{ fontSize: 9, color: MUTED }}>{wf.status}</span>
              </div>
              <div style={{ height: 4, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                {wf.indeterminate ? (
                  <motion.div animate={{ x: ["-100%", "300%"] }} transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
                    style={{ width: "35%", height: "100%", background: `linear-gradient(90deg, transparent, ${PRIMARY}, transparent)`, borderRadius: 99 }} />
                ) : (
                  <motion.div initial={{ width: 0 }} animate={{ width: `${wf.pct}%` }} transition={{ duration: 0.8, ease: "easeOut" }}
                    style={{ height: "100%", background: wf.color, borderRadius: 99 }} />
                )}
              </div>
            </div>
          ))}
        </motion.div>

        {/* 6. Morning Brief mini card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
          style={{ background: `${PRIMARY}08`, border: `1px solid ${PRIMARY}25`, borderRadius: 12, padding: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
            <Brain size={13} style={{ color: PRIMARY }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Morning Brief</span>
            <span style={{ fontSize: 9, color: MUTED, marginLeft: "auto" }}>AI generated</span>
          </div>
          <p style={{ fontSize: 11, color: DARK_TEXT, lineHeight: 1.6, margin: "0 0 12px" }}>
            <strong>3 actions today:</strong> Approve BFSI hero image before launch. Trigger Moveworks counter-post (48h window). Approve G2 crisis response.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: `${RED}10`, border: `1px solid ${RED}20` }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: RED, textTransform: "uppercase", marginBottom: 2 }}>Risk</div>
              <div style={{ fontSize: 10, color: DARK_TEXT }}>BFSI launch: 3 assets pending</div>
            </div>
            <div style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: `${GREEN}10`, border: `1px solid ${GREEN}20` }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: GREEN, textTransform: "uppercase", marginBottom: 2 }}>Opportunity</div>
              <div style={{ fontSize: 10, color: DARK_TEXT }}>Moveworks SOV weakening</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Quick Actions Bar ── */}
      <div
        style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          paddingBottom: 4,
          marginBottom: 24,
        }}
      >
        {quickActions.map((action) => {
          const Icon = action.icon;
          const isActive = activeAction === action.id;
          return (
            <motion.div
              key={action.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleActionClick(action.id)}
              style={{
                minWidth: 200,
                background: isActive ? action.color + "12" : CARD,
                border: `1px solid ${isActive ? action.color : BORDER}`,
                borderRadius: 12,
                padding: "16px",
                cursor: "pointer",
                position: "relative",
                flexShrink: 0,
              }}
            >
              {/* Badge */}
              {action.badge && (
                <span
                  style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    background: RED,
                    color: "#fff",
                    fontSize: 10,
                    fontWeight: 700,
                    borderRadius: 99,
                    minWidth: 18,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 4px",
                  }}
                >
                  {action.badge}
                </span>
              )}

              {/* Icon circle */}
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: action.color + "26",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 10,
                }}
              >
                <Icon size={17} color={action.color} />
              </div>

              {/* Text */}
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: DARK_TEXT,
                  marginBottom: 4,
                }}
              >
                {action.label}
              </div>
              <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.4 }}>
                {action.subtitle}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Quick Action Panel ── */}
      <QuickActionPanel
        activeAction={activeAction}
        onClose={() => setActiveAction(null)}
      />

      {/* ── 3. KPI Cards ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 14,
          marginBottom: 24,
        }}
      >
        {/* Revenue Influenced */}
        {[
          {
            label: "Revenue Influenced",
            value: "$1.84M",
            delta: "↑12%",
            deltaColor: GREEN,
            sub: "vs last quarter",
            extra: null,
          },
          {
            label: "Pipeline Generated",
            value: "$6.2M",
            delta: "↑8%",
            deltaColor: GREEN,
            sub: "73% to $8.5M plan",
            extra: "amber-bar",
          },
          {
            label: "CAC",
            value: "$284",
            delta: "↓8%",
            deltaColor: GREEN,
            sub: "was $308 last quarter",
            extra: null,
          },
          {
            label: "ROAS",
            value: "4.2×",
            delta: "↑0.3×",
            deltaColor: GREEN,
            sub: "target 4.0×",
            extra: null,
          },
          {
            label: "Active Campaigns",
            value: "23",
            delta: null,
            deltaColor: null,
            sub: null,
            extra: "campaigns-sub",
          },
          {
            label: "Budget Used",
            value: "$2.89M / $4.2M",
            delta: null,
            deltaColor: null,
            sub: null,
            extra: "budget-bar",
          },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 * i, duration: 0.4 }}
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: "16px",
            }}
          >
            <div style={{ fontSize: 11, color: MUTED, fontWeight: 500, marginBottom: 6 }}>
              {kpi.label}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: DARK_TEXT, marginBottom: 8 }}>
              {kpi.value}
            </div>

            {kpi.delta && (
              <span
                style={{
                  display: "inline-block",
                  fontSize: 11,
                  fontWeight: 700,
                  color: kpi.deltaColor!,
                  background: kpi.deltaColor! + "20",
                  borderRadius: 99,
                  padding: "2px 8px",
                  marginBottom: 4,
                }}
              >
                {kpi.delta}
              </span>
            )}

            {kpi.sub && (
              <div style={{ fontSize: 11, color: MUTED }}>{kpi.sub}</div>
            )}

            {kpi.extra === "amber-bar" && (
              <div style={{ marginTop: 6 }}>
                <div
                  style={{
                    height: 4,
                    background: BORDER,
                    borderRadius: 99,
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "73%" }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    style={{
                      height: "100%",
                      background: AMBER,
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
            )}

            {kpi.extra === "campaigns-sub" && (
              <div style={{ fontSize: 11, color: MUTED }}>
                7 planning &nbsp;·&nbsp;{" "}
                <span style={{ color: RED }}>3 at risk</span>
              </div>
            )}

            {kpi.extra === "budget-bar" && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, color: MUTED, marginBottom: 4 }}>69% used</div>
                <div
                  style={{
                    height: 4,
                    background: BORDER,
                    borderRadius: 99,
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "69%" }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    style={{
                      height: "100%",
                      background: PRIMARY,
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* ── 4. Two-Column Section ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "3fr 2fr",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* LEFT: Campaign Health + Marketing Funnel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Campaign Health */}
          <div
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT }}>
                Campaign Health
              </span>
              <a
                href="/campaigns"
                style={{
                  fontSize: 13,
                  color: BLUE,
                  textDecoration: "none",
                  fontWeight: 500,
                }}
              >
                View all →
              </a>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {campaigns.map((c, i) => (
                <motion.div
                  key={c.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 12px",
                    borderRadius: 8,
                    background: PAGE_BG,
                    borderLeft: `4px solid ${c.statusColor}`,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: DARK_TEXT,
                        marginBottom: 2,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {c.name}
                    </div>
                    <div style={{ fontSize: 11, color: MUTED }}>{c.note}</div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 4,
                      flexShrink: 0,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: c.statusColor,
                        background: c.statusColor + "18",
                        borderRadius: 99,
                        padding: "2px 8px",
                      }}
                    >
                      {c.statusLabel}
                    </span>
                    <span style={{ fontSize: 11, color: MUTED }}>ROAS {c.roas}</span>
                  </div>

                  <div style={{ display: "flex", flexShrink: 0 }}>
                    {c.avatars.map((av, ai) => (
                      <AvatarBubble key={av} initials={av} idx={ai} />
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Marketing Funnel */}
          <div
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: "20px",
            }}
          >
            <div style={{ marginBottom: 16 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT }}>
                Marketing Funnel
              </span>
              <span style={{ fontSize: 11, color: MUTED, marginLeft: 10 }}>
                12,400 total leads this quarter
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {funnelStages.map((stage, i) => {
                const opacities = [1, 0.8, 0.6, 0.4, 0.25];
                return (
                  <div key={stage.label}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontSize: 11, color: MUTED, fontWeight: 500, width: 80 }}>
                        {stage.label}
                      </span>
                      {stage.conv && (
                        <span style={{ fontSize: 10, color: MUTED }}>{stage.conv}</span>
                      )}
                    </div>
                    <div
                      style={{
                        height: 28,
                        background: BORDER,
                        borderRadius: 6,
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stage.widthPct}%` }}
                        transition={{ delay: 0.2 + i * 0.1, duration: 0.7 }}
                        style={{
                          height: "100%",
                          background: PRIMARY,
                          opacity: opacities[i],
                          borderRadius: 6,
                          display: "flex",
                          alignItems: "center",
                          paddingLeft: 10,
                        }}
                      >
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>
                          {stage.count.toLocaleString()}
                        </span>
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: AI Recommendations + Active Agents */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* AI Recommendations */}
          <div
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT }}>
                AI Recommendations
              </span>
              <button
                style={{
                  fontSize: 11,
                  color: MUTED,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
                onClick={() =>
                  setDoneRecs(new Set(recommendations.map((r) => r.id)))
                }
              >
                Dismiss all
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {recommendations.map((rec, i) => {
                const done = doneRecs.has(rec.id);
                return (
                  <motion.div
                    key={rec.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.07 }}
                    style={{
                      background: PAGE_BG,
                      borderRadius: 8,
                      padding: "12px 14px",
                    }}
                  >
                    <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: rec.dot,
                          flexShrink: 0,
                          marginTop: 3,
                        }}
                      />
                      <div style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>
                        {rec.headline}
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: MUTED, marginBottom: 10, paddingLeft: 16 }}>
                      {rec.desc}
                    </div>
                    <div style={{ paddingLeft: 16 }}>
                      <AnimatePresence mode="wait">
                        {done ? (
                          <motion.span
                            key="done"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{ fontSize: 12, fontWeight: 700, color: GREEN }}
                          >
                            ✓ Done
                          </motion.span>
                        ) : (
                          <motion.button
                            key="btn"
                            initial={{ opacity: 1 }}
                            onClick={() => markDone(rec.id)}
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#fff",
                              background: PRIMARY,
                              border: "none",
                              borderRadius: 6,
                              padding: "4px 12px",
                              cursor: "pointer",
                            }}
                          >
                            {rec.action}
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Active Agents */}
          <div
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 14,
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: GREEN,
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT }}>
                Active Agents
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: 12,
                  fontWeight: 600,
                  color: GREEN,
                }}
              >
                20 running
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {activeAgents.map((agent, i) => (
                <motion.div
                  key={agent.name}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.07 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 5,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>
                        {agent.name}
                      </div>
                      <div style={{ fontSize: 11, color: MUTED }}>{agent.task}</div>
                    </div>
                    {!agent.indeterminate && (
                      <span style={{ fontSize: 12, fontWeight: 700, color: PRIMARY }}>
                        {agent.pct}%
                      </span>
                    )}
                  </div>

                  {agent.indeterminate ? (
                    <div
                      style={{
                        height: 6,
                        background: BORDER,
                        borderRadius: 99,
                        overflow: "hidden",
                      }}
                    >
                      <motion.div
                        animate={{ x: ["-100%", "300%"] }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.4,
                          ease: "linear",
                        }}
                        style={{
                          width: "35%",
                          height: "100%",
                          background: `linear-gradient(90deg, transparent, ${PRIMARY}, transparent)`,
                          borderRadius: 99,
                        }}
                      />
                    </div>
                  ) : (
                    <ProgressBar pct={agent.pct} color={PRIMARY} />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── 5. Pipeline Trend Chart ── */}
      <div
        style={{
          background: CARD,
          border: `1px solid ${BORDER}`,
          borderRadius: 12,
          padding: "20px",
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT, marginBottom: 16 }}>
          Pipeline Trend — Last 6 Months
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <ComposedChart data={pipelineData} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="pipelineGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={PRIMARY} stopOpacity={0.3} />
                <stop offset="95%" stopColor={PRIMARY} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: MUTED }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: MUTED }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}M`}
            />
            <Tooltip
              contentStyle={{
                fontSize: 12,
                borderRadius: 8,
                border: `1px solid ${BORDER}`,
                background: CARD,
              }}
              formatter={(v: any, name: any) => [
                `$${v}M`,
                name === "pipeline" ? "Pipeline" : "Target",
              ]}
            />
            <Area
              type="monotone"
              dataKey="pipeline"
              stroke={PRIMARY}
              strokeWidth={2}
              fill="url(#pipelineGrad)"
              dot={{ fill: PRIMARY, r: 3, strokeWidth: 0 }}
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke={BORDER}
              strokeWidth={1.5}
              strokeDasharray="5 4"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      </>}

      {activeView === "performance" && (
        <CommandCentreStubTab
          title="Performance Dashboard"
          description="Channel-level performance metrics, MQL velocity, conversion rates, and campaign attribution across all active channels."
        />
      )}
      {activeView === "analytics" && (
        <CommandCentreStubTab
          title="Analytics"
          description="Deep-dive into content performance, audience engagement cohorts, funnel drop-off analysis, and A/B test results."
        />
      )}
      {activeView === "revenue" && (
        <CommandCentreStubTab
          title="Revenue Influence"
          description="Marketing-sourced pipeline, influenced revenue, CAC by channel, and deal velocity attribution to specific campaigns and content."
        />
      )}
      {activeView === "forecast" && (
        <CompoundingForecastWidget />
      )}
      {activeView === "compliance" && (
        <CommandCentreStubTab
          title="Compliance Queue"
          description="Content awaiting legal/brand review, flagged claims, unresolved brand alerts, and outstanding approval requests from all workflows."
        />
      )}
    </div>
  );
}
