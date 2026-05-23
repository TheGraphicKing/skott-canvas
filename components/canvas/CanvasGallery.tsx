"use client";

import { useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Search, X, Sparkles, Clock, CheckCircle2,
  AlertCircle, FileText, Zap, TrendingUp, Calendar, BarChart3, RefreshCw,
  Filter, Star, Bookmark, Info, Plus,
} from "lucide-react";
import * as LucideAll from "lucide-react";
import { useCanvasStore, type CanvasDocument } from "@/lib/canvas-store";
import { runStubWorkflow } from "@/lib/demo-runner";
import {
  ASSET_CATEGORIES, ASSET_REGISTRY, type AssetDefinition,
  formatGenTime,
} from "@/lib/canvas-asset-registry";
import { DEMO_SCENARIOS, type DemoScenario } from "@/lib/demo-scenario-registry";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";
const PURPLE    = "#7c3aed";

const STATUS_COLORS: Record<CanvasDocument["status"], string> = {
  draft: MUTED,
  generating: BLUE,
  "in-review": AMBER,
  approved: GREEN,
  published: BLUE,
  "changes-requested": "#dc2626",
  failed: "#dc2626",
};

const STATUS_LABELS: Record<CanvasDocument["status"], string> = {
  draft: "Draft",
  generating: "Generating",
  "in-review": "In Review",
  approved: "Approved",
  published: "Published",
  "changes-requested": "Changes Needed",
  failed: "Failed",
};

const PRIMARY_FILTERS = ["All", "Blog", "Web", "Social", "Email", "Playbook", "Sales", "Ads", "Video", "Image"];

const FILTER_TO_CATEGORY: Record<string, string[]> = {
  "All": [],
  "Blog": ["blog-longform"],
  "Web": ["landing-web"],
  "Social": ["social"],
  "Email": ["email"],
  "Playbook": ["playbooks"],
  "Sales": ["sales-enablement"],
  "Ads": ["ads"],
  "Video": ["video-audio"],
  "Image": ["images"],
};

// Static AI Recommendations
const AI_RECOMMENDATIONS = [
  {
    id: "rec-rbi-blog",
    source: "Pipeline Gap",
    sourceColor: "#7c3aed",
    confidence: "High confidence",
    action: "Create a blog on RBI AI guidelines v2",
    rationale: "RBI is expected to publish v2 guidelines in 9 days based on prior cadence. Search volume for 'AI compliance India' typically spikes 4-6× for 21 days post-announcement. You have 4 existing pieces partially relevant but none specifically anchored on RBI v2.",
    impact: "+$95K pipeline",
    assetId: "blog-post",
    prefill: {
      keyMessage: "What the upcoming RBI AI guidelines v2 mean for Indian banks — specific requirements, timelines, and how AgenticOS prepares you for compliance from day 1.",
      audience: "BFSI IT Decision Maker",
      brandVoice: "Lyzr Authoritative",
      kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"],
      length: "long" as const,
    },
  },
  {
    id: "rec-moveworks-response",
    source: "Competitor Move",
    sourceColor: "#dc2626",
    confidence: "High confidence",
    action: "Publish a comparison: Lyzr vs Moveworks for BFSI",
    rationale: "Moveworks published a 'BFSI IT Automation' case study 3 days ago. It's gaining traction in G2 reviews and being referenced in LinkedIn discussions. You have no direct BFSI comparison content. 2 prospects in your pipeline mentioned Moveworks last week.",
    impact: "+$140K pipeline",
    assetId: "comparison-page",
    prefill: {
      keyMessage: "Lyzr vs Moveworks for enterprise BFSI AI: on-prem vs cloud-only, compliance architecture, deployment speed, and the 5 questions every regulated-industry buyer should ask.",
      audience: "Enterprise CMO",
      brandVoice: "Lyzr Technical",
      kbDocs: ["Lyzr vs Moveworks", "AgenticOS Deep-Dive"],
      length: "medium" as const,
    },
  },
  {
    id: "rec-linkedin-campaign",
    source: "Calendar Match",
    sourceColor: "#d97706",
    confidence: "Medium",
    action: "Create 5 LinkedIn posts for Q3 BFSI campaign launch",
    rationale: "Your Q3 BFSI vertical campaign launches in 12 days. The campaign calendar requires 5 LinkedIn posts for week 1 of the launch. 0 posts have been generated for this campaign. Based on your audience data, 78% of your BFSI CMO targets are active on LinkedIn Tuesday-Thursday 9-11am.",
    impact: "Campaign launch ready",
    assetId: "linkedin-single-post",
    prefill: {
      keyMessage: "Q3 BFSI campaign launch LinkedIn post series — 5 posts covering compliance urgency, AgenticOS capabilities, BFSI case study, competitive differentiation, and demo CTA.",
      audience: "Enterprise CMO",
      brandVoice: "Lyzr Authoritative",
      kbDocs: ["BFSI Deployment Case Study"],
      length: "short" as const,
    },
  },
  {
    id: "rec-refresh-pricing",
    source: "Refresh Due",
    sourceColor: "#059669",
    confidence: "High confidence",
    action: "Refresh the AgenticOS pricing page (180 days old)",
    rationale: "Your pricing page at /pricing was last updated 180 days ago. New competitor pricing has changed the market reference point. Your pricing page is missing the new Enterprise tier and the 90-day pilot offer. 34% of your demo-booked visitors viewed the pricing page last.",
    impact: "+8% demo conversion",
    assetId: "pricing-page",
    prefill: {
      keyMessage: "AgenticOS pricing page refresh — update to include Enterprise tier, 90-day pilot program, and address competitive pricing changes from Moveworks and Cognigy.",
      audience: "Enterprise CMO",
      brandVoice: "Lyzr Technical",
      kbDocs: ["Pricing & Packaging Guide", "Lyzr Product Overview"],
      length: "medium" as const,
    },
  },
  {
    id: "rec-abm-hdfc",
    source: "Compounding Plan",
    sourceColor: PRIMARY,
    confidence: "High confidence",
    action: "Generate ABM one-pager for HDFC Bank",
    rationale: "HDFC Bank is in your top-5 target accounts. Your AE Sarah Chen had 2 discovery calls with their CTO's office last month. No personalized content exists for HDFC. The RBI compliance urgency makes this the ideal time for an account-specific brief.",
    impact: "High value",
    assetId: "abm-one-pager",
    prefill: {
      keyMessage: "HDFC Bank ABM one-pager: AgenticOS for RBI compliance program — how it satisfies both RBI AI requirements and HDFC's internal governance framework.",
      audience: "BFSI IT Decision Maker",
      brandVoice: "Lyzr Authoritative",
      kbDocs: ["BFSI Deployment Case Study", "AgenticOS Deep-Dive", "Lyzr Responsible AI Policy"],
      length: "short" as const,
    },
  },
  {
    id: "rec-voice-capture",
    source: "Trending Topic",
    sourceColor: "#0891b2",
    confidence: "Worth exploring",
    action: "Create a thought piece: The CRO's guide to AI governance",
    rationale: "AI governance for the CRO function is trending in LinkedIn discussions (up 340% in 2 weeks). Your current content targets the CTO/CIO. No vendor in the BFSI AI space has published for the CRO buyer. First-mover opportunity for a high-value search cluster.",
    impact: "Medium value",
    assetId: "thought-leadership-article",
    prefill: {
      keyMessage: "The CRO's guide to AI governance in regulated industries — what the Chief Risk Officer needs to know about AI agent audit trails, accountability frameworks, and board reporting.",
      audience: "Enterprise CMO",
      brandVoice: "Lyzr Authoritative",
      kbDocs: ["Lyzr Responsible AI Policy", "AgenticOS Deep-Dive"],
      length: "long" as const,
    },
  },
];

function getIcon(name: string): React.ComponentType<{ size?: number; style?: React.CSSProperties }> {
  const map: Record<string, string> = {
    SendHorizonal: "SendHorizontal",
    PresentationIcon: "Presentation",
    ImageIcon: "Image",
  };
  const resolved = map[name] ?? name;
  const icons = LucideAll as Record<string, unknown>;
  return (icons[resolved] as React.ComponentType<{ size?: number; style?: React.CSSProperties }>) ?? LucideAll.FileText;
}

// ─── Demo Chip (8 universal) ──────────────────────────────────────────────────
function UniversalDemoChip({ scenario, onClick }: { scenario: DemoScenario; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  const Icon = getIcon(scenario.iconName);
  return (
    <div style={{ position: "relative" }}>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: "flex", alignItems: "center", gap: 7, padding: "8px 16px",
          borderRadius: 999, border: `1.5px solid ${PRIMARY}40`, background: CARD,
          color: PRIMARY, fontSize: 12, fontWeight: 600, cursor: "pointer",
          whiteSpace: "nowrap", transition: "border-color 0.15s",
        }}
      >
        <Icon size={13} />
        {scenario.label}
        <Zap size={10} style={{ opacity: 0.5 }} />
      </motion.button>
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            style={{
              position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 50,
              background: "#1a0e06", color: "#f5d9a8", padding: "10px 14px",
              borderRadius: 10, fontSize: 11, maxWidth: 280, lineHeight: 1.5,
              boxShadow: "0 8px 24px rgba(0,0,0,0.25)", pointerEvents: "none",
            }}
          >
            <p style={{ margin: "0 0 4px", fontWeight: 700, color: "#fff" }}>✦ Auto-generates immediately</p>
            <p style={{ margin: 0, opacity: 0.85 }}>{scenario.tooltipPreview}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Asset Card (240×160) ─────────────────────────────────────────────────────
function AssetCard({ asset, docCount, onClick }: {
  asset: AssetDefinition;
  docCount: number;
  onClick: () => void;
}) {
  const Icon = getIcon(asset.iconName);
  return (
    <motion.button
      whileHover={{ y: -2, boxShadow: `0 8px 24px rgba(58,31,14,0.13)` }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      style={{
        width: 240, height: 160, flexShrink: 0,
        borderRadius: 12, border: `1px solid ${BORDER}`,
        background: CARD, cursor: "pointer", padding: 14,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        textAlign: "left", position: "relative", transition: "box-shadow 0.15s",
      }}
    >
      {/* Top row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{
          width: 28, height: 28, borderRadius: 7,
          background: `${PRIMARY}15`, display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={14} style={{ color: PRIMARY }} />
        </div>
        {docCount > 0 && (
          <span style={{
            fontSize: 10, fontWeight: 700, color: AMBER,
            background: `${AMBER}18`, padding: "2px 7px", borderRadius: 999,
          }}>
            {docCount} draft{docCount > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Center */}
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: "0 0 3px", lineHeight: 1.3 }}>
          {asset.displayName}
        </p>
        <p style={{ fontSize: 11, color: MUTED, margin: 0, lineHeight: 1.4, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
          {asset.shortDescription}
        </p>
      </div>

      {/* Bottom row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Clock size={10} style={{ color: MUTED }} />
          <span style={{ fontSize: 10, color: MUTED }}>{formatGenTime(asset.genTimeSec)}</span>
        </div>
        <span style={{ fontSize: 10, color: MUTED }}>
          used {asset.monthlyUsage}× this month
        </span>
      </div>
    </motion.button>
  );
}

// ─── Category Row ─────────────────────────────────────────────────────────────
function CategoryRow({ categoryId, label, assets, scrollRef, onScroll, onCardClick }: {
  categoryId: string;
  label: string;
  assets: AssetDefinition[];
  scrollRef: (el: HTMLDivElement | null) => void;
  onScroll: (dir: "left" | "right") => void;
  onCardClick: (assetId: string) => void;
}) {
  const { documents } = useCanvasStore();

  const getDocCount = (assetId: string) =>
    documents.filter((d) => d.assetId === assetId && d.status === "draft").length;

  if (!assets.length) return null;

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, paddingRight: 4 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>{label}</h3>
        <div style={{ display: "flex", gap: 4 }}>
          <button
            onClick={() => onScroll("left")}
            style={{ width: 26, height: 26, borderRadius: "50%", border: `1px solid ${BORDER}`, background: CARD, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <ChevronLeft size={13} style={{ color: MUTED }} />
          </button>
          <button
            onClick={() => onScroll("right")}
            style={{ width: 26, height: 26, borderRadius: "50%", border: `1px solid ${BORDER}`, background: CARD, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <ChevronRight size={13} style={{ color: MUTED }} />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="canvas-gallery-row"
        style={{
          display: "flex", gap: 12,
          overflowX: "scroll",
          paddingBottom: 4,
        }}
      >
        {assets.map((asset) => (
          <AssetCard
            key={asset.assetId}
            asset={asset}
            docCount={getDocCount(asset.assetId)}
            onClick={() => onCardClick(asset.assetId)}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Recommendation Card ──────────────────────────────────────────────────────
function RecommendationCard({ rec, dismissed, onStart, onDismiss }: {
  rec: (typeof AI_RECOMMENDATIONS)[0];
  dismissed: boolean;
  onStart: () => void;
  onDismiss: () => void;
}) {
  if (dismissed) return null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        width: 320, flexShrink: 0, borderRadius: 12, border: `1px solid ${BORDER}`,
        background: CARD, padding: "14px 16px",
        display: "flex", flexDirection: "column", gap: 10,
      }}
    >
      {/* Top row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{
          fontSize: 10, fontWeight: 700, color: rec.sourceColor,
          background: `${rec.sourceColor}15`, padding: "3px 8px", borderRadius: 999,
        }}>
          {rec.source}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{
            fontSize: 10, color: MUTED,
            background: `${MUTED}15`, padding: "2px 7px", borderRadius: 999,
          }}>
            {rec.confidence}
          </span>
          <button
            onClick={onDismiss}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 2, color: MUTED, display: "flex" }}
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Action */}
      <p style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0, lineHeight: 1.4 }}>
        {rec.action}
      </p>

      {/* Rationale */}
      <p style={{ fontSize: 11, color: MUTED, margin: 0, lineHeight: 1.55, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>
        {rec.rationale}
      </p>

      {/* Bottom row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: GREEN }}>{rec.impact}</span>
        <motion.button
          whileHover={{ opacity: 0.88 }}
          whileTap={{ scale: 0.96 }}
          onClick={onStart}
          style={{
            padding: "6px 14px", borderRadius: 999, border: "none",
            background: PRIMARY, color: "#fff", fontSize: 11, fontWeight: 700,
            cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
          }}
        >
          <Sparkles size={10} /> Start with this
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── Recent Doc Card ──────────────────────────────────────────────────────────
function RecentDocCard({ doc, onClick }: { doc: CanvasDocument; onClick: () => void }) {
  const timeAgo = (ts: number) => {
    const diff = Date.now() - ts;
    if (diff < 60000) return "just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  return (
    <motion.button
      whileHover={{ y: -2, boxShadow: `0 6px 18px rgba(58,31,14,0.1)` }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      style={{
        width: 220, flexShrink: 0, borderRadius: 12, border: `1px solid ${BORDER}`,
        background: "#fff", padding: "12px 14px", cursor: "pointer", textAlign: "left",
        display: "flex", flexDirection: "column", gap: 8,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{
          fontSize: 10, fontWeight: 700, color: STATUS_COLORS[doc.status],
          background: `${STATUS_COLORS[doc.status]}15`, padding: "2px 7px", borderRadius: 999,
        }}>
          {STATUS_LABELS[doc.status]}
        </span>
        <span style={{ fontSize: 10, color: MUTED }}>{timeAgo(doc.updatedAt)}</span>
      </div>
      <p style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT, margin: 0, lineHeight: 1.4, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
        {doc.title}
      </p>
      <span style={{ fontSize: 10, color: MUTED, textTransform: "capitalize" }}>
        {doc.type.replace("-", " ")}
      </span>
    </motion.button>
  );
}

// ─── Main Gallery ─────────────────────────────────────────────────────────────
export function CanvasGallery() {
  const {
    documents, activeDocId, setActiveDoc,
    openNewDialog, openNewDialogWithScenario, openImageDialog,
    dismissedRecommendations, dismissRecommendation,
    galleryFilter, gallerySearch, setGalleryFilter, setGallerySearch,
    setSelectedAssetId,
  } = useCanvasStore();

  const [showSecondaryFilters, setShowSecondaryFilters] = useState(false);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const scrollRow = useCallback((id: string, dir: "left" | "right") => {
    const el = rowRefs.current.get(id);
    if (el) el.scrollBy({ left: dir === "right" ? 720 : -720, behavior: "smooth" });
  }, []);

  const handleCardClick = useCallback((assetId: string) => {
    setSelectedAssetId(assetId);
    if (assetId === "hero-image" || assetId === "social-image" || assetId === "blog-banner" || assetId === "ad-creative" || assetId === "carousel-slide" || assetId === "email-header") {
      openImageDialog();
    } else {
      openNewDialog();
    }
  }, [setSelectedAssetId, openImageDialog, openNewDialog]);

  const handleDemoChipClick = useCallback((scenario: DemoScenario) => {
    if (scenario.prefill.creationType === "image") {
      openImageDialog();
    } else {
      openNewDialogWithScenario(scenario.prefill);
    }
  }, [openImageDialog, openNewDialogWithScenario]);

  const handleRecommendationStart = useCallback((rec: (typeof AI_RECOMMENDATIONS)[0]) => {
    setSelectedAssetId(rec.assetId);
    openNewDialogWithScenario({
      assetId: rec.assetId,
      ...rec.prefill,
    });
  }, [setSelectedAssetId, openNewDialogWithScenario]);

  // Filter categories based on primary filter
  const filteredCategories = ASSET_CATEGORIES.filter((cat) => {
    if (galleryFilter === "All") return true;
    const allowed = FILTER_TO_CATEGORY[galleryFilter] ?? [];
    return allowed.includes(cat.id);
  });

  // Search-filtered assets
  const searchQuery = gallerySearch.toLowerCase().trim();

  const getFilteredAssets = (categoryId: string) => {
    const assets = ASSET_REGISTRY.filter((a) => a.categoryId === categoryId);
    if (!searchQuery) return assets;
    return assets.filter(
      (a) => a.displayName.toLowerCase().includes(searchQuery) || a.shortDescription.toLowerCase().includes(searchQuery)
    );
  };

  const recentDocs = [...documents]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 8);

  return (
    <>
      {/* Scrollbar hiding global style */}
      <style>{`
        .canvas-gallery-row::-webkit-scrollbar { display: none; }
        .canvas-gallery-row { -ms-overflow-style: none; scrollbar-width: none; }
        .canvas-rec-row::-webkit-scrollbar { display: none; }
        .canvas-rec-row { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div style={{ flex: 1, overflowY: "auto", background: PAGE_BG }}>

        {/* ── Region 1: Sticky Header ───────────────────────────────────────── */}
        <div style={{
          position: "sticky", top: 0, zIndex: 20,
          background: PAGE_BG, borderBottom: `1px solid ${BORDER}`,
          padding: "20px 28px 16px",
        }}>
          <h2 style={{
            fontSize: 22, fontWeight: 700, color: DARK_TEXT, margin: "0 0 4px",
            fontFamily: "'Playfair Display', serif",
          }}>
            Choose what to create
          </h2>
          <p style={{ fontSize: 13, color: MUTED, margin: "0 0 16px", lineHeight: 1.5 }}>
            Pick an asset type, or let the CMO Agent suggest one based on this week&apos;s signals
          </p>

          {/* 8 Universal Demo Chips */}
          <div style={{ overflowX: "auto", paddingBottom: 2 }} className="canvas-rec-row">
            <div style={{ display: "flex", gap: 8, paddingBottom: 2 }}>
              {DEMO_SCENARIOS.map((scenario) => (
                <UniversalDemoChip
                  key={scenario.id}
                  scenario={scenario}
                  onClick={() => handleDemoChipClick(scenario)}
                />
              ))}
            </div>
          </div>
        </div>

        <div style={{ padding: "20px 28px 60px" }}>

          {/* ── Search Bar ───────────────────────────────────────────────────── */}
          <div style={{ position: "relative", marginBottom: 14 }}>
            <Search size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: MUTED, pointerEvents: "none" }} />
            <input
              value={gallerySearch}
              onChange={(e) => setGallerySearch(e.target.value)}
              placeholder="Search asset types, recent docs, or describe what you want to create..."
              style={{
                width: "100%", padding: "11px 40px 11px 38px", borderRadius: 10,
                border: `1px solid ${BORDER}`, background: "#fff",
                fontSize: 13, color: DARK_TEXT, outline: "none", boxSizing: "border-box",
              }}
            />
            {gallerySearch && (
              <button
                onClick={() => setGallerySearch("")}
                style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", padding: 2, display: "flex" }}
              >
                <X size={14} style={{ color: MUTED }} />
              </button>
            )}
          </div>

          {/* ── Primary Filter Chips ─────────────────────────────────────────── */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 28, flexWrap: "wrap" }}>
            {PRIMARY_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setGalleryFilter(f)}
                style={{
                  padding: "5px 13px", borderRadius: 999, fontSize: 12, fontWeight: 600,
                  border: `1px solid ${galleryFilter === f ? PRIMARY : BORDER}`,
                  background: galleryFilter === f ? PRIMARY : CARD,
                  color: galleryFilter === f ? "#fff" : MUTED,
                  cursor: "pointer", transition: "all 0.15s",
                }}
              >
                {f}
              </button>
            ))}
            <button
              onClick={() => setShowSecondaryFilters((v) => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "5px 13px", borderRadius: 999, fontSize: 12, fontWeight: 600,
                border: `1px solid ${BORDER}`, background: CARD, color: MUTED,
                cursor: "pointer",
              }}
            >
              <Filter size={11} /> More filters
            </button>
          </div>

          <AnimatePresence>
            {showSecondaryFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: "hidden", marginBottom: 20 }}
              >
                <div style={{
                  display: "flex", gap: 16, padding: "14px 16px", borderRadius: 10,
                  background: CARD, border: `1px solid ${BORDER}`, marginBottom: 16,
                }}>
                  <div>
                    <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 6px" }}>By Status</p>
                    <div style={{ display: "flex", gap: 6 }}>
                      {["draft", "in-review", "approved", "published"].map((s) => (
                        <button key={s} style={{ padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600, border: `1px solid ${BORDER}`, background: PAGE_BG, color: MUTED, cursor: "pointer", textTransform: "capitalize" }}>
                          {s.replace("-", " ")}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Region 2: AI Recommendations ─────────────────────────────────── */}
          {galleryFilter === "All" && !searchQuery && (
            <div style={{ marginBottom: 36 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Sparkles size={15} style={{ color: PRIMARY }} />
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Recommended for You</h3>
                  <span style={{
                    fontSize: 10, fontWeight: 600, color: BLUE,
                    background: `${BLUE}15`, padding: "2px 7px", borderRadius: 999,
                  }}>
                    Backed by workspace data
                  </span>
                </div>
                <button style={{
                  display: "flex", alignItems: "center", gap: 5, padding: "5px 12px",
                  borderRadius: 999, border: `1px solid ${BORDER}`, background: CARD,
                  fontSize: 11, fontWeight: 600, color: MUTED, cursor: "pointer",
                }}>
                  <RefreshCw size={11} /> Refresh
                </button>
              </div>
              <div className="canvas-rec-row" style={{ display: "flex", gap: 14, overflowX: "scroll", paddingBottom: 4 }}>
                <AnimatePresence>
                  {AI_RECOMMENDATIONS.map((rec) => (
                    <RecommendationCard
                      key={rec.id}
                      rec={rec}
                      dismissed={dismissedRecommendations.includes(rec.id)}
                      onStart={() => handleRecommendationStart(rec)}
                      onDismiss={() => dismissRecommendation(rec.id)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* ── Region 3: Recent & In-Progress ───────────────────────────────── */}
          {recentDocs.length > 0 && galleryFilter === "All" && !searchQuery && (
            <div style={{ marginBottom: 36 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Recent & In-Progress</h3>
                <button style={{
                  display: "flex", alignItems: "center", gap: 4, padding: "4px 10px",
                  borderRadius: 999, border: `1px solid ${BORDER}`, background: CARD,
                  fontSize: 11, fontWeight: 600, color: MUTED, cursor: "pointer",
                }}>
                  View all
                </button>
              </div>
              <div className="canvas-rec-row" style={{ display: "flex", gap: 12, overflowX: "scroll", paddingBottom: 4 }}>
                {recentDocs.map((doc) => (
                  <RecentDocCard
                    key={doc.id}
                    doc={doc}
                    onClick={() => setActiveDoc(doc.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── Region 4: Category Gallery Rows ──────────────────────────────── */}
          {searchQuery ? (
            <div>
              <p style={{ fontSize: 12, color: MUTED, marginBottom: 20 }}>
                Search results for &quot;<strong>{gallerySearch}</strong>&quot;
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {ASSET_REGISTRY
                  .filter((a) =>
                    a.displayName.toLowerCase().includes(searchQuery) ||
                    a.shortDescription.toLowerCase().includes(searchQuery)
                  )
                  .map((asset) => (
                    <AssetCard key={asset.assetId} asset={asset} docCount={0} onClick={() => handleCardClick(asset.assetId)} />
                  ))
                }
              </div>
              {ASSET_REGISTRY.filter((a) => a.displayName.toLowerCase().includes(searchQuery) || a.shortDescription.toLowerCase().includes(searchQuery)).length === 0 && (
                <div style={{ padding: "40px 0", textAlign: "center" }}>
                  <p style={{ fontSize: 14, color: MUTED }}>No asset types match &quot;{gallerySearch}&quot;</p>
                  <p style={{ fontSize: 12, color: MUTED, marginTop: 6 }}>Try describing what you want to create — the CMO Agent can help</p>
                </div>
              )}
            </div>
          ) : (
            filteredCategories.map((cat) => {
              const assets = getFilteredAssets(cat.id);
              if (!assets.length) return null;
              return (
                <CategoryRow
                  key={cat.id}
                  categoryId={cat.id}
                  label={cat.label}
                  assets={assets}
                  scrollRef={(el) => {
                    if (el) rowRefs.current.set(cat.id, el);
                    else rowRefs.current.delete(cat.id);
                  }}
                  onScroll={(dir) => scrollRow(cat.id, dir)}
                  onCardClick={handleCardClick}
                />
              );
            })
          )}

          {/* ── Region 5: Footer ─────────────────────────────────────────────── */}
          <div style={{
            marginTop: 20, padding: "16px 20px", borderRadius: 12,
            border: `1px dashed ${BORDER}`, background: `${PRIMARY}04`,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>
              Don&apos;t see what you need? Press{" "}
              <kbd style={{ fontSize: 11, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 4, padding: "1px 5px" }}>⌘N</kbd>{" "}
              for a blank canvas, or ask the CMO Agent.
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => openNewDialog()}
              style={{
                display: "flex", alignItems: "center", gap: 7, padding: "8px 16px",
                borderRadius: 8, border: `1px solid ${PRIMARY}40`, background: CARD,
                color: PRIMARY, fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}
            >
              <Plus size={13} /> Blank document
            </motion.button>
          </div>
        </div>
      </div>
    </>
  );
}
