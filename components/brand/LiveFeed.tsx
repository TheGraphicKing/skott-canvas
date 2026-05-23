"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, ChevronDown, ChevronUp, AlertTriangle, Star, Check, Send } from "lucide-react";
import { useBrandReputationStore, type BrandMention, type Platform, type Sentiment } from "@/lib/brand-reputation-store";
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
const BLUE      = "#2563eb";
const PURPLE    = "#7c3aed";

const PLATFORM_LABEL: Record<Platform, string> = {
  g2: "G2", capterra: "Capterra", linkedin: "LinkedIn", twitter: "Twitter/X",
  reddit: "Reddit", booking: "Booking.com", trustpilot: "Trustpilot",
  glassdoor: "Glassdoor", producthunt: "Product Hunt",
};

const PLATFORM_COLOR: Record<Platform, string> = {
  g2: "#FF4B4B", capterra: "#0070C0", linkedin: "#0077b5", twitter: "#1d9bf0",
  reddit: "#ff4500", booking: "#003580", trustpilot: "#00b67a",
  glassdoor: "#0caa41", producthunt: "#da552f",
};

const SENTIMENT_COLOR: Record<Sentiment, string> = {
  positive: GREEN, neutral: AMBER, negative: RED, crisis: PURPLE,
};

const SENTIMENT_LABEL: Record<Sentiment, string> = {
  positive: "Positive", neutral: "Neutral", negative: "Negative", crisis: "Crisis",
};

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function Stars({ n }: { n: number }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={10} style={{ color: i <= n ? AMBER : BORDER, fill: i <= n ? AMBER : "none" }} />
      ))}
    </div>
  );
}

function MentionCard({ mention }: { mention: BrandMention }) {
  const [expanded, setExpanded] = useState(mention.isCrisis);
  const { markResponseSent, setDraftResponse } = useBrandReputationStore();
  const createDocument = useCanvasStore((s) => s.createDocument);

  const sentColor = SENTIMENT_COLOR[mention.sentiment];
  const platColor = PLATFORM_COLOR[mention.platform];

  const handleDraftResponse = () => {
    const draft = `Thank you for your feedback. We appreciate you taking the time to share your experience with Lyzr AI. Our team is reviewing this and will be in touch shortly to make this right. Please reach out directly to support@lyzr.ai for immediate assistance.`;
    setDraftResponse(mention.id, draft);
    createDocument({
      type: "social",
      title: `Response to ${PLATFORM_LABEL[mention.platform]} review — ${mention.author}`,
      content: draft,
      status: "draft",
      brandVoice: "Lyzr Authoritative",
      audience: "Review respondent",
      kbDocs: [],
      meta: { source: "brand-reputation", mentionId: mention.id },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1, boxShadow: "0 4px 16px rgba(0,0,0,0.07)" }}
      style={{
        background: CARD,
        border: `1px solid ${mention.isCrisis ? `${PURPLE}40` : BORDER}`,
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5, flexWrap: "wrap" }}>
              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 999, background: `${platColor}18`, color: platColor, fontWeight: 700 }}>
                {PLATFORM_LABEL[mention.platform]}
              </span>
              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 999, background: `${sentColor}15`, color: sentColor, fontWeight: 700 }}>
                {mention.isCrisis && <AlertTriangle size={9} style={{ display: "inline", marginRight: 3 }} />}
                {SENTIMENT_LABEL[mention.sentiment]}
              </span>
              {mention.crisisWord && (
                <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 999, background: `${PURPLE}18`, color: PURPLE, fontWeight: 800 }}>
                  keyword: {mention.crisisWord}
                </span>
              )}
              {mention.rating && <Stars n={mention.rating} />}
              <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>{timeAgo(mention.timestamp)}</span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 3 }}>{mention.author}</div>
            <p style={{ fontSize: 12, color: MUTED, margin: 0, lineHeight: 1.5, display: expanded ? "block" : "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {mention.content}
            </p>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && mention.draftResponse && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ overflow: "hidden" }}
            >
              <div style={{ margin: "10px 0 8px", padding: "10px 12px", borderRadius: 8, background: `${GREEN}10`, border: `1px solid ${GREEN}30` }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Draft Response</div>
                <p style={{ fontSize: 11.5, color: DARK_TEXT, margin: 0, lineHeight: 1.6 }}>{mention.draftResponse}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, paddingTop: 8, borderTop: `1px solid ${BORDER}` }}>
          <button
            onClick={() => setExpanded((x) => !x)}
            style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: MUTED, background: "none", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "4px 9px", cursor: "pointer" }}
          >
            {expanded ? <><ChevronUp size={10} /> Collapse</> : <><ChevronDown size={10} /> Expand</>}
          </button>

          {mention.responded ? (
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: GREEN, marginLeft: "auto" }}>
              <Check size={11} /> Responded
            </span>
          ) : mention.draftResponse ? (
            <button
              onClick={() => markResponseSent(mention.id)}
              style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, padding: "4px 11px", borderRadius: 6, border: "none", background: GREEN, color: "#fff", cursor: "pointer", marginLeft: "auto" }}
            >
              <Send size={10} /> Mark Sent
            </button>
          ) : (
            <button
              onClick={handleDraftResponse}
              style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, padding: "4px 11px", borderRadius: 6, border: "none", background: PRIMARY, color: "#fff", cursor: "pointer", marginLeft: "auto" }}
            >
              <MessageSquare size={10} /> Draft Response
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

const PLATFORM_OPTIONS: Array<{ value: Platform | "all"; label: string }> = [
  { value: "all", label: "All Platforms" },
  { value: "g2", label: "G2" },
  { value: "capterra", label: "Capterra" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "Twitter/X" },
  { value: "reddit", label: "Reddit" },
];

const SENTIMENT_OPTIONS: Array<{ value: Sentiment | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "crisis", label: "Crisis" },
  { value: "negative", label: "Negative" },
  { value: "neutral", label: "Neutral" },
  { value: "positive", label: "Positive" },
];

export function LiveFeed() {
  const { mentions } = useBrandReputationStore();
  const [platformFilter, setPlatformFilter] = useState<Platform | "all">("all");
  const [sentimentFilter, setSentimentFilter] = useState<Sentiment | "all">("all");

  const filtered = mentions.filter((m) => {
    const matchPlatform = platformFilter === "all" || m.platform === platformFilter;
    const matchSentiment = sentimentFilter === "all" || m.sentiment === sentimentFilter;
    return matchPlatform && matchSentiment;
  });

  const crisisCount = mentions.filter((m) => m.isCrisis).length;
  const unrespondedCount = mentions.filter((m) => !m.responded).length;

  return (
    <div style={{ padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value as Platform | "all")}
          style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 11, color: DARK_TEXT, outline: "none", cursor: "pointer" }}
        >
          {PLATFORM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <div style={{ display: "flex", gap: 5 }}>
          {SENTIMENT_OPTIONS.map((o) => {
            const col = o.value === "all" ? PRIMARY : SENTIMENT_COLOR[o.value as Sentiment];
            return (
              <button
                key={o.value}
                onClick={() => setSentimentFilter(o.value as Sentiment | "all")}
                style={{
                  padding: "5px 11px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer", border: "none",
                  background: sentimentFilter === o.value ? col : PAGE_BG,
                  color: sentimentFilter === o.value ? "#fff" : MUTED,
                }}
              >
                {o.label}
              </button>
            );
          })}
        </div>

        <span style={{ fontSize: 11, color: MUTED, marginLeft: "auto" }}>
          {filtered.length} mentions
          {crisisCount > 0 && <span style={{ color: PURPLE, fontWeight: 700, marginLeft: 6 }}>· {crisisCount} crisis</span>}
          {unrespondedCount > 0 && <span style={{ color: RED, marginLeft: 6 }}>· {unrespondedCount} unresponded</span>}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48, color: MUTED }}>
            <MessageSquare size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p style={{ fontSize: 14 }}>No mentions match your filters.</p>
          </div>
        ) : (
          filtered.map((m) => <MentionCard key={m.id} mention={m} />)
        )}
      </div>
    </div>
  );
}
