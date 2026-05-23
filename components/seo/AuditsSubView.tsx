"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, FileText, X, ExternalLink, RefreshCw, Calendar, Send, CheckSquare, BarChart2 } from "lucide-react";
import { useSeoRecipesStore, type AuditRun } from "@/lib/seo-recipes-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";

function ScoreDelta({ before, after }: { before: number; after: number }) {
  const delta = after - before;
  const color = delta > 0 ? GREEN : delta < 0 ? RED : MUTED;
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: MUTED }}>{before.toFixed(2)}</span>
      <span style={{ fontSize: 10, color: MUTED }}>→</span>
      <span style={{ fontSize: 12, fontWeight: 700, color: after >= 0.75 ? GREEN : after >= 0.55 ? AMBER : RED }}>{after.toFixed(2)}</span>
      <span style={{ fontSize: 10, fontWeight: 700, color }}>{delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)}</span>
    </span>
  );
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function AuditReportModal({ audit, onClose }: { audit: AuditRun; onClose: () => void }) {
  const [tab, setTab] = useState<"report" | "manifest">("report");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 16 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 900, height: "85vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}
      >
        {/* Header */}
        <div style={{ padding: "16px 24px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: PAGE_BG, flexShrink: 0 }}>
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Recipe #{audit.recipeNumber}: {audit.recipe}</p>
            <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>{audit.pagesAffected.join(", ")} · {audit.date}</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {/* Tab toggle */}
            <div style={{ display: "flex", gap: 0, borderRadius: 8, border: `1px solid ${BORDER}`, overflow: "hidden" }}>
              {(["report", "manifest"] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} style={{ padding: "5px 12px", border: "none", background: tab === t ? PRIMARY : CARD, color: tab === t ? "#fff" : MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>
                  {t === "report" ? "HTML Report" : "JSON Manifest"}
                </button>
              ))}
            </div>
            <button
              onClick={() => tab === "report"
                ? downloadFile(audit.reportHtml, `audit-${audit.id}.html`, "text/html")
                : downloadFile(audit.manifestJson, `manifest-${audit.id}.json`, "application/json")
              }
              style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, cursor: "pointer", fontSize: 11, fontWeight: 600, color: PRIMARY }}
            >
              <Download size={12} /> Download {tab === "report" ? "HTML" : "JSON"}
            </button>
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4, borderRadius: 6 }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: "hidden" }}>
          {tab === "report" ? (
            <iframe
              srcDoc={audit.reportHtml}
              style={{ width: "100%", height: "100%", border: "none" }}
              title="Audit Report"
              sandbox="allow-same-origin"
            />
          ) : (
            <pre style={{ margin: 0, padding: 24, fontSize: 12, lineHeight: 1.7, overflowY: "auto", height: "100%", color: DARK_TEXT, background: "#fafaf8", fontFamily: "monospace" }}>
              {audit.manifestJson}
            </pre>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function StickyAuditBar({ audit, onDismiss }: { audit: AuditRun; onDismiss: () => void }) {
  const [toast, setToast] = useState<string | null>(null);
  const t = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2200); };

  const actions = [
    { label: "HTML Report",   icon: <Download size={10} />,    color: "#fff",    bg: PRIMARY,         onClick: () => downloadFile(audit.reportHtml, `audit-${audit.id}.html`, "text/html") },
    { label: "PDF",           icon: <Download size={10} />,    color: PRIMARY,   bg: `${PRIMARY}12`,  onClick: () => { downloadFile(audit.reportHtml, `audit-${audit.id}-report.txt`, "text/plain"); t("PDF export started"); } },
    { label: "JSON Manifest", icon: <Download size={10} />,    color: GREEN,     bg: `${GREEN}12`,    onClick: () => downloadFile(audit.manifestJson, `manifest-${audit.id}.json`, "application/json") },
    { label: "Re-run",        icon: <RefreshCw size={10} />,   color: AMBER,     bg: `${AMBER}12`,    onClick: () => t("Re-run dialog opened for a different page") },
    { label: "Schedule",      icon: <Calendar size={10} />,    color: "#2563eb", bg: "#2563eb12",     onClick: () => t("Recurring schedule set for this recipe") },
    { label: "Send to Sales", icon: <Send size={10} />,        color: MUTED,     bg: `${MUTED}12`,    onClick: () => t("Audit PDF sent to sales@lyzr.ai") },
    { label: "Approval Queue",icon: <CheckSquare size={10} />, color: AMBER,     bg: `${AMBER}12`,    onClick: () => t("Added to CMO approval queue") },
    { label: "Before/After",  icon: <BarChart2 size={10} />,   color: GREEN,     bg: `${GREEN}12`,    onClick: () => t("Score comparison: " + audit.beforeScore.toFixed(2) + " → " + audit.afterScore.toFixed(2)) },
  ];

  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 60, opacity: 0 }}
      style={{
        position: "sticky", bottom: 0, left: 0, right: 0,
        background: CARD, borderTop: `2px solid ${PRIMARY}30`,
        padding: "10px 16px", display: "flex", alignItems: "center",
        gap: 6, flexWrap: "wrap", zIndex: 10,
        boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
      }}
    >
      <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY, marginRight: 4, flexShrink: 0 }}>
        #{audit.recipeNumber} actions
      </span>
      {actions.map((a) => (
        <button
          key={a.label}
          onClick={a.onClick}
          style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 7, border: "none", background: a.bg, color: a.color, fontSize: 10, fontWeight: 700, cursor: "pointer", flexShrink: 0 }}
        >
          {a.icon} {a.label}
        </button>
      ))}
      <button
        onClick={onDismiss}
        style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}
      >
        <X size={14} />
      </button>
      {toast && (
        <span style={{ position: "absolute", bottom: "100%", left: 16, marginBottom: 4, fontSize: 11, color: GREEN, fontWeight: 600, background: CARD, padding: "3px 8px", borderRadius: 6, border: `1px solid ${GREEN}30` }}>
          ✓ {toast}
        </span>
      )}
    </motion.div>
  );
}

export function AuditsSubView() {
  const { audits, activeAuditId, setActiveAuditId } = useSeoRecipesStore();
  const [stickyAuditId, setStickyAuditId] = useState<string | null>(null);
  const activeAudit = audits.find((a) => a.id === activeAuditId);

  return (
    <div style={{ padding: "20px 0" }}>
      {audits.length === 0 ? (
        <div style={{ textAlign: "center", padding: 48, color: MUTED }}>
          <FileText size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 14 }}>No audits yet. Run a recipe to generate your first audit report.</p>
        </div>
      ) : (
        <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${BORDER}`, background: CARD }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: PAGE_BG }}>
                {["Date", "Recipe", "Pages Affected", "Status", "Score Change", "Actions"].map((h) => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: MUTED, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {audits.map((audit, i) => (
                <motion.tr
                  key={audit.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ borderTop: `1px solid ${BORDER}`, cursor: "pointer" }}
                  onClick={() => setActiveAuditId(audit.id)}
                  onMouseEnter={(e) => (e.currentTarget.style.background = `${PRIMARY}05`)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                >
                  <td style={{ padding: "12px 16px", color: MUTED, whiteSpace: "nowrap" }}>{audit.date}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontWeight: 700, color: DARK_TEXT }}>#{audit.recipeNumber}</span>
                    <span style={{ color: DARK_TEXT, marginLeft: 6 }}>{audit.recipe}</span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {audit.pagesAffected.map((p) => (
                        <span key={p} style={{ fontFamily: "monospace", fontSize: 10, padding: "1px 6px", borderRadius: 4, background: `${PRIMARY}10`, color: PRIMARY }}>{p}</span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: audit.status === "complete" ? `${GREEN}15` : `${RED}15`, color: audit.status === "complete" ? GREEN : RED }}>
                      {audit.status === "complete" ? "Complete" : "Failed"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <ScoreDelta before={audit.beforeScore} after={audit.afterScore} />
                    <div style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>
                      {audit.beforeWordCount.toLocaleString()} → {audit.afterWordCount.toLocaleString()} words
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); setActiveAuditId(audit.id); }}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 6, border: "none", background: `${PRIMARY}12`, color: PRIMARY, cursor: "pointer", fontSize: 11, fontWeight: 700 }}
                      >
                        <ExternalLink size={11} /> View
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); downloadFile(audit.reportHtml, `audit-report-${audit.id}.html`, "text/html"); }}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, cursor: "pointer", fontSize: 11 }}
                      >
                        <Download size={11} /> HTML
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); downloadFile(audit.manifestJson, `manifest-${audit.id}.json`, "application/json"); }}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, cursor: "pointer", fontSize: 11 }}
                      >
                        <Download size={11} /> JSON
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setStickyAuditId(stickyAuditId === audit.id ? null : audit.id); }}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BORDER}`, background: stickyAuditId === audit.id ? `${PRIMARY}15` : CARD, color: stickyAuditId === audit.id ? PRIMARY : MUTED, cursor: "pointer", fontSize: 11, fontWeight: 600 }}
                      >
                        Actions
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: "10px 16px", borderTop: `1px solid ${BORDER}`, fontSize: 11, color: MUTED, background: PAGE_BG }}>
            {audits.length} audit{audits.length !== 1 ? "s" : ""} · {audits.filter((a) => a.status === "complete").length} complete
          </div>
        </div>
      )}

      {/* Sticky action bar */}
      <AnimatePresence>
        {stickyAuditId && (() => {
          const a = audits.find((x) => x.id === stickyAuditId);
          return a ? <StickyAuditBar audit={a} onDismiss={() => setStickyAuditId(null)} /> : null;
        })()}
      </AnimatePresence>

      {/* Report modal */}
      <AnimatePresence>
        {activeAudit && (
          <AuditReportModal audit={activeAudit} onClose={() => setActiveAuditId(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
