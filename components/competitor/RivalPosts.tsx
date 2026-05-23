"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, MessageSquare, Globe, ArrowRight, Check, ChevronDown, ChevronUp } from "lucide-react";
import { useCompetitorIntelStore, type RivalPost } from "@/lib/competitor-intel-store";
import { useCanvasStore } from "@/lib/canvas-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const BLUE      = "#2563eb";

const TYPE_ICON = {
  "linkedin-post":   <MessageSquare size={13} />,
  "blog-post":       <FileText size={13} />,
  "comparison-page": <Globe size={13} />,
};

const TYPE_LABEL = {
  "linkedin-post":   "LinkedIn Post",
  "blog-post":       "Blog Post",
  "comparison-page": "Comparison Page",
};

const TYPE_COLOR = {
  "linkedin-post":   BLUE,
  "blog-post":       PRIMARY,
  "comparison-page": "hsl(142,55%,35%)",
};

function timeAgo(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function RivalPostCard({ post }: { post: RivalPost }) {
  const [expanded, setExpanded] = useState(false);
  const [sending, setSending] = useState(false);
  const { sendToCanvas } = useCompetitorIntelStore();
  const createDocument = useCanvasStore((s) => s.createDocument);

  const typeColor = TYPE_COLOR[post.type];

  const handleSendToCanvas = () => {
    setSending(true);
    const docType = post.type === "linkedin-post" ? "social" : post.type === "blog-post" ? "blog" : "landing-page";
    createDocument({
      type: docType as "social" | "blog" | "landing-page",
      title: post.title,
      content: post.content,
      status: "draft",
      brandVoice: "Lyzr Authoritative",
      audience: "Enterprise AI buyers",
      kbDocs: [],
      meta: { source: "competitor-intel", competitor: post.competitor },
    });
    sendToCanvas(post.id);
    setTimeout(() => setSending(false), 800);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1, boxShadow: "0 4px 16px rgba(0,0,0,0.07)" }}
      style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}
    >
      <div style={{ padding: "16px 18px" }}>
        {/* Header row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, padding: "2px 8px", borderRadius: 999, background: `${typeColor}15`, color: typeColor, fontWeight: 700 }}>
                {TYPE_ICON[post.type]}{TYPE_LABEL[post.type]}
              </span>
              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 999, background: `${PRIMARY}10`, color: PRIMARY, fontWeight: 600 }}>
                vs {post.competitor}
              </span>
              <span style={{ fontSize: 10, color: MUTED }}>{timeAgo(post.createdAt)}</span>
            </div>
            <p style={{ fontSize: 13.5, fontWeight: 700, color: DARK_TEXT, margin: "0 0 4px", lineHeight: 1.3 }}>{post.title}</p>
            <p style={{ fontSize: 12, color: MUTED, margin: 0, lineHeight: 1.5 }}>{post.excerpt}</p>
          </div>
        </div>

        {/* Expanded content */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: "hidden" }}
            >
              <div style={{ marginTop: 12, padding: "14px 16px", borderRadius: 10, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
                <pre style={{ fontFamily: "inherit", fontSize: 12, color: DARK_TEXT, margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
                  {post.content}
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${BORDER}` }}>
          <button
            onClick={() => setExpanded((x) => !x)}
            style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: MUTED, background: "none", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "5px 10px", cursor: "pointer" }}
          >
            {expanded ? <><ChevronUp size={11} /> Collapse</> : <><ChevronDown size={11} /> Read full</>}
          </button>

          {post.sentToCanvas ? (
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: GREEN, marginLeft: "auto" }}>
              <Check size={12} /> Sent to Canvas
            </span>
          ) : (
            <button
              onClick={handleSendToCanvas}
              disabled={sending}
              style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, padding: "5px 12px", borderRadius: 6, border: "none", background: sending ? MUTED : PRIMARY, color: "#fff", cursor: sending ? "not-allowed" : "pointer", marginLeft: "auto" }}
            >
              {sending ? "Sending…" : <><ArrowRight size={11} /> Send to Canvas</>}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function RivalPosts() {
  const { rivalPosts } = useCompetitorIntelStore();
  const [typeFilter, setTypeFilter] = useState<RivalPost["type"] | "all">("all");

  const filtered = rivalPosts.filter((p) => typeFilter === "all" || p.type === typeFilter);
  const sentCount = rivalPosts.filter((p) => p.sentToCanvas).length;

  return (
    <div style={{ padding: "20px 0" }}>
      {/* Filter row */}
      <div style={{ display: "flex", gap: 6, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
        {[
          { value: "all" as const, label: `All (${rivalPosts.length})` },
          { value: "linkedin-post" as const, label: "LinkedIn Posts" },
          { value: "blog-post" as const, label: "Blog Posts" },
          { value: "comparison-page" as const, label: "Comparison Pages" },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setTypeFilter(opt.value)}
            style={{ padding: "5px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer", border: "none", background: typeFilter === opt.value ? PRIMARY : PAGE_BG, color: typeFilter === opt.value ? "#fff" : MUTED }}
          >
            {opt.label}
          </button>
        ))}
        {sentCount > 0 && (
          <span style={{ fontSize: 11, color: GREEN, fontWeight: 600, marginLeft: "auto" }}>
            {sentCount} sent to Canvas
          </span>
        )}
      </div>

      {/* Posts list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48, color: MUTED }}>
            <FileText size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p style={{ fontSize: 14 }}>No rival posts yet. Run a scan to generate counter-content.</p>
          </div>
        ) : (
          filtered.map((post) => (
            <RivalPostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  );
}
