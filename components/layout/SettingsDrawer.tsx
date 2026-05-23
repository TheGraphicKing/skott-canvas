"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Plus, Trash2, Edit2, Check, ChevronRight,
  Mic2, Users, FileText, Plug, ExternalLink,
  Loader2, CheckCircle2,
} from "lucide-react";
import { COMPOSIO_INTEGRATIONS, DIRECT_INTEGRATIONS } from "@/lib/integrations-catalog";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const BG        = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";

type Tab = "brand-voice" | "audiences" | "knowledge-base" | "integrations";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "brand-voice",    label: "Brand Voice",    icon: Mic2     },
  { id: "audiences",      label: "Audiences",      icon: Users    },
  { id: "knowledge-base", label: "Knowledge Base", icon: FileText },
  { id: "integrations",   label: "Integrations",   icon: Plug     },
];

// ─── Seed data ────────────────────────────────────────────────────────────────
const seedBrandVoices = [
  { id: "bv1", name: "Lyzr Authoritative", desc: "Expert, confident, never jargon-heavy. Active voice throughout. Do: specific proof points, enterprise credibility. Don't: 'revolutionary', 'game-changing', hyperbole." },
  { id: "bv2", name: "Lyzr Technical",     desc: "Precise, architecture-forward, respected-peer tone. Do: concrete specs, architecture details, honest trade-offs. Don't: vague promises, marketing fluff." },
  { id: "bv3", name: "Lyzr Conversational", desc: "Warm, direct, slightly witty. Reads like a smart colleague, not a press release. Do: short sentences, rhetorical questions, honest takes. Don't: corporate speak, passive voice." },
];

const seedAudiences = [
  { id: "au1", name: "Enterprise CMO",           desc: "VP Marketing to CMO at enterprise SaaS (500–10K employees). Cares about pipeline, brand, and proving AI ROI to the board. Pain: too many tools, not enough signal." },
  { id: "au2", name: "BFSI IT Decision Maker",   desc: "Director to VP of IT/Engineering at banks and insurers. Cares about compliance, data sovereignty, audit trails, and on-prem deployment. Pain: can't use cloud AI due to regulation." },
  { id: "au3", name: "AI/ML Engineer",            desc: "Senior IC or tech lead evaluating AI agent frameworks. Cares about SDK quality, model flexibility, latency, and local dev experience. Pain: existing tools lock them into one LLM." },
];

const seedKBDocs = [
  { id: "kb1", name: "Lyzr Product Overview.pdf",          size: "1.8 MB", type: "PDF", indexed: "May 20, 2025", chunks: 147 },
  { id: "kb2", name: "AgenticOS Deep-Dive.pdf",            size: "3.2 MB", type: "PDF", indexed: "May 18, 2025", chunks: 214 },
  { id: "kb3", name: "Lyzr Responsible AI Policy.md",      size: "42 KB",  type: "MD",  indexed: "May 15, 2025", chunks: 38  },
  { id: "kb4", name: "BFSI Deployment Case Study.pdf",     size: "2.1 MB", type: "PDF", indexed: "May 12, 2025", chunks: 89  },
  { id: "kb5", name: "Lyzr vs Moveworks Comparison.md",    size: "28 KB",  type: "MD",  indexed: "May 10, 2025", chunks: 52  },
];

// ─── Sub-panel components ─────────────────────────────────────────────────────

function BrandVoicePanel() {
  const [items, setItems] = useState(seedBrandVoices);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const add = () => {
    if (!newName.trim()) return;
    setItems((p) => [...p, { id: Date.now().toString(), name: newName.trim(), desc: newDesc.trim() }]);
    setNewName(""); setNewDesc(""); setAdding(false);
  };

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="rounded-xl p-3 group" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold" style={{ color: DARK_TEXT }}>{item.name}</p>
              <p className="text-xs mt-0.5" style={{ color: MUTED }}>{item.desc || "No description"}</p>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1.5 rounded-lg hover:bg-white/60" title="Edit">
                <Edit2 size={12} style={{ color: MUTED }} />
              </button>
              <button
                className="p-1.5 rounded-lg hover:bg-red-50"
                title="Delete"
                onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}
              >
                <Trash2 size={12} style={{ color: "#dc2626" }} />
              </button>
            </div>
          </div>
        </div>
      ))}
      {adding ? (
        <div className="rounded-xl p-3 space-y-2" style={{ background: CARD, border: `1px solid ${PRIMARY}40` }}>
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Voice name"
            className="w-full text-sm px-2 py-1.5 rounded-lg outline-none"
            style={{ background: BG, border: `1px solid ${BORDER}`, color: DARK_TEXT }}
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Description (tone, rules, examples…)"
            rows={2}
            className="w-full text-xs px-2 py-1.5 rounded-lg outline-none resize-none"
            style={{ background: BG, border: `1px solid ${BORDER}`, color: DARK_TEXT }}
          />
          <div className="flex gap-2">
            <button
              onClick={add}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
              style={{ background: PRIMARY }}
            >
              <Check size={12} /> Save
            </button>
            <button
              onClick={() => setAdding(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: BORDER, color: MUTED }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:bg-white/60"
          style={{ border: `1px dashed ${BORDER}`, color: MUTED }}
        >
          <Plus size={14} /> Add brand voice
        </button>
      )}
    </div>
  );
}

function AudiencesPanel() {
  const [items, setItems] = useState(seedAudiences);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const add = () => {
    if (!newName.trim()) return;
    setItems((p) => [...p, { id: Date.now().toString(), name: newName.trim(), desc: newDesc.trim() }]);
    setNewName(""); setNewDesc(""); setAdding(false);
  };

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="rounded-xl p-3 group" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold" style={{ color: DARK_TEXT }}>{item.name}</p>
              <p className="text-xs mt-0.5" style={{ color: MUTED }}>{item.desc || "No description"}</p>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1.5 rounded-lg hover:bg-white/60"><Edit2 size={12} style={{ color: MUTED }} /></button>
              <button className="p-1.5 rounded-lg hover:bg-red-50" onClick={() => setItems((p) => p.filter((i) => i.id !== item.id))}>
                <Trash2 size={12} style={{ color: "#dc2626" }} />
              </button>
            </div>
          </div>
        </div>
      ))}
      {adding ? (
        <div className="rounded-xl p-3 space-y-2" style={{ background: CARD, border: `1px solid ${PRIMARY}40` }}>
          <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Audience name"
            className="w-full text-sm px-2 py-1.5 rounded-lg outline-none"
            style={{ background: BG, border: `1px solid ${BORDER}`, color: DARK_TEXT }} />
          <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Role, vertical, pain points…" rows={2}
            className="w-full text-xs px-2 py-1.5 rounded-lg outline-none resize-none"
            style={{ background: BG, border: `1px solid ${BORDER}`, color: DARK_TEXT }} />
          <div className="flex gap-2">
            <button onClick={add} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: PRIMARY }}>
              <Check size={12} /> Save
            </button>
            <button onClick={() => setAdding(false)} className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: BORDER, color: MUTED }}>Cancel</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAdding(true)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:bg-white/60"
          style={{ border: `1px dashed ${BORDER}`, color: MUTED }}>
          <Plus size={14} /> Add audience
        </button>
      )}
    </div>
  );
}

function KnowledgeBasePanel() {
  const [docs, setDocs] = useState(seedKBDocs);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const typeColors: Record<string, string> = { MD: PRIMARY, PDF: "#dc2626", JSON: MUTED, XLSX: GREEN };

  return (
    <div className="space-y-3">
      {docs.map((doc) => (
        <div key={doc.id} className="flex items-center gap-3 rounded-xl p-3 group"
          style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div
            className="text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0"
            style={{ background: (typeColors[doc.type] ?? MUTED) + "18", color: typeColors[doc.type] ?? MUTED }}
          >
            {doc.type}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate" style={{ color: DARK_TEXT }}>{doc.name}</p>
            <p className="text-[10px]" style={{ color: MUTED }}>
              {doc.size}{(doc as { chunks?: number }).chunks ? ` · ${(doc as { chunks: number }).chunks} chunks` : ""}{(doc as { indexed?: string }).indexed ? ` · Indexed ${(doc as { indexed: string }).indexed}` : ""}
            </p>
          </div>
          <button
            className="p-1.5 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            onClick={() => setDocs((p) => p.filter((d) => d.id !== doc.id))}
          >
            <Trash2 size={12} style={{ color: "#dc2626" }} />
          </button>
        </div>
      ))}
      <input ref={fileInputRef} type="file" className="hidden" multiple accept=".md,.pdf,.json,.txt,.xlsx"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          const newDocs = files.map((f) => ({
            id: Date.now().toString() + f.name,
            name: f.name,
            size: `${(f.size / 1024).toFixed(0)} KB`,
            type: f.name.split(".").pop()?.toUpperCase() ?? "FILE",
            indexed: "Indexing…",
            chunks: 0,
          }));
          setDocs((p) => [...p, ...newDocs]);
          e.target.value = "";
        }}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:bg-white/60"
        style={{ border: `1px dashed ${BORDER}`, color: MUTED }}
      >
        <Plus size={14} /> Upload document
      </button>
    </div>
  );
}

function IntegrationsPanel() {
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [connected, setConnected] = useState<Record<string, boolean>>({
    hubspot: true, slack: true,
  });

  const toggle = async (id: string) => {
    setBusy((p) => ({ ...p, [id]: true }));
    await new Promise((r) => setTimeout(r, 900));
    setConnected((p) => ({ ...p, [id]: !p[id] }));
    setBusy((p) => ({ ...p, [id]: false }));
  };

  const shown = [...COMPOSIO_INTEGRATIONS.slice(0, 8), ...DIRECT_INTEGRATIONS.slice(0, 4)];

  return (
    <div className="space-y-2">
      {shown.map((intg) => (
        <div key={intg.id} className="flex items-center gap-3 rounded-xl p-3"
          style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 overflow-hidden"
            style={{ background: BORDER }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://logo.clearbit.com/${intg.id.replace("google-", "google.")}.com`}
              alt={intg.name}
              className="w-5 h-5 object-contain"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: DARK_TEXT }}>{intg.name}</p>
            <p className="text-[10px]" style={{ color: MUTED }}>
              {connected[intg.id] ? "Connected" : "Not connected"}
            </p>
          </div>
          <button
            onClick={() => toggle(intg.id)}
            disabled={!!busy[intg.id]}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all shrink-0"
            style={{
              background: connected[intg.id] ? GREEN + "15" : PRIMARY + "15",
              color: connected[intg.id] ? GREEN : PRIMARY,
            }}
          >
            {busy[intg.id] ? (
              <Loader2 size={11} className="animate-spin" />
            ) : connected[intg.id] ? (
              <><CheckCircle2 size={11} /> Connected</>
            ) : (
              <>Connect</>
            )}
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Main drawer ──────────────────────────────────────────────────────────────

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const [activeTab, setActiveTab] = useState<Tab>("brand-voice");

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40"
            style={{ background: "rgba(0,0,0,0.25)" }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 h-full w-96 z-50 flex flex-col"
            style={{
              background: BG,
              borderLeft: `1px solid ${BORDER}`,
              boxShadow: "-8px 0 40px rgba(0,0,0,0.12)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 h-16 shrink-0"
              style={{ borderBottom: `1px solid ${BORDER}` }}
            >
              <p className="text-sm font-bold font-serif" style={{ color: DARK_TEXT }}>Settings</p>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/60 transition-colors"
              >
                <X size={16} style={{ color: MUTED }} />
              </button>
            </div>

            {/* Tab bar */}
            <div
              className="flex items-center gap-1 px-3 py-2 shrink-0"
              style={{ borderBottom: `1px solid ${BORDER}` }}
            >
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      background: active ? PRIMARY : "transparent",
                      color: active ? "#fff" : MUTED,
                    }}
                  >
                    <Icon size={12} />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Panel content */}
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === "brand-voice"    && <BrandVoicePanel />}
              {activeTab === "audiences"      && <AudiencesPanel />}
              {activeTab === "knowledge-base" && <KnowledgeBasePanel />}
              {activeTab === "integrations"   && <IntegrationsPanel />}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
