"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, TrendingUp, Globe, Shield, DollarSign,
  ArrowUp, ArrowDown, Minus, AlertCircle, CheckCircle,
  Download, FileText, BarChart2, Plus, Eye, X, Sparkles,
  BookOpen, List, ClipboardList,
} from "lucide-react";
import { PagesSubView } from "@/components/seo/PagesSubView";
import { AuditsSubView } from "@/components/seo/AuditsSubView";
import { RecipesGrid } from "@/components/seo/RecipesGrid";
import { CompoundingSubView } from "@/components/seo/CompoundingSubView";
import { useSeoRecipesStore } from "@/lib/seo-recipes-store";
import { AeoScannerPanel } from "@/components/aeo-scan/AeoScannerPanel";
import { PageHeader } from "@/components/shared/PageHeader";
import { SEO_CHIPS } from "@/lib/demo-chips";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { WebsiteAuditModal } from "@/components/website-audit/WebsiteAuditModal";
import { useWebsiteOpsStore, WebsiteAuditWorkflow } from "@/lib/website-ops-store";

// ─── Design Tokens ────────────────────────────────────────────────────────────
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

// ─── Toast ────────────────────────────────────────────────────────────────────
type Toast = { id: number; message: string; type: "success" | "error" | "info" };

function ToastContainer({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 60 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium"
            style={{
              background: t.type === "success" ? GREEN : t.type === "error" ? RED : BLUE,
              color: "#fff",
              minWidth: 280,
            }}
          >
            {t.type === "success" && <CheckCircle size={15} />}
            {t.type === "error" && <AlertCircle size={15} />}
            {t.type === "info" && <FileText size={15} />}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const addToast = (message: string, type: Toast["type"] = "success") => {
    const id = ++counter.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };
  return { toasts, addToast };
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  label, value, sub, icon: Icon, color, badge,
}: {
  label: string; value: string; sub: string; icon: React.ElementType; color: string; badge?: React.ReactNode;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.025 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="rounded-xl p-4 flex flex-col gap-2"
      style={{ background: CARD, border: `1px solid ${BORDER}` }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: MUTED }}>{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={15} style={{ color }} />
        </div>
      </div>
      <span className="text-2xl font-bold" style={{ color: DARK_TEXT }}>{value}</span>
      <div className="flex items-center gap-2">
        <span className="text-xs" style={{ color: MUTED }}>{sub}</span>
        {badge}
      </div>
    </motion.div>
  );
}

// ─── Keyword Rankings Table ───────────────────────────────────────────────────
const KEYWORDS = [
  { kw: "agentic AI platform",       pos: 8,  vol: 2400, diff: 72, change: 3,   url: "/solutions" },
  { kw: "AI marketing automation",   pos: 14, vol: 5200, diff: 68, change: 2,   url: "/blog/ai-marketing" },
  { kw: "Lyzr AI",                   pos: 2,  vol: 890,  diff: 42, change: 0,   url: "/" },
  { kw: "autonomous AI agents",      pos: 11, vol: 3100, diff: 75, change: 4,   url: "/platform" },
  { kw: "AI for BFSI",               pos: 19, vol: 1400, diff: 58, change: 6,   url: "/solutions/bfsi" },
  { kw: "enterprise AI agent",       pos: 23, vol: 4800, diff: 80, change: -2,  url: "/enterprise" },
  { kw: "marketing AI platform",     pos: 31, vol: 6200, diff: 76, change: 0,   url: "/marketing" },
  { kw: "AI workflow automation",    pos: 17, vol: 2900, diff: 65, change: 8,   url: "/workflows" },
  { kw: "agentic AI for marketing",  pos: 12, vol: 1800, diff: 62, change: 5,   url: "/marketing-ai" },
  { kw: "Lyzr vs ChatGPT",           pos: 6,  vol: 720,  diff: 45, change: 12,  url: "/compare" },
];

function KeywordsTable() {
  return (
    <div className="rounded-xl overflow-hidden mt-4" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <div className="px-5 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
        <h3 className="font-semibold" style={{ color: DARK_TEXT }}>Keyword Rankings</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: PAGE_BG }}>
              {["Keyword", "Position", "Volume/mo", "Difficulty", "Change", "URL"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold" style={{ color: MUTED }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {KEYWORDS.map((row, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${BORDER}` }} className="hover:bg-amber-50/30 transition-colors">
                <td className="px-4 py-3 font-medium" style={{ color: DARK_TEXT }}>{row.kw}</td>
                <td className="px-4 py-3">
                  <span
                    className="font-bold text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: row.pos <= 10 ? `${GREEN}18` : row.pos <= 20 ? `${AMBER}18` : `${MUTED}18`,
                      color: row.pos <= 10 ? GREEN : row.pos <= 20 ? AMBER : MUTED,
                    }}
                  >
                    #{row.pos}
                  </span>
                </td>
                <td className="px-4 py-3" style={{ color: DARK_TEXT }}>{row.vol.toLocaleString()}</td>
                <td className="px-4 py-3" style={{ color: MUTED }}>{row.diff}</td>
                <td className="px-4 py-3">
                  {row.change > 0 ? (
                    <span className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: GREEN }}>
                      <ArrowUp size={12} />↑{row.change}
                    </span>
                  ) : row.change < 0 ? (
                    <span className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: RED }}>
                      <ArrowDown size={12} />↓{Math.abs(row.change)}
                    </span>
                  ) : (
                    <span className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: MUTED }}>
                      <Minus size={12} /> —
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: BLUE }}>{row.url}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Content Gaps ─────────────────────────────────────────────────────────────
const GAPS = [
  { topic: "Agentic AI for Banks", vol: 3200, diff: 55, coverage: "No current content", action: "Create Brief" },
  { topic: "AI Marketing Automation ROI Guide", vol: 2800, diff: 60, coverage: "Partial coverage", action: "Expand Content" },
  { topic: "Enterprise AI Agent Comparison", vol: 4100, diff: 70, coverage: "Competitors ranking", action: "Compete" },
  { topic: "Lyzr AI vs HubSpot AI", vol: 1200, diff: 48, coverage: "No current content", action: "Create Brief" },
  { topic: "BFSI AI Compliance Guide", vol: 1800, diff: 52, coverage: "No current content", action: "Create Brief" },
];

function ContentGaps({ addToast }: { addToast: (msg: string, type?: Toast["type"]) => void }) {
  return (
    <div className="rounded-xl p-5 mt-4" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <div className="flex items-center gap-3 mb-4">
        <h3 className="font-semibold" style={{ color: DARK_TEXT }}>AI-Identified Content Gaps</h3>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: `${PRIMARY}18`, color: PRIMARY }}>
          Lyzr AI
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {GAPS.map((gap, i) => (
          <div key={i} className="p-4 rounded-xl flex flex-col gap-2" style={{ background: PAGE_BG, border: `1px solid ${BORDER}` }}>
            <p className="text-sm font-semibold" style={{ color: DARK_TEXT }}>{gap.topic}</p>
            <div className="flex items-center gap-3 text-xs" style={{ color: MUTED }}>
              <span>{gap.vol.toLocaleString()} searches/mo</span>
              <span>·</span>
              <span>Difficulty {gap.diff}</span>
            </div>
            <p className="text-xs" style={{ color: MUTED }}>{gap.coverage}</p>
            <button
              onClick={() => addToast("Content brief created and added to Content Operations queue.", "success")}
              className="self-start px-3 py-1.5 rounded-lg text-xs font-semibold mt-1"
              style={{ background: PRIMARY, color: "#fff" }}
            >
              {gap.action}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Sub-tab: Keywords Chart ──────────────────────────────────────────────────
const KW_CHART_DATA = KEYWORDS.map((k) => ({
  name: k.kw.split(" ").slice(0, 2).join(" "),
  vol: k.vol,
}));

function KeywordsSubTab() {
  return (
    <div className="mt-4">
      <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <h3 className="font-semibold mb-4" style={{ color: DARK_TEXT }}>Top Keywords by Volume</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={KW_CHART_DATA} margin={{ top: 4, right: 8, left: 0, bottom: 48 }}>
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: MUTED }} angle={-30} textAnchor="end" interval={0} />
            <YAxis tick={{ fontSize: 10, fill: MUTED }} />
            <Tooltip
              contentStyle={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(v: any) => [v.toLocaleString(), "Volume/mo"]}
            />
            <Bar dataKey="vol" radius={[4, 4, 0, 0]}>
              {KW_CHART_DATA.map((_, i) => (
                <Cell key={i} fill={PRIMARY} opacity={0.7 + (i % 3) * 0.1} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── Sub-tab: Content Performance ────────────────────────────────────────────
const CONTENT_PAGES = [
  { page: "/solutions/agentic-ai",   traffic: 4200, conversions: 38, avgPos: 6.2,  wc: 2800 },
  { page: "/blog/ai-marketing",      traffic: 3100, conversions: 22, avgPos: 14.1, wc: 1950 },
  { page: "/platform",               traffic: 2800, conversions: 31, avgPos: 8.4,  wc: 3200 },
  { page: "/marketing-ai",           traffic: 1900, conversions: 15, avgPos: 12.3, wc: 1600 },
  { page: "/solutions/bfsi",         traffic: 1400, conversions: 19, avgPos: 18.7, wc: 2100 },
  { page: "/enterprise",             traffic: 1100, conversions: 12, avgPos: 23.4, wc: 2400 },
];

function ContentSubTab({ addToast }: { addToast: (msg: string, type?: Toast["type"]) => void }) {
  return (
    <div className="mt-4 rounded-xl overflow-hidden" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
      <div className="px-5 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
        <h3 className="font-semibold" style={{ color: DARK_TEXT }}>Content Performance</h3>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: PAGE_BG }}>
            {["Page", "Organic Traffic", "Conversions", "Avg Position", "Word Count", "Action"].map((h) => (
              <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold" style={{ color: MUTED }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CONTENT_PAGES.map((row, i) => (
            <tr key={i} style={{ borderTop: `1px solid ${BORDER}` }} className="hover:bg-amber-50/30 transition-colors">
              <td className="px-4 py-3 text-xs font-medium" style={{ color: BLUE }}>{row.page}</td>
              <td className="px-4 py-3 font-semibold" style={{ color: DARK_TEXT }}>{row.traffic.toLocaleString()}</td>
              <td className="px-4 py-3" style={{ color: GREEN }}>{row.conversions}</td>
              <td className="px-4 py-3" style={{ color: row.avgPos <= 10 ? GREEN : row.avgPos <= 20 ? AMBER : MUTED }}>#{row.avgPos}</td>
              <td className="px-4 py-3" style={{ color: MUTED }}>{row.wc.toLocaleString()}</td>
              <td className="px-4 py-3">
                <button
                  onClick={() => addToast("Content optimization queued for " + row.page, "info")}
                  className="px-3 py-1 rounded-lg text-xs font-semibold"
                  style={{ background: `${PRIMARY}15`, color: PRIMARY, border: `1px solid ${PRIMARY}30` }}
                >
                  Optimize
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Sub-tab: Technical ───────────────────────────────────────────────────────
function TechnicalSubTab() {
  const vitals = [
    { name: "LCP", value: "3.8s",  label: "Largest Contentful Paint", threshold: "Should be <2.5s", color: RED },
    { name: "FID", value: "18ms",  label: "First Input Delay",         threshold: "Good <100ms",    color: GREEN },
    { name: "CLS", value: "0.08",  label: "Cumulative Layout Shift",   threshold: "Good <0.1",      color: GREEN },
  ];

  return (
    <div className="mt-4 space-y-4">
      <div className="grid grid-cols-3 gap-4">
        {vitals.map((v, i) => (
          <div key={i} className="rounded-xl p-4" style={{ background: CARD, border: `1px solid ${v.color}50` }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold" style={{ color: MUTED }}>{v.name}</span>
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ background: `${v.color}15`, color: v.color }}
              >
                {v.color === GREEN ? "Good" : "Poor"}
              </span>
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: v.color }}>{v.value}</p>
            <p className="text-xs font-medium" style={{ color: DARK_TEXT }}>{v.label}</p>
            <p className="text-xs mt-0.5" style={{ color: MUTED }}>{v.threshold}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold" style={{ color: DARK_TEXT }}>Site Health</h3>
          <span className="text-lg font-bold" style={{ color: AMBER }}>84/100</span>
        </div>
        <div className="h-3 rounded-full overflow-hidden" style={{ background: BORDER }}>
          <div className="h-full rounded-full" style={{ width: "84%", background: AMBER }} />
        </div>
        <p className="text-xs mt-2" style={{ color: MUTED }}>Resolve HIGH issues to push above 90</p>
      </div>
    </div>
  );
}

// ─── Audit Workflow card grid (from website-ops) ──────────────────────────────
function AuditWorkflowGrid({
  workflows, onOpen, onDelete,
}: {
  workflows: WebsiteAuditWorkflow[];
  onOpen: (wf: WebsiteAuditWorkflow) => void;
  onDelete: (id: string) => void;
}) {
  if (workflows.length === 0) return null;
  return (
    <div className="rounded-xl mt-4" style={{ background: CARD, border: `1px solid ${BORDER}`, padding: 20 }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 600, color: DARK_TEXT, margin: 0 }}>My SEO Audit Workflows</h2>
          <p style={{ fontSize: 11, color: MUTED, margin: "3px 0 0" }}>
            {workflows.length} workflow{workflows.length === 1 ? "" : "s"} created · click View to reopen
          </p>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
        {workflows.map((wf) => {
          const stepsDone = wf.completedSteps.length;
          const totalSteps = 5;
          const pct = Math.round((stepsDone / totalSteps) * 100);
          const isComplete = stepsDone >= totalSteps;
          const scoreColor = wf.totalScore !== null
            ? (wf.totalScore >= 64 ? GREEN : wf.totalScore >= 48 ? AMBER : RED)
            : MUTED;
          return (
            <div key={wf.id} style={{
              background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12,
              padding: 14, display: "flex", flexDirection: "column", gap: 12,
            }}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{wf.siteUrl}</p>
                  <p style={{ fontSize: 11, color: MUTED, margin: "3px 0 0" }}>
                    {wf.totalScore !== null ? `Score ${wf.totalScore}/80` : "Awaiting scan"}
                    {wf.grade ? ` · Grade ${wf.grade}` : ""}
                  </p>
                </div>
                {wf.grade && (
                  <div style={{
                    padding: "3px 8px", borderRadius: 6, background: `${scoreColor}15`,
                    color: scoreColor, fontSize: 11, fontWeight: 800, flexShrink: 0,
                  }}>{wf.grade}</div>
                )}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 10, fontWeight: 600, marginBottom: 4 }}>
                  <span style={{ color: MUTED }}>{stepsDone}/{totalSteps} stages done</span>
                  <span style={{ color: isComplete ? GREEN : PRIMARY }}>{pct}%</span>
                </div>
                <div style={{ height: 4, background: BORDER, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: isComplete ? GREEN : PRIMARY, borderRadius: 2, transition: "width 0.3s" }} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => onOpen(wf)}
                  style={{
                    flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    padding: "8px 12px", borderRadius: 9, border: "none",
                    background: PRIMARY, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
                  }}>
                  <Eye size={12} /> View Workflow
                </button>
                <button onClick={() => onDelete(wf.id)}
                  style={{
                    padding: "8px 10px", borderRadius: 9, border: `1px solid ${BORDER}`,
                    background: "white", color: MUTED, cursor: "pointer", display: "flex", alignItems: "center",
                  }}>
                  <X size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Coming Soon Placeholder ──────────────────────────────────────────────────
function ComingSoon({ title, description, icon: Icon }: { title: string; description: string; icon: React.ElementType }) {
  return (
    <div className="rounded-xl p-12 flex flex-col items-center gap-4 text-center mt-4" style={{ background: CARD, border: `1px dashed ${BORDER}` }}>
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: `${PRIMARY}12` }}>
        <Icon size={28} style={{ color: PRIMARY }} />
      </div>
      <div>
        <h2 className="text-lg font-bold" style={{ color: DARK_TEXT }}>{title}</h2>
        <p className="text-sm mt-1 max-w-md" style={{ color: MUTED }}>{description}</p>
      </div>
      <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: `${AMBER}18`, color: AMBER }}>
        Coming soon
      </span>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ROOT PAGE
// ══════════════════════════════════════════════════════════════════════════════
type TopTab = "SEO" | "AEO" | "GEO";

export default function SEOPage() {
  const { toasts, addToast } = useToast();
  const [topTab, setTopTab] = useState<TopTab>("SEO");
  const [seoSubTab, setSeoSubTab] = useState<"pages" | "audits" | "recipes" | "compounding">("pages");
  const { openRunDialog, recipes } = useSeoRecipesStore();

  const { workflows, deleteWorkflow, setActiveWorkflow, loadFromDB, hydrated } = useWebsiteOpsStore();
  useEffect(() => { if (!hydrated) loadFromDB(); }, [hydrated, loadFromDB]);

  const [showAuditModal, setShowAuditModal] = useState(false);
  const [resumeWorkflow, setResumeWorkflow] = useState<WebsiteAuditWorkflow | undefined>(undefined);

  const handleExportReport = () => {
    const csv = [
      "Keyword,Position,Volume/mo,Difficulty,Change,URL",
      ...KEYWORDS.map((k) => `"${k.kw}",${k.pos},${k.vol},${k.diff},${k.change},${k.url}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lyzr-seo-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    addToast("SEO report exported as CSV.", "success");
  };

  const subTabs = [
    { id: "keywords" as const,  label: "Keywords",  icon: Search },
    { id: "content" as const,   label: "Content",   icon: FileText },
    { id: "technical" as const, label: "Technical", icon: Shield },
  ];

  const topTabs: { id: TopTab; label: string; sub: string }[] = [
    { id: "SEO", label: "SEO", sub: "Search engines" },
    { id: "AEO", label: "AEO", sub: "Answer engines" },
    { id: "GEO", label: "GEO", sub: "Generative engines" },
  ];

  return (
    <div className="min-h-full" style={{ background: PAGE_BG }}>
      <ToastContainer toasts={toasts} />

      <div className="px-8 pt-8 pb-2">
        <PageHeader
          icon={<Search size={20} />}
          title="SEO · AEO · GEO"
          description="Optimize for search engines, answer engines, and generative AI engines."
          chips={SEO_CHIPS}
          primaryCta={topTab === "SEO" ? {
            label: "Run New Audit",
            icon: <Plus size={14} />,
            onClick: () => { openRunDialog(recipes.find((r) => r.id === 1)!); },
          } : undefined}
        />

        {/* Top Tab Strip */}
        <div className="flex items-center gap-2 mt-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
          {topTabs.map((tt) => {
            const active = topTab === tt.id;
            return (
              <button
                key={tt.id}
                onClick={() => setTopTab(tt.id)}
                className="relative flex flex-col items-start px-5 py-3 transition-colors"
                style={{ color: active ? PRIMARY : MUTED }}
              >
                <span className="text-sm font-bold tracking-wide">{tt.label}</span>
                <span className="text-[10px] font-medium" style={{ color: MUTED }}>{tt.sub}</span>
                {active && (
                  <motion.div
                    layoutId="seo-top-tab"
                    className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ background: PRIMARY }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={topTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
        >
          {topTab === "SEO" && (
            <>
              {/* KPI Stats */}
              <div className="px-8 pt-4">
                <div className="grid grid-cols-5 gap-4">
                  <StatCard label="Organic Traffic"   value="28,400/mo" sub="↑18% MoM"             icon={TrendingUp}  color={GREEN} />
                  <StatCard label="Keywords Ranking"  value="847"        sub="+42 this month"        icon={Search}      color={BLUE} />
                  <StatCard label="Top 10 Keywords"   value="124"        sub="out of 847 tracked"    icon={BarChart2}   color={PRIMARY} />
                  <StatCard
                    label="Domain Authority" value="52" sub="Score out of 100"
                    icon={Globe} color={AMBER}
                    badge={
                      <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full" style={{ background: `${GREEN}18`, color: GREEN }}>
                        Good
                      </span>
                    }
                  />
                  <StatCard label="Pipeline from SEO" value="$890K"     sub="↑22% QoQ"              icon={DollarSign}  color={GREEN} />
                </div>
              </div>

              {/* Audit Workflows from Website Ops */}
              <div className="px-8">
                <AuditWorkflowGrid
                  workflows={workflows}
                  onOpen={(wf) => { setResumeWorkflow(wf); setActiveWorkflow(wf.id); setShowAuditModal(true); }}
                  onDelete={(id) => deleteWorkflow(id)}
                />
              </div>

              {/* Pages / Audits / Recipes / Compounding sub-tabs */}
              <div className="px-8 pb-8 pt-4">
                {/* Sub-tab strip */}
                <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${BORDER}`, marginBottom: 0 }}>
                  {[
                    { id: "pages" as const,       label: "Pages",       icon: List,          count: 40   },
                    { id: "audits" as const,       label: "Audits",      icon: ClipboardList, count: null },
                    { id: "recipes" as const,      label: "Recipes",     icon: BookOpen,      count: 17   },
                    { id: "compounding" as const,  label: "Compounding", icon: TrendingUp,    count: null },
                  ].map((st) => {
                    const active = seoSubTab === st.id;
                    return (
                      <button
                        key={st.id}
                        onClick={() => setSeoSubTab(st.id)}
                        className="flex items-center gap-2 px-5 py-3 text-sm font-medium relative transition-colors"
                        style={{ color: active ? PRIMARY : MUTED }}
                      >
                        <st.icon size={14} />
                        {st.label}
                        {st.count !== null && (
                          <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 5px", borderRadius: 999, background: active ? `${PRIMARY}15` : `${MUTED}15`, color: active ? PRIMARY : MUTED }}>
                            {st.count}
                          </span>
                        )}
                        {active && (
                          <motion.div
                            layoutId="seo-recipe-subtab"
                            className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                            style={{ background: PRIMARY }}
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          />
                        )}
                      </button>
                    );
                  })}
                  <div style={{ flex: 1 }} />
                  <button
                    onClick={handleExportReport}
                    style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", margin: "4px 0", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY, cursor: "pointer", fontSize: 12, fontWeight: 600 }}
                  >
                    <Download size={12} /> Export CSV
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={seoSubTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    {seoSubTab === "pages"       && <PagesSubView />}
                    {seoSubTab === "audits"      && <AuditsSubView />}
                    {seoSubTab === "recipes"     && <RecipesGrid />}
                    {seoSubTab === "compounding" && <CompoundingSubView />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </>
          )}

          {topTab === "AEO" && (
            <div className="px-8 pb-8 pt-4">
              <AeoScannerPanel />
            </div>
          )}

          {topTab === "GEO" && (
            <div className="px-8 pb-8">
              <ComingSoon
                title="Generative Engine Optimization"
                description="Track and influence how ChatGPT, Claude, and Gemini cite, quote, and rank Lyzr in generative responses. Coming soon."
                icon={Sparkles}
              />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Audit Modal */}
      <AnimatePresence>
        {showAuditModal && <WebsiteAuditModal onClose={() => setShowAuditModal(false)} resumeWorkflow={resumeWorkflow} />}
      </AnimatePresence>

      {/* SeoLiveWorkspace is mounted globally in app/layout.tsx so background
          widgets remain visible after navigation. */}
    </div>
  );
}
