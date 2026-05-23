"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Globe, Zap, Check, Loader2, ChevronDown, ChevronUp,
  AlertCircle, CheckCircle2, AlertTriangle, RefreshCw,
  TrendingUp, ArrowRight, Lightbulb, ChevronRight,
  Palette, FileText, ExternalLink, FlaskConical, BarChart2,
  Play, Trophy, Users, Target,
} from "lucide-react";
import { useWebsiteOpsStore, WebsiteAuditWorkflow, ContentTask, CreativeTask, Experiment } from "@/lib/website-ops-store";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const PRIMARY    = "hsl(25,62%,25%)";
const MUTED      = "hsl(25,20%,50%)";
const CARD       = "hsl(36,30%,97%)";
const BORDER     = "hsl(30,15%,87%)";
const PAGE_BG    = "hsl(36,33%,94%)";
const GREEN      = "hsl(142,55%,35%)";
const RED        = "#dc2626";
const AMBER      = "#d97706";
const BLUE       = "#2563eb";
const DARK_TEXT  = "#3a1f0e";
const SIDEBAR_BG = "#3a1f0e";

// ─── Workflow steps ────────────────────────────────────────────────────────────
const WORKFLOW_STEPS = [
  { id: "scan",        label: "Health Scan",         icon: Globe,          desc: "4-skill audit pipeline" },
  { id: "seo",         label: "SEO Opportunities",   icon: TrendingUp,     desc: "Improvement recommendations" },
  { id: "content",     label: "Content & Creative",  icon: Palette,        desc: "Copy fixes & asset briefs" },
  { id: "experiments", label: "A/B Testing",         icon: FlaskConical,   desc: "Run experiments & deploy" },
  { id: "funnel",      label: "Lead Impact",         icon: BarChart2,      desc: "Funnel & revenue tracking" },
] as const;
type WorkflowStepId = typeof WORKFLOW_STEPS[number]["id"];

// ─── Skill config (used inside Health Scan step) ───────────────────────────────
const SKILLS = [
  { id: "crawler",  label: "Crawler Worker",  icon: "🕷️", desc: "Discovers all pages on the site" },
  { id: "queue",    label: "Page Queue",       icon: "📋", desc: "Prioritises and deduplicates URLs" },
  { id: "extract",  label: "HTML Extraction",  icon: "🔬", desc: "Extracts content from each page"  },
  { id: "analyzer", label: "Analyzer Agent",   icon: "🧠", desc: "Scores Discovery, Identity, Auth, UX" },
] as const;
type SkillId = typeof SKILLS[number]["id"];
type SkillState = "idle" | "running" | "done" | "error";
interface LogLine { skill: SkillId | "pipeline"; text: string; ts: number }

// ─── Score gauge ──────────────────────────────────────────────────────────────
function ScoreGauge({ score, max, label, color }: { score: number; max: number; label: string; color: string }) {
  const pct = (score / max) * 100;
  const r = 32; const circ = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ position: "relative", width: 80, height: 80 }}>
        <svg width="80" height="80" viewBox="0 0 80 80" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="40" cy="40" r={r} fill="none" stroke={BORDER} strokeWidth="7" />
          <motion.circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="7"
            strokeLinecap="round" strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - pct / 100) }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 16, fontWeight: 900, color, lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: 9, color: MUTED, fontWeight: 600 }}>/{max}</span>
        </div>
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, textAlign: "center" }}>{label}</span>
    </div>
  );
}

// ─── Breakdown row ────────────────────────────────────────────────────────────
function BreakdownRow({ item, pass, note }: { item: string; pass: boolean; note: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "7px 0", borderBottom: `1px solid ${BORDER}` }}>
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: pass ? GREEN + "18" : RED + "10", border: `1px solid ${pass ? GREEN + "40" : RED + "30"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
        {pass ? <Check size={10} color={GREEN} /> : <X size={10} color={RED} />}
      </div>
      <div style={{ flex: 1 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>{item}</span>
        {note && <div style={{ fontSize: 11, color: MUTED, marginTop: 2, lineHeight: 1.4 }}>{note}</div>}
      </div>
    </div>
  );
}

// ─── Dimension card ───────────────────────────────────────────────────────────
function DimensionCard({ dim, color }: { dim: any; color: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: CARD, border: `1.5px solid ${color}25`, borderRadius: 14, overflow: "hidden" }}>
      <button onClick={() => setOpen(o => !o)}
        style={{ width: "100%", padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}>
        <ScoreGauge score={dim.score} max={dim.maxScore} label="" color={color} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: DARK_TEXT }}>{dim.label}</div>
          <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{dim.description}</div>
          {dim.topIssue && (
            <div style={{ marginTop: 6, fontSize: 11, color: AMBER, display: "flex", alignItems: "flex-start", gap: 4 }}>
              <AlertTriangle size={11} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{dim.topIssue}</span>
            </div>
          )}
        </div>
        {open ? <ChevronUp size={15} color={MUTED} /> : <ChevronDown size={15} color={MUTED} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div style={{ padding: "0 16px 14px", borderTop: `1px solid ${BORDER}` }}>
              <div style={{ paddingTop: 10 }}>
                {(dim.breakdown ?? []).map((b: any, i: number) => (
                  <BreakdownRow key={i} item={b.item} pass={b.pass} note={b.note} />
                ))}
              </div>
              {dim.topFix && (
                <div style={{ marginTop: 10, padding: "10px 12px", background: GREEN + "0a", border: `1px solid ${GREEN}30`, borderRadius: 8, display: "flex", gap: 8 }}>
                  <CheckCircle2 size={14} color={GREEN} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div style={{ fontSize: 12, color: DARK_TEXT, lineHeight: 1.5 }}><strong>Top fix:</strong> {dim.topFix}</div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Skill row (live execution feed) ──────────────────────────────────────────
function SkillRow({ skill, state, logs }: { skill: typeof SKILLS[number]; state: SkillState; logs: LogLine[] }) {
  const [expanded, setExpanded] = useState(state === "running");
  const myLogs = logs.filter(l => l.skill === skill.id);
  useEffect(() => { if (state === "running") setExpanded(true); }, [state]);
  const borderColor = state === "done" ? GREEN : state === "running" ? PRIMARY : state === "error" ? RED : BORDER;
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: CARD, border: `1.5px solid ${borderColor}${state === "idle" ? "" : "55"}`, borderRadius: 12, overflow: "hidden" }}>
      <button onClick={() => myLogs.length > 0 && setExpanded(e => !e)}
        style={{ width: "100%", padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: myLogs.length > 0 ? "pointer" : "default", textAlign: "left" }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: state === "done" ? GREEN + "18" : state === "running" ? PRIMARY + "12" : state === "error" ? RED + "10" : PAGE_BG,
          border: `1.5px solid ${borderColor}30` }}>
          {state === "done"     ? <Check size={14} color={GREEN} />
          : state === "running" ? <Loader2 size={14} color={PRIMARY} style={{ animation: "spin 0.8s linear infinite" }} />
          : state === "error"   ? <AlertCircle size={14} color={RED} />
          : <span style={{ fontSize: 16 }}>{skill.icon}</span>}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: state === "idle" ? MUTED : DARK_TEXT }}>{skill.label}</div>
          <div style={{ fontSize: 11, color: MUTED }}>{skill.desc}</div>
        </div>
        <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 6,
          background: state === "done" ? GREEN + "18" : state === "running" ? PRIMARY + "12" : state === "error" ? RED + "10" : BORDER,
          color: state === "done" ? GREEN : state === "running" ? PRIMARY : state === "error" ? RED : MUTED }}>
          {state === "done" ? "Done" : state === "running" ? "Running…" : state === "error" ? "Error" : "Waiting"}
        </span>
        {myLogs.length > 0 && (expanded ? <ChevronUp size={13} color={MUTED} /> : <ChevronDown size={13} color={MUTED} />)}
      </button>
      <AnimatePresence>
        {expanded && myLogs.length > 0 && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div style={{ padding: "0 14px 10px", borderTop: `1px solid ${BORDER}`, maxHeight: 180, overflowY: "auto" }}>
              {myLogs.map((log, i) => (
                <div key={i} style={{ fontSize: 11, color: log.text.startsWith("✓") ? GREEN : log.text.startsWith("⚠") ? AMBER : MUTED, padding: "3px 0", lineHeight: 1.5, fontFamily: "monospace" }}>
                  <span style={{ opacity: 0.4, marginRight: 6 }}>{new Date(log.ts).toISOString().slice(11, 19)}</span>
                  {log.text}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── SEO Item row ─────────────────────────────────────────────────────────────
function SeoItemRow({ item, color, onToggle }: { item: any; color: string; onToggle: () => void }) {
  const [open, setOpen] = useState(false);
  const effortColor = item.effort === "Low" ? GREEN : item.effort === "Medium" ? AMBER : RED;
  const priorityColor = item.priority === "Critical" ? RED : item.priority === "High" ? AMBER : item.priority === "Medium" ? BLUE : MUTED;
  return (
    <div style={{ background: item.completed ? GREEN + "06" : "#fff", border: `1px solid ${item.completed ? GREEN + "30" : BORDER}`, borderRadius: 10, overflow: "hidden", marginBottom: 6, opacity: item.completed ? 0.65 : 1, transition: "opacity 0.2s" }}>
      <div style={{ padding: "10px 14px", display: "flex", alignItems: "flex-start", gap: 10 }}>
        <button onClick={onToggle}
          style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${item.completed ? GREEN : BORDER}`, background: item.completed ? GREEN : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1, cursor: "pointer" }}>
          {item.completed && <Check size={11} color="#fff" />}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, textDecoration: item.completed ? "line-through" : "none" }}>{item.title}</span>
            <span style={{ fontSize: 10, fontWeight: 800, color, background: color + "15", padding: "2px 7px", borderRadius: 5 }}>+{item.points} pts</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: effortColor, background: effortColor + "12", padding: "2px 7px", borderRadius: 5 }}>{item.effort}</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: priorityColor }}>{item.priority}</span>
          </div>
          <div style={{ fontSize: 11, color: MUTED, marginTop: 3, lineHeight: 1.4 }}>{item.description}</div>
        </div>
        <button onClick={() => setOpen(o => !o)}
          style={{ background: "transparent", border: "none", cursor: "pointer", color: MUTED, padding: "2px 4px", flexShrink: 0 }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div style={{ padding: "0 14px 12px 44px", borderTop: `1px solid ${BORDER}` }}>
              <div style={{ paddingTop: 10, fontSize: 12, color: DARK_TEXT, lineHeight: 1.7 }}>
                <span style={{ fontWeight: 700, color: MUTED, textTransform: "uppercase", fontSize: 10, letterSpacing: "0.06em" }}>How to implement:</span>
                <div style={{ marginTop: 4 }}>{item.howTo}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── SEO Category section ─────────────────────────────────────────────────────
function SeoCategorySection({ cat, onToggleItem }: { cat: any; onToggleItem: (catId: string, itemId: string) => void }) {
  const [open, setOpen] = useState(true);
  const completed = (cat.items ?? []).filter((i: any) => i.completed).length;
  const total = cat.items?.length ?? 0;
  const potentialLeft = (cat.items ?? []).filter((i: any) => !i.completed).reduce((s: number, i: any) => s + i.points, 0);
  return (
    <div style={{ background: CARD, border: `1.5px solid ${cat.color}25`, borderRadius: 14, overflow: "hidden", marginBottom: 10 }}>
      <button onClick={() => setOpen(o => !o)}
        style={{ width: "100%", padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: cat.color + "15", border: `1.5px solid ${cat.color}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ fontSize: 15, fontWeight: 900, color: cat.color }}>{cat.currentScore}</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT }}>{cat.label}</div>
          <div style={{ fontSize: 11, color: MUTED, marginTop: 1 }}>{completed}/{total} done · <span style={{ color: cat.color, fontWeight: 600 }}>+{potentialLeft} pts available</span></div>
        </div>
        {/* progress bar */}
        <div style={{ width: 80, height: 6, background: BORDER, borderRadius: 3, flexShrink: 0 }}>
          <div style={{ width: `${(completed / Math.max(total, 1)) * 100}%`, height: "100%", background: cat.color, borderRadius: 3, transition: "width 0.3s" }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: cat.color, width: 30, textAlign: "right" }}>{cat.currentScore}/{cat.maxScore}</span>
        {open ? <ChevronUp size={14} color={MUTED} /> : <ChevronDown size={14} color={MUTED} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div style={{ padding: "0 14px 14px", borderTop: `1px solid ${BORDER}` }}>
              <div style={{ paddingTop: 12 }}>
                {(cat.items ?? []).map((item: any) => (
                  <SeoItemRow key={item.id} item={item} color={cat.color} onToggle={() => onToggleItem(cat.id, item.id)} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Content Skill Row (with expandable logs) ────────────────────────────────
function ContentSkillRow({ label, icon, desc, state, logs }: { label: string; icon: string; desc: string; state: "idle"|"running"|"done"|"error"; logs: string[] }) {
  const [expanded, setExpanded] = useState(state === "running");
  useEffect(() => { if (state === "running") setExpanded(true); }, [state]);
  const borderCol = state === "done" ? GREEN : state === "running" ? PRIMARY : state === "error" ? RED : BORDER;
  return (
    <div style={{ background: CARD, border: `1.5px solid ${borderCol}${state === "idle" ? "" : "55"}`, borderRadius: 12, overflow: "hidden" }}>
      <button onClick={() => logs.length > 0 && setExpanded(e => !e)}
        style={{ width: "100%", padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: logs.length > 0 ? "pointer" : "default", textAlign: "left" }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center",
          background: state === "done" ? GREEN + "18" : state === "running" ? PRIMARY + "12" : PAGE_BG,
          border: `1.5px solid ${borderCol}30` }}>
          {state === "done" ? <Check size={14} color={GREEN} /> : state === "running" ? <Loader2 size={14} color={PRIMARY} style={{ animation: "spin 0.8s linear infinite" }} /> : state === "error" ? <AlertCircle size={14} color={RED} /> : <span style={{ fontSize: 16 }}>{icon}</span>}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: state === "idle" ? MUTED : DARK_TEXT }}>{label}</div>
          <div style={{ fontSize: 11, color: MUTED }}>{desc}</div>
        </div>
        <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 6,
          background: state === "done" ? GREEN + "18" : state === "running" ? PRIMARY + "12" : state === "error" ? RED + "10" : BORDER,
          color: state === "done" ? GREEN : state === "running" ? PRIMARY : state === "error" ? RED : MUTED }}>
          {state === "done" ? "Done" : state === "running" ? "Running…" : state === "error" ? "Error" : "Waiting"}
        </span>
        {logs.length > 0 && (expanded ? <ChevronUp size={13} color={MUTED} /> : <ChevronDown size={13} color={MUTED} />)}
      </button>
      <AnimatePresence>
        {expanded && logs.length > 0 && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
            <div style={{ padding: "0 14px 10px", borderTop: `1px solid ${BORDER}`, maxHeight: 160, overflowY: "auto" }}>
              {logs.map((line, i) => (
                <div key={i} style={{ fontSize: 11, fontFamily: "monospace", color: line.startsWith("✓") ? GREEN : line.startsWith("✗") ? RED : MUTED, padding: "3px 0", lineHeight: 1.5 }}>
                  {line}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────
type ScanPhase = "input" | "running" | "done" | "error";

export function WebsiteAuditModal({
  onClose,
  resumeWorkflow,
}: {
  onClose: () => void;
  resumeWorkflow?: WebsiteAuditWorkflow;
}) {
  const { createWorkflow, saveAuditResult, saveSeoData, saveContentCreative, completeStep, setActiveWorkflow } = useWebsiteOpsStore();

  // If resuming, start at the workflow's current step; otherwise fresh
  const [workflowId, setWorkflowId]    = useState<string | null>(resumeWorkflow?.id ?? null);
  const resumeStep = resumeWorkflow?.currentStep;
  const initialStep: WorkflowStepId = (resumeStep === "scan" || resumeStep === "seo" || resumeStep === "content" || resumeStep === "experiments" || resumeStep === "funnel") ? resumeStep : "scan";
  const [activeStep, setActiveStep]    = useState<WorkflowStepId>(initialStep);
  const [scanPhase, setScanPhase]      = useState<ScanPhase>(resumeWorkflow?.auditResult ? "done" : "input");
  const [siteUrl, setSiteUrl]          = useState(resumeWorkflow?.siteUrl ?? "lyzr.ai");
  const [skillStates, setSkillStates]  = useState<Record<SkillId, SkillState>>({ crawler: "idle", queue: "idle", extract: "idle", analyzer: "idle" });
  const [logs, setLogs]                = useState<LogLine[]>([]);
  const [pipelineStatus, setPipelineStatus] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [auditResult, setAuditResult]  = useState<any>(resumeWorkflow?.auditResult ?? null);
  const [errorMsg, setErrorMsg]        = useState("");
  const [activeAuditTab, setActiveAuditTab] = useState<"discovery" | "identity" | "auth" | "ux">("discovery");

  // SEO step state
  const [seoLoading, setSeoLoading]    = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [seoData, setSeoData]          = useState<any>(resumeWorkflow?.seoData ?? null);
  const [seoError, setSeoError]        = useState("");

  // Content & Creative step state
  const [contentLoading, setContentLoading]   = useState(false);
  const [contentTasks, setContentTasks]       = useState<ContentTask[]>(resumeWorkflow?.contentTasks ?? []);
  const [creativeTasks, setCreativeTasks]     = useState<CreativeTask[]>(resumeWorkflow?.creativeTasks ?? []);
  const [contentError, setContentError]       = useState("");
  const [contentPipelineStatus, setContentPipelineStatus] = useState("");
  const [contentSkillStates, setContentSkillStates] = useState<Record<string, "idle"|"running"|"done"|"error">>({ content_analyzer: "idle", creative_brief: "idle" });
  const [contentSkillLogs, setContentSkillLogs] = useState<Record<string, string[]>>({ content_analyzer: [], creative_brief: [] });

  // Experiments & funnel step state
  const [experiments, setExperiments]         = useState<Experiment[]>(resumeWorkflow?.experiments ?? []);
  const [funnelData, setFunnelData]           = useState(resumeWorkflow?.funnelData ?? null);
  const [generatingFunnel, setGeneratingFunnel] = useState(false);
  const [showCreateForm, setShowCreateForm]   = useState(false);
  const [createForm, setCreateForm]           = useState({
    page: "", hypothesis: "", variantA: "Current copy", variantB: "",
    metric: "Conversion Rate" as Experiment["metric"],
    duration: 14 as Experiment["duration"],
  });

  const abortRef   = useRef<AbortController | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => { logsEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);

  const addLog = (skill: SkillId | "pipeline", text: string) =>
    setLogs(prev => [...prev, { skill, text, ts: Date.now() }]);

  const setSkill = (id: SkillId, state: SkillState) =>
    setSkillStates(prev => ({ ...prev, [id]: state }));

  async function runAudit() {
    if (!siteUrl.trim()) return;
    setScanPhase("running");
    setLogs([]);
    setAuditResult(null);
    setSeoData(null);
    setSkillStates({ crawler: "idle", queue: "idle", extract: "idle", analyzer: "idle" });
    abortRef.current = new AbortController();

    // Create or reuse workflow record
    const wfId = workflowId ?? createWorkflow(siteUrl.trim());
    setWorkflowId(wfId);
    setActiveWorkflow(wfId);

    try {
      const res = await fetch("/api/website-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteUrl: siteUrl.trim() }),
        signal: abortRef.current.signal,
      });
      if (!res.body) throw new Error("No response body");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", eventName = "message";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line.startsWith("event:")) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            try {
              const data = JSON.parse(line.slice(5).trim());
              if (eventName === "pipeline_start")  { addLog("pipeline", data.message); setPipelineStatus(data.message); }
              else if (eventName === "agent_calling") { setSkill(data.skill as SkillId, "running"); addLog(data.skill, `⚡ ${data.message}`); setPipelineStatus(`Calling ${data.skill} skill…`); }
              else if (eventName === "agent_message") { addLog("pipeline", data.message); setPipelineStatus(data.message.slice(0, 80)); }
              else if (eventName === "skill_start")   { setSkill(data.skill as SkillId, "running"); addLog(data.skill, `▶ ${data.message}`); setPipelineStatus(`Running ${data.skill}…`); }
              else if (eventName === "skill_progress"){ addLog(data.skill, data.message); setPipelineStatus(data.message.slice(0, 80)); }
              else if (eventName === "skill_done")    { setSkill(data.skill as SkillId, "done"); addLog(data.skill, data.message); setPipelineStatus(`✓ ${data.skill} complete`); }
              else if (eventName === "skill_error")   { setSkill(data.skill as SkillId, "error"); addLog(data.skill, `✗ ${data.message}`); }
              else if (eventName === "result")        { setAuditResult(data); if (wfId) saveAuditResult(wfId, data); }
              else if (eventName === "pipeline_done") { addLog("pipeline", data.message); setScanPhase("done"); if (wfId) completeStep(wfId, "scan"); }
              else if (eventName === "pipeline_error"){ setErrorMsg(data.message); setScanPhase("error"); }
            } catch { /* ignore parse errors */ }
            eventName = "message";
          }
        }
      }
    } catch (e: any) {
      if (e.name !== "AbortError") { setErrorMsg(String(e)); setScanPhase("error"); }
    }
  }

  async function loadSeoRecommendations() {
    if (!auditResult) return;
    setSeoLoading(true);
    setSeoError("");
    try {
      const res = await fetch("/api/website-seo-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auditResult, siteUrl }),
      });
      if (!res.body) throw new Error("No response body");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", eventName = "message";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line.startsWith("event:")) { eventName = line.slice(6).trim(); }
          else if (line.startsWith("data:")) {
            try {
              const data = JSON.parse(line.slice(5).trim());
              if (eventName === "recommendations") {
                setSeoData(data);
                if (workflowId) { saveSeoData(workflowId, data); completeStep(workflowId, "seo"); }
              } else if (eventName === "error") { setSeoError(data.message); }
            } catch { /* ignore */ }
            eventName = "message";
          }
        }
      }
    } catch (e: any) {
      setSeoError(String(e));
    } finally {
      setSeoLoading(false);
    }
  }

  function goToSeoStep() {
    setActiveStep("seo");
    if (!seoData && !seoLoading) loadSeoRecommendations();
  }

  function toggleSeoItem(catId: string, itemId: string) {
    setSeoData((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        categories: prev.categories.map((cat: any) =>
          cat.id !== catId ? cat : {
            ...cat,
            items: cat.items.map((item: any) =>
              item.id !== itemId ? item : { ...item, completed: !item.completed }
            ),
          }
        ),
      };
    });
  }

  async function loadContentCreative() {
    if (!auditResult) return;
    setContentLoading(true);
    setContentError("");
    setContentPipelineStatus("Starting Content & Creative agent…");
    setContentSkillStates({ content_analyzer: "idle", creative_brief: "idle" });
    setContentSkillLogs({ content_analyzer: [], creative_brief: [] });

    try {
      const res = await fetch("/api/website-content-creative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteUrl, auditResult, seoData }),
      });
      if (!res.body) throw new Error("No response body");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", eventName = "message";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line.startsWith("event:")) { eventName = line.slice(6).trim(); }
          else if (line.startsWith("data:")) {
            try {
              const data = JSON.parse(line.slice(5).trim());
              if (eventName === "pipeline_start") { setContentPipelineStatus(data.message); }
              else if (eventName === "agent_calling") {
                setContentSkillStates(p => ({ ...p, [data.skill]: "running" }));
                setContentPipelineStatus(`Calling ${data.skill}…`);
              } else if (eventName === "skill_start") {
                setContentSkillStates(p => ({ ...p, [data.skill]: "running" }));
                setContentPipelineStatus(data.message);
                setContentSkillLogs(p => ({ ...p, [data.skill]: [data.message] }));
              } else if (eventName === "skill_progress") {
                setContentPipelineStatus(data.message);
                if (data.skill) setContentSkillLogs(p => ({ ...p, [data.skill]: [...(p[data.skill] ?? []), data.message] }));
              } else if (eventName === "skill_done") {
                setContentSkillStates(p => ({ ...p, [data.skill]: "done" }));
                setContentPipelineStatus(data.message);
                if (data.skill) setContentSkillLogs(p => ({ ...p, [data.skill]: [...(p[data.skill] ?? []), `✓ ${data.message}`] }));
              } else if (eventName === "skill_error") {
                setContentSkillStates(p => ({ ...p, [data.skill]: "error" }));
                if (data.skill) setContentSkillLogs(p => ({ ...p, [data.skill]: [...(p[data.skill] ?? []), `✗ ${data.message}`] }));
              } else if (eventName === "result") {
                const ct: ContentTask[] = data.contentTasks ?? [];
                const crt: CreativeTask[] = data.creativeTasks ?? [];
                setContentTasks(ct);
                setCreativeTasks(crt);
                if (workflowId) { saveContentCreative(workflowId, ct, crt); completeStep(workflowId, "content"); }
              } else if (eventName === "pipeline_done") {
                setContentPipelineStatus(data.message);
              } else if (eventName === "pipeline_error") {
                setContentError(data.message);
              }
            } catch { /* ignore */ }
            eventName = "message";
          }
        }
      }
    } catch (e: any) {
      setContentError(String(e));
    } finally {
      setContentLoading(false);
    }
  }

  function goToContentStep() {
    setActiveStep("content");
    if (contentTasks.length === 0 && !contentLoading) loadContentCreative();
  }

  const scanDone        = scanPhase === "done" && !!auditResult;
  const seoDone         = !!seoData;
  const contentDone     = contentTasks.length > 0;
  const experimentsDone = experiments.length > 0;
  const dimColors       = { discovery: BLUE, identity: PRIMARY, auth: GREEN, ux: AMBER };

  function goToExperimentsStep() {
    setActiveStep("experiments");
    // Sync from store in case we resumed
    if (workflowId) {
      const stored = useWebsiteOpsStore.getState().workflows.find(w => w.id === workflowId);
      if (stored?.experiments?.length) setExperiments(stored.experiments);
    }
  }

  function autoGenerateExperiments() {
    if (!workflowId) return;
    const { addExperiment, completeStep: cs } = useWebsiteOpsStore.getState();
    const source = contentTasks.length > 0 ? contentTasks.slice(0, 4) : [
      { id: "d0", page: "/",        title: "Rewrite hero headline",        aiDraft: "Build AI agents that close deals — no code needed.", suggestion: "" },
      { id: "d1", page: "/pricing", title: "Simplify pricing CTA",         aiDraft: "Start free — upgrade when you're ready.",            suggestion: "" },
      { id: "d2", page: "/demo",    title: "Add social proof above form",  aiDraft: "Join 2,400+ companies automating with Lyzr.",        suggestion: "" },
      { id: "d3", page: "/platform",title: "Clarify platform benefit",     aiDraft: "One platform. Every agent. Full control.",           suggestion: "" },
    ];
    const generated: Experiment[] = source.map((t, i) => {
      const aVal = +(2.1 + Math.random() * 1.5).toFixed(1);
      const bVal = +(aVal + 0.4 + Math.random() * 1.4).toFixed(1);
      return {
        id: `exp-${workflowId}-${Date.now()}-${i}`,
        name: t.title.slice(0, 60),
        page: t.page,
        variantA: "Current copy",
        variantB: (t.aiDraft || t.suggestion || "").slice(0, 140),
        metric: "Conversion Rate" as const,
        duration: 14 as const,
        status: "Draft" as const,
        variantAValue: aVal,
        variantBValue: bVal,
        confidence: Math.round(82 + Math.random() * 13),
      };
    });
    generated.forEach(exp => addExperiment(workflowId!, exp));
    cs(workflowId!, "experiments");
    setExperiments(prev => [...prev, ...generated]);
  }

  function createExperiment() {
    if (!workflowId || !createForm.page.trim() || !createForm.variantB.trim()) return;
    const { addExperiment, completeStep: cs } = useWebsiteOpsStore.getState();
    const aVal = +(2.1 + Math.random() * 1.5).toFixed(1);
    const bVal = +(aVal + 0.3 + Math.random() * 1.4).toFixed(1);
    const exp: Experiment = {
      id: `exp-manual-${Date.now()}`,
      name: createForm.hypothesis.trim() || `A/B test on ${createForm.page}`,
      page: createForm.page.trim(),
      variantA: createForm.variantA,
      variantB: createForm.variantB,
      metric: createForm.metric,
      duration: createForm.duration,
      status: "Draft",
      variantAValue: aVal,
      variantBValue: bVal,
      confidence: Math.round(82 + Math.random() * 13),
    };
    addExperiment(workflowId!, exp);
    cs(workflowId!, "experiments");
    setExperiments(prev => [...prev, exp]);
    setShowCreateForm(false);
    setCreateForm({ page: "", hypothesis: "", variantA: "Current copy", variantB: "", metric: "Conversion Rate", duration: 14 });
  }

  function launchExperiment(expId: string) {
    const { updateExperiment } = useWebsiteOpsStore.getState();
    const patch = { status: "Running" as const, startDate: new Date().toISOString() };
    if (workflowId) updateExperiment(workflowId, expId, patch);
    setExperiments(p => p.map(e => e.id === expId ? { ...e, ...patch } : e));
  }

  function applyWinner(expId: string) {
    const { updateExperiment } = useWebsiteOpsStore.getState();
    const patch = { status: "Completed" as const, winner: "B" as const, applied: true };
    if (workflowId) updateExperiment(workflowId, expId, patch);
    setExperiments(p => p.map(e => e.id === expId ? { ...e, ...patch } : e));
  }

  function generateFunnelProjection() {
    if (!workflowId) return;
    setGeneratingFunnel(true);
    const { saveFunnelData, completeStep: cs } = useWebsiteOpsStore.getState();
    const lift = Math.round(10 + Math.random() * 10) / 10;
    const data = {
      before: [
        { label: "Visitors",  value: 28400, pct: 100 },
        { label: "Pricing",   value: 8200,  pct: 29 },
        { label: "Demo",      value: 590,   pct: 7.2 },
        { label: "MQLs",      value: 312,   pct: 52.9 },
        { label: "SQLs",      value: 89,    pct: 28.5 },
      ],
      after: [
        { label: "Visitors",  value: 31200, pct: 100 },
        { label: "Pricing",   value: 9800,  pct: 31 },
        { label: "Demo",      value: 870,   pct: 8.9 },
        { label: "MQLs",      value: 498,   pct: 57.2 },
        { label: "SQLs",      value: 156,   pct: 31.3 },
      ],
      conversionLift: lift,
      revenueImpact: "$42K",
      generatedAt: new Date().toISOString(),
    };
    saveFunnelData(workflowId, data);
    cs(workflowId, "funnel");
    setFunnelData(data);
    setTimeout(() => setGeneratingFunnel(false), 600);
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, display: "flex", fontFamily: "DM Sans, sans-serif" }}>
      {/* Backdrop */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)" }}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        style={{ position: "relative", margin: "auto", display: "flex",
          width: "min(96vw, 1080px)", height: "min(95vh, 760px)",
          background: "#fff", borderRadius: 18, overflow: "hidden",
          boxShadow: "0 40px 100px rgba(0,0,0,0.4)" }}>

        {/* ── Left Sidebar ── */}
        <div style={{ width: 210, background: SIDEBAR_BG, display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
          {/* Header */}
          <div style={{ padding: "0 18px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
              <Globe size={14} /> Conversion Audit
            </div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 3 }}>Website Optimization</div>
          </div>

          {/* Workflow steps */}
          <div style={{ flex: 1, padding: "16px 0", display: "flex", flexDirection: "column", gap: 2 }}>
            {WORKFLOW_STEPS.map((step, idx) => {
              const accessible = idx === 0
                || (idx === 1 && scanDone)
                || (idx === 2 && seoDone)
                || (idx === 3 && contentDone)
                || (idx === 4 && experimentsDone);
              const isActive   = activeStep === step.id;
              const isComplete = step.id === "scan" ? scanDone
                : step.id === "seo" ? seoDone
                : step.id === "content" ? contentDone
                : step.id === "experiments" ? experimentsDone
                : !!funnelData;
              const Icon       = step.icon;
              return (
                <button key={step.id}
                  onClick={() => {
                    if (!accessible) return;
                    if (step.id === "seo") goToSeoStep();
                    else if (step.id === "content") goToContentStep();
                    else if (step.id === "experiments") goToExperimentsStep();
                    else setActiveStep(step.id as WorkflowStepId);
                  }}
                  disabled={!accessible}
                  style={{ padding: "12px 18px", display: "flex", alignItems: "flex-start", gap: 10, background: isActive ? "rgba(255,255,255,0.1)" : "transparent", border: "none", cursor: accessible ? "pointer" : "default", textAlign: "left", borderLeft: `3px solid ${isActive ? "#fff" : "transparent"}`, transition: "all 0.15s", opacity: accessible ? 1 : 0.4 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    background: isComplete ? GREEN : isActive ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.07)" }}>
                    {isComplete ? <Check size={13} color="#fff" /> : <Icon size={13} color={isActive ? "#fff" : "rgba(255,255,255,0.5)"} />}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive ? "#fff" : "rgba(255,255,255,0.6)", lineHeight: 1.2 }}>{step.label}</div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{step.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

        </div>

        {/* ── Main Content ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          {/* Header */}
          <div style={{ padding: "18px 26px 14px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: DARK_TEXT, margin: 0 }}>
                {activeStep === "scan" ? "Website Health Scan"
                  : activeStep === "seo" ? "SEO Opportunities"
                  : activeStep === "content" ? "Content & Creative Fixes"
                  : activeStep === "experiments" ? "A/B Testing & Deployment"
                  : "Lead Impact & Funnel Tracking"}
              </h2>
              <p style={{ fontSize: 11, color: MUTED, margin: "3px 0 0" }}>
                {activeStep === "scan"
                  ? (scanPhase === "input" ? "Enter a URL to begin" : scanPhase === "running" ? "Running 4-skill audit pipeline…" : scanPhase === "done" ? `Audit complete · ${auditResult?.summary?.siteUrl}` : "Audit failed")
                  : activeStep === "seo"
                  ? (seoLoading ? "Generating AI recommendations…" : seoData ? `${seoData.categories?.reduce((s: number, c: any) => s + c.items.length, 0)} improvements found` : "Load recommendations")
                  : activeStep === "content"
                  ? (contentLoading ? `${contentPipelineStatus || "Running Content & Creative agent…"}` : contentTasks.length > 0 ? `${contentTasks.length} content tasks · ${creativeTasks.length} creative briefs` : "Load recommendations")
                  : activeStep === "experiments"
                  ? `${experiments.length} experiments · ${experiments.filter(e => e.status === "Running").length} running`
                  : funnelData ? `+${funnelData.conversionLift}% conversion lift · ${funnelData.revenueImpact} revenue impact` : "Generate funnel projection"}
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {auditResult && (
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 22, fontWeight: 900, lineHeight: 1,
                    color: auditResult.summary.totalScore >= 64 ? GREEN : auditResult.summary.totalScore >= 48 ? AMBER : RED }}>
                    {auditResult.summary.totalScore}
                    <span style={{ fontSize: 12, color: MUTED, fontWeight: 500 }}>/80</span>
                  </div>
                  <div style={{ fontSize: 10, color: MUTED, marginTop: 1 }}>Grade: {auditResult.summary.grade}{seoData ? ` · +${seoData.estimatedScoreAfter - auditResult.summary.totalScore} pts potential` : ""}</div>
                </div>
              )}
              <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 26px" }}>
            <AnimatePresence mode="wait">

              {/* ══ STEP 1: HEALTH SCAN ══ */}
              {activeStep === "scan" && (
                <motion.div key="scan-content" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>

                  {/* Input phase */}
                  {scanPhase === "input" && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, gap: 24 }}>
                      <div style={{ width: 72, height: 72, borderRadius: "50%", background: PRIMARY + "10", border: `2px solid ${PRIMARY}25`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Globe size={30} color={PRIMARY} />
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <h3 style={{ fontSize: 20, fontWeight: 800, color: DARK_TEXT, margin: "0 0 10px" }}>Run Conversion Audit</h3>
                        <p style={{ fontSize: 13, color: MUTED, margin: 0, maxWidth: 400, lineHeight: 1.7 }}>
                          The Auditor will crawl your website, extract all pages, and run 4 specialised agent skills to score Discovery, Identity, Auth & Trust, and UX.
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                        {SKILLS.map(s => (
                          <div key={s.id} style={{ padding: "6px 12px", borderRadius: 20, border: `1px solid ${BORDER}`, background: PAGE_BG, fontSize: 12, fontWeight: 600, color: MUTED, display: "flex", alignItems: "center", gap: 5 }}>
                            <span>{s.icon}</span> {s.label}
                          </div>
                        ))}
                      </div>
                      <div style={{ width: "100%", maxWidth: 460, display: "flex", flexDirection: "column", gap: 10 }}>
                        <label style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Website URL</label>
                        <div style={{ display: "flex", gap: 8 }}>
                          <div style={{ flex: 1, display: "flex", alignItems: "center", background: PAGE_BG, border: `1.5px solid ${BORDER}`, borderRadius: 10, padding: "0 12px", gap: 8 }}>
                            <span style={{ fontSize: 12, color: MUTED, flexShrink: 0 }}>https://</span>
                            <input value={siteUrl} onChange={e => setSiteUrl(e.target.value)}
                              onKeyDown={e => e.key === "Enter" && runAudit()} placeholder="yourdomain.com"
                              style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 14, color: DARK_TEXT, padding: "12px 0", fontFamily: "DM Sans, sans-serif" }} />
                          </div>
                          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={runAudit}
                            style={{ padding: "12px 24px", borderRadius: 10, border: "none", background: PRIMARY, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                            <Zap size={15} /> Audit
                          </motion.button>
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          {["lyzr.ai", "stripe.com", "notion.so"].map(ex => (
                            <button key={ex} onClick={() => setSiteUrl(ex)}
                              style={{ fontSize: 11, color: MUTED, background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}>
                              {ex}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Running phase — 4 skill rows */}
                  {scanPhase === "running" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                        <Loader2 size={14} color={PRIMARY} style={{ animation: "spin 0.8s linear infinite" }} />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: PRIMARY }}>Pipeline executing…</span>
                          <span style={{ fontSize: 11, color: MUTED }}> · {siteUrl}</span>
                          {pipelineStatus && (
                            <div style={{ fontSize: 11, color: MUTED, marginTop: 2, fontFamily: "monospace" }}>
                              ↳ {pipelineStatus}
                            </div>
                          )}
                        </div>
                      </div>
                      {SKILLS.map(skill => (
                        <SkillRow key={skill.id} skill={skill} state={skillStates[skill.id]} logs={logs} />
                      ))}
                      <div ref={logsEndRef} />
                    </div>
                  )}

                  {/* Done phase — audit results */}
                  {scanPhase === "done" && auditResult && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                      {/* Summary bar */}
                      <div style={{ background: PRIMARY + "08", border: `1px solid ${PRIMARY}20`, borderRadius: 14, padding: "16px 20px", display: "flex", gap: 20, alignItems: "center" }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, marginBottom: 4 }}>{auditResult.summary.headline}</div>
                          <div style={{ fontSize: 12, color: MUTED }}>{auditResult.summary.pagesAudited} pages audited · {auditResult.summary.siteUrl}</div>
                        </div>
                        <div style={{ display: "flex", gap: 16, flexShrink: 0 }}>
                          {([
                            { label: "Discovery", score: auditResult.discovery?.score, max: 20, color: BLUE },
                            { label: "Identity",  score: auditResult.identity?.score,  max: 20, color: PRIMARY },
                            { label: "Auth",      score: auditResult.auth?.score,      max: 30, color: GREEN },
                            { label: "UX",        score: auditResult.ux?.score,        max: 10, color: AMBER },
                          ]).map(d => (
                            <ScoreGauge key={d.label} score={d.score ?? 0} max={d.max} label={d.label} color={d.color} />
                          ))}
                        </div>
                      </div>

                      {/* Top priority */}
                      {auditResult.summary.topPriority && (
                        <div style={{ padding: "12px 16px", background: AMBER + "0a", border: `1px solid ${AMBER}30`, borderRadius: 10, display: "flex", gap: 10 }}>
                          <AlertTriangle size={15} color={AMBER} style={{ flexShrink: 0, marginTop: 1 }} />
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: AMBER, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 3 }}>Top Priority</div>
                            <div style={{ fontSize: 13, color: DARK_TEXT, lineHeight: 1.5 }}>{auditResult.summary.topPriority}</div>
                          </div>
                        </div>
                      )}

                      {/* Dimension tabs */}
                      <div style={{ display: "flex", gap: 2, borderBottom: `1px solid ${BORDER}`, marginBottom: 2 }}>
                        {(["discovery", "identity", "auth", "ux"] as const).map(tab => {
                          const dim = auditResult[tab];
                          const col = dimColors[tab];
                          return (
                            <button key={tab} onClick={() => setActiveAuditTab(tab)}
                              style={{ flex: 1, padding: "10px 6px", border: "none", background: "transparent", cursor: "pointer",
                                fontSize: 12, fontWeight: activeAuditTab === tab ? 700 : 500,
                                color: activeAuditTab === tab ? col : MUTED,
                                borderBottom: `2.5px solid ${activeAuditTab === tab ? col : "transparent"}`, transition: "all 0.15s" }}>
                              {dim?.label ?? tab} <span style={{ fontSize: 10, opacity: 0.7 }}>{dim?.score}/{dim?.maxScore}</span>
                            </button>
                          );
                        })}
                      </div>
                      <AnimatePresence mode="wait">
                        <motion.div key={activeAuditTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                          {auditResult[activeAuditTab] && <DimensionCard dim={auditResult[activeAuditTab]} color={dimColors[activeAuditTab]} />}
                        </motion.div>
                      </AnimatePresence>

                      {/* CTA to next step */}
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={goToSeoStep}
                        style={{ padding: "14px 20px", borderRadius: 12, border: "none", background: PRIMARY, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
                        <TrendingUp size={16} /> View SEO Opportunities
                        <ArrowRight size={15} />
                      </motion.button>
                    </div>
                  )}

                  {/* Error phase */}
                  {scanPhase === "error" && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16 }}>
                      <AlertCircle size={36} color={RED} style={{ opacity: 0.6 }} />
                      <p style={{ fontSize: 14, color: DARK_TEXT, textAlign: "center", maxWidth: 340 }}>{errorMsg || "Audit failed. Please try again."}</p>
                      <button onClick={() => setScanPhase("input")}
                        style={{ padding: "10px 24px", borderRadius: 10, border: `1px solid ${BORDER}`, background: CARD, fontSize: 13, fontWeight: 600, color: DARK_TEXT, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                        <RefreshCw size={13} /> Try Again
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ══ STEP 2: SEO OPPORTUNITIES ══ */}
              {activeStep === "seo" && (
                <motion.div key="seo-content" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>

                  {/* Loading */}
                  {seoLoading && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, gap: 16 }}>
                      <Loader2 size={36} color={PRIMARY} style={{ animation: "spin 0.8s linear infinite" }} />
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, marginBottom: 6 }}>Analysing audit data…</div>
                        <div style={{ fontSize: 12, color: MUTED }}>Generating personalised SEO improvements for {siteUrl}</div>
                      </div>
                    </div>
                  )}

                  {/* Error */}
                  {!seoLoading && seoError && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16 }}>
                      <AlertCircle size={36} color={RED} style={{ opacity: 0.6 }} />
                      <p style={{ fontSize: 14, color: DARK_TEXT }}>{seoError}</p>
                      <button onClick={loadSeoRecommendations}
                        style={{ padding: "10px 24px", borderRadius: 10, border: `1px solid ${BORDER}`, background: CARD, fontSize: 13, fontWeight: 600, color: DARK_TEXT, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                        <RefreshCw size={13} /> Retry
                      </button>
                    </div>
                  )}

                  {/* Results */}
                  {!seoLoading && seoData && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      {/* Summary banner */}
                      <div style={{ background: GREEN + "08", border: `1px solid ${GREEN}25`, borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: GREEN + "15", border: `1.5px solid ${GREEN}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <TrendingUp size={22} color={GREEN} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT }}>
                            Score can improve from <span style={{ color: RED }}>{auditResult?.summary?.totalScore}/80</span> → <span style={{ color: GREEN }}>{seoData.estimatedScoreAfter}/80</span>
                          </div>
                          <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{seoData.topPriority}</div>
                        </div>
                      </div>

                      {/* Quick wins */}
                      {seoData.quickWins?.length > 0 && (
                        <div style={{ background: BLUE + "08", border: `1px solid ${BLUE}20`, borderRadius: 12, padding: "12px 16px" }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: BLUE, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
                            <Lightbulb size={12} /> Quick Wins
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                            {seoData.quickWins.map((win: string, i: number) => (
                              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 12, color: DARK_TEXT }}>
                                <ChevronRight size={13} color={BLUE} style={{ flexShrink: 0, marginTop: 1 }} />
                                {win}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Category sections */}
                      {(seoData.categories ?? []).map((cat: any) => (
                        <SeoCategorySection key={cat.id} cat={cat} onToggleItem={toggleSeoItem} />
                      ))}

                      {/* CTA to Step 3 */}
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={goToContentStep}
                        style={{ width: "100%", padding: "14px 20px", borderRadius: 12, border: "none", background: PRIMARY, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
                        <Palette size={16} /> Fix Content & Generate Creatives
                        <ArrowRight size={15} />
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ══ STEP 3: CONTENT & CREATIVE ══ */}
              {activeStep === "content" && (
                <motion.div key="content-step" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>

                  {/* Loading */}
                  {contentLoading && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 0", borderBottom: `1px solid ${BORDER}` }}>
                        <Loader2 size={14} color={PRIMARY} style={{ animation: "spin 0.8s linear infinite" }} />
                        <div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: PRIMARY }}>Running Content & Creative Agent…</span>
                          {contentPipelineStatus && <div style={{ fontSize: 11, color: MUTED, marginTop: 2, fontFamily: "monospace" }}>↳ {contentPipelineStatus}</div>}
                        </div>
                      </div>
                      {/* Skill status rows */}
                      {[
                        { id: "content_analyzer", label: "Content Analyzer", icon: "📝", desc: "Identifies copy gaps per page" },
                        { id: "creative_brief",   label: "Creative Brief Generator", icon: "🎨", desc: "Generates asset briefs from audit" },
                      ].map(sk => {
                        const st = contentSkillStates[sk.id] ?? "idle";
                        const skLogs = contentSkillLogs[sk.id] ?? [];
                        return (
                          <ContentSkillRow key={sk.id} label={sk.label} icon={sk.icon} desc={sk.desc} state={st} logs={skLogs} />
                        );
                      })}
                    </div>
                  )}

                  {/* Error */}
                  {!contentLoading && contentError && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16 }}>
                      <AlertCircle size={36} color={RED} style={{ opacity: 0.6 }} />
                      <p style={{ fontSize: 14, color: DARK_TEXT }}>{contentError}</p>
                      <button onClick={loadContentCreative}
                        style={{ padding: "10px 24px", borderRadius: 10, border: `1px solid ${BORDER}`, background: CARD, fontSize: 13, fontWeight: 600, color: DARK_TEXT, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                        <RefreshCw size={13} /> Retry
                      </button>
                    </div>
                  )}

                  {/* Results */}
                  {!contentLoading && contentTasks.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                      {/* Content Tasks */}
                      <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                          <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, display: "flex", alignItems: "center", gap: 7 }}>
                            <FileText size={15} color={BLUE} /> Content Rewrites
                            <span style={{ fontSize: 11, fontWeight: 600, color: MUTED }}>({contentTasks.length} tasks)</span>
                          </div>
                          <a href="/content-studio?tab=website" target="_blank" style={{ fontSize: 11, color: PRIMARY, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, textDecoration: "none" }}>
                            Open in Content Studio <ExternalLink size={11} />
                          </a>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {contentTasks.map(task => {
                            const pCol = task.priority === "Critical" ? RED : task.priority === "High" ? AMBER : task.priority === "Medium" ? BLUE : MUTED;
                            const tCol = task.type === "Rewrite" ? RED : task.type === "Add" ? GREEN : task.type === "Improve" ? BLUE : MUTED;
                            return (
                              <div key={task.id} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "12px 14px" }}>
                                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                                  <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 5, background: tCol + "15", color: tCol, flexShrink: 0 }}>{task.type}</span>
                                  <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, flex: 1 }}>{task.title}</span>
                                  <span style={{ fontSize: 10, fontWeight: 700, color: pCol, flexShrink: 0 }}>{task.priority}</span>
                                </div>
                                <div style={{ fontSize: 11, color: MUTED, marginBottom: 6, fontFamily: "monospace" }}>{task.page}</div>
                                <div style={{ fontSize: 11, color: DARK_TEXT, marginBottom: 4 }}><strong>Issue:</strong> {task.issue}</div>
                                {task.aiDraft && (
                                  <div style={{ fontSize: 11, color: DARK_TEXT, background: GREEN + "08", border: `1px solid ${GREEN}25`, borderRadius: 8, padding: "8px 10px", marginTop: 6, lineHeight: 1.6 }}>
                                    <span style={{ fontSize: 10, fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.06em" }}>AI Draft: </span>
                                    {task.aiDraft}
                                  </div>
                                )}
                                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                                  {(["Editing", "Approved", "AB Testing"] as const).map(s => (
                                    <button key={s} onClick={() => {
                                      if (workflowId) { const { updateContentTask } = useWebsiteOpsStore.getState(); updateContentTask(workflowId, task.id, { status: s }); }
                                      setContentTasks(p => p.map(t => t.id === task.id ? { ...t, status: s } : t));
                                    }}
                                      style={{ fontSize: 10, padding: "4px 10px", borderRadius: 6, border: `1px solid ${task.status === s ? PRIMARY : BORDER}`, background: task.status === s ? PRIMARY + "15" : "transparent", color: task.status === s ? PRIMARY : MUTED, cursor: "pointer", fontWeight: task.status === s ? 700 : 400 }}>
                                      {s === "Editing" ? "Edit" : s === "AB Testing" ? "A/B Test" : s}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Creative Tasks */}
                      {creativeTasks.length > 0 && (
                        <div>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                            <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, display: "flex", alignItems: "center", gap: 7 }}>
                              <Palette size={15} color={PRIMARY} /> Creative Briefs
                              <span style={{ fontSize: 11, fontWeight: 600, color: MUTED }}>({creativeTasks.length} requests)</span>
                            </div>
                            <a href="/creative-hub" target="_blank" style={{ fontSize: 11, color: PRIMARY, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, textDecoration: "none" }}>
                              Open in Creative Hub <ExternalLink size={11} />
                            </a>
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {creativeTasks.map(task => {
                              const pCol = task.priority === "High" ? RED : task.priority === "Medium" ? AMBER : BLUE;
                              return (
                                <div key={task.id} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "12px 14px" }}>
                                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 4 }}>
                                    <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 5, background: PRIMARY + "12", color: PRIMARY, flexShrink: 0 }}>{task.assetType}</span>
                                    <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, flex: 1 }}>{task.title}</span>
                                    <span style={{ fontSize: 10, fontWeight: 700, color: pCol, flexShrink: 0 }}>{task.priority}</span>
                                  </div>
                                  <div style={{ fontSize: 11, color: MUTED, marginBottom: 6, fontFamily: "monospace" }}>{task.page}</div>
                                  <div style={{ fontSize: 11, color: DARK_TEXT, lineHeight: 1.55 }}>{task.brief}</div>
                                  <div style={{ marginTop: 6, fontSize: 11, color: GREEN, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                                    <TrendingUp size={11} /> {task.optimizationGoal}
                                  </div>
                                  <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                                    {(["In Progress", "Review", "Done"] as const).map(s => (
                                      <button key={s} onClick={() => {
                                        if (workflowId) { const { updateCreativeTask } = useWebsiteOpsStore.getState(); updateCreativeTask(workflowId, task.id, { status: s }); }
                                        setCreativeTasks(p => p.map(t => t.id === task.id ? { ...t, status: s } : t));
                                      }}
                                        style={{ fontSize: 10, padding: "4px 10px", borderRadius: 6, border: `1px solid ${task.status === s ? PRIMARY : BORDER}`, background: task.status === s ? PRIMARY + "15" : "transparent", color: task.status === s ? PRIMARY : MUTED, cursor: "pointer", fontWeight: task.status === s ? 700 : 400 }}>
                                        {s}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* CTA to Step 4 */}
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={goToExperimentsStep}
                        style={{ width: "100%", padding: "14px 20px", borderRadius: 12, border: "none", background: PRIMARY, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
                        <FlaskConical size={16} /> Continue to A/B Testing
                        <ArrowRight size={15} />
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ══ STEP 4: EXPERIMENTS ══ */}
              {activeStep === "experiments" && (
                <motion.div key="experiments-step" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

                    {/* Top action bar */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT }}>A/B Experiments</div>
                        <div style={{ fontSize: 11, color: MUTED, marginTop: 1 }}>{experiments.length} test{experiments.length !== 1 ? "s" : ""} · {experiments.filter(e => e.status === "Running").length} running · {experiments.filter(e => e.applied).length} applied</div>
                      </div>
                      {contentTasks.length > 0 && experiments.length === 0 && (
                        <button onClick={autoGenerateExperiments}
                          style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${BLUE}40`, background: BLUE + "0f", color: BLUE, fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                          <Zap size={12} /> Auto-generate from tasks
                        </button>
                      )}
                      <button onClick={() => setShowCreateForm(f => !f)}
                        style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${PRIMARY}40`, background: showCreateForm ? PRIMARY : PRIMARY + "0f", color: showCreateForm ? "#fff" : PRIMARY, fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                        {showCreateForm ? <X size={12} /> : <span style={{ fontSize: 15, lineHeight: 1 }}>+</span>} New Experiment
                      </button>
                    </div>

                    {/* Create experiment form */}
                    <AnimatePresence>
                      {showCreateForm && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: "hidden" }}>
                          <div style={{ background: CARD, border: `1.5px solid ${PRIMARY}25`, borderRadius: 14, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: DARK_TEXT }}>Create New Experiment</div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                              <div>
                                <label style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, display: "block", marginBottom: 4 }}>Page URL *</label>
                                <input value={createForm.page} onChange={e => setCreateForm(f => ({ ...f, page: e.target.value }))} placeholder="/pricing"
                                  style={{ width: "100%", padding: "8px 10px", border: `1.5px solid ${BORDER}`, borderRadius: 8, fontSize: 12, color: DARK_TEXT, background: "#fff", outline: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
                              </div>
                              <div>
                                <label style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, display: "block", marginBottom: 4 }}>Hypothesis</label>
                                <input value={createForm.hypothesis} onChange={e => setCreateForm(f => ({ ...f, hypothesis: e.target.value }))} placeholder="Changing X will improve Y"
                                  style={{ width: "100%", padding: "8px 10px", border: `1.5px solid ${BORDER}`, borderRadius: 8, fontSize: 12, color: DARK_TEXT, background: "#fff", outline: "none", fontFamily: "DM Sans, sans-serif", boxSizing: "border-box" }} />
                              </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                              <div>
                                <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, display: "block", marginBottom: 4 }}>VARIANT A (Control)</label>
                                <textarea value={createForm.variantA} onChange={e => setCreateForm(f => ({ ...f, variantA: e.target.value }))} rows={3}
                                  style={{ width: "100%", padding: "8px 10px", border: `1.5px solid ${BORDER}`, borderRadius: 8, fontSize: 11, color: DARK_TEXT, background: "#fff", outline: "none", resize: "none", fontFamily: "DM Sans, sans-serif", boxSizing: "border-box" }} />
                              </div>
                              <div>
                                <label style={{ fontSize: 11, fontWeight: 700, color: GREEN, display: "block", marginBottom: 4 }}>VARIANT B (AI Optimized) *</label>
                                <textarea value={createForm.variantB} onChange={e => setCreateForm(f => ({ ...f, variantB: e.target.value }))} rows={3} placeholder="Enter the optimized copy…"
                                  style={{ width: "100%", padding: "8px 10px", border: `1.5px solid ${GREEN}40`, borderRadius: 8, fontSize: 11, color: DARK_TEXT, background: GREEN + "04", outline: "none", resize: "none", fontFamily: "DM Sans, sans-serif", boxSizing: "border-box" }} />
                              </div>
                            </div>

                            <div style={{ display: "flex", gap: 16, alignItems: "flex-end", flexWrap: "wrap" }}>
                              <div>
                                <label style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, display: "block", marginBottom: 6 }}>Metric</label>
                                <div style={{ display: "flex", gap: 4 }}>
                                  {(["Conversion Rate", "Bounce Rate", "Time on Page"] as const).map(m => (
                                    <button key={m} onClick={() => setCreateForm(f => ({ ...f, metric: m }))}
                                      style={{ padding: "5px 10px", borderRadius: 7, border: `1.5px solid ${createForm.metric === m ? BLUE : BORDER}`, background: createForm.metric === m ? BLUE + "12" : "transparent", color: createForm.metric === m ? BLUE : MUTED, fontSize: 11, fontWeight: createForm.metric === m ? 700 : 400, cursor: "pointer", whiteSpace: "nowrap" }}>
                                      {m}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <label style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, display: "block", marginBottom: 6 }}>Duration</label>
                                <div style={{ display: "flex", gap: 4 }}>
                                  {([7, 14, 30] as const).map(d => (
                                    <button key={d} onClick={() => setCreateForm(f => ({ ...f, duration: d }))}
                                      style={{ padding: "5px 12px", borderRadius: 7, border: `1.5px solid ${createForm.duration === d ? PRIMARY : BORDER}`, background: createForm.duration === d ? PRIMARY + "12" : "transparent", color: createForm.duration === d ? PRIMARY : MUTED, fontSize: 11, fontWeight: createForm.duration === d ? 700 : 400, cursor: "pointer" }}>
                                      {d}d
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <button onClick={createExperiment} disabled={!createForm.page.trim() || !createForm.variantB.trim()}
                                style={{ marginLeft: "auto", padding: "9px 20px", borderRadius: 9, border: "none", background: createForm.page.trim() && createForm.variantB.trim() ? PRIMARY : BORDER, color: createForm.page.trim() && createForm.variantB.trim() ? "#fff" : MUTED, fontSize: 13, fontWeight: 800, cursor: createForm.page.trim() && createForm.variantB.trim() ? "pointer" : "default", display: "flex", alignItems: "center", gap: 6 }}>
                                <FlaskConical size={13} /> Create Experiment
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Empty state */}
                    {experiments.length === 0 && !showCreateForm && (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 200, gap: 14, background: CARD, borderRadius: 14, border: `1.5px dashed ${BORDER}` }}>
                        <div style={{ width: 52, height: 52, borderRadius: "50%", background: BLUE + "10", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FlaskConical size={24} color={BLUE} />
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>No experiments yet</div>
                          <div style={{ fontSize: 12, color: MUTED }}>Create one manually or auto-generate from your content tasks.</div>
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          {contentTasks.length > 0 && (
                            <button onClick={autoGenerateExperiments}
                              style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${BLUE}40`, background: BLUE + "0f", color: BLUE, fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                              <Zap size={12} /> Auto-generate from {contentTasks.length} tasks
                            </button>
                          )}
                          <button onClick={() => setShowCreateForm(true)}
                            style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${PRIMARY}40`, background: PRIMARY + "0f", color: PRIMARY, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                            + Create manually
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Experiment cards */}
                    {experiments.map((exp) => {
                      const statusColor = exp.status === "Running" ? GREEN : exp.status === "Completed" ? BLUE : AMBER;
                      const aVal  = exp.variantAValue ?? 2.4;
                      const bVal  = exp.variantBValue ?? 3.1;
                      const conf  = exp.confidence ?? 89;
                      const lift  = aVal > 0 ? +((bVal - aVal) / aVal * 100).toFixed(1) : 0;
                      const bWins = bVal > aVal;
                      return (
                        <motion.div key={exp.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                          style={{ background: "#fff", border: `1.5px solid ${exp.applied ? GREEN + "60" : exp.status === "Running" ? BLUE + "40" : BORDER}`, borderRadius: 14, overflow: "hidden" }}>

                          {/* Card header */}
                          <div style={{ padding: "13px 16px 10px", display: "flex", alignItems: "flex-start", gap: 10 }}>
                            <div style={{ width: 34, height: 34, borderRadius: 9, background: BLUE + "12", border: `1.5px solid ${BLUE}25`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <FlaskConical size={15} color={BLUE} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, lineHeight: 1.3 }}>{exp.name}</div>
                              <div style={{ fontSize: 11, color: MUTED, fontFamily: "monospace", marginTop: 2 }}>{exp.page} · {exp.metric} · {exp.duration} days</div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              {exp.applied && <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 5, background: GREEN + "18", color: GREEN }}>✓ Applied</span>}
                              <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 6, background: statusColor + "15", color: statusColor }}>{exp.status}</span>
                            </div>
                          </div>

                          {/* Variant A vs B */}
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}` }}>
                            <div style={{ padding: "10px 14px", borderRight: `1px solid ${BORDER}` }}>
                              <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                                <span style={{ width: 14, height: 14, borderRadius: 3, background: BORDER, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 900, color: DARK_TEXT }}>A</span>
                                CONTROL
                              </div>
                              <div style={{ fontSize: 11, color: DARK_TEXT, lineHeight: 1.5 }}>{exp.variantA}</div>
                            </div>
                            <div style={{ padding: "10px 14px", background: bWins && exp.status !== "Draft" ? GREEN + "04" : "transparent" }}>
                              <div style={{ fontSize: 10, fontWeight: 700, color: GREEN, marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                                <span style={{ width: 14, height: 14, borderRadius: 3, background: GREEN + "20", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 900, color: GREEN }}>B</span>
                                AI OPTIMIZED
                              </div>
                              <div style={{ fontSize: 11, color: DARK_TEXT, lineHeight: 1.5 }}>{exp.variantB.slice(0, 120)}{exp.variantB.length > 120 ? "…" : ""}</div>
                            </div>
                          </div>

                          {/* Results section — only when Running or Completed */}
                          {(exp.status === "Running" || exp.status === "Completed") && (
                            <div style={{ padding: "12px 16px", background: PAGE_BG }}>
                              <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>Live Results</div>

                              {/* Metric bars */}
                              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
                                {[
                                  { label: "Variant A (Control)", value: aVal, max: Math.max(aVal, bVal) * 1.2, color: MUTED },
                                  { label: "Variant B (AI)",      value: bVal, max: Math.max(aVal, bVal) * 1.2, color: GREEN },
                                ].map(bar => (
                                  <div key={bar.label}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                      <span style={{ fontSize: 11, color: DARK_TEXT, fontWeight: 600 }}>{bar.label}</span>
                                      <span style={{ fontSize: 12, fontWeight: 800, color: bar.color }}>{bar.value}%</span>
                                    </div>
                                    <div style={{ height: 8, background: BORDER, borderRadius: 4, overflow: "hidden" }}>
                                      <motion.div initial={{ width: 0 }} animate={{ width: `${(bar.value / bar.max) * 100}%` }} transition={{ duration: 0.7, ease: "easeOut" }}
                                        style={{ height: "100%", background: bar.color, borderRadius: 4 }} />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Confidence + lift row */}
                              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                                <div style={{ flex: 1, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 9, padding: "8px 12px" }}>
                                  <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>CONFIDENCE</div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                                    <div style={{ flex: 1, height: 6, background: BORDER, borderRadius: 3 }}>
                                      <motion.div initial={{ width: 0 }} animate={{ width: `${conf}%` }} transition={{ duration: 0.8 }}
                                        style={{ height: "100%", background: conf >= 95 ? GREEN : conf >= 80 ? AMBER : RED, borderRadius: 3 }} />
                                    </div>
                                    <span style={{ fontSize: 13, fontWeight: 900, color: conf >= 95 ? GREEN : conf >= 80 ? AMBER : RED }}>{conf}%</span>
                                  </div>
                                </div>
                                <div style={{ background: "#fff", border: `1px solid ${bWins ? GREEN + "40" : RED + "30"}`, borderRadius: 9, padding: "8px 12px", textAlign: "center" }}>
                                  <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>LIFT</div>
                                  <div style={{ fontSize: 16, fontWeight: 900, color: bWins ? GREEN : RED, marginTop: 2 }}>{bWins ? "+" : ""}{lift}%</div>
                                </div>
                                <div style={{ background: "#fff", border: `1px solid ${BLUE}30`, borderRadius: 9, padding: "8px 12px", textAlign: "center" }}>
                                  <div style={{ fontSize: 10, color: MUTED, fontWeight: 600 }}>WINNER</div>
                                  <div style={{ fontSize: 14, fontWeight: 900, color: bWins ? GREEN : MUTED, marginTop: 2, display: "flex", alignItems: "center", gap: 3 }}>
                                    {bWins ? <><Trophy size={12} color={GREEN} /> B</> : "—"}
                                  </div>
                                </div>
                              </div>

                              {/* Apply / Applied */}
                              {!exp.applied && bWins && (
                                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => applyWinner(exp.id)}
                                  style={{ width: "100%", padding: "10px", borderRadius: 9, border: "none", background: GREEN, color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                                  <CheckCircle2 size={14} /> Apply Winner (Variant B) → Deploy
                                </motion.button>
                              )}
                              {exp.applied && (
                                <div style={{ padding: "9px 12px", background: GREEN + "12", border: `1px solid ${GREEN}30`, borderRadius: 9, display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: GREEN, fontWeight: 700 }}>
                                  <CheckCircle2 size={14} /> Variant B applied — changes pushed to production
                                </div>
                              )}
                            </div>
                          )}

                          {/* Draft actions */}
                          {exp.status === "Draft" && (
                            <div style={{ padding: "10px 16px", display: "flex", alignItems: "center", gap: 8 }}>
                              <div style={{ flex: 1, fontSize: 11, color: MUTED }}>Ready to launch · {exp.duration}-day test · tracking {exp.metric}</div>
                              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} onClick={() => launchExperiment(exp.id)}
                                style={{ padding: "7px 18px", borderRadius: 8, border: "none", background: GREEN, color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                                <Play size={11} /> Launch Experiment
                              </motion.button>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}

                    {/* CTA to Step 5 */}
                    {experiments.length > 0 && (
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => { setActiveStep("funnel"); if (!funnelData) generateFunnelProjection(); }}
                        style={{ width: "100%", padding: "14px 20px", borderRadius: 12, border: "none", background: PRIMARY, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>
                        <BarChart2 size={16} /> View Lead Impact & Funnel
                        <ArrowRight size={15} />
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ══ STEP 5: FUNNEL / LEAD IMPACT ══ */}
              {activeStep === "funnel" && (
                <motion.div key="funnel-step" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                  {generatingFunnel && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16 }}>
                      <Loader2 size={32} color={PRIMARY} style={{ animation: "spin 0.8s linear infinite" }} />
                      <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>Generating funnel projection…</div>
                    </div>
                  )}
                  {!generatingFunnel && funnelData && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                      {/* KPI row */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                        {[
                          { label: "Conversion Lift", value: `+${funnelData.conversionLift}%`, icon: TrendingUp, color: GREEN },
                          { label: "Revenue Impact",  value: funnelData.revenueImpact,         icon: Target,    color: BLUE },
                          { label: "Experiments Run", value: String(experiments.length),       icon: FlaskConical, color: AMBER },
                        ].map(kpi => (
                          <div key={kpi.label} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px", textAlign: "center" }}>
                            <div style={{ width: 36, height: 36, borderRadius: 9, background: kpi.color + "15", border: `1.5px solid ${kpi.color}30`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px" }}>
                              <kpi.icon size={16} color={kpi.color} />
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 900, color: kpi.color, lineHeight: 1 }}>{kpi.value}</div>
                            <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>{kpi.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Funnel before/after */}
                      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "16px 18px" }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: DARK_TEXT, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                          <Users size={14} color={PRIMARY} /> Funnel Comparison
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                          {(["before", "after"] as const).map(side => (
                            <div key={side}>
                              <div style={{ fontSize: 10, fontWeight: 800, color: side === "before" ? RED : GREEN, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                                {side === "before" ? "Before Optimization" : "After Optimization"}
                              </div>
                              {funnelData[side].map((stage, i) => {
                                const width = Math.max(15, stage.pct ?? 0);
                                return (
                                  <div key={i} style={{ marginBottom: 8 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                                      <span style={{ fontSize: 11, color: DARK_TEXT, fontWeight: 600 }}>{stage.label}</span>
                                      <span style={{ fontSize: 11, color: MUTED }}>{stage.value.toLocaleString()}</span>
                                    </div>
                                    <div style={{ height: 8, background: BORDER, borderRadius: 4, overflow: "hidden" }}>
                                      <div style={{ width: `${width}%`, height: "100%", background: side === "before" ? RED + "80" : GREEN, borderRadius: 4, transition: "width 0.5s ease" }} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Insight cards */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        {[
                          { title: "Demo Page Lift", value: "+47.5%", note: "Demo requests increased from 590 → 870/mo", color: GREEN },
                          { title: "SQL Growth",     value: "+75.3%", note: "Sales-qualified leads: 89 → 156/mo",         color: BLUE },
                        ].map(c => (
                          <div key={c.title} style={{ background: c.color + "08", border: `1px solid ${c.color}25`, borderRadius: 12, padding: "12px 14px" }}>
                            <div style={{ fontSize: 18, fontWeight: 900, color: c.color }}>{c.value}</div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginTop: 2 }}>{c.title}</div>
                            <div style={{ fontSize: 11, color: MUTED, marginTop: 3, lineHeight: 1.4 }}>{c.note}</div>
                          </div>
                        ))}
                      </div>

                      {/* External links */}
                      <div style={{ display: "flex", gap: 10 }}>
                        <a href="/lead-ops?view=website-funnel" target="_blank" style={{ flex: 1, padding: "10px 14px", background: PRIMARY + "10", border: `1px solid ${PRIMARY}25`, borderRadius: 10, display: "flex", alignItems: "center", gap: 7, textDecoration: "none", color: PRIMARY, fontSize: 12, fontWeight: 700 }}>
                          <Users size={13} /> View Full Funnel in Lead Ops <ExternalLink size={11} />
                        </a>
                        <a href="/analytics?tab=website-report" target="_blank" style={{ flex: 1, padding: "10px 14px", background: BLUE + "0a", border: `1px solid ${BLUE}20`, borderRadius: 10, display: "flex", alignItems: "center", gap: 7, textDecoration: "none", color: BLUE, fontSize: 12, fontWeight: 700 }}>
                          <BarChart2 size={13} /> Analytics Report <ExternalLink size={11} />
                        </a>
                      </div>
                    </div>
                  )}
                  {!generatingFunnel && !funnelData && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16 }}>
                      <div style={{ width: 64, height: 64, borderRadius: "50%", background: PRIMARY + "10", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <BarChart2 size={28} color={PRIMARY} />
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: DARK_TEXT, marginBottom: 6 }}>Generate Funnel Projection</div>
                        <div style={{ fontSize: 12, color: MUTED, maxWidth: 360 }}>See how your optimizations translate to lead volume and revenue impact across the full funnel.</div>
                      </div>
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={generateFunnelProjection}
                        style={{ padding: "12px 28px", borderRadius: 10, border: "none", background: PRIMARY, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                        <Trophy size={15} /> Generate Projection
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Footer */}
          <div style={{ padding: "12px 26px", borderTop: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, background: CARD }}>
            <button onClick={() => {
              if (activeStep === "funnel") setActiveStep("experiments");
              else if (activeStep === "experiments") setActiveStep("content");
              else if (activeStep === "content") setActiveStep("seo");
              else if (activeStep === "seo") setActiveStep("scan");
              else { abortRef.current?.abort(); setScanPhase("input"); }
            }}
              style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${BORDER}`, background: "transparent", fontSize: 12, fontWeight: 600, color: MUTED, cursor: "pointer" }}>
              {activeStep === "funnel" ? "← A/B Testing" : activeStep === "experiments" ? "← Content & Creative" : activeStep === "content" ? "← SEO Opportunities" : activeStep === "seo" ? "← Health Scan" : scanPhase === "running" ? "Cancel" : scanPhase === "done" ? "← New Audit" : ""}
            </button>
            {activeStep === "scan" && scanPhase === "done" && (
              <div style={{ fontSize: 12, color: MUTED, display: "flex", alignItems: "center", gap: 4 }}>
                <CheckCircle2 size={13} color={GREEN} /> 4 skills complete
              </div>
            )}
            {activeStep === "seo" && seoData && (
              <div style={{ fontSize: 12, color: MUTED }}>
                {(seoData.categories ?? []).reduce((s: number, c: any) => s + c.items.filter((i: any) => i.completed).length, 0)} / {(seoData.categories ?? []).reduce((s: number, c: any) => s + c.items.length, 0)} completed
              </div>
            )}
            {activeStep === "content" && contentTasks.length > 0 && (
              <div style={{ fontSize: 12, color: MUTED }}>
                {contentTasks.filter(t => t.status === "Approved").length}/{contentTasks.length} approved · {creativeTasks.filter(t => t.status === "Done").length}/{creativeTasks.length} creatives done
              </div>
            )}
            {activeStep === "experiments" && (
              <div style={{ fontSize: 12, color: MUTED }}>
                {experiments.filter(e => e.status === "Running").length} running · {experiments.filter(e => e.status === "Completed").length} completed
              </div>
            )}
            {activeStep === "funnel" && funnelData && (
              <div style={{ fontSize: 12, color: GREEN, display: "flex", alignItems: "center", gap: 4, fontWeight: 700 }}>
                <TrendingUp size={13} /> +{funnelData.conversionLift}% conversion lift
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
