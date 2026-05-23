"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Database, Upload, Search, FileText, Globe, Link2,
  Trash2, RefreshCcw, CheckCircle, Clock, AlertCircle,
  ChevronDown, ChevronRight, Plus,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";
const DARK_TEXT = "#3a1f0e";

type DocStatus = "indexed" | "indexing" | "failed";
type DocType   = "pdf" | "url" | "notion" | "gdoc";

interface KBDocument {
  id: string;
  name: string;
  type: DocType;
  status: DocStatus;
  size: string;
  chunks: number | null;
  addedAt: string;
  usedBy: string[];
}

const DOCUMENTS: KBDocument[] = [
  {
    id: "doc_001",
    name: "Lyzr Brand Voice Guide v2.3.pdf",
    type: "pdf",
    status: "indexed",
    size: "1.2 MB",
    chunks: 87,
    addedAt: "May 20, 2025",
    usedBy: ["Content Strategist", "Brand QC"],
  },
  {
    id: "doc_002",
    name: "BFSI Marketing Playbook.pdf",
    type: "pdf",
    status: "indexed",
    size: "3.4 MB",
    chunks: 214,
    addedAt: "May 18, 2025",
    usedBy: ["Campaign Strategist", "Content Strategist"],
  },
  {
    id: "doc_003",
    name: "ICP Profiles — Enterprise SaaS.pdf",
    type: "pdf",
    status: "indexed",
    size: "0.8 MB",
    chunks: 63,
    addedAt: "May 15, 2025",
    usedBy: ["Campaign Strategist"],
  },
  {
    id: "doc_004",
    name: "lyzr.ai/blog (live crawl)",
    type: "url",
    status: "indexed",
    size: "—",
    chunks: 312,
    addedAt: "May 22, 2025",
    usedBy: ["SEO Intelligence", "Content Strategist"],
  },
  {
    id: "doc_005",
    name: "Competitor Battlecard Deck.gdoc",
    type: "gdoc",
    status: "indexing",
    size: "—",
    chunks: null,
    addedAt: "Today",
    usedBy: [],
  },
  {
    id: "doc_006",
    name: "Campaign Launch SOP — Notion",
    type: "notion",
    status: "indexed",
    size: "—",
    chunks: 48,
    addedAt: "May 10, 2025",
    usedBy: ["Chief of Staff"],
  },
  {
    id: "doc_007",
    name: "Q2 Messaging Framework.pdf",
    type: "pdf",
    status: "failed",
    size: "2.1 MB",
    chunks: null,
    addedAt: "May 19, 2025",
    usedBy: [],
  },
];

const DOC_TYPE_ICONS: Record<DocType, React.ElementType> = {
  pdf: FileText,
  url: Globe,
  notion: FileText,
  gdoc: FileText,
};

const DOC_TYPE_LABELS: Record<DocType, string> = {
  pdf: "PDF",
  url: "Web URL",
  notion: "Notion",
  gdoc: "Google Doc",
};

const STATUS_CONFIG: Record<DocStatus, { color: string; label: string; icon: React.ElementType }> = {
  indexed:  { color: GREEN,  label: "Indexed",  icon: CheckCircle },
  indexing: { color: AMBER,  label: "Indexing", icon: Clock },
  failed:   { color: "#dc2626", label: "Failed", icon: AlertCircle },
};

function DocRow({ doc, onDelete }: { doc: KBDocument; onDelete: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const TypeIcon = DOC_TYPE_ICONS[doc.type];
  const sc = STATUS_CONFIG[doc.status];
  const StatusIcon = sc.icon;

  return (
    <div style={{ borderTop: `1px solid ${BORDER}` }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 90px 80px 80px 140px 80px",
          alignItems: "center", gap: 12, padding: "12px 20px",
        }}
      >
        <button
          onClick={() => doc.usedBy.length > 0 && setExpanded((v) => !v)}
          style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: doc.usedBy.length > 0 ? "pointer" : "default", textAlign: "left" }}
        >
          {doc.usedBy.length > 0
            ? (expanded ? <ChevronDown size={13} style={{ color: MUTED, flexShrink: 0 }} /> : <ChevronRight size={13} style={{ color: MUTED, flexShrink: 0 }} />)
            : <span style={{ width: 13, flexShrink: 0 }} />
          }
          <TypeIcon size={14} style={{ color: PRIMARY, flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT }}>{doc.name}</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 1 }}>{DOC_TYPE_LABELS[doc.type]} · Added {doc.addedAt}</div>
          </div>
        </button>

        <span style={{ fontSize: 12, color: MUTED }}>{doc.size}</span>
        <span style={{ fontSize: 12, color: MUTED, fontFamily: "monospace" }}>
          {doc.chunks !== null ? doc.chunks.toLocaleString() : "—"}
        </span>
        <span style={{ fontSize: 12, color: MUTED }}>{doc.usedBy.length > 0 ? `${doc.usedBy.length} agent${doc.usedBy.length > 1 ? "s" : ""}` : "—"}</span>

        <span style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 999,
          background: sc.color + "15", color: sc.color,
        }}>
          <StatusIcon size={10} />
          {sc.label}
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {doc.status === "failed" && (
            <button title="Retry indexing" style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 6, color: AMBER }}>
              <RefreshCcw size={13} />
            </button>
          )}
          <button
            title="Remove document"
            onClick={() => onDelete(doc.id)}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 6, color: MUTED }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="agents"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 20px 12px 52px", display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, color: MUTED, marginRight: 4 }}>Used by:</span>
              {doc.usedBy.map((agent) => (
                <span key={agent} style={{
                  fontSize: 11, fontWeight: 600, color: PRIMARY,
                  background: PRIMARY + "12", border: `1px solid ${PRIMARY}30`,
                  borderRadius: 999, padding: "2px 9px",
                }}>
                  {agent}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function KnowledgeBasePage() {
  const [docs, setDocs]     = useState(DOCUMENTS);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | DocType>("all");

  const filtered = docs.filter((d) => {
    const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase());
    const matchType   = typeFilter === "all" || d.type === typeFilter;
    return matchSearch && matchType;
  });

  const handleDelete = (id: string) => setDocs((prev) => prev.filter((d) => d.id !== id));

  const indexedCount = docs.filter((d) => d.status === "indexed").length;
  const totalChunks  = docs.reduce((s, d) => s + (d.chunks ?? 0), 0);
  const agentsUsing  = [...new Set(docs.flatMap((d) => d.usedBy))].length;

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "24px" }}>
      <PageHeader
        icon={<Database size={20} />}
        title="Knowledge Base"
        description="Manage documents, URLs, and integrations that ground your agents in company-specific context."
        primaryCta={{
          label: "Add Document",
          icon: <Plus size={14} />,
          onClick: () => {},
        }}
      />

      {/* Summary KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Documents",  value: String(docs.length),       icon: FileText,   color: PRIMARY },
          { label: "Indexed",          value: String(indexedCount),      icon: CheckCircle, color: GREEN },
          { label: "Total Chunks",     value: totalChunks.toLocaleString(), icon: Database,  color: MUTED },
          { label: "Agents Using KB",  value: String(agentsUsing),       icon: Link2,       color: PRIMARY },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Icon size={14} style={{ color }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif" }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Upload drop zone */}
      <div style={{
        border: `2px dashed ${BORDER}`, borderRadius: 14, padding: "28px 20px",
        background: CARD, marginBottom: 20, display: "flex", flexDirection: "column",
        alignItems: "center", gap: 10, cursor: "pointer",
      }}>
        <Upload size={28} style={{ color: MUTED }} />
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT, margin: 0 }}>Drop files here or click to upload</p>
          <p style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>PDF, DOCX, TXT · Max 50 MB per file</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["Upload PDF", "Add URL", "Connect Notion", "Connect Google Drive"].map((label) => (
            <button
              key={label}
              style={{
                padding: "6px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: "pointer",
                background: CARD, border: `1px solid ${BORDER}`, color: MUTED,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Document table */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
        {/* Toolbar */}
        <div style={{ padding: "12px 20px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "6px 12px", flex: "1 1 200px", maxWidth: 300 }}>
            <Search size={13} style={{ color: MUTED }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents…"
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 12, color: DARK_TEXT }}
            />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {(["all", "pdf", "url", "notion", "gdoc"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                style={{
                  padding: "5px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  border: `1px solid ${BORDER}`,
                  background: typeFilter === t ? PRIMARY : CARD,
                  color: typeFilter === t ? "#fff" : MUTED,
                }}
              >
                {t === "all" ? "All" : DOC_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {/* Column headers */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 90px 80px 80px 140px 80px",
          gap: 12, padding: "8px 20px", background: PAGE_BG,
        }}>
          {["Document", "Size", "Chunks", "Agents", "Status", ""].map((h) => (
            <span key={h} style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</span>
          ))}
        </div>

        {filtered.map((doc) => (
          <motion.div key={doc.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <DocRow doc={doc} onDelete={handleDelete} />
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <div style={{ padding: "48px 0", textAlign: "center", color: MUTED }}>
            <Database size={36} style={{ color: BORDER, marginBottom: 12 }} />
            <p style={{ fontSize: 14 }}>No documents match your filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
