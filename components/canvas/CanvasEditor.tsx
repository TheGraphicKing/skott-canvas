"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, Edit2, Globe, Share2, Mail, BookOpen, Image as ImageIcon, FileText,
  CheckCircle2, Clock, Star, Send, Download, Maximize2, RotateCcw, Copy,
  ArrowRight, Calendar, Sparkles, Minimize2,
} from "lucide-react";
import { useCanvasStore, type CanvasDocument, type CreationType } from "@/lib/canvas-store";
import { TextOpToolbar } from "./TextOpToolbar";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";

const TYPE_LABELS: Record<CreationType, string> = {
  blog: "Blog Post",
  "landing-page": "Landing Page",
  social: "Social Post",
  email: "Email",
  playbook: "Playbook",
  image: "Image",
};

const TYPE_ICONS: Record<CreationType, React.ElementType> = {
  blog: FileText,
  "landing-page": Globe,
  social: Share2,
  email: Mail,
  playbook: BookOpen,
  image: ImageIcon,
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

const SOCIAL_PLATFORMS = ["LinkedIn", "X / Twitter", "Instagram", "Facebook"];
const CHAR_LIMITS: Record<string, number> = {
  LinkedIn: 3000, "X / Twitter": 280, Instagram: 2200, Facebook: 63206,
};

function SocialCanvas({ doc }: { doc: CanvasDocument }) {
  const [activePlatform, setActivePlatform] = useState("LinkedIn");
  const { updateContent } = useCanvasStore();

  const slides = doc.content.split("\n\n").filter(Boolean);
  const charLimit = CHAR_LIMITS[activePlatform] ?? 3000;
  const mainText = doc.content.slice(0, charLimit);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Platform tabs */}
      <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${BORDER}`, paddingLeft: 4 }}>
        {SOCIAL_PLATFORMS.map((p) => (
          <button
            key={p}
            onClick={() => setActivePlatform(p)}
            style={{
              padding: "8px 16px", border: "none", background: "none", cursor: "pointer",
              fontSize: 12, fontWeight: 600,
              color: activePlatform === p ? PRIMARY : MUTED,
              borderBottom: activePlatform === p ? `2px solid ${PRIMARY}` : "2px solid transparent",
            }}
          >
            {p}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 280px", gap: 20, padding: 24, overflow: "auto" }}>
        {/* Editor */}
        <div>
          <div style={{ fontSize: 10, color: MUTED, marginBottom: 8, textAlign: "right" }}>
            {doc.content.length} / {charLimit.toLocaleString()} characters
          </div>
          <ContentEditableArea doc={doc} />
        </div>

        {/* Preview card */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Preview</p>
          <div style={{ borderRadius: 12, border: `1px solid ${BORDER}`, overflow: "hidden", background: "#fff" }}>
            {/* Mock platform header */}
            <div style={{ padding: "10px 14px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: PRIMARY + "30", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: PRIMARY }}>L</span>
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Lyzr AI</p>
                <p style={{ fontSize: 9.5, color: MUTED, margin: 0 }}>Just now · {activePlatform}</p>
              </div>
            </div>
            <div style={{ padding: 14 }}>
              <p style={{ fontSize: 11.5, color: DARK_TEXT, lineHeight: 1.6, margin: 0 }}>
                {mainText.slice(0, 280)}{mainText.length > 280 ? "…" : ""}
              </p>
            </div>
          </div>
          {activePlatform === "LinkedIn" && typeof doc.meta?.slideCount === "number" && (
            <p style={{ fontSize: 11, color: MUTED }}>Carousel: {doc.meta.slideCount} slides</p>
          )}
        </div>
      </div>
    </div>
  );
}

function EmailCanvas({ doc }: { doc: CanvasDocument }) {
  const emailBlocks = doc.content.split(/\n---\n/).filter(Boolean);
  const isSequence = doc.meta?.emailType !== "one-off";
  const delayDays = (doc.meta?.delayDays as number) ?? 3;

  return (
    <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
      {isSequence ? (
        <div style={{ position: "relative" }}>
          {/* Timeline line */}
          <div style={{ position: "absolute", left: 20, top: 40, bottom: 20, width: 2, background: BORDER }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {emailBlocks.map((block, i) => (
              <div key={i} style={{ display: "flex", gap: 16 }}>
                {/* Step dot */}
                <div style={{
                  width: 40, height: 40, borderRadius: "50%", background: PRIMARY,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, zIndex: 1, fontSize: 13, fontWeight: 700, color: "#fff",
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY }}>Email {i + 1}</span>
                    {i > 0 && (
                      <span style={{ fontSize: 10, color: MUTED }}>
                        +{i * delayDays} days
                      </span>
                    )}
                  </div>
                  <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16 }}>
                    <pre style={{ fontSize: 12, lineHeight: 1.7, color: DARK_TEXT, fontFamily: "'Georgia', serif", whiteSpace: "pre-wrap", margin: 0 }}>
                      {block.trim()}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <ContentEditableArea doc={doc} />
      )}
    </div>
  );
}

function LandingPageCanvas({ doc }: { doc: CanvasDocument }) {
  const BLOCKS = [
    { id: "hero", label: "Hero" },
    { id: "features", label: "Features" },
    { id: "social-proof", label: "Social Proof" },
    { id: "cta", label: "CTA" },
    { id: "faq", label: "FAQ" },
    { id: "footer", label: "Footer" },
  ];

  return (
    <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {BLOCKS.map((block) => (
          <motion.div
            key={block.id}
            whileHover={{ outline: `1px dashed ${PRIMARY}` }}
            style={{
              border: `1px solid ${BORDER}`, borderRadius: 14,
              overflow: "hidden", background: CARD,
            }}
          >
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "8px 14px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG,
            }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {block.label}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 9, color: MUTED }}>drag to reorder</span>
                <div style={{ cursor: "grab", color: MUTED, fontSize: 12 }}>⠿</div>
              </div>
            </div>
            <div style={{ padding: "14px 16px" }}>
              <p style={{ fontSize: 12.5, color: DARK_TEXT, lineHeight: 1.7, margin: 0, fontFamily: "'Georgia', serif" }}>
                {doc.content.split("\n\n")[BLOCKS.findIndex((b) => b.id === block.id)] ?? `[${block.label} section — click to edit]`}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function PlaybookCanvas({ doc }: { doc: CanvasDocument }) {
  return (
    <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
      <ContentEditableArea doc={doc} />
    </div>
  );
}

const GHOST_SUGGESTIONS: string[] = [
  " — enabling enterprise teams to move from insight to action without manual intervention.",
  " delivering measurable ROI within the first 90 days of deployment.",
  " while maintaining full auditability and compliance with SOC 2 Type II standards.",
  " across BFSI, healthcare, and government sectors where data sovereignty is non-negotiable.",
];

const SLASH_COMMANDS = [
  { label: "H1 — Heading 1",   prefix: "# " },
  { label: "H2 — Heading 2",   prefix: "## " },
  { label: "H3 — Heading 3",   prefix: "### " },
  { label: "— Bullet list",    prefix: "• " },
  { label: "Blockquote",        prefix: "> " },
  { label: "─ Divider",        prefix: "---\n" },
];

function ContentEditableArea({ doc }: { doc: CanvasDocument }) {
  const { updateContent, setSelection } = useCanvasStore();
  const editorRef = useRef<HTMLDivElement>(null);
  const [toolbarAnchor, setToolbarAnchor] = useState<HTMLElement | null>(null);
  const [toolbarVisible, setToolbarVisible] = useState(false);
  const [ghostText, setGhostText] = useState("");
  const [showSlash, setShowSlash] = useState(false);
  const ghostTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseUp = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setToolbarVisible(false);
      setSelection("", null);
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 3) {
      setToolbarVisible(false);
      setSelection("", null);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    // Use a sentinel element at the selection position
    const sentinel = document.createElement("span");
    sentinel.style.position = "fixed";
    sentinel.style.top = `${rect.top}px`;
    sentinel.style.left = `${rect.left}px`;
    document.body.appendChild(sentinel);
    setToolbarAnchor(sentinel);
    setToolbarVisible(true);
    setSelection(text, { start: 0, end: text.length });

    setTimeout(() => document.body.removeChild(sentinel), 0);
  }, [setSelection]);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText;
    updateContent(doc.id, text);
    setGhostText("");
    setShowSlash(false);

    // Check for slash command trigger
    const lines = text.split("\n");
    const lastLine = lines[lines.length - 1];
    if (lastLine === "/") {
      setShowSlash(true);
    }

    // Ghost completion after 1.5s pause
    if (ghostTimerRef.current) clearTimeout(ghostTimerRef.current);
    if (text.trim().length > 20) {
      ghostTimerRef.current = setTimeout(() => {
        const pick = GHOST_SUGGESTIONS[Math.floor(Math.random() * GHOST_SUGGESTIONS.length)];
        setGhostText(pick);
      }, 1500);
    }
  }, [doc.id, updateContent]);

  // Sync content from store to DOM (only on first render)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerText !== doc.content) {
      editorRef.current.innerText = doc.content;
    }
  }, [doc.id]); // Only re-sync when doc changes, not on every content update

  const applySlashCommand = (prefix: string) => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText;
    const lines = text.split("\n");
    lines[lines.length - 1] = prefix;
    editorRef.current.innerText = lines.join("\n");
    updateContent(doc.id, editorRef.current.innerText);
    setShowSlash(false);
    editorRef.current.focus();
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Slash command palette */}
      <AnimatePresence>
        {showSlash && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            style={{
              position: "absolute", top: "100%", left: 0, zIndex: 100,
              background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 10,
              boxShadow: "0 8px 24px rgba(0,0,0,0.12)", minWidth: 220, overflow: "hidden",
            }}
          >
            <div style={{ padding: "6px 10px 4px", fontSize: 9, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em" }}>Slash Commands</div>
            {SLASH_COMMANDS.map((cmd) => (
              <button
                key={cmd.label}
                onMouseDown={(e) => { e.preventDefault(); applySlashCommand(cmd.prefix); }}
                style={{
                  display: "block", width: "100%", padding: "8px 12px", textAlign: "left",
                  background: "none", border: "none", fontSize: 12, color: DARK_TEXT,
                  cursor: "pointer", borderTop: `1px solid ${BORDER}`,
                }}
              >
                {cmd.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onMouseUp={handleMouseUp}
        onKeyDown={(e) => {
          // Accept ghost text with Tab
          if (e.key === "Tab" && ghostText) {
            e.preventDefault();
            if (editorRef.current) {
              editorRef.current.innerText = editorRef.current.innerText + ghostText;
              updateContent(doc.id, editorRef.current.innerText);
            }
            setGhostText("");
            return;
          }
          // Dismiss ghost on Escape
          if (e.key === "Escape") {
            setGhostText("");
            setShowSlash(false);
            return;
          }
          // Cmd+B = Brand Voice
          if ((e.metaKey || e.ctrlKey) && e.key === "b" && !e.shiftKey) {
            const sel = window.getSelection();
            if (sel && !sel.isCollapsed) {
              e.preventDefault();
              handleMouseUp();
            }
          }
        }}
        style={{
          minHeight: 400,
          fontSize: 15,
          lineHeight: 1.8,
          color: DARK_TEXT,
          fontFamily: "'Georgia', 'Times New Roman', serif",
          outline: "none",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      />
      <TextOpToolbar
        anchorEl={toolbarAnchor}
        visible={toolbarVisible}
        onClose={() => { setToolbarVisible(false); setSelection("", null); }}
      />

      {/* Ghost text completion hint */}
      <AnimatePresence>
        {ghostText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              marginTop: 4, padding: "5px 10px", borderRadius: 7,
              background: `${PRIMARY}08`, border: `1px dashed ${PRIMARY}25`,
              display: "flex", alignItems: "center", gap: 8,
            }}
          >
            <span style={{ fontSize: 13, color: MUTED + "80", fontFamily: "'Georgia', serif", fontStyle: "italic", flex: 1 }}>
              {ghostText}
            </span>
            <span style={{ fontSize: 10, color: MUTED, flexShrink: 0 }}>Tab to accept · Esc to dismiss</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Deliverables Block ───────────────────────────────────────────────────────

function LifecycleActionBar({ doc }: { doc: CanvasDocument }) {
  const { updateStatus } = useCanvasStore();
  const [toast, setToast] = useState<string | null>(null);

  const fire = (label: string, next?: CanvasDocument["status"]) => {
    if (next) updateStatus(doc.id, next);
    setToast(label);
    setTimeout(() => setToast(null), 2800);
  };

  const cfg: { label: string; color: string; action: () => void; secondary?: { label: string; action: () => void }[] } | null =
    doc.status === "draft" ? {
      label: "Send for Review",
      color: AMBER,
      action: () => fire("Sent for review — reviewers notified", "in-review"),
      secondary: [
        { label: "Duplicate", action: () => fire("Duplicated to new draft") },
        { label: "Export", action: () => fire("Export triggered") },
      ],
    }
    : doc.status === "generating" ? {
      label: "Pause Workflow",
      color: BLUE,
      action: () => fire("Workflow paused"),
      secondary: [{ label: "Abort", action: () => fire("Workflow aborted", "failed") }],
    }
    : doc.status === "in-review" ? {
      label: "Approve",
      color: GREEN,
      action: () => fire("Approved ✓", "approved"),
      secondary: [
        { label: "Request Changes", action: () => fire("Changes requested — author notified", "changes-requested") },
        { label: "Recall to Draft", action: () => fire("Recalled to draft", "draft") },
      ],
    }
    : doc.status === "changes-requested" ? {
      label: "Resubmit for Review",
      color: AMBER,
      action: () => fire("Resubmitted for review", "in-review"),
      secondary: [],
    }
    : doc.status === "approved" ? {
      label: "Publish",
      color: BLUE,
      action: () => fire("Published ✓", "published"),
      secondary: [
        { label: "Schedule", action: () => fire("Scheduling opened") },
        { label: "Duplicate", action: () => fire("Duplicated") },
      ],
    }
    : doc.status === "published" ? {
      label: "View Performance",
      color: GREEN,
      action: () => fire("Performance dashboard opened"),
      secondary: [
        { label: "Duplicate to Draft", action: () => fire("Duplicated as new draft") },
        { label: "Repurpose", action: () => fire("Repurpose engine opened") },
      ],
    }
    : doc.status === "failed" ? {
      label: "Retry from Failed Step",
      color: "#dc2626",
      action: () => fire("Retrying workflow…", "generating"),
      secondary: [
        { label: "Retry from Beginning", action: () => fire("Retrying from start…", "generating") },
        { label: "Discard", action: () => fire("Discarded", "draft") },
      ],
    }
    : null;

  if (!cfg) return null;

  return (
    <div style={{ padding: "10px 20px", borderBottom: `1px solid ${BORDER}`, background: `${cfg.color}08`, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <motion.button
        whileHover={{ opacity: 0.9 }}
        whileTap={{ scale: 0.97 }}
        onClick={cfg.action}
        style={{ padding: "7px 16px", borderRadius: 8, border: "none", background: cfg.color, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}
      >
        <CheckCircle2 size={12} /> {cfg.label}
      </motion.button>
      {cfg.secondary?.map(({ label, action }) => (
        <button
          key={label}
          onClick={action}
          style={{ padding: "6px 12px", borderRadius: 7, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
        >
          {label}
        </button>
      ))}
      <AnimatePresence>
        {toast && (
          <motion.span
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            style={{ fontSize: 11, color: GREEN, fontWeight: 600, marginLeft: 8 }}
          >
            ✓ {toast}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function DeliverablesBlock({ doc }: { doc: CanvasDocument }) {
  const { focusMode, toggleFocusMode } = useCanvasStore();
  const [sentToast, setSentToast] = useState<string | null>(null);

  const handleAction = (label: string) => {
    setSentToast(label);
    setTimeout(() => setSentToast(null), 2800);
  };

  const handleDownload = (format: string) => {
    const content = format === "md" ? doc.content
      : format === "html" ? `<!DOCTYPE html><html><body><h1>${doc.title}</h1><p>${doc.content.replace(/\n/g, "<br>")}</p></body></html>`
      : doc.content;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title.replace(/\s+/g, "-").toLowerCase()}.${format === "html" ? "html" : format === "md" ? "md" : "txt"}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      borderTop: `1px solid ${BORDER}`, background: PAGE_BG,
      padding: "12px 20px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {/* Download group */}
        <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Download:</span>
        {(["md", "html", "pdf", "docx"] as const).map((fmt) => (
          <button
            key={fmt}
            onClick={() => handleDownload(fmt)}
            style={{
              padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer",
              border: `1px solid ${BORDER}`, background: CARD, color: DARK_TEXT,
              display: "flex", alignItems: "center", gap: 4,
            }}
          >
            <Download size={9} /> {fmt.toUpperCase()}
          </button>
        ))}

        <div style={{ width: 1, height: 20, background: BORDER, margin: "0 4px" }} />

        {/* Action group */}
        {[
          { label: "Insert", icon: ArrowRight },
          { label: "CMO Approval", icon: Send },
          { label: "→ Campaigns", icon: ArrowRight },
          { label: "Schedule", icon: Calendar },
          { label: "Repurpose", icon: RotateCcw },
          { label: "Variants", icon: Sparkles },
        ].map(({ label, icon: Icon }) => (
          <button
            key={label}
            onClick={() => handleAction(label)}
            style={{
              padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer",
              border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY,
              display: "flex", alignItems: "center", gap: 4,
            }}
          >
            <Icon size={9} /> {label}
          </button>
        ))}

        {/* Focus mode */}
        <button
          onClick={toggleFocusMode}
          style={{
            marginLeft: "auto", padding: "4px 9px", borderRadius: 6, fontSize: 10,
            border: `1px solid ${BORDER}`, background: focusMode ? PRIMARY : CARD,
            color: focusMode ? "#fff" : MUTED, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 4,
          }}
        >
          {focusMode ? <Minimize2 size={9} /> : <Maximize2 size={9} />}
          {focusMode ? "Exit Focus" : "Focus Mode"}
        </button>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {sentToast && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            style={{
              marginTop: 8, padding: "5px 12px", borderRadius: 7,
              background: `${GREEN}15`, border: `1px solid ${GREEN}25`,
              fontSize: 11, color: GREEN, fontWeight: 600,
            }}
          >
            ✓ {sentToast} action triggered
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CanvasEditorProps {
  doc: CanvasDocument;
}

export function CanvasEditor({ doc }: CanvasEditorProps) {
  const { updateTitle, updateStatus, focusMode } = useCanvasStore();
  const [editingTitle, setEditingTitle] = useState(false);
  const TypeIcon = TYPE_ICONS[doc.type];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#fff" }}>
      {/* Breadcrumb + title */}
      <div style={{ padding: "14px 24px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED, marginBottom: 8 }}>
          <span>Canvas</span>
          <ChevronRight size={11} />
          <TypeIcon size={11} />
          <span>{TYPE_LABELS[doc.type]}</span>
          <ChevronRight size={11} />
          <span style={{ color: PRIMARY }}>{doc.title}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {editingTitle ? (
            <input
              autoFocus
              defaultValue={doc.title}
              onBlur={(e) => { updateTitle(doc.id, e.target.value); setEditingTitle(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") { updateTitle(doc.id, (e.target as HTMLInputElement).value); setEditingTitle(false); } }}
              style={{
                flex: 1, fontSize: 20, fontWeight: 700, color: DARK_TEXT,
                background: "none", border: "none", outline: `1px solid ${PRIMARY}`,
                borderRadius: 4, padding: "2px 6px", fontFamily: "'Playfair Display', serif",
              }}
            />
          ) : (
            <h1
              onClick={() => setEditingTitle(true)}
              style={{
                flex: 1, fontSize: 20, fontWeight: 700, color: DARK_TEXT, margin: 0, cursor: "text",
                fontFamily: "'Playfair Display', serif", lineHeight: 1.3,
              }}
            >
              {doc.title}
            </h1>
          )}
          <button
            onClick={() => setEditingTitle(true)}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 6 }}
          >
            <Edit2 size={13} style={{ color: MUTED }} />
          </button>

          {/* Status selector */}
          <select
            value={doc.status}
            onChange={(e) => updateStatus(doc.id, e.target.value as CanvasDocument["status"])}
            style={{
              padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, border: "none",
              background: STATUS_COLORS[doc.status] + "18",
              color: STATUS_COLORS[doc.status],
              cursor: "pointer", outline: "none",
            }}
          >
            <option value="draft">Draft</option>
            <option value="generating">Generating</option>
            <option value="in-review">In Review</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
            <option value="changes-requested">Changes Needed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Content area */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {doc.type === "social" ? (
          <SocialCanvas doc={doc} />
        ) : doc.type === "email" ? (
          <EmailCanvas doc={doc} />
        ) : doc.type === "landing-page" ? (
          <LandingPageCanvas doc={doc} />
        ) : doc.type === "image" ? (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: PAGE_BG }}>
            {doc.meta?.imageUrl ? (
              <img src={doc.meta.imageUrl as string} alt="Generated" style={{ maxWidth: "80%", maxHeight: "80%", borderRadius: 12 }} />
            ) : (
              <div style={{ textAlign: "center", color: MUTED }}>
                <ImageIcon size={40} style={{ color: BORDER, marginBottom: 12 }} />
                <p style={{ fontSize: 14 }}>Image will appear here after generation</p>
              </div>
            )}
          </div>
        ) : (
          <div style={{ flex: 1, padding: "24px 40px", overflowY: "auto" }}>
            <ContentEditableArea doc={doc} />
          </div>
        )}
      </div>

      {/* Lifecycle primary action bar */}
      <LifecycleActionBar doc={doc} />

      {/* Deliverables + actions bar */}
      <DeliverablesBlock doc={doc} />
    </div>
  );
}
