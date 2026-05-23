"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, AlertCircle, FileText, BookOpen, BellRing, Tag, X, ExternalLink } from "lucide-react";
import { useCompetitorIntelStore, type CompetitorSignal, type SignalType, type ImpactLevel } from "@/lib/competitor-intel-store";
import { useCanvasStore } from "@/lib/canvas-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";
const PURPLE    = "#7c3aed";
const BLUE      = "#2563eb";

const IMPACT_COLOR: Record<ImpactLevel, string> = {
  Low: MUTED, Medium: AMBER, High: RED, Critical: PURPLE,
};

const SIGNAL_LABELS: Record<SignalType, string> = {
  "blog-post": "Blog Post",
  "product-launch": "Product Launch",
  "pricing-change": "Pricing Change",
  "exec-announcement": "Exec Hire",
  "funding": "Funding",
  "customer-win": "Customer Win",
  "conference-talk": "Conference",
  "linkedin-post": "LinkedIn",
  "g2-review": "G2 Review",
  "press-mention": "Press",
};

const SIGNAL_TYPE_OPTIONS: Array<{ value: SignalType | "all"; label: string }> = [
  { value: "all", label: "All Types" },
  { value: "blog-post", label: "Blog Posts" },
  { value: "product-launch", label: "Launches" },
  { value: "pricing-change", label: "Pricing" },
  { value: "funding", label: "Funding" },
  { value: "customer-win", label: "Customer Wins" },
  { value: "linkedin-post", label: "LinkedIn" },
  { value: "g2-review", label: "G2 Reviews" },
  { value: "press-mention", label: "Press" },
];

const IMPACT_OPTIONS: Array<{ value: ImpactLevel | "all"; label: string }> = [
  { value: "all", label: "All Impact" },
  { value: "Critical", label: "Critical" },
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
  { value: "Low", label: "Low" },
];

function timeAgo(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function CompetitorLogo({ domain, name }: { domain: string; name: string }) {
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <div style={{ width: 28, height: 28, borderRadius: 6, background: `${PRIMARY}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: PRIMARY, flexShrink: 0 }}>
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={`https://logo.clearbit.com/${domain}`}
      alt={name}
      onError={() => setErr(true)}
      style={{ width: 28, height: 28, borderRadius: 6, objectFit: "contain", background: "white", border: `1px solid ${BORDER}`, flexShrink: 0 }}
    />
  );
}

function SignalCard({ signal }: { signal: CompetitorSignal }) {
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const impactColor = IMPACT_COLOR[signal.impactLevel];
  const createDocument = useCanvasStore((s) => s.createDocument);

  const toast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 2200); };

  if (dismissed) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1, boxShadow: "0 4px 16px rgba(0,0,0,0.07)" }}
      style={{ background: CARD, border: `1px solid ${signal.isNew ? `${impactColor}40` : BORDER}`, borderRadius: 12, overflow: "hidden" }}
    >
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <CompetitorLogo domain={signal.competitorDomain} name={signal.competitor} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY }}>{signal.competitor}</span>
              <span style={{ fontSize: 10, padding: "1px 7px", borderRadius: 999, background: `${BLUE}15`, color: BLUE, fontWeight: 600 }}>
                {SIGNAL_LABELS[signal.signalType]}
              </span>
              <span style={{ fontSize: 10, padding: "1px 7px", borderRadius: 999, background: `${impactColor}15`, color: impactColor, fontWeight: 700 }}>
                {signal.impactLevel}
              </span>
              {signal.isNew && (
                <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 999, background: `${GREEN}15`, color: GREEN, fontWeight: 800 }}>NEW</span>
              )}
              <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>{timeAgo(signal.timestamp)}</span>
            </div>
            <p style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: "0 0 4px", lineHeight: 1.3 }}>{signal.headline}</p>
            <p style={{ fontSize: 11.5, color: MUTED, margin: 0, lineHeight: 1.5 }}>{signal.summary}</p>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ overflow: "hidden" }}
            >
              <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 8, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <AlertCircle size={11} style={{ color: impactColor }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Suggested Action</span>
                </div>
                <p style={{ fontSize: 12, color: DARK_TEXT, margin: 0, lineHeight: 1.5 }}>{signal.suggestedAction}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {actionToast && (
          <div style={{ marginTop: 8, padding: "5px 10px", borderRadius: 6, background: `${GREEN}15`, color: GREEN, fontSize: 11, fontWeight: 600 }}>
            {actionToast}
          </div>
        )}

        <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 10, color: MUTED }}>{signal.source}</span>
            <button
              onClick={() => setExpanded((x) => !x)}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: PRIMARY, background: `${PRIMARY}10`, border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}
            >
              {expanded ? "Hide action" : "Suggested action"}
              <ChevronRight size={11} style={{ transform: expanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }} />
            </button>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              onClick={() => {
                createDocument({ type: "social", title: `Counter-Post: ${signal.headline}`, content: `## Response to ${signal.competitor}\n\n${signal.suggestedAction}\n\n### Our Perspective\n\nWhile competitors focus on narrow use cases, Lyzr AI delivers end-to-end agentic marketing automation that drives measurable ROI.`, status: "draft", brandVoice: "Lyzr Authoritative", audience: "B2B Tech Buyers", kbDocs: [], meta: { source: "competitor-intel", signalId: signal.id } });
                toast("Counter-post draft created in Canvas");
              }}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "4px 10px", borderRadius: 6, border: "none", background: PRIMARY, color: "#fff", cursor: "pointer" }}
            >
              <FileText size={9} /> Draft Counter-Post
            </button>
            <button
              onClick={() => toast(`${signal.competitor} added to Battle Card`)}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BLUE}30`, background: `${BLUE}08`, color: BLUE, cursor: "pointer" }}
            >
              <BookOpen size={9} /> Battle Card
            </button>
            <button
              onClick={() => toast("Sales team alerted via Slack #sales-intel")}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${AMBER}30`, background: `${AMBER}08`, color: AMBER, cursor: "pointer" }}
            >
              <BellRing size={9} /> Alert Sales
            </button>
            <button
              onClick={() => toast(`Theme "${signal.signalType}" now being tracked`)}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${GREEN}30`, background: `${GREEN}08`, color: GREEN, cursor: "pointer" }}
            >
              <Tag size={9} /> Track Theme
            </button>
            <button
              onClick={() => window.open(`https://${signal.competitorDomain}`, "_blank")}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "none", color: MUTED, cursor: "pointer" }}
            >
              <ExternalLink size={9} /> Source
            </button>
            <button
              onClick={() => setDismissed(true)}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "none", color: MUTED, cursor: "pointer", marginLeft: "auto" }}
            >
              <X size={9} /> Dismiss
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function ActivityFeed() {
  const { signals, trackedCompetitors } = useCompetitorIntelStore();
  const [competitorFilter, setCompetitorFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<SignalType | "all">("all");
  const [impactFilter, setImpactFilter] = useState<ImpactLevel | "all">("all");

  const filtered = signals.filter((s) => {
    const matchComp   = competitorFilter === "all" || s.competitor === competitorFilter;
    const matchType   = typeFilter === "all" || s.signalType === typeFilter;
    const matchImpact = impactFilter === "all" || s.impactLevel === impactFilter;
    return matchComp && matchType && matchImpact;
  });

  const newCount = signals.filter((s) => s.isNew).length;

  return (
    <div style={{ padding: "20px 0" }}>
      {/* Filters */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {/* Competitor filter */}
        <select
          value={competitorFilter}
          onChange={(e) => setCompetitorFilter(e.target.value)}
          style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 11, color: DARK_TEXT, outline: "none", cursor: "pointer" }}
        >
          <option value="all">All Competitors</option>
          {trackedCompetitors.map((c) => (
            <option key={c.id} value={c.name}>{c.name}</option>
          ))}
        </select>

        {/* Type filter */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as SignalType | "all")}
          style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 11, color: DARK_TEXT, outline: "none", cursor: "pointer" }}
        >
          {SIGNAL_TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        {/* Impact filter */}
        <div style={{ display: "flex", gap: 5 }}>
          {IMPACT_OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => setImpactFilter(o.value as ImpactLevel | "all")}
              style={{
                padding: "5px 11px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer", border: "none",
                background: impactFilter === o.value ? (o.value === "all" ? PRIMARY : IMPACT_COLOR[o.value as ImpactLevel] ?? PRIMARY) : PAGE_BG,
                color: impactFilter === o.value ? "#fff" : MUTED,
              }}
            >
              {o.label}
            </button>
          ))}
        </div>

        <span style={{ fontSize: 11, color: MUTED, marginLeft: "auto" }}>
          {filtered.length} signals{newCount > 0 ? ` · ${newCount} new` : ""}
        </span>
      </div>

      {/* Signal list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48, color: MUTED }}>
            <p style={{ fontSize: 14 }}>No signals match your filters.</p>
          </div>
        ) : (
          filtered.map((signal) => (
            <SignalCard key={signal.id} signal={signal} />
          ))
        )}
      </div>
    </div>
  );
}
