"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp, AlertTriangle, CheckCircle2, Clock, Zap,
  ArrowUpRight, ArrowDownRight, Brain, Rocket, Target, DollarSign,
  BarChart3, Users, Megaphone, Shield, Circle,
  ChevronRight, Sparkles, Globe, Bell, Plus, RefreshCcw,
  Bot, Send, Layers, FileText, PlayCircle, Pause,
  Calendar, Tag, Eye, MoreHorizontal, Filter, Search,
  Mail, Monitor, Star, ChevronDown,
  X, Edit2, Share2, Settings, Download, CheckCircle, User,
  Upload, Loader2,
} from "lucide-react";
import { useCampaignStore } from "@/lib/campaign-store";
import CampaignWorkflowModal from "@/components/campaign/CampaignWorkflowModal";
import { PageHeader } from "@/components/shared/PageHeader";
import { CAMPAIGNS_CHIPS } from "@/lib/demo-chips";
import { FieldIntelligenceTab } from "@/components/field-intelligence/FieldIntelligenceTab";

// ─── Design Tokens ───────────────────────────────────────────────────────────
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

// ─── KPI Data ────────────────────────────────────────────────────────────────
const kpis = [
  { label: "Active Campaigns", value: "23", sub: "7 live right now", icon: Rocket, color: PRIMARY, delta: "+3", dir: "up" },
  { label: "Total Budget",     value: "$4.2M", sub: "Q2 allocation",    icon: DollarSign, color: BLUE, delta: "+$1M", dir: "up" },
  { label: "Blended ROAS",    value: "4.2×",  sub: "target: 3.5×",     icon: TrendingUp, color: GREEN, delta: "+0.3×", dir: "up" },
  { label: "Pipeline Generated", value: "$6.2M", sub: "vs $5.7M last Q", icon: BarChart3, color: AMBER, delta: "+8%", dir: "up" },
];

// ─── Campaign Data ────────────────────────────────────────────────────────────
const campaigns = [
  {
    id: 1, name: "BFSI Vertical Launch", status: "live", risk: "high",
    budget: "$180K", spent: 68, ctr: "3.4%", roas: "3.4×", cac: "$312",
    team: ["EW", "PS"], milestone: "May 15 — Launch day",
    mqls: 87, revenue: "$612K", aiFlag: "3 assets pending — launch tomorrow",
    assets: { ready: 5, total: 8 },
  },
  {
    id: 2, name: "OGI Whitepaper Campaign", status: "at-risk", risk: "medium",
    budget: "$45K", spent: 62, ctr: "2.1%", roas: "2.8×", cac: "$380",
    team: ["EW"], milestone: "May 20 — Delivery deadline",
    mqls: 34, revenue: "$252K", aiFlag: "Behind schedule by 2 days",
    assets: { ready: 2, total: 6 },
  },
  {
    id: 3, name: "AWS Partnership Announcement", status: "live", risk: "low",
    budget: "$28K", spent: 55, ctr: "3.1%", roas: "4.2×", cac: "$248",
    team: ["RP"], milestone: "May 18 — PR amplification",
    mqls: 41, revenue: "$343K", aiFlag: null,
    assets: { ready: 7, total: 7 },
  },
  {
    id: 4, name: "Hitachi Case Study Promotion", status: "live", risk: "low",
    budget: "$32K", spent: 44, ctr: "2.7%", roas: "1.9×", cac: "$290",
    team: ["DK"], milestone: "Jun 1 — Campaign review",
    mqls: 28, revenue: "$168K", aiFlag: null,
    assets: { ready: 3, total: 5 },
  },
  {
    id: 5, name: "Series A PR Campaign", status: "paused", risk: "low",
    budget: "$15K", spent: 100, ctr: "4.8%", roas: "8.5×", cac: "$88",
    team: ["JT"], milestone: "Complete — May 1",
    mqls: 62, revenue: "$382K", extra: "ROI 850% — complete", aiFlag: null,
    assets: { ready: 4, total: 4 },
  },
  {
    id: 6, name: "LinkedIn ABM — Enterprise", status: "live", risk: "low",
    budget: "$98K", spent: 44, ctr: "4.7%", roas: "4.8×", cac: "$198",
    team: ["PS"], milestone: "Jun 20 — Q3 scale decision",
    mqls: 79, revenue: "$946K", aiFlag: null,
    assets: { ready: 1, total: 9 },
  },
  {
    id: 7, name: "Agentic OS Launch (APAC)", status: "scheduled", risk: "low",
    budget: "$62K", spent: 0, ctr: "—", roas: "—", cac: "—",
    team: ["AR"], milestone: "Jun 10 — Launch date",
    mqls: 0, revenue: "$—", extra: "Planning phase", aiFlag: null,
    assets: { ready: 0, total: 6 },
  },
];

// ─── Content Pipeline Data ───────────────────────────────────────────────────
const kanbanColumns = ["Brief", "Draft", "Review", "Approved", "Published"];

const contentCards = [
  { id: 1, col: "Brief",     title: "AI in B2B Marketing",        type: "Blog",         owner: "SM", due: "Jun 5",  score: 84 },
  { id: 2, col: "Brief",     title: "Q3 Strategy Framework",       type: "Blog",         owner: "AK", due: "Jun 8",  score: 71 },
  { id: 3, col: "Draft",     title: "EMEA Expansion Ad Set",       type: "Ad",           owner: "JL", due: "Jun 3",  score: 76, extra: "4 variants" },
  { id: 4, col: "Draft",     title: "LinkedIn ABM Carousel",       type: "LinkedIn",     owner: "SM", due: "Jun 4",  score: 91, extra: "6 slides" },
  { id: 5, col: "Draft",     title: "Product Demo Video Script",   type: "Video",        owner: "RB", due: "Jun 6",  score: 68, extra: "4 min runtime" },
  { id: 6, col: "Review",    title: "Webinar Follow-up Sequence",  type: "Email",        owner: "AK", due: "Jun 2",  score: 88, extra: "3-part series" },
  { id: 7, col: "Review",    title: "Enterprise Pain Points Post", type: "LinkedIn",     owner: "MR", due: "Jun 3",  score: 79 },
  { id: 8, col: "Approved",  title: "G2 Review CTA Email",         type: "Email",        owner: "MR", due: "Jun 1",  score: 92 },
  { id: 9, col: "Approved",  title: "ABM Landing Page Copy",       type: "Blog",         owner: "SM", due: "Jun 4",  score: 87 },
  { id: 10, col: "Published", title: "How AI Scales Marketing Teams","type": "Blog",     owner: "AK", due: "May 28", score: 95 },
  { id: 11, col: "Published", title: "Q2 Launch Campaign Ads",      type: "Ad",          owner: "RB", due: "May 25", score: 89, extra: "6 variants" },
  { id: 12, col: "Published", title: "Enterprise ROI Calculator",   type: "Blog",        owner: "JL", due: "May 22", score: 82 },
];

// ─── Channel Data ────────────────────────────────────────────────────────────
const channels = [
  { name: "LinkedIn",     spend: "$420K", impressions: "8.2M",  ctr: "4.7%", roas: "6.8×", status: "Active",   color: "#0077b5", barPct: 85 },
  { name: "Google Ads",  spend: "$380K", impressions: "22.4M", ctr: "2.1%", roas: "4.2×", status: "Active",   color: "#4285f4", barPct: 70 },
  { name: "Meta",        spend: "$280K", impressions: "18.7M", ctr: "1.8%", roas: "2.4×", status: "At Risk",  color: "#1877f2", barPct: 42 },
  { name: "Email",       spend: "$45K",  impressions: "284K sent", ctr: "4.2% click", roas: "—", status: "Active", color: "#059669", barPct: 78, extra: "28.4% open" },
  { name: "Content/SEO", spend: "$120K", impressions: "142K organic", ctr: "8.4% conv", roas: "—", status: "Growing", color: AMBER,   barPct: 62, extra: "↑ 34% MoM" },
  { name: "Events",      spend: "$85K",  impressions: "1,247 regs", ctr: "$68 CPR", roas: "—", status: "Live",   color: "#7c3aed", barPct: 55 },
];

// ─── Analytics Table Data ────────────────────────────────────────────────────
const analyticsRows = [
  { name: "BFSI Vertical Launch",         status: "live",      spend: "$122K", roas: "3.4×", ctr: "3.4%", cac: "$312", mqls: 87,  revenue: "$612K"  },
  { name: "OGI Whitepaper Campaign",      status: "at-risk",   spend: "$28K",  roas: "2.8×", ctr: "2.1%", cac: "$380", mqls: 34,  revenue: "$252K"  },
  { name: "AWS Partnership Announcement", status: "live",      spend: "$15K",  roas: "4.2×", ctr: "3.1%", cac: "$248", mqls: 41,  revenue: "$343K"  },
  { name: "Hitachi Case Study Promotion", status: "live",      spend: "$14K",  roas: "1.9×", ctr: "2.7%", cac: "$290", mqls: 28,  revenue: "$168K"  },
  { name: "Series A PR Campaign",         status: "paused",    spend: "$15K",  roas: "8.5×", ctr: "4.8%", cac: "$88",  mqls: 62,  revenue: "$382K"  },
  { name: "LinkedIn ABM — Enterprise",    status: "live",      spend: "$43K",  roas: "4.8×", ctr: "4.7%", cac: "$198", mqls: 79,  revenue: "$946K"  },
  { name: "Agentic OS Launch (APAC)",     status: "scheduled", spend: "$0",    roas: "—",    ctr: "—",    cac: "—",    mqls: 0,   revenue: "—"      },
];

// ─── ROAS trend SVG polyline points (3-month, scaled to 100×40) ──────────────
const roasTrends = [
  { name: "Q2 Enterprise", color: GREEN,  points: "0,30 25,22 50,15 75,8 100,4" },
  { name: "LinkedIn ABM",  color: BLUE,   points: "0,20 25,14 50,10 75,6 100,2" },
  { name: "EMEA Wave",     color: RED,    points: "0,12 25,16 50,22 75,28 100,32" },
];

// ─── Agent Messages ────────────────────────────────────────────────────────────
const agentMessages = [
  { from: "agent", text: "EMEA campaign ROAS at 2.4× — below 3× threshold. Recommend pausing Meta placements and shifting $82K to LinkedIn ABM." },
  { from: "agent", text: "LinkedIn ABM is your top performer at 6.8× ROAS with $198 CAC. A 40% budget increase could yield 28 additional MQLs." },
];

// ─── Helper components ────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; text: string }> = {
    "live":      { label: "Live",      bg: "rgba(34,197,94,0.12)", text: GREEN },
    "at-risk":   { label: "At Risk",   bg: "rgba(220,38,38,0.12)", text: RED },
    "scheduled": { label: "Scheduled", bg: "rgba(37,99,235,0.12)", text: BLUE },
    "paused":    { label: "Paused",    bg: "rgba(217,119,6,0.12)", text: AMBER },
    "draft":     { label: "Draft",     bg: "rgba(107,114,128,0.12)", text: "#6b7280" },
  };
  const s = map[status] ?? map.draft;
  return (
    <span style={{ background: s.bg, color: s.text, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>
      {s.label}
    </span>
  );
}

function TypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    "Blog": BLUE, "LinkedIn": "#0077b5", "Email": "#059669",
    "Ad": AMBER, "Video": "#7c3aed",
  };
  const color = map[type] ?? MUTED;
  return (
    <span style={{ background: `${color}18`, color, borderRadius: 6, padding: "2px 7px", fontSize: 10, fontWeight: 600 }}>
      {type}
    </span>
  );
}

function Avatar({ initials, size = 28 }: { initials: string; size?: number }) {
  const colors = ["hsl(25,62%,30%)", BLUE, "#059669", "#7c3aed", AMBER];
  const idx = initials.charCodeAt(0) % colors.length;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: colors[idx], color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 700, flexShrink: 0,
      border: "2px solid white",
    }}>
      {initials}
    </div>
  );
}

function ProgressBar({ pct, color = GREEN }: { pct: number; color?: string }) {
  const barColor = pct > 85 ? RED : pct > 60 ? AMBER : color;
  return (
    <div style={{ background: BORDER, borderRadius: 4, height: 6, overflow: "hidden" }}>
      <motion.div
        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ height: "100%", background: barColor, borderRadius: 4 }}
      />
    </div>
  );
}

function MiniBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <div style={{ width: 8, height: 40, background: BORDER, borderRadius: 4, overflow: "hidden", display: "flex", alignItems: "flex-end" }}>
        <motion.div
          initial={{ height: 0 }} animate={{ height: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{ width: "100%", background: color, borderRadius: 4 }}
        />
      </div>
    </div>
  );
}

// ─── Mock asset gallery data ─────────────────────────────────────────────────
const mockAssetGallery = [
  { name: "Campaign Banner (1200×628)", formats: ["PNG", "JPG", "SVG"] },
  { name: "Social Graphic Set (×5)",    formats: ["PNG", "ZIP"]         },
  { name: "Email Header (600×200)",     formats: ["PNG", "JPG"]         },
];

// ─── Campaign Card ────────────────────────────────────────────────────────────
// ─── Campaign Slideout ────────────────────────────────────────────────────────
function CampaignSlideout({ campaign, onClose }: { campaign: typeof campaigns[0] | null; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const slideoutTabs = ["Overview", "Assets", "Timeline", "Team", "Performance", "Settings"];

  const [settingsName, setSettingsName] = useState(campaign?.name ?? "");
  const [settingsBudget, setSettingsBudget] = useState(campaign?.budget ?? "");
  const [settingsStatus, setSettingsStatus] = useState<"Active" | "Paused">("Active");

  // Sync settings fields when campaign changes
  if (!campaign) return null;

  const timelineMilestones = [
    { label: "Brief Approved", date: "May 1", done: true },
    { label: "Creative Brief Sent", date: "May 5", done: true },
    { label: "First Draft Review", date: "May 10", done: true },
    { label: "Final Assets Due", date: "May 20", done: false, status: "Pending" },
    { label: "Campaign Launch", date: "May 22", done: false, status: "Pending" },
    { label: "Week 2 Review", date: "May 29", done: false, status: "Pending" },
  ];

  const teamMembers = [
    { initials: "SC", name: "Sarah Chen", role: "Campaign Lead", capacity: 85 },
    { initials: "EW", name: "Emily Watson", role: "Creative Director", capacity: 60 },
    { initials: "DK", name: "David Kim", role: "Paid Media", capacity: 72 },
  ];

  const assets = [
    { name: "Campaign Brief PDF", status: "Ready", files: "1 file" },
    { name: "Hero Banner Set", status: "Ready", files: "3 files" },
    { name: "Email Sequence", status: "Pending", files: "5 emails" },
  ];

  const perfMetrics = [
    { label: "Impressions", value: "284K", color: BLUE },
    { label: "Clicks", value: "18.4K", color: GREEN },
    { label: "CTR", value: "6.5%", color: AMBER },
    { label: "Conversions", value: "847", color: PRIMARY },
  ];

  return (
    <>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.35)", backdropFilter: "blur(2px)",
        }}
      />
      {/* Panel */}
      <motion.div
        key="panel"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0, width: 480, zIndex: 201,
          background: "#fff", boxShadow: "-8px 0 40px rgba(0,0,0,0.15)",
          display: "flex", flexDirection: "column", overflow: "hidden",
        }}
      >
        {/* Slideout Header */}
        <div style={{
          padding: "18px 20px 14px", borderBottom: `1px solid ${BORDER}`,
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: DARK_TEXT, marginBottom: 4 }}>{campaign.name}</div>
              <StatusBadge status={campaign.status} />
            </div>
            <button
              onClick={onClose}
              style={{
                background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 8,
                width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <X size={16} color={MUTED} />
            </button>
          </div>
          {/* Action Buttons */}
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{
              flex: 1, background: PRIMARY, color: "#fff", border: "none",
              borderRadius: 8, padding: "7px 0", fontSize: 11, fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
            }}>
              <Edit2 size={12} /> Edit Campaign
            </button>
            <button style={{
              flex: 1, background: "transparent", color: AMBER, border: `1px solid ${AMBER}`,
              borderRadius: 8, padding: "7px 0", fontSize: 11, fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
            }}>
              <Pause size={12} /> Pause
            </button>
            <button style={{
              background: "transparent", color: BLUE, border: `1px solid ${BLUE}`,
              borderRadius: 8, padding: "7px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
            }}>
              <Share2 size={12} /> Share
            </button>
          </div>
        </div>

        {/* Slideout Tabs */}
        <div style={{
          display: "flex", gap: 2, padding: "10px 16px", borderBottom: `1px solid ${BORDER}`,
          overflowX: "auto", flexShrink: 0, background: PAGE_BG,
        }}>
          {slideoutTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: "5px 12px", borderRadius: 7, fontSize: 11, fontWeight: 600,
                cursor: "pointer", border: "none", whiteSpace: "nowrap", transition: "all 0.15s",
                background: activeTab === tab ? PRIMARY : "transparent",
                color: activeTab === tab ? "#fff" : MUTED,
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Slideout Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              {/* ── Overview Tab ── */}
              {activeTab === "Overview" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Budget Progress */}
                  <div style={{ background: PAGE_BG, borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Budget</div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: MUTED, marginBottom: 6 }}>
                      <span>$68K spent</span>
                      <span>of {campaign.budget}</span>
                    </div>
                    <ProgressBar pct={campaign.spent} />
                    <div style={{ fontSize: 10, color: MUTED, marginTop: 6 }}>{campaign.spent}% utilized</div>
                  </div>

                  {/* Metrics Row */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                    {[
                      { label: "CTR", value: campaign.ctr },
                      { label: "ROAS", value: campaign.roas },
                      { label: "CAC", value: campaign.cac },
                    ].map(m => (
                      <div key={m.label} style={{ background: PAGE_BG, borderRadius: 8, padding: "10px 12px", textAlign: "center" }}>
                        <div style={{ fontSize: 10, color: MUTED, marginBottom: 3 }}>{m.label}</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: DARK_TEXT }}>{m.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Owner / Team */}
                  <div style={{ background: PAGE_BG, borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Team</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {campaign.team.map(t => (
                        <div key={t} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <Avatar initials={t} size={28} />
                          <span style={{ fontSize: 11, color: DARK_TEXT, fontWeight: 600 }}>{t}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dates */}
                  <div style={{ background: PAGE_BG, borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Timeline</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: DARK_TEXT }}>
                      <Calendar size={14} color={MUTED} />
                      <span>{campaign.milestone}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <div style={{ background: PAGE_BG, borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>Description</div>
                    <p style={{ fontSize: 12, color: MUTED, lineHeight: 1.6, margin: 0 }}>
                      This campaign targets key enterprise verticals with a multi-channel approach combining paid media, content, and ABM. Goal is to drive qualified pipeline and MQL volume for {campaign.name}.
                    </p>
                  </div>

                  {/* AI Flag */}
                  {campaign.aiFlag && (
                    <div style={{ background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 8, padding: "10px 12px", display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <AlertTriangle size={14} color={RED} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span style={{ fontSize: 12, color: RED }}>{campaign.aiFlag}</span>
                    </div>
                  )}
                </div>
              )}

              {/* ── Assets Tab ── */}
              {activeTab === "Assets" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>Campaign Assets</div>
                  {assets.map(asset => (
                    <div key={asset.name} style={{
                      background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 10,
                      padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: `${PRIMARY}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <FileText size={16} color={PRIMARY} />
                        </div>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{asset.name}</div>
                          <div style={{ fontSize: 10, color: MUTED }}>{asset.files}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{
                          fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 6,
                          background: asset.status === "Ready" ? `${GREEN}15` : `${AMBER}15`,
                          color: asset.status === "Ready" ? GREEN : AMBER,
                        }}>{asset.status}</span>
                        <button style={{
                          background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 7,
                          padding: "5px 10px", fontSize: 11, fontWeight: 600, color: DARK_TEXT, cursor: "pointer",
                          display: "flex", alignItems: "center", gap: 4,
                        }}>
                          <Download size={11} /> Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Timeline Tab ── */}
              {activeTab === "Timeline" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 12 }}>Campaign Milestones</div>
                  {timelineMilestones.map((m, i) => (
                    <div key={m.label} style={{ display: "flex", gap: 12, alignItems: "flex-start", paddingBottom: 16, position: "relative" }}>
                      {/* Connector line */}
                      {i < timelineMilestones.length - 1 && (
                        <div style={{
                          position: "absolute", left: 14, top: 28, bottom: 0, width: 2,
                          background: m.done ? GREEN : BORDER,
                        }} />
                      )}
                      {/* Icon */}
                      <div style={{
                        width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                        background: m.done ? GREEN : PAGE_BG,
                        border: `2px solid ${m.done ? GREEN : BORDER}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        {m.done
                          ? <CheckCircle size={14} color="#fff" />
                          : <Clock size={12} color={MUTED} />
                        }
                      </div>
                      <div style={{ paddingTop: 4 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: m.done ? DARK_TEXT : MUTED }}>{m.label}</div>
                        <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>
                          {m.done ? "✓ " : "→ "}{m.date}{m.status ? ` (${m.status})` : ""}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Team Tab ── */}
              {activeTab === "Team" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>Team Members</div>
                  {teamMembers.map(member => (
                    <div key={member.name} style={{
                      background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 10,
                      padding: "14px 16px",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                        <Avatar initials={member.initials} size={36} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{member.name}</div>
                          <div style={{ fontSize: 11, color: MUTED }}>{member.role}</div>
                        </div>
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: MUTED, marginBottom: 4 }}>
                          <span>Capacity</span><span style={{ color: member.capacity > 80 ? RED : member.capacity > 60 ? AMBER : GREEN }}>{member.capacity}%</span>
                        </div>
                        <ProgressBar pct={member.capacity} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Performance Tab ── */}
              {activeTab === "Performance" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Performance Metrics</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
                    {perfMetrics.map(m => (
                      <div key={m.label} style={{
                        background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 10,
                        padding: "14px 16px",
                      }}>
                        <div style={{ fontSize: 11, color: MUTED, marginBottom: 4 }}>{m.label}</div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: m.color }}>{m.value}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{
                    background: `${GREEN}08`, border: `1px solid ${GREEN}30`, borderRadius: 10,
                    padding: "12px 16px", display: "flex", alignItems: "center", gap: 10,
                  }}>
                    <TrendingUp size={18} color={GREEN} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: GREEN }}>
                      Campaign performing 12% above target ROAS
                    </span>
                  </div>
                </div>
              )}

              {/* ── Settings Tab ── */}
              {activeTab === "Settings" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Campaign Settings</div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 6 }}>Campaign Name</label>
                    <input
                      value={settingsName}
                      onChange={e => setSettingsName(e.target.value)}
                      style={{
                        width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
                        borderRadius: 8, padding: "9px 12px", fontSize: 13, color: DARK_TEXT,
                        outline: "none", boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 8 }}>Status</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {(["Active", "Paused"] as const).map(s => (
                        <button
                          key={s}
                          onClick={() => setSettingsStatus(s)}
                          style={{
                            flex: 1, padding: "8px 0", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                            background: settingsStatus === s ? (s === "Active" ? GREEN : AMBER) : "transparent",
                            color: settingsStatus === s ? "#fff" : MUTED,
                            border: `1.5px solid ${settingsStatus === s ? (s === "Active" ? GREEN : AMBER) : BORDER}`,
                            transition: "all 0.2s",
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 6 }}>Budget</label>
                    <input
                      value={settingsBudget}
                      onChange={e => setSettingsBudget(e.target.value)}
                      style={{
                        width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
                        borderRadius: 8, padding: "9px 12px", fontSize: 13, color: DARK_TEXT,
                        outline: "none", boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <button style={{
                    background: "transparent", border: `1.5px solid ${RED}`, color: RED,
                    borderRadius: 9, padding: "10px 0", fontSize: 12, fontWeight: 700, cursor: "pointer",
                    marginTop: 8,
                  }}>
                    Archive Campaign
                  </button>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  );
}

// ─── New Campaign Modal ───────────────────────────────────────────────────────
function NewCampaignModal({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(false);
  const [form, setForm] = useState({
    name: "", type: "Product Launch", owner: "Sarah Chen",
    budget: "", goal: "Revenue", startDate: "", endDate: "",
  });

  function handleCreate() {
    if (!form.name) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setToast(true);
      setTimeout(() => {
        setToast(false);
        onClose();
      }, 1600);
    }, 2000);
  }

  function setField(key: string, value: string) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  return (
    <>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(2px)" }}
      />
      <motion.div
        key="modal-panel"
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        style={{
          position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
          width: 480, zIndex: 301, background: "#fff", borderRadius: 16,
          boxShadow: "0 24px 64px rgba(0,0,0,0.2)", overflow: "hidden",
        }}
      >
        {/* Modal Header */}
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: DARK_TEXT }}>Create New Campaign</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>Set up a new campaign in Campaign OS</div>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 8, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} color={MUTED} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Campaign Name */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 5 }}>Campaign Name</label>
            <input
              value={form.name}
              onChange={e => setField("name", e.target.value)}
              placeholder="e.g. BFSI Q3 ABM Push"
              style={{
                width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
                borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT,
                outline: "none", boxSizing: "border-box",
              }}
            />
          </div>

          {/* Type + Owner row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 5 }}>Type</label>
              <div style={{ position: "relative" }}>
                <select value={form.type} onChange={e => setField("type", e.target.value)} style={{ width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT, outline: "none", appearance: "none", cursor: "pointer", boxSizing: "border-box" }}>
                  <option>Product Launch</option>
                  <option>ABM</option>
                  <option>Content Drive</option>
                  <option>Event</option>
                </select>
                <ChevronDown size={12} color={MUTED} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 5 }}>Owner</label>
              <div style={{ position: "relative" }}>
                <select value={form.owner} onChange={e => setField("owner", e.target.value)} style={{ width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT, outline: "none", appearance: "none", cursor: "pointer", boxSizing: "border-box" }}>
                  <option>Sarah Chen</option>
                  <option>Emily Watson</option>
                  <option>David Kim</option>
                  <option>Priya Sharma</option>
                </select>
                <ChevronDown size={12} color={MUTED} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
            </div>
          </div>

          {/* Budget + Goal row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 5 }}>Budget ($)</label>
              <input
                value={form.budget}
                onChange={e => setField("budget", e.target.value)}
                placeholder="e.g. 85000"
                style={{
                  width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
                  borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT,
                  outline: "none", boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 5 }}>Goal</label>
              <div style={{ position: "relative" }}>
                <select value={form.goal} onChange={e => setField("goal", e.target.value)} style={{ width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT, outline: "none", appearance: "none", cursor: "pointer", boxSizing: "border-box" }}>
                  <option>Revenue</option>
                  <option>Pipeline</option>
                  <option>Awareness</option>
                </select>
                <ChevronDown size={12} color={MUTED} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
            </div>
          </div>

          {/* Dates row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 5 }}>Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setField("startDate", e.target.value)}
                style={{
                  width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
                  borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT,
                  outline: "none", boxSizing: "border-box", cursor: "pointer",
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 5 }}>End Date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => setField("endDate", e.target.value)}
                style={{
                  width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
                  borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT,
                  outline: "none", boxSizing: "border-box", cursor: "pointer",
                }}
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{ padding: "14px 24px 20px", borderTop: `1px solid ${BORDER}`, display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, background: "transparent", border: `1.5px solid ${BORDER}`,
            borderRadius: 9, padding: "10px 0", fontSize: 13, fontWeight: 600, color: MUTED, cursor: "pointer",
          }}>
            Cancel
          </button>
          <motion.button
            onClick={handleCreate}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            disabled={loading}
            style={{
              flex: 2, background: loading ? MUTED : PRIMARY, color: "#fff", border: "none",
              borderRadius: 9, padding: "10px 0", fontSize: 13, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
            }}
          >
            {loading ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}>
                  <RefreshCcw size={14} />
                </motion.div>
                Creating…
              </>
            ) : (
              <><Plus size={14} /> Create Campaign</>
            )}
          </motion.button>
        </div>

        {/* Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              style={{
                position: "absolute", bottom: 76, left: "50%", transform: "translateX(-50%)",
                background: GREEN, color: "#fff", borderRadius: 10, padding: "10px 20px",
                fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
                display: "flex", alignItems: "center", gap: 8,
                boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              }}
            >
              <CheckCircle size={14} /> Campaign created! Opening in planner…
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

// ─── Campaign Card ────────────────────────────────────────────────────────────
function CampaignCard({ c, onClick }: { c: typeof campaigns[0]; onClick?: () => void }) {
  const [assetGalleryOpen, setAssetGalleryOpen] = useState(false);
  const [attached, setAttached] = useState(false);
  const borderColor = c.risk === "high" ? RED : c.risk === "medium" ? AMBER : GREEN;
  const allReady = c.assets.ready === c.assets.total;
  const someReady = c.assets.ready > 0;
  const assetColor = allReady ? GREEN : someReady ? AMBER : RED;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
      onClick={onClick}
      style={{
        background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
        borderLeft: `4px solid ${borderColor}`, padding: 18, cursor: "pointer",
        transition: "box-shadow 0.2s",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: DARK_TEXT, marginBottom: 4 }}>{c.name}</div>
          <StatusBadge status={c.status} />
        </div>
        <MoreHorizontal size={16} color={MUTED} style={{ cursor: "pointer", flexShrink: 0 }} />
      </div>

      {c.aiFlag && (
        <div style={{ background: "rgba(220,38,38,0.07)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 8, padding: "6px 10px", marginBottom: 10, fontSize: 11, color: RED, display: "flex", gap: 6, alignItems: "center" }}>
          <AlertTriangle size={12} /> {c.aiFlag}
        </div>
      )}

      <div style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: MUTED, marginBottom: 4 }}>
          <span>Budget: <strong style={{ color: DARK_TEXT }}>{c.budget}</strong></span>
          <span style={{ color: c.spent > 85 ? RED : MUTED }}>{c.spent}% spent</span>
        </div>
        <ProgressBar pct={c.spent} />
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        {c.extra ? (
          <div style={{ fontSize: 11 }}><span style={{ color: MUTED }}>Extra: </span><strong style={{ color: DARK_TEXT }}>{c.extra}</strong></div>
        ) : (
          <>
            <div style={{ fontSize: 11 }}><span style={{ color: MUTED }}>CTR </span><strong style={{ color: DARK_TEXT }}>{c.ctr}</strong></div>
            <div style={{ fontSize: 11 }}><span style={{ color: MUTED }}>ROAS </span><strong style={{ color: DARK_TEXT }}>{c.roas}</strong></div>
            <div style={{ fontSize: 11 }}><span style={{ color: MUTED }}>CAC </span><strong style={{ color: DARK_TEXT }}>{c.cac}</strong></div>
          </>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ display: "flex", gap: -4 }}>
          {c.team.map((t, i) => (
            <div key={t} style={{ marginLeft: i === 0 ? 0 : -8 }}>
              <Avatar initials={t} size={26} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: MUTED }}>
          <Calendar size={10} /> {c.milestone}
        </div>
      </div>

      {/* Asset readiness row */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 11, color: MUTED }}>Assets:</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: assetColor }}>{c.assets.ready}</span>
            <span style={{ fontSize: 11, color: MUTED }}>/{c.assets.total}</span>
            <div style={{ display: "flex", gap: 2, marginLeft: 2 }}>
              {Array.from({ length: c.assets.total }).map((_, i) => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: i < c.assets.ready ? assetColor : BORDER }} />
              ))}
            </div>
          </div>
          <button
            onClick={() => setAssetGalleryOpen(v => !v)}
            style={{ fontSize: 10, fontWeight: 600, color: PRIMARY, background: `${PRIMARY}12`, border: `1px solid ${PRIMARY}30`, borderRadius: 5, padding: "3px 8px", cursor: "pointer" }}
          >
            {assetGalleryOpen ? "Hide Assets" : "View Assets"}
          </button>
        </div>
        <AnimatePresence>
          {assetGalleryOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              style={{ overflow: "hidden" }}
            >
              <div style={{ marginTop: 8, background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                {mockAssetGallery.map((asset, ai) => (
                  <div key={ai} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 6, padding: "8px 10px", display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 36, height: 24, borderRadius: 4, background: `${assetColor}22`, border: `1px solid ${assetColor}44`, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 10, fontWeight: 600, color: DARK_TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{asset.name}</div>
                      <div style={{ display: "flex", gap: 4, marginTop: 2 }}>
                        {asset.formats.map(fmt => (
                          <button key={fmt} style={{ fontSize: 9, padding: "1px 5px", borderRadius: 3, border: `1px solid ${BORDER}`, background: "white", color: MUTED, cursor: "pointer" }}>{fmt}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  onClick={() => { setAttached(true); setTimeout(() => setAttached(false), 2500); }}
                  style={{ width: "100%", padding: "6px 0", borderRadius: 6, background: attached ? `${GREEN}18` : GREEN, color: attached ? GREEN : "#fff", border: attached ? `1px solid ${GREEN}` : "none", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                >
                  {attached ? "✓ Attached to workflow" : "Use in Campaign"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button style={{
          flex: 1, background: PRIMARY, color: "#fff", border: "none",
          borderRadius: 7, padding: "6px 0", fontSize: 11, fontWeight: 600, cursor: "pointer",
        }}>View Details</button>
        <button style={{
          flex: 1, background: "transparent", color: PRIMARY,
          border: `1px solid ${BORDER}`, borderRadius: 7, padding: "6px 0",
          fontSize: 11, fontWeight: 600, cursor: "pointer",
        }}>Quick Actions</button>
      </div>
    </motion.div>
  );
}

// ─── Content Kanban Card ──────────────────────────────────────────────────────
function KanbanCard({ card }: { card: typeof contentCards[0] }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, boxShadow: "0 4px 16px rgba(0,0,0,0.07)" }}
      style={{
        background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10,
        padding: 12, cursor: "pointer", marginBottom: 8,
      }}
    >
      <div style={{ marginBottom: 6 }}>
        <TypeBadge type={card.type} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT, marginBottom: 6, lineHeight: 1.4 }}>{card.title}</div>
      {card.extra && <div style={{ fontSize: 10, color: MUTED, marginBottom: 6 }}>{card.extra}</div>}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Avatar initials={card.owner} size={20} />
          <span style={{ fontSize: 10, color: MUTED }}>{card.due}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
          <div style={{
            width: 6, height: 6, borderRadius: "50%",
            background: card.score >= 85 ? GREEN : card.score >= 70 ? AMBER : RED,
          }} />
          <span style={{ fontSize: 10, color: MUTED }}>{card.score}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Channel Card ─────────────────────────────────────────────────────────────
function ChannelCard({ ch }: { ch: typeof channels[0] }) {
  const statusColor = ch.status === "Active" || ch.status === "Growing" || ch.status === "Live"
    ? GREEN : ch.status === "At Risk" ? RED : AMBER;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: "0 6px 20px rgba(0,0,0,0.07)" }}
      style={{
        background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
        padding: 18, cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: ch.color }} />
          <span style={{ fontWeight: 700, fontSize: 14, color: DARK_TEXT }}>{ch.name}</span>
        </div>
        <span style={{ background: `${statusColor}18`, color: statusColor, borderRadius: 6, padding: "2px 8px", fontSize: 10, fontWeight: 600 }}>
          {ch.status}
        </span>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: MUTED }}>Spend</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{ch.spend}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: MUTED }}>Impressions</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>{ch.impressions}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: MUTED }}>CTR / Rate</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>{ch.ctr}</span>
        </div>
        {ch.roas !== "—" && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: MUTED }}>ROAS</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: GREEN }}>{ch.roas}</span>
          </div>
        )}
        {ch.extra && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: MUTED }}>Extra</span>
            <span style={{ fontSize: 11, color: DARK_TEXT }}>{ch.extra}</span>
          </div>
        )}
      </div>

      {/* Mini Bar Chart */}
      <div>
        <div style={{ fontSize: 10, color: MUTED, marginBottom: 4 }}>Performance</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 32 }}>
          {[ch.barPct * 0.6, ch.barPct * 0.75, ch.barPct * 0.85, ch.barPct * 0.9, ch.barPct].map((v, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }} animate={{ height: `${v}%` }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              style={{ flex: 1, background: ch.color, borderRadius: "2px 2px 0 0", opacity: 0.7 + i * 0.06 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── AI Sidebar ───────────────────────────────────────────────────────────────
function AISidebar() {
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState(agentMessages);

  function handleSend() {
    if (!chatInput.trim()) return;
    setMessages(prev => [...prev, { from: "user", text: chatInput }]);
    setChatInput("");
    setTimeout(() => {
      setMessages(prev => [...prev, { from: "agent", text: "Analyzing campaign data... I'll prepare a recommendation shortly." }]);
    }, 800);
  }

  return (
    <div style={{
      width: 220, flexShrink: 0, background: CARD,
      border: `1px solid ${BORDER}`, borderRadius: 14,
      display: "flex", flexDirection: "column", overflow: "hidden",
      height: "calc(100vh - 120px)", position: "sticky", top: 80,
    }}>
      <div style={{ padding: "14px 14px 10px", borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: GREEN, boxShadow: `0 0 6px ${GREEN}` }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Campaign Planner Agent</span>
        </div>
        <div style={{ fontSize: 10, color: MUTED }}>Powered by Skott AI</div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {m.from === "agent" ? (
              <div style={{ background: `${PRIMARY}0f`, borderRadius: "0 10px 10px 10px", padding: "8px 10px" }}>
                <div style={{ display: "flex", gap: 5, alignItems: "flex-start" }}>
                  <Bot size={12} color={PRIMARY} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: DARK_TEXT, lineHeight: 1.5 }}>{m.text}</span>
                </div>
              </div>
            ) : (
              <div style={{ background: `${BLUE}15`, borderRadius: "10px 0 10px 10px", padding: "8px 10px", alignSelf: "flex-end", marginLeft: 16 }}>
                <span style={{ fontSize: 11, color: BLUE, lineHeight: 1.5 }}>{m.text}</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div style={{ padding: 10, borderTop: `1px solid ${BORDER}` }}>
        <div style={{ display: "flex", gap: 6 }}>
          <input
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSend()}
            placeholder="Ask about campaigns…"
            style={{
              flex: 1, background: PAGE_BG, border: `1px solid ${BORDER}`,
              borderRadius: 8, padding: "6px 8px", fontSize: 11, color: DARK_TEXT,
              outline: "none",
            }}
          />
          <button
            onClick={handleSend}
            style={{ background: PRIMARY, border: "none", borderRadius: 8, width: 28, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <Send size={12} color="#fff" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Kanban column groupings ──────────────────────────────────────────────────
const kanbanStatusMap: Record<string, string[]> = {
  Planning:  ["scheduled"],
  Active:    ["live"],
  Paused:    ["paused"],
  Complete:  ["complete"],
};

// ─── Gantt / Calendar helpers ─────────────────────────────────────────────────
const ganttItems = [
  { name: "BFSI Vertical Launch",         start: 0,  width: 45, color: RED    },
  { name: "OGI Whitepaper Campaign",       start: 10, width: 35, color: AMBER  },
  { name: "AWS Partnership Announcement",  start: 5,  width: 30, color: GREEN  },
  { name: "Hitachi Case Study Promotion",  start: 15, width: 50, color: BLUE   },
  { name: "Series A PR Campaign",          start: 0,  width: 20, color: MUTED  },
  { name: "LinkedIn ABM — Enterprise",     start: 8,  width: 60, color: GREEN  },
  { name: "Agentic OS Launch (APAC)",      start: 40, width: 35, color: PRIMARY },
];

const calendarDots: Record<number, { name: string; color: string }[]> = {
  14: [{ name: "BFSI Launch", color: RED }],
  15: [{ name: "BFSI Launch", color: RED }, { name: "AWS PR", color: GREEN }],
  18: [{ name: "AWS PR Amplification", color: GREEN }],
  20: [{ name: "OGI Deadline", color: AMBER }],
  25: [{ name: "LinkedIn ABM Review", color: BLUE }],
};

// ─── Tab: Overview ────────────────────────────────────────────────────────────
function OverviewTab() {
  const [viewMode, setViewMode] = useState<"List" | "Kanban" | "Gantt" | "Calendar">("List");
  const [slideoutCampaign, setSlideoutCampaign] = useState<typeof campaigns[0] | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {/* Header row with view toggle and + New Campaign */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 4, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 4 }}>
          {(["List", "Kanban", "Gantt", "Calendar"] as const).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                padding: "6px 14px", borderRadius: 7, fontSize: 12, fontWeight: 600,
                cursor: "pointer", border: "none", transition: "all 0.18s",
                background: viewMode === mode ? PRIMARY : "transparent",
                color: viewMode === mode ? "#fff" : MUTED,
              }}
            >
              {mode}
            </button>
          ))}
        </div>
        <motion.button
          onClick={() => setShowNewModal(true)}
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          style={{
            background: PRIMARY, color: "#fff", border: "none",
            borderRadius: 9, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
          }}
        >
          <Plus size={14} /> New Campaign
        </motion.button>
      </div>

      {/* List view */}
      {viewMode === "List" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {campaigns.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <CampaignCard c={c} onClick={() => setSlideoutCampaign(c)} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Kanban view */}
      {viewMode === "Kanban" && (
        <div style={{ display: "flex", gap: 16, overflowX: "auto" }}>
          {Object.entries(kanbanStatusMap).map(([col, statuses]) => {
            const colCampaigns = campaigns.filter(c => statuses.includes(c.status));
            return (
              <div key={col} style={{ minWidth: 260, flex: "0 0 260px" }}>
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  marginBottom: 12, padding: "6px 10px", borderRadius: 8,
                  background: col === "Active" ? `${GREEN}10` : col === "Planning" ? `${BLUE}10` : col === "Paused" ? `${AMBER}10` : `${MUTED}10`,
                }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{col}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "1px 8px", borderRadius: 10,
                    background: PRIMARY, color: "#fff",
                  }}>{colCampaigns.length}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {colCampaigns.map((c, i) => (
                    <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                      <CampaignCard c={c} onClick={() => setSlideoutCampaign(c)} />
                    </motion.div>
                  ))}
                  {colCampaigns.length === 0 && (
                    <div style={{ border: `1.5px dashed ${BORDER}`, borderRadius: 10, padding: 24, textAlign: "center", fontSize: 12, color: MUTED }}>
                      No campaigns
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slideout */}
      <AnimatePresence>
        {slideoutCampaign && (
          <CampaignSlideout campaign={slideoutCampaign} onClose={() => setSlideoutCampaign(null)} />
        )}
      </AnimatePresence>

      {/* New Campaign Workflow Modal */}
      <AnimatePresence>
        {showNewModal && (
          <CampaignWorkflowModal onClose={() => setShowNewModal(false)} />
        )}
      </AnimatePresence>

      {/* Gantt view */}
      {viewMode === "Gantt" && (
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: DARK_TEXT, marginBottom: 16 }}>Campaign Timeline — May / June 2025</div>
          {/* Header ruler */}
          <div style={{ display: "flex", marginBottom: 8, marginLeft: 200 }}>
            {["May 1", "May 8", "May 15", "May 22", "May 29", "Jun 5", "Jun 12"].map((lbl, i) => (
              <div key={lbl} style={{ flex: 1, fontSize: 10, color: MUTED, borderLeft: `1px dashed ${BORDER}`, paddingLeft: 4 }}>{lbl}</div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ganttItems.map((item, i) => (
              <motion.div key={item.name} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 196, fontSize: 11, color: DARK_TEXT, fontWeight: 600, textAlign: "right", flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.name}
                </div>
                <div style={{ flex: 1, position: "relative", height: 24, background: BORDER, borderRadius: 6, overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.width}%` }}
                    transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.06 }}
                    style={{
                      position: "absolute", left: `${item.start}%`,
                      height: "100%", borderRadius: 6,
                      background: item.color, opacity: 0.8,
                    }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar view */}
      {viewMode === "Calendar" && (
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: DARK_TEXT, marginBottom: 16 }}>May 2025</div>
          {/* Day labels */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 4 }}>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <div key={d} style={{ textAlign: "center", fontSize: 10, fontWeight: 700, color: MUTED, padding: "4px 0" }}>{d}</div>
            ))}
          </div>
          {/* Calendar grid — May 2025 starts on Thursday (index 4) */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {Array.from({ length: 4 }).map((_, i) => <div key={`empty-${i}`} />)}
            {Array.from({ length: 31 }).map((_, idx) => {
              const day = idx + 1;
              const dots = calendarDots[day] || [];
              const isToday = day === 14;
              return (
                <motion.div key={day} whileHover={{ scale: 1.05 }}
                  style={{
                    minHeight: 56, borderRadius: 8, padding: "6px 8px",
                    background: isToday ? `${PRIMARY}15` : PAGE_BG,
                    border: `1px solid ${isToday ? PRIMARY : BORDER}`,
                    cursor: "pointer",
                  }}>
                  <div style={{ fontSize: 11, fontWeight: isToday ? 800 : 600, color: isToday ? PRIMARY : DARK_TEXT, marginBottom: 4 }}>{day}</div>
                  {dots.map((dot, di) => (
                    <div key={di} style={{
                      fontSize: 9, color: "#fff", background: dot.color,
                      borderRadius: 4, padding: "1px 5px", marginBottom: 2,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>{dot.name}</div>
                  ))}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ─── Tab: Campaign Planner ────────────────────────────────────────────────────
const PLANNER_STEPS = [
  "Analyzing campaign inputs & ICP signals…",
  "Researching segment benchmarks & comp data…",
  "Designing multi-channel strategy…",
  "Calculating budget allocation & KPI targets…",
  "Building content plan & asset roadmap…",
];

function PlannerMarkdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let tableRows: string[][] = [];
  let inTable = false;

  function flush() {
    if (tableRows.length < 2) { tableRows = []; inTable = false; return; }
    const header = tableRows[0];
    const body = tableRows.slice(2);
    elements.push(
      <div key={`t${elements.length}`} style={{ overflowX: "auto", marginBottom: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
          <thead><tr>{header.map((h, i) => <th key={i} style={{ padding: "6px 10px", background: `${PRIMARY}12`, color: PRIMARY, fontWeight: 700, textAlign: "left", borderBottom: `1px solid ${BORDER}`, whiteSpace: "nowrap" }}>{h.trim()}</th>)}</tr></thead>
          <tbody>{body.map((row, ri) => <tr key={ri} style={{ background: ri % 2 ? PAGE_BG : CARD }}>{row.map((cell, ci) => <td key={ci} style={{ padding: "6px 10px", color: DARK_TEXT, borderBottom: `1px solid ${BORDER}`, fontSize: 11 }}>{cell.trim()}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
    tableRows = []; inTable = false;
  }

  function ri(s: string): React.ReactNode {
    return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith("**") && p.endsWith("**") ? <strong key={i} style={{ fontWeight: 700 }}>{p.slice(2, -2)}</strong> : p
    );
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("|")) {
      inTable = true;
      tableRows.push(line.split("|").slice(1, -1));
      continue;
    }
    if (inTable) flush();
    if (line.startsWith("## ")) {
      elements.push(<h2 key={i} style={{ fontSize: 13, fontWeight: 800, color: PRIMARY, margin: "16px 0 6px", paddingBottom: 4, borderBottom: `1px solid ${PRIMARY}22` }}>{line.slice(3)}</h2>);
    } else if (line.startsWith("### ")) {
      elements.push(<h3 key={i} style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, margin: "10px 0 4px" }}>{line.slice(4)}</h3>);
    } else if (line.startsWith("- ")) {
      elements.push(<div key={i} style={{ display: "flex", gap: 6, marginBottom: 4, alignItems: "flex-start" }}>
        <span style={{ color: PRIMARY, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>•</span>
        <span style={{ fontSize: 12, color: DARK_TEXT, lineHeight: 1.6 }}>{ri(line.slice(2))}</span>
      </div>);
    } else if (line.trim()) {
      elements.push(<p key={i} style={{ fontSize: 12, color: DARK_TEXT, lineHeight: 1.65, margin: "3px 0" }}>{ri(line)}</p>);
    }
  }
  if (inTable) flush();
  return <>{elements}</>;
}

function PlannerTab() {
  const [goal, setGoal]             = useState("Generate 200 MQLs in Q3 from BFSI enterprise accounts for Lyzr AgenticOS via LinkedIn ABM and Thought Leadership");
  const [segment, setSegment]       = useState("BFSI Enterprise");
  const [budget, setBudget]         = useState("85000");
  const [duration, setDuration]     = useState("90");
  const [channels, setChannels]     = useState<string[]>(["LinkedIn", "Google", "Email"]);
  const [phase, setPhase]           = useState<"idle" | "pipeline" | "streaming" | "done">("idle");
  const [completedSteps, setCompleted] = useState<number[]>([]);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [output, setOutput]         = useState("");
  const [copied, setCopied]         = useState(false);
  const outputRef                   = useRef<HTMLDivElement>(null);
  const abortRef                    = useRef<AbortController | null>(null);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [output]);

  function toggleChannel(ch: string) {
    setChannels(prev => prev.includes(ch) ? prev.filter(x => x !== ch) : [...prev, ch]);
  }

  const generate = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;
    setPhase("pipeline"); setCompleted([]); setActiveStep(null); setOutput("");
    try {
      const res = await fetch("/api/campaign-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, segment, budget, timeline: `${duration} days`, channels, objective: "Pipeline Generation" }),
        signal,
      });
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const part of parts) {
          if (!part.startsWith("data: ")) continue;
          const evt = JSON.parse(part.slice(6));
          if (evt.event === "pipeline_step") { setActiveStep(evt.label); }
          else if (evt.event === "pipeline_step_done") { const idx = PLANNER_STEPS.indexOf(evt.label); if (idx >= 0) setCompleted(p => [...p, idx]); setActiveStep(null); }
          else if (evt.event === "stream_start") { setPhase("streaming"); }
          else if (evt.event === "delta") { setOutput(p => p + evt.text); }
          else if (evt.event === "done") { setPhase("done"); }
          else if (evt.event === "error") { setOutput("Error: " + evt.message); setPhase("done"); }
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setOutput("Failed to connect to agent."); setPhase("done");
    }
  }, [goal, segment, budget, duration, channels]);

  const inp: React.CSSProperties = {
    width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
    borderRadius: 8, padding: "8px 12px", fontSize: 12, color: DARK_TEXT,
    outline: "none", boxSizing: "border-box",
  };
  const lbl: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: MUTED, display: "block", marginBottom: 6 };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: "none" }}
      style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 20 }}>

      {/* Left: Form */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: DARK_TEXT, marginBottom: 20 }}>Campaign Planner</div>

        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Campaign Goal</label>
          <textarea value={goal} onChange={e => setGoal(e.target.value)}
            style={{ ...inp, height: 72, resize: "none" }} />
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Target Segment</label>
          <select value={segment} onChange={e => setSegment(e.target.value)} style={{ ...inp, appearance: "none", cursor: "pointer" }}>
            {["BFSI Enterprise", "Enterprise SaaS (500+)", "Mid-Market Technology", "Healthcare", "Manufacturing"].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Budget ($)</label>
          <input value={budget} onChange={e => setBudget(e.target.value)} type="number" style={inp} />
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Duration</label>
          <div style={{ display: "flex", gap: 8 }}>
            {["30", "60", "90"].map(d => (
              <button key={d} onClick={() => setDuration(d)} style={{
                flex: 1, padding: "7px 0", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                background: duration === d ? PRIMARY : PAGE_BG,
                color: duration === d ? "#fff" : DARK_TEXT,
                border: `1px solid ${duration === d ? PRIMARY : BORDER}`,
                transition: "all 0.2s",
              }}>{d} days</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 22 }}>
          <label style={lbl}>Channels</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {["LinkedIn", "Google", "Meta", "Email", "Content"].map(ch => (
              <button key={ch} onClick={() => toggleChannel(ch)} style={{
                padding: "5px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer",
                background: channels.includes(ch) ? `${PRIMARY}15` : PAGE_BG,
                color: channels.includes(ch) ? PRIMARY : MUTED,
                border: `1px solid ${channels.includes(ch) ? PRIMARY : BORDER}`,
                transition: "all 0.2s",
              }}>{channels.includes(ch) ? "✓ " : ""}{ch}</button>
            ))}
          </div>
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={generate} disabled={phase === "pipeline" || phase === "streaming"}
          style={{
            width: "100%", background: (phase === "pipeline" || phase === "streaming") ? MUTED : PRIMARY,
            color: "#fff", border: "none", borderRadius: 10, padding: "12px 0", fontSize: 13,
            fontWeight: 700, cursor: (phase === "pipeline" || phase === "streaming") ? "wait" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
          <Sparkles size={16} />
          {phase === "pipeline" ? "Analyzing…" : phase === "streaming" ? "Generating…" : "Generate Strategy"}
        </motion.button>

        {phase === "done" && (
          <button onClick={() => { setPhase("idle"); setOutput(""); setCompleted([]); }}
            style={{ width: "100%", marginTop: 8, padding: "8px 0", fontSize: 12, fontWeight: 600,
              background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 8, color: MUTED, cursor: "pointer" }}>
            Reset
          </button>
        )}
      </div>

      {/* Right: Output panel */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {phase === "idle" && (
          <div style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, gap: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: `${PRIMARY}12`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Brain size={26} color={PRIMARY} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>Strategy AI Ready</div>
            <div style={{ fontSize: 12, color: MUTED, textAlign: "center", maxWidth: 260 }}>
              Fill in your campaign inputs and click Generate Strategy to get a complete, AI-crafted campaign plan.
            </div>
          </div>
        )}

        {(phase === "pipeline" || phase === "streaming" || phase === "done") && (
          <>
            {/* Pipeline steps */}
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${BORDER}` }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Skott AI — Campaign Strategy Engine</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {PLANNER_STEPS.map((step, i) => {
                  const done = completedSteps.includes(i);
                  const active = activeStep === step;
                  return (
                    <div key={step} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                        background: done ? `${GREEN}20` : active ? `${PRIMARY}15` : BORDER,
                        border: `2px solid ${done ? GREEN : active ? PRIMARY : BORDER}`, transition: "all 0.3s" }}>
                        {done ? <CheckCircle2 size={10} color={GREEN} />
                          : active ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            style={{ width: 8, height: 8, borderRadius: "50%", border: `2px solid ${PRIMARY}`, borderTopColor: "transparent" }} />
                          : <span style={{ width: 5, height: 5, borderRadius: "50%", background: MUTED, display: "block" }} />}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: done ? 600 : active ? 700 : 400, color: done ? DARK_TEXT : active ? PRIMARY : MUTED, transition: "all 0.3s" }}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Streaming output */}
            {output && (
              <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <div style={{ padding: "10px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: phase === "streaming" ? "#22c55e" : GREEN,
                      boxShadow: phase === "streaming" ? "0 0 0 3px #22c55e33" : undefined }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>
                      {phase === "streaming" ? "Generating…" : "Strategy Ready"}
                    </span>
                  </div>
                  {phase === "done" && (
                    <button onClick={() => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                      style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6, cursor: "pointer",
                        background: copied ? `${GREEN}18` : "transparent", color: copied ? GREEN : MUTED,
                        border: `1px solid ${copied ? GREEN : BORDER}` }}>
                      {copied ? "✓ Copied" : "Copy"}
                    </button>
                  )}
                </div>
                <div ref={outputRef} style={{ padding: "16px 20px", overflowY: "auto", maxHeight: 480, flex: 1 }}>
                  <PlannerMarkdown text={output} />
                  {phase === "streaming" && (
                    <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }}
                      style={{ display: "inline-block", width: 7, height: 14, background: PRIMARY, borderRadius: 2, marginLeft: 2, verticalAlign: "middle" }} />
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}

// ─── Tab: Content Pipeline ────────────────────────────────────────────────────
function ContentPipelineTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: "none" }}>
      <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 8 }}>
        {kanbanColumns.map(col => {
          const cards = contentCards.filter(c => c.col === col);
          return (
            <div key={col} style={{ minWidth: 210, flex: "0 0 210px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{col}</span>
                <span style={{ fontSize: 10, fontWeight: 600, background: `${PRIMARY}15`, color: PRIMARY, borderRadius: 10, padding: "1px 7px" }}>{cards.length}</span>
              </div>
              <div style={{ minHeight: 100 }}>
                {cards.map(card => (
                  <KanbanCard key={card.id} card={card} />
                ))}
              </div>
              <button style={{
                width: "100%", border: `1px dashed ${BORDER}`, borderRadius: 8,
                padding: "7px 0", fontSize: 11, color: MUTED, background: "transparent",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
              }}>
                <Plus size={12} /> Add card
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Tab: Channel Orchestration ───────────────────────────────────────────────
function ChannelOrchestrationTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: "none" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {channels.map((ch, i) => (
          <motion.div key={ch.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <ChannelCard ch={ch} />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Tab: Analytics ───────────────────────────────────────────────────────────
function AnalyticsTab() {
  // Donut segments (cumulative pct for CSS)
  const donutData = [
    { label: "LinkedIn", pct: 42, color: "#0077b5" },
    { label: "Google",   pct: 28, color: "#4285f4" },
    { label: "Email",    pct: 18, color: "#059669" },
    { label: "Meta",     pct: 12, color: "#1877f2" },
  ];

  // Build conic-gradient string
  let acc = 0;
  const conicParts = donutData.map(d => {
    const start = acc;
    acc += d.pct;
    return `${d.color} ${start}% ${acc}%`;
  });
  const conicGradient = `conic-gradient(${conicParts.join(", ")})`;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: "none" }}>
      {/* Campaign Performance Table */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 20, marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: DARK_TEXT, marginBottom: 16 }}>Campaign Performance</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Name", "Status", "Spend", "ROAS", "CTR", "CAC", "MQLs", "Revenue"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: 11, fontWeight: 600, color: MUTED, padding: "6px 10px", borderBottom: `1px solid ${BORDER}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {analyticsRows.map((row, i) => (
                <motion.tr
                  key={row.name}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={e => (e.currentTarget.style.background = PAGE_BG)}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{ padding: "10px 10px", fontSize: 12, fontWeight: 600, color: DARK_TEXT, borderBottom: `1px solid ${BORDER}` }}>{row.name}</td>
                  <td style={{ padding: "10px 10px", borderBottom: `1px solid ${BORDER}` }}><StatusBadge status={row.status} /></td>
                  <td style={{ padding: "10px 10px", fontSize: 12, color: DARK_TEXT, borderBottom: `1px solid ${BORDER}` }}>{row.spend}</td>
                  <td style={{ padding: "10px 10px", fontSize: 12, fontWeight: 700, color: row.roas === "—" ? MUTED : GREEN, borderBottom: `1px solid ${BORDER}` }}>{row.roas}</td>
                  <td style={{ padding: "10px 10px", fontSize: 12, color: DARK_TEXT, borderBottom: `1px solid ${BORDER}` }}>{row.ctr}</td>
                  <td style={{ padding: "10px 10px", fontSize: 12, color: DARK_TEXT, borderBottom: `1px solid ${BORDER}` }}>{row.cac}</td>
                  <td style={{ padding: "10px 10px", fontSize: 12, fontWeight: 700, color: DARK_TEXT, borderBottom: `1px solid ${BORDER}` }}>{row.mqls}</td>
                  <td style={{ padding: "10px 10px", fontSize: 12, fontWeight: 700, color: row.revenue === "—" ? MUTED : PRIMARY, borderBottom: `1px solid ${BORDER}` }}>{row.revenue}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20 }}>
        {/* ROAS Trend SVG */}
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: DARK_TEXT, marginBottom: 4 }}>ROAS Trend — 3 Months</div>
          <div style={{ fontSize: 11, color: MUTED, marginBottom: 16 }}>Top 3 campaigns</div>
          <svg viewBox="0 0 300 120" width="100%" height="140" style={{ overflow: "visible" }}>
            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map(y => (
              <line key={y} x1="30" y1={y * 1.0 + 10} x2="300" y2={y * 1.0 + 10} stroke={BORDER} strokeWidth="0.5" strokeDasharray="3,3" />
            ))}
            {/* Y axis labels */}
            {["7×", "5×", "3×", "1×"].map((lbl, i) => (
              <text key={lbl} x="25" y={i * 28 + 18} fontSize="9" fill={MUTED} textAnchor="end">{lbl}</text>
            ))}
            {/* X axis labels */}
            {["Mar", "Apr", "May", "Jun", "Now"].map((lbl, i) => (
              <text key={lbl} x={30 + i * 67} y="118" fontSize="9" fill={MUTED} textAnchor="middle">{lbl}</text>
            ))}
            {/* Lines */}
            {roasTrends.map(t => (
              <g key={t.name}>
                <polyline
                  points={t.points}
                  fill="none" stroke={t.color} strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round"
                  transform="translate(30, 10) scale(2.7, 1)"
                  opacity={0.9}
                />
              </g>
            ))}
            {/* Legend */}
            {roasTrends.map((t, i) => (
              <g key={t.name} transform={`translate(40, ${i * 16 + 15})`}>
                <rect width="18" height="3" rx="2" fill={t.color} y="4" />
                <text x="22" y="11" fontSize="9" fill={DARK_TEXT}>{t.name}</text>
              </g>
            ))}
          </svg>
        </div>

        {/* Channel Attribution Donut */}
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: DARK_TEXT, marginBottom: 4 }}>Channel Attribution</div>
          <div style={{ fontSize: 11, color: MUTED, marginBottom: 16 }}>Revenue influenced %</div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ position: "relative", width: 100, height: 100, flexShrink: 0 }}>
              <div style={{
                width: 100, height: 100, borderRadius: "50%",
                background: conicGradient,
              }} />
              <div style={{
                position: "absolute", top: "50%", left: "50%",
                transform: "translate(-50%, -50%)",
                width: 54, height: 54, borderRadius: "50%",
                background: CARD, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: DARK_TEXT }}>$12.8M</span>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              {donutData.map(d => (
                <div key={d.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: d.color }} />
                    <span style={{ fontSize: 11, color: DARK_TEXT }}>{d.label}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{d.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
// ─── My Campaigns (moved from campaign-planning) ──────────────────────────────

const WORKFLOW_STEPS = [
  { key: "brief",      label: "Brief",    href: "/campaign-planning" },
  { key: "content",    label: "Content",  href: "/content-studio"   },
  { key: "creatives",  label: "Creative", href: "/creative-hub"     },
  { key: "email",      label: "Email",    href: "/email-crm"        },
  { key: "social",     label: "Social",   href: "/social"           },
  { key: "paid-media", label: "Paid",     href: "/paid-media"       },
  { key: "launched",   label: "Launched", href: "#"                 },
] as const;

type WorkflowKey = (typeof WORKFLOW_STEPS)[number]["key"];

const STEP_ICONS: Record<string, string> = {
  brief: "📋", content: "✍️", creatives: "🎨",
  email: "📧", social: "📣", "paid-media": "💰",
};

function LaunchOverlay({ campaignName, steps, success }: {
  campaignName: string;
  steps: { key: string; label: string; sub: string }[];
  success: boolean;
}) {
  const ROW_H = 52;
  const [offset, setOffset] = useState(0);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const drumSteps = steps.length > 0 ? steps : [{ key: "brief", label: "Brief", sub: "Setting up…" }];

  useEffect(() => {
    if (success) { if (timerRef.current) clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setAnimating(true);
      setTimeout(() => { setOffset(prev => (prev + 1) % drumSteps.length); setAnimating(false); }, 300);
    }, 800);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [drumSteps.length, success]);

  const prev = (offset - 1 + drumSteps.length) % drumSteps.length;
  const center = offset;
  const next = (offset + 1) % drumSteps.length;

  return (
    <motion.div key="launch-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: success ? "hsl(142,55%,28%)" : "radial-gradient(ellipse at 50% 40%, #1e0d04 0%, #090402 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0, transition: "background 0.8s ease" }}>
      <AnimatePresence mode="wait">
        {!success ? (
          <motion.div key="drum" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.35)", margin: "0 0 8px", letterSpacing: "0.14em", textTransform: "uppercase" }}>Launching Campaign</p>
              <p style={{ fontSize: 22, fontWeight: 800, color: "#fff", margin: 0, letterSpacing: "-0.01em" }}>{campaignName}</p>
            </div>
            <div style={{ position: "relative", width: 380, height: ROW_H * 3 }}>
              <div style={{ position: "absolute", top: ROW_H, left: 0, right: 0, height: ROW_H, background: "rgba(255,255,255,0.07)", borderTop: "1px solid rgba(255,255,255,0.14)", borderBottom: "1px solid rgba(255,255,255,0.14)", borderRadius: 10, pointerEvents: "none" }} />
              <div style={{ display: "flex", flexDirection: "column", transform: animating ? `translateY(-${ROW_H}px)` : "translateY(0)", transition: animating ? "transform 0.30s cubic-bezier(0.33,1,0.68,1)" : "none" }}>
                {[prev, center, next].map((idx, slot) => {
                  const isCenter = slot === 1;
                  const s = drumSteps[idx];
                  return (
                    <div key={`${idx}-${slot}`} style={{ height: ROW_H, display: "flex", alignItems: "center", gap: 14, padding: "0 20px", opacity: isCenter ? 1 : 0.22, transition: "opacity 0.30s" }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0, background: isCenter ? GREEN : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: isCenter ? `0 0 14px ${GREEN}90` : "none", transition: "background 0.3s, box-shadow 0.3s", fontSize: 14 }}>
                        {isCenter ? "✓" : <span style={{ fontSize: 12 }}>{STEP_ICONS[s.key] ?? "•"}</span>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: isCenter ? 15 : 13, fontWeight: isCenter ? 700 : 400, color: isCenter ? "#fff" : "rgba(255,255,255,0.6)", margin: 0, transition: "font-size 0.3s, color 0.3s" }}>{s.label}</p>
                        {isCenter && <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", margin: "2px 0 0" }}>{s.sub}</p>}
                      </div>
                      {isCenter && <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 99, background: GREEN + "28", color: "#6ddf6d", border: `1px solid ${GREEN}50` }}>Done ✓</span>}
                    </div>
                  );
                })}
              </div>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: ROW_H * 0.85, background: "linear-gradient(to bottom, #0e0602, transparent)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: ROW_H * 0.85, background: "linear-gradient(to top, #0e0602, transparent)", pointerEvents: "none" }} />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {drumSteps.map((_, i) => <div key={i} style={{ width: i === center ? 20 : 6, height: 6, borderRadius: 3, background: i === center ? GREEN : "rgba(255,255,255,0.2)", transition: "width 0.3s, background 0.3s" }} />)}
            </div>
          </motion.div>
        ) : (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 20 }}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            <motion.div animate={{ rotate: [0, 12, -10, 6, -4, 0], scale: [1, 1.18, 1] }} transition={{ duration: 0.7, ease: "easeOut" }} style={{ fontSize: 80 }}>🎉</motion.div>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.4)", margin: "0 0 10px", letterSpacing: "0.14em", textTransform: "uppercase" }}>Campaign Live</p>
              <p style={{ fontSize: 34, fontWeight: 900, color: "#fff", margin: "0 0 8px", letterSpacing: "-0.02em" }}>Successfully Launched!</p>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.5)", margin: "0 0 24px" }}>{campaignName}</p>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                style={{ display: "flex", gap: 8, flexWrap: "wrap" as const, justifyContent: "center", maxWidth: 440 }}>
                {steps.map(s => <span key={s.key} style={{ fontSize: 12, padding: "5px 13px", borderRadius: 99, background: GREEN + "25", color: "#7fe87f", border: `1px solid ${GREEN}40`, fontWeight: 600 }}>{STEP_ICONS[s.key]} {s.label} ✓</span>)}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function MyCampaignsTab({ onContinue }: { onContinue: (id: string) => void }) {
  const { campaigns, loadFromDB, hydrated } = useCampaignStore();

  useEffect(() => { if (!hydrated) loadFromDB(); }, [hydrated, loadFromDB]);

  function stepDone(c: typeof campaigns[0], key: WorkflowKey) {
    if (c.completedSteps.includes(key as never)) return true;
    if (key === "brief") return true;
    if (key === "content") return !!c.generatedContent;
    if (key === "creatives") return !!c.generatedCreatives;
    if (key === "email") return !!c.email?.approvedAt;
    if (key === "social") return !!c.generatedSocialContent;
    return false;
  }

  const REQUIRED: WorkflowKey[] = ["brief","content","creatives","email","social","paid-media"];

  return (
    <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2 style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: 600, color: DARK_TEXT, margin: 0 }}>My Campaign Workflows</h2>
          <p style={{ fontSize: 11, color: MUTED, margin: "3px 0 0" }}>
            {campaigns.length} workflow{campaigns.length === 1 ? "" : "s"} created · click View to reopen
          </p>
        </div>
      </div>

      {campaigns.length === 0 ? (
        <div style={{
          border: `1px dashed ${BORDER}`, borderRadius: 12,
          padding: "40px 24px", textAlign: "center", color: MUTED, fontSize: 13,
        }}>
          No campaigns yet — click <b style={{ color: DARK_TEXT }}>New Campaign</b> at the top to start one.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {campaigns.map((c) => {
            const done = REQUIRED.filter((s) => stepDone(c, s)).length;
            const total = REQUIRED.length;
            const pct = Math.round((done / total) * 100);
            const isComplete = done >= total;
            return (
              <div key={c.id} style={{
                background: "white", border: `1px solid ${BORDER}`, borderRadius: 12,
                padding: 14, display: "flex", flexDirection: "column", gap: 12,
                transition: "border-color 0.15s",
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.brief.name}</p>
                    <p style={{ fontSize: 11, color: MUTED, margin: "3px 0 0" }}>{c.brief.objective || "Campaign"} · {c.status}</p>
                  </div>
                  {isComplete && <CheckCircle size={14} color={GREEN} style={{ flexShrink: 0, marginTop: 3 }} />}
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 10, fontWeight: 600, marginBottom: 4 }}>
                    <span style={{ color: MUTED }}>{done}/{total} stages done</span>
                    <span style={{ color: isComplete ? GREEN : PRIMARY }}>{pct}%</span>
                  </div>
                  <div style={{ height: 4, background: BORDER, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: isComplete ? GREEN : PRIMARY, borderRadius: 2, transition: "width 0.3s" }} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onContinue(c.id)}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      padding: "8px 12px", borderRadius: 9, border: "none",
                      background: PRIMARY, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
                    }}>
                    <Eye size={12} /> View Workflow
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function _UnusedLegacyCampaignsTab({ onContinue }: { onContinue: (id: string) => void }) {
  const { campaigns, loadFromDB, hydrated, launchCampaign } = useCampaignStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [launchSuccess, setLaunchSuccess] = useState(false);
  const [launchedIds, setLaunchedIds] = useState<Set<string>>(new Set());
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => { if (!hydrated) loadFromDB(); }, [hydrated, loadFromDB]);
  useEffect(() => { if (campaigns.length > 0 && !selectedId) setSelectedId(campaigns[0].id); }, [campaigns, selectedId]);

  const active = campaigns.filter(c => !launchedIds.has(c.id));
  const launched = campaigns.filter(c => launchedIds.has(c.id));
  const selected = campaigns.find(c => c.id === selectedId) ?? null;

  async function handleLaunch(id: string) {
    setLaunchingId(id); setLaunchSuccess(false);
    await new Promise(r => setTimeout(r, 5000));
    launchCampaign(id);
    setLaunchSuccess(true);
    await new Promise(r => setTimeout(r, 2400));
    setLaunchingId(null); setLaunchSuccess(false);
    setLaunchedIds(prev => new Set([...prev, id]));
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3500);
  }

  function stepDone(c: typeof campaigns[0], key: WorkflowKey) {
    if (c.completedSteps.includes(key as never)) return true;
    if (key === "brief") return true;
    if (key === "content") return !!c.generatedContent;
    if (key === "creatives") return !!c.generatedCreatives;
    if (key === "email") return !!c.email?.approvedAt;
    if (key === "social") return !!c.generatedSocialContent;
    return false;
  }

  function allStepsDone(c: typeof campaigns[0]) {
    const required: WorkflowKey[] = ["brief","content","creatives","email","social","paid-media"];
    return required.every(s => stepDone(c, s));
  }

  return (
    <div style={{ display: "flex", gap: 20, minHeight: 600 }}>
      {/* Left: campaign list */}
      <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em" }}>In Progress</span>
            <span style={{ fontSize: 11, color: MUTED }}>{active.length}</span>
          </div>
          {active.length === 0 ? (
            <p style={{ padding: "16px", fontSize: 12, color: MUTED }}>No campaigns yet — click &quot;New Campaign&quot; above.</p>
          ) : active.map(c => {
            const isSel = c.id === selectedId;
            const required: WorkflowKey[] = ["brief","content","creatives","email","social","paid-media"];
            const completedCount = required.filter(s => stepDone(c, s)).length;
            return (
              <div key={c.id}>
                <button onClick={() => setSelectedId(c.id)}
                  style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 14px", width: "100%", textAlign: "left", background: isSel ? PRIMARY + "0e" : "transparent", borderLeft: isSel ? `3px solid ${PRIMARY}` : "3px solid transparent", border: "none", cursor: "pointer" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: isSel ? PRIMARY : DARK_TEXT, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.brief.name}</span>
                      {allStepsDone(c) && <CheckCircle size={12} color={GREEN} style={{ flexShrink: 0 }} />}
                    </div>
                    <span style={{ fontSize: 11, color: MUTED }}>{completedCount}/6 steps done</span>
                    <div style={{ marginTop: 6, height: 4, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${(completedCount / 6) * 100}%`, background: allStepsDone(c) ? GREEN : PRIMARY, borderRadius: 99, transition: "width 0.3s" }} />
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
        {launched.length > 0 && (
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
            <div style={{ padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 6 }}>
              <Rocket size={12} color={GREEN} />
              <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.07em" }}>Launched</span>
              <span style={{ fontSize: 11, color: MUTED, marginLeft: "auto" }}>{launched.length}</span>
            </div>
            {launched.map(c => (
              <button key={c.id} onClick={() => setSelectedId(c.id)}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", width: "100%", textAlign: "left", background: selectedId === c.id ? GREEN + "0a" : "transparent", borderLeft: selectedId === c.id ? `3px solid ${GREEN}` : "3px solid transparent", border: "none", borderBottom: `1px solid ${BORDER}`, cursor: "pointer" }}>
                <CheckCircle size={14} color={GREEN} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT }}>{c.brief.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: detail panel */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {!selected ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 400, color: MUTED, gap: 12 }}>
            <Rocket size={36} style={{ opacity: 0.3 }} />
            <p style={{ fontSize: 15 }}>Select a campaign to see details</p>
          </div>
        ) : (
          <motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: DARK_TEXT, margin: 0 }}>{selected.brief.name}</h2>
                <p style={{ fontSize: 13, color: MUTED, margin: "4px 0 0" }}>{selected.brief.objective || "—"} · {selected.brief.targetAudience || "—"}</p>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {launchedIds.has(selected.id) ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 10, background: GREEN + "18", border: `1px solid ${GREEN}40`, color: GREEN, fontSize: 13, fontWeight: 700 }}>
                    <CheckCircle size={15} /> Successfully Launched
                  </span>
                ) : (
                  <button onClick={() => handleLaunch(selected.id)} disabled={launchingId === selected.id}
                    style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 24px", borderRadius: 10, border: "none", background: launchingId === selected.id ? MUTED : PRIMARY, color: "#fff", fontSize: 14, fontWeight: 700, cursor: launchingId === selected.id ? "wait" : "pointer", boxShadow: launchingId === selected.id ? "none" : `0 4px 14px ${PRIMARY}40`, transition: "all 0.2s" }}>
                    {launchingId === selected.id ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Launching…</> : <><Rocket size={16} /> Launch Campaign</>}
                  </button>
                )}
              </div>
            </div>

            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "20px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Workflow Progress</h3>
                {!allStepsDone(selected) && !launchedIds.has(selected.id) && (
                  <button
                    onClick={() => onContinue(selected.id)}
                    style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "5px 12px", borderRadius: 7, border: `1.5px solid ${PRIMARY}`, background: "transparent", color: PRIMARY, fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                  >
                    <ChevronRight size={12} /> Continue
                  </button>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
                {WORKFLOW_STEPS.map((step, i) => {
                  const done = stepDone(selected, step.key as WorkflowKey);
                  const current = !done && selected.currentStep === step.key;
                  const isLast = i === WORKFLOW_STEPS.length - 1;
                  return (
                    <div key={step.key} style={{ display: "flex", alignItems: "center", flex: isLast ? 0 : 1 }}>
                      <a href={done || current ? step.href : undefined as unknown as string}
                        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textDecoration: "none", cursor: done || current ? "pointer" : "default" }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: done ? GREEN : current ? PRIMARY : BORDER, border: current ? `2px solid ${PRIMARY}` : "none", transition: "all 0.2s" }}>
                          {done ? <CheckCircle size={16} color="#fff" /> : <span style={{ fontSize: 12, fontWeight: 700, color: current ? "#fff" : MUTED }}>{i + 1}</span>}
                        </div>
                        <span style={{ fontSize: 10, fontWeight: 600, color: done ? GREEN : current ? PRIMARY : MUTED, whiteSpace: "nowrap" }}>{step.label}</span>
                      </a>
                      {!isLast && <div style={{ flex: 1, height: 2, background: done ? GREEN : BORDER, margin: "0 4px", marginBottom: 20, transition: "background 0.3s" }} />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "20px 24px" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT, margin: "0 0 14px" }}>Campaign Brief</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {[
                  { label: "Objective", value: selected.brief.objective || "—" },
                  { label: "Target Audience", value: selected.brief.targetAudience || "—" },
                  { label: "Launch Date", value: selected.brief.launchDate || "—" },
                  { label: "Budget", value: selected.brief.budget ? `$${selected.brief.budget}` : "—" },
                  { label: "Owner", value: selected.brief.owner || "—" },
                  { label: "Key Message", value: selected.brief.keyMessage || "—" },
                ].map(({ label, value }) => (
                  <div key={label} style={{ background: PAGE_BG, borderRadius: 10, padding: "12px 14px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 4px" }}>{label}</p>
                    <p style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT, margin: 0, lineHeight: 1.4 }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {[
                { label: "Content Studio", done: !!selected.generatedContent, items: selected.generatedContent ? ["Blog post", "Email sequence (3)", "Social posts", "Ad copy", "Landing page"] : [], href: "/content-studio" },
                { label: "Creative Hub", done: !!selected.generatedCreatives, items: selected.generatedCreatives ? ["Creative brief", "4 ad banner formats", "Social graphics", "Email header"] : [], href: "/creative-hub" },
                { label: "Social Studio", done: !!selected.generatedSocialContent, items: selected.generatedSocialContent ? ["Twitter thread", "LinkedIn post", "Newsletter email", "YouTube script", "Instagram Reel"] : [], href: "/social" },
              ].map(({ label, done, items, href }) => (
                <div key={label} style={{ background: CARD, border: `1.5px solid ${done ? GREEN + "40" : BORDER}`, borderRadius: 14, padding: "16px 18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{label}</span>
                    {done ? <CheckCircle size={14} color={GREEN} style={{ marginLeft: "auto" }} /> : <span style={{ marginLeft: "auto", fontSize: 11, color: MUTED }}>Not generated</span>}
                  </div>
                  {done ? (
                    <ul style={{ margin: 0, padding: "0 0 0 14px", display: "flex", flexDirection: "column", gap: 4 }}>
                      {items.map(item => <li key={item} style={{ fontSize: 12, color: MUTED }}>{item}</li>)}
                    </ul>
                  ) : (
                    <a href={href} style={{ fontSize: 12, color: PRIMARY, fontWeight: 600, textDecoration: "none" }}>Go to {label} →</a>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {launchingId && (
          <LaunchOverlay
            campaignName={campaigns.find(c => c.id === launchingId)?.brief.name ?? ""}
            steps={(() => {
              const c = campaigns.find(x => x.id === launchingId);
              if (!c) return [];
              return WORKFLOW_STEPS
                .filter(s => s.key !== "launched" && stepDone(c, s.key as WorkflowKey))
                .map(s => ({
                  key: s.key, label: s.label,
                  sub: s.key === "brief" ? "Campaign goals & target audience set" : s.key === "content" ? "Blog, email & ad copy generated" : s.key === "creatives" ? "Visuals & creatives approved" : s.key === "email" ? "Email sequences scheduled" : s.key === "social" ? "Social posts queued" : s.key === "paid-media" ? "Ad campaigns configured" : "Completed",
                }));
            })()}
            success={launchSuccess}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showConfetti && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "fixed", inset: 0, zIndex: 9998, pointerEvents: "none" }}>
            {Array.from({ length: 32 }).map((_, i) => {
              const angle = (i / 32) * 360;
              const dist = 120 + Math.random() * 200;
              const col = [PRIMARY, GREEN, AMBER, "#e1306c", "#0077b5", "#ff0000"][i % 6];
              return (
                <motion.div key={i}
                  initial={{ x: "50vw", y: "50vh", scale: 0, opacity: 1 }}
                  animate={{ x: `calc(50vw + ${Math.cos((angle * Math.PI) / 180) * dist}px)`, y: `calc(50vh + ${Math.sin((angle * Math.PI) / 180) * dist}px)`, scale: [0, 1, 0.8], opacity: [1, 1, 0], rotate: angle * 2 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  style={{ position: "absolute", width: 8, height: 8, borderRadius: 2, background: col }} />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const OBJECTIVES = ["Lead Generation","Brand Awareness","Product Launch","Event Promotion","Vertical Expansion","Customer Retention"] as const;
const OWNERS = ["Sarah Chen","James Whitfield","Emily Watson","Priya Sharma","Morgan Blake","David Kim"];

function LaunchCampaignModal({ onClose, onCreated }: { onClose: () => void; onCreated: (name: string) => void }) {
  const createCampaign = useCampaignStore((s) => s.createCampaign);
  const router = useRouter();
  const [name, setName] = useState("");
  const [objective, setObjective] = useState<typeof OBJECTIVES[number]>("Lead Generation");
  const [audience, setAudience] = useState("Enterprise");
  const [launchDate, setLaunchDate] = useState("");
  const [budget, setBudget] = useState("50000");
  const [owner, setOwner] = useState("Sarah Chen");
  const [keyMessage, setKeyMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [done, setDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const budgetNum = parseInt(budget.replace(/\D/g, ""), 10) || 0;
  const budgetValid = budgetNum >= 1000;
  const canSubmit = name.trim() && objective && audience.trim() && launchDate && budgetValid && owner && keyMessage.trim();

  function handleFiles(fs: FileList | null) {
    if (!fs) return;
    setFiles(prev => [...prev, ...Array.from(fs).slice(0, 5).map(f => f.name)].slice(0, 5));
  }

  async function handleSaveDraft() {
    createCampaign({ name: name || "Untitled Campaign", objective, targetAudience: audience, launchDate, budget, owner, keyMessage, attachments: files });
    onCreated(name || "Untitled Campaign");
  }

  async function handleGenerate() {
    if (!canSubmit) return;
    setAnalyzing(true);
    const id = createCampaign({ name, objective, targetAudience: audience, launchDate, budget, owner, keyMessage, attachments: files });
    setAnalyzing(false);
    setDone(true);
    onCreated(name);
    router.push(`/content-studio?campaign=${id}`);
  }

  const inp: React.CSSProperties = { width: "100%", padding: "10px 13px", borderRadius: 10, border: `1.5px solid ${BORDER}`, background: "#fff", color: DARK_TEXT, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit" };
  const lbl: React.CSSProperties = { fontSize: 12, fontWeight: 700, color: DARK_TEXT, display: "block", marginBottom: 6 };
  const req = <span style={{ color: RED }}>*</span>;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <motion.div initial={{ scale: 0.94, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.94, opacity: 0, y: 20 }} transition={{ type: "spring", damping: 30, stiffness: 320 }}
          style={{ background: PAGE_BG, borderRadius: 20, width: "100%", maxWidth: 620, maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(0,0,0,0.28)" }}>
          <div style={{ padding: "22px 28px 18px", borderBottom: `1px solid ${BORDER}`, background: CARD, flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: DARK_TEXT }}>Launch New Campaign</h2>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: MUTED }}>Step 1 of 8 — Campaign Brief</p>
              </div>
              <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4, borderRadius: 8, display: "flex" }}><X size={18} /></button>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
              {["Brief","Content","Creative","Email","Social","Paid","Launch","Review"].map((s, i) => (
                <div key={s} style={{ flex: 1 }}>
                  <div style={{ height: 3, borderRadius: 99, background: i === 0 ? PRIMARY : BORDER }} />
                  <div style={{ fontSize: 9, color: i === 0 ? PRIMARY : MUTED, marginTop: 4, fontWeight: 600, textAlign: "center" }}>{s}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
            {done ? (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: "center", padding: "40px 20px" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: GREEN + "18", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}><CheckCircle2 size={28} color={GREEN} /></div>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: DARK_TEXT, margin: "0 0 8px" }}>Campaign Brief Created!</h3>
                <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>"{name}" has been added to your campaign pipeline.<br />Strategist Agent is analyzing competitive landscape…</p>
              </motion.div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <label style={lbl}>Campaign Name {req}</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. BFSI Q3 Lead Gen 2026" style={inp} />
                </div>
                <div>
                  <label style={lbl}>Campaign Objective {req}</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {OBJECTIVES.map(o => (
                      <button key={o} onClick={() => setObjective(o)} style={{ padding: "7px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", background: objective === o ? PRIMARY : "transparent", color: objective === o ? "#fff" : MUTED, border: `1.5px solid ${objective === o ? PRIMARY : BORDER}`, transition: "all 0.15s" }}>{o}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label style={lbl}>Target Audience {req}</label>
                    <select value={audience} onChange={e => setAudience(e.target.value)} style={{ ...inp, appearance: "none" }}>
                      {["Enterprise","Mid-Market","SMB","BFSI Enterprise","Developer","CTO/CIO","CMO/VP Marketing"].map(a => <option key={a}>{a}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Launch Date {req}</label>
                    <input type="date" value={launchDate} onChange={e => setLaunchDate(e.target.value)} style={inp} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label style={lbl}>Budget USD {req}</label>
                    <div style={{ position: "relative" }}>
                      <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: MUTED, fontSize: 13, fontWeight: 700 }}>$</span>
                      <input type="number" value={budget} onChange={e => setBudget(e.target.value)} style={{ ...inp, paddingLeft: 26 }} />
                    </div>
                    {budget && !budgetValid && <p style={{ fontSize: 11, color: RED, margin: "4px 0 0" }}>Minimum $1,000 required</p>}
                  </div>
                  <div>
                    <label style={lbl}>Campaign Owner {req}</label>
                    <select value={owner} onChange={e => setOwner(e.target.value)} style={{ ...inp, appearance: "none" }}>
                      {OWNERS.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={lbl}>Key Message {req}</label>
                  <p style={{ fontSize: 11, color: MUTED, margin: "0 0 6px" }}>What is the single most important thing this campaign should communicate?</p>
                  <textarea value={keyMessage} onChange={e => setKeyMessage(e.target.value.slice(0, 500))} placeholder="e.g. Lyzr AI helps BFSI enterprises deploy AI agents 70% faster…" rows={3} style={{ ...inp, resize: "vertical", minHeight: 80 }} />
                  <p style={{ fontSize: 11, color: MUTED, margin: "4px 0 0", textAlign: "right" }}>{keyMessage.length}/500</p>
                </div>
                <div>
                  <label style={lbl}>Attachments <span style={{ fontWeight: 400, color: MUTED }}>(optional, max 5 files)</span></label>
                  <div onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
                    onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
                    onClick={() => fileInputRef.current?.click()}
                    style={{ border: `2px dashed ${dragging ? PRIMARY : BORDER}`, borderRadius: 12, padding: "22px 16px", textAlign: "center", cursor: "pointer", background: dragging ? PRIMARY + "08" : CARD, transition: "all 0.2s" }}>
                    <Upload size={20} style={{ color: MUTED, marginBottom: 8 }} />
                    <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>Drag & drop files or click to browse</p>
                    <input ref={fileInputRef} type="file" multiple accept=".pdf,.doc,.docx,.pptx,.png,.jpg" style={{ display: "none" }} onChange={e => handleFiles(e.target.files)} />
                  </div>
                  {files.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                      {files.map((f, i) => (
                        <span key={i} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99, background: CARD, border: `1px solid ${BORDER}`, color: DARK_TEXT, display: "flex", alignItems: "center", gap: 5 }}>
                          {f}
                          <button onClick={e => { e.stopPropagation(); setFiles(fs => fs.filter((_, j) => j !== i)); }} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 0, lineHeight: 1 }}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {analyzing && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: PRIMARY + "08", border: `1px solid ${PRIMARY}30`, borderRadius: 12, padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: PRIMARY }} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: PRIMARY }}>Strategist Agent analyzing…</span>
                    </div>
                    {["Scanning competitive landscape…","Pulling keyword gaps…","Identifying audience intent signals…","Generating campaign structure…"].map((t, i) => (
                      <motion.div key={t} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.4 }}
                        style={{ fontSize: 11, color: MUTED, display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                        <CheckCircle2 size={11} color={GREEN} /> {t}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>
            )}
          </div>
          {!done && (
            <div style={{ padding: "16px 28px", borderTop: `1px solid ${BORDER}`, background: CARD, display: "flex", gap: 10, flexShrink: 0 }}>
              <button onClick={onClose} style={{ padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", background: "transparent", color: MUTED, border: `1.5px solid ${BORDER}` }}>Exit</button>
              <button onClick={handleSaveDraft} style={{ padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", background: "transparent", color: PRIMARY, border: `1.5px solid ${PRIMARY}` }}>Save as Draft</button>
              <button onClick={handleGenerate} disabled={!canSubmit || analyzing}
                style={{ flex: 1, padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: canSubmit && !analyzing ? "pointer" : "not-allowed", background: canSubmit && !analyzing ? PRIMARY : BORDER, color: "#fff", border: "none", opacity: canSubmit && !analyzing ? 1 : 0.6, transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {analyzing ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Generating Plan…</> : "✨ Generate Campaign Plan"}
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = ["My Campaigns", "Overview", "Content Pipeline", "Channel Orchestration", "Analytics", "Field Intelligence"];

export default function CampaignsPage() {
  const [activeTab, setActiveTab] = useState("My Campaigns");
  const [showLaunchModal, setShowLaunchModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [resumeCampaignId, setResumeCampaignId] = useState<string | null>(null);
  const [createdToast, setCreatedToast] = useState<string | null>(null);
  const { campaigns } = useCampaignStore();

  function handleCampaignCreated(name: string) {
    setShowLaunchModal(false);
    setCreatedToast(`"${name}" added to pipeline — Strategist Agent is running`);
    setTimeout(() => setCreatedToast(null), 4000);
  }

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ maxWidth: 1600, margin: "0 auto", padding: "32px 28px" }}>
        <PageHeader
          icon={<Rocket size={20} />}
          title="Campaigns"
          description="End-to-end campaign planning, execution, and performance tracking."
          chips={CAMPAIGNS_CHIPS}
          primaryCta={{
            label: "New Campaign",
            icon: <Plus size={14} />,
            onClick: () => setShowWorkflowModal(true),
          }}
        />
        {showLaunchModal && <LaunchCampaignModal onClose={() => setShowLaunchModal(false)} onCreated={handleCampaignCreated} />}
        {showWorkflowModal && (
          <CampaignWorkflowModal
            onClose={() => { setShowWorkflowModal(false); setResumeCampaignId(null); }}
            resumeCampaign={resumeCampaignId ? campaigns.find(c => c.id === resumeCampaignId) : undefined}
          />
        )}
        <AnimatePresence>
          {createdToast && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              style={{ position: "fixed", bottom: 28, right: 28, zIndex: 200, background: DARK_TEXT, color: "#fff", borderRadius: 12, padding: "14px 22px", fontSize: 13, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.22)", display: "flex", alignItems: "center", gap: 8, maxWidth: 420 }}>
              <CheckCircle2 size={16} color={GREEN} /> {createdToast}
            </motion.div>
          )}
        </AnimatePresence>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
          {kpis.map((k, i) => {
            const Icon = k.icon;
            return (
              <motion.div key={k.label}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -2, boxShadow: "0 6px 20px rgba(0,0,0,0.07)" }}
                style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18, cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: `${k.color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={18} color={k.color} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, fontWeight: 600, color: k.dir === "up" ? GREEN : RED }}>
                    {k.dir === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {k.delta}
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: DARK_TEXT, marginBottom: 2 }}>{k.value}</div>
                <div style={{ fontSize: 11, color: MUTED }}>{k.label}</div>
                <div style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>{k.sub}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Sub-tab navigation */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 5, width: "fit-content" }}>
          {TABS.map(tab => (
            <motion.button
              key={tab}
              onClick={() => setActiveTab(tab)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              style={{
                padding: "8px 16px", borderRadius: 9, fontSize: 13, fontWeight: 600,
                cursor: "pointer", border: "none", transition: "all 0.2s",
                background: activeTab === tab ? PRIMARY : "transparent",
                color: activeTab === tab ? "#fff" : MUTED,
                boxShadow: activeTab === tab ? "0 2px 8px rgba(0,0,0,0.12)" : "none",
              }}
            >
              {tab}
            </motion.button>
          ))}
        </div>

        {/* Main content + Sidebar */}
        <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <AnimatePresence mode="wait">
              <motion.div key={activeTab}>
                {activeTab === "My Campaigns"           && <MyCampaignsTab onContinue={(id) => { setResumeCampaignId(id); setShowWorkflowModal(true); }} />}
                {activeTab === "Overview"               && <OverviewTab />}
                {activeTab === "Content Pipeline"       && <ContentPipelineTab />}
                {activeTab === "Channel Orchestration"  && <ChannelOrchestrationTab />}
                {activeTab === "Analytics"              && <AnalyticsTab />}
                {activeTab === "Field Intelligence"     && <FieldIntelligenceTab />}
              </motion.div>
            </AnimatePresence>
          </div>
          <AISidebar />
        </div>
      </div>
    </div>
  );
}
