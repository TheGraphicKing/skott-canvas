"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, FileText, Share2, Mail, BookOpen, Image as ImageIcon,
  Globe, ChevronLeft, ChevronRight, Search, MoreHorizontal,
  Copy, Edit2, FolderOpen, CheckCircle2, Trash2, Clock, Layers,
} from "lucide-react";
import { useCanvasStore, type CanvasDocument, type CreationType } from "@/lib/canvas-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";

const TYPE_ICONS: Record<CreationType, React.ElementType> = {
  blog: FileText,
  "landing-page": Globe,
  social: Share2,
  email: Mail,
  playbook: BookOpen,
  image: ImageIcon,
};

const TYPE_LABELS: Record<CreationType, string> = {
  blog: "Blog",
  "landing-page": "Landing Page",
  social: "Social",
  email: "Email",
  playbook: "Playbook",
  image: "Image",
};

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

function groupByDate(docs: CanvasDocument[]) {
  const now = Date.now();
  const oneDayMs = 86400000;
  const groups: { label: string; docs: CanvasDocument[] }[] = [
    { label: "Today",     docs: [] },
    { label: "Yesterday", docs: [] },
    { label: "This Week", docs: [] },
    { label: "Older",     docs: [] },
  ];

  for (const doc of docs) {
    const age = now - doc.updatedAt;
    if (age < oneDayMs)         groups[0].docs.push(doc);
    else if (age < oneDayMs * 2) groups[1].docs.push(doc);
    else if (age < oneDayMs * 7) groups[2].docs.push(doc);
    else                         groups[3].docs.push(doc);
  }
  return groups.filter((g) => g.docs.length > 0);
}

interface ContextMenuState {
  docId: string;
  x: number;
  y: number;
}

const FILTER_TYPES: Array<{ id: "all" | CreationType; label: string }> = [
  { id: "all",          label: "All" },
  { id: "blog",         label: "Blogs" },
  { id: "landing-page", label: "Landing" },
  { id: "social",       label: "Social" },
  { id: "email",        label: "Emails" },
  { id: "playbook",     label: "Playbooks" },
  { id: "image",        label: "Images" },
];

export function LeftRail() {
  const {
    documents, activeDocId, leftRailOpen, typeFilter, searchQuery,
    setActiveDoc, openNewDialog, toggleLeftRail, setTypeFilter, setSearchQuery,
    deleteDocument, duplicateDocument, updateStatus,
  } = useCanvasStore();

  const [ctxMenu, setCtxMenu] = useState<ContextMenuState | null>(null);

  const filtered = documents.filter((d) => {
    const matchType = typeFilter === "all" || d.type === typeFilter;
    const matchSearch = !searchQuery || d.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchSearch;
  });
  const grouped = groupByDate(filtered);

  const handleContextMenu = (e: React.MouseEvent, docId: string) => {
    e.preventDefault();
    setCtxMenu({ docId, x: e.clientX, y: e.clientY });
  };

  if (!leftRailOpen) {
    return (
      <div style={{
        width: 32, background: CARD, borderRight: `1px solid ${BORDER}`,
        display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 12,
      }}>
        <button
          onClick={toggleLeftRail}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}
        >
          <ChevronRight size={16} style={{ color: MUTED }} />
        </button>
      </div>
    );
  }

  return (
    <>
      <div style={{
        width: 220, flexShrink: 0, background: CARD, borderRight: `1px solid ${BORDER}`,
        display: "flex", flexDirection: "column", height: "100%",
      }}>
        {/* Top bar */}
        <div style={{ padding: "10px 12px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={() => openNewDialog()}
            style={{
              flex: 1, display: "flex", alignItems: "center", gap: 6,
              padding: "7px 10px", borderRadius: 8, background: PRIMARY, border: "none",
              cursor: "pointer", color: "#fff", fontSize: 12, fontWeight: 600,
            }}
          >
            <Plus size={13} /> New
          </button>
          <button
            onClick={toggleLeftRail}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 6 }}
          >
            <ChevronLeft size={14} style={{ color: MUTED }} />
          </button>
        </div>

        {/* Search */}
        <div style={{ padding: "8px 12px" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 7, padding: "5px 9px",
          }}>
            <Search size={11} style={{ color: MUTED }} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search…"
              style={{ flex: 1, background: "none", border: "none", outline: "none", fontSize: 11.5, color: DARK_TEXT }}
            />
          </div>
        </div>

        {/* Type filter chips */}
        <div style={{ padding: "0 8px 8px", display: "flex", flexWrap: "wrap", gap: 4 }}>
          {FILTER_TYPES.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTypeFilter(id)}
              style={{
                padding: "3px 8px", borderRadius: 999, fontSize: 10, fontWeight: 600, cursor: "pointer",
                border: `1px solid ${BORDER}`,
                background: typeFilter === id ? PRIMARY : PAGE_BG,
                color: typeFilter === id ? "#fff" : MUTED,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Document list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 4px" }}>
          {grouped.length === 0 ? (
            <div style={{ padding: "24px 12px", textAlign: "center", color: MUTED }}>
              <Layers size={24} style={{ color: BORDER, marginBottom: 8 }} />
              <p style={{ fontSize: 12 }}>No creations yet</p>
            </div>
          ) : (
            grouped.map(({ label, docs }) => (
              <div key={label}>
                <div style={{ padding: "8px 10px 4px", fontSize: 9, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em" }}>
                  {label}
                </div>
                {docs.map((doc) => {
                  const Icon = TYPE_ICONS[doc.type];
                  const isActive = doc.id === activeDocId;
                  return (
                    <motion.button
                      key={doc.id}
                      onClick={() => setActiveDoc(doc.id)}
                      onContextMenu={(e) => handleContextMenu(e, doc.id)}
                      whileHover={{ background: PAGE_BG }}
                      style={{
                        width: "100%", display: "flex", alignItems: "flex-start", gap: 7,
                        padding: "7px 10px", borderRadius: 8, border: "none", cursor: "pointer", textAlign: "left",
                        background: isActive ? PRIMARY + "18" : "transparent",
                        outline: isActive ? `1px solid ${PRIMARY}30` : "none",
                      }}
                    >
                      <Icon size={13} style={{ color: isActive ? PRIMARY : MUTED, flexShrink: 0, marginTop: 1 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: 11.5, fontWeight: 600, color: isActive ? PRIMARY : DARK_TEXT,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {doc.title}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                          <Clock size={9} style={{ color: MUTED }} />
                          <span style={{ fontSize: 9.5, color: MUTED }}>
                            {new Date(doc.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </span>
                          <span style={{
                            fontSize: 9, fontWeight: 700, padding: "0px 5px", borderRadius: 999,
                            background: STATUS_COLORS[doc.status] + "18",
                            color: STATUS_COLORS[doc.status],
                          }}>
                            {STATUS_LABELS[doc.status]}
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Bottom: Asset Library */}
        <div style={{ borderTop: `1px solid ${BORDER}`, padding: "8px 12px" }}>
          <button style={{
            width: "100%", display: "flex", alignItems: "center", gap: 6,
            padding: "7px 10px", borderRadius: 8, background: PAGE_BG, border: `1px solid ${BORDER}`,
            cursor: "pointer", color: MUTED, fontSize: 11, fontWeight: 600,
          }}>
            <ImageIcon size={12} /> Asset Library
          </button>
        </div>
      </div>

      {/* Context menu */}
      <AnimatePresence>
        {ctxMenu && (
          <>
            <div
              style={{ position: "fixed", inset: 0, zIndex: 299 }}
              onClick={() => setCtxMenu(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.1 }}
              style={{
                position: "fixed", top: ctxMenu.y, left: ctxMenu.x, zIndex: 300,
                background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10,
                padding: 6, boxShadow: "0 8px 24px rgba(0,0,0,0.15)", minWidth: 160,
              }}
            >
              {[
                { icon: Copy, label: "Duplicate", action: () => duplicateDocument(ctxMenu.docId) },
                { icon: Edit2, label: "Rename", action: () => {} },
                { icon: FolderOpen, label: "Move to Folder", action: () => {} },
                { icon: CheckCircle2, label: "Send for Review", action: () => { updateStatus(ctxMenu.docId, "in-review"); } },
                { icon: Trash2, label: "Delete", action: () => deleteDocument(ctxMenu.docId), danger: true },
              ].map(({ icon: Icon, label, action, danger }) => (
                <button
                  key={label}
                  onClick={() => { action(); setCtxMenu(null); }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: 8,
                    padding: "7px 10px", borderRadius: 7, background: "none", border: "none",
                    cursor: "pointer", fontSize: 12, fontWeight: 500,
                    color: danger ? "#dc2626" : DARK_TEXT, textAlign: "left",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = danger ? "#fee2e2" : PAGE_BG; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "none"; }}
                >
                  <Icon size={12} />
                  {label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
