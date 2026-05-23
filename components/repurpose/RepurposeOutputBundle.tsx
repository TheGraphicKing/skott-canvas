"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle, X, RotateCcw, Download, Calendar, Send,
  ExternalLink, Sparkles, TrendingUp, Layers, FileText,
} from "lucide-react";
import { useState } from "react";
import { useRepurposeStore, type OutputCard } from "@/lib/repurpose-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";
const RED       = "#dc2626";
const BLUE      = "#2563eb";
const PURPLE    = "#7c3aed";

function scoreColor(score: number) {
  if (score >= 80) return GREEN;
  if (score >= 65) return BLUE;
  if (score >= 50) return AMBER;
  return RED;
}

function downloadCard(card: OutputCard) {
  const content = `${card.title}\n${"─".repeat(60)}\nFormat: ${card.formatLabel}\nAudience: ${card.audience}\nPredicted Score: ${card.predictedScore}/100\n\n${card.body}`;
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${card.formatId}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function OutputCardItem({ card }: { card: OutputCard }) {
  const { approveCard, discardCard, pivotCard, scheduleCard } = useRepurposeStore();
  const [expanded, setExpanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2000); };

  const isDiscarded = card.status === "discarded";
  const isApproved  = card.status === "approved";
  const isPivoted   = card.status === "pivoted";

  const color = scoreColor(card.predictedScore);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isDiscarded ? 0.4 : 1, y: 0 }}
      style={{
        background: CARD, border: `1px solid ${isApproved ? `${GREEN}40` : isPivoted ? `${PURPLE}30` : BORDER}`,
        borderRadius: 12, overflow: "hidden", marginBottom: 10, position: "relative",
      }}
    >
      {/* Status stripe */}
      {(isApproved || isPivoted) && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: isApproved ? GREEN : PURPLE,
        }} />
      )}

      {/* Card header */}
      <div style={{ padding: "12px 14px 10px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
              <span style={{
                fontSize: 8, fontWeight: 800, padding: "2px 6px", borderRadius: 4,
                background: `${PRIMARY}12`, color: PRIMARY, textTransform: "uppercase", letterSpacing: "0.05em",
              }}>
                {card.category}
              </span>
              {isApproved && (
                <span style={{ fontSize: 8, fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: `${GREEN}15`, color: GREEN }}>
                  APPROVED
                </span>
              )}
              {isPivoted && (
                <span style={{ fontSize: 8, fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: `${PURPLE}15`, color: PURPLE }}>
                  PIVOTED
                </span>
              )}
              {card.scheduledSlot && (
                <span style={{ fontSize: 8, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: `${BLUE}12`, color: BLUE }}>
                  SCHEDULED
                </span>
              )}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, lineHeight: 1.4 }}>
              {card.formatLabel}
            </div>
            <div style={{ fontSize: 10, color: MUTED, marginTop: 1 }}>
              {card.audience}
            </div>
          </div>

          {/* Score */}
          <div style={{ textAlign: "center", flexShrink: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color }}>{card.predictedScore}</div>
            <div style={{ fontSize: 8, color: MUTED, fontWeight: 600 }}>SCORE</div>
          </div>
        </div>

        {/* Preview */}
        <div
          onClick={() => setExpanded(!expanded)}
          style={{
            marginTop: 8, padding: "8px 10px", borderRadius: 7,
            background: PAGE_BG, border: `1px solid ${BORDER}`,
            cursor: "pointer",
          }}
        >
          <p style={{
            fontSize: 11, color: DARK_TEXT, margin: 0, lineHeight: 1.5,
            overflow: "hidden", display: "-webkit-box",
            WebkitLineClamp: expanded ? undefined : 2, WebkitBoxOrient: "vertical",
          }}>
            {card.body}
          </p>
          {!expanded && (
            <span style={{ fontSize: 10, color: PRIMARY, fontWeight: 600, display: "block", marginTop: 4 }}>
              Expand preview ↓
            </span>
          )}
        </div>
      </div>

      {/* Action row */}
      <div style={{
        display: "flex", gap: 4, padding: "8px 14px 12px",
        flexWrap: "wrap",
      }}>
        <button
          onClick={() => { approveCard(card.id); showToast("Approved — queued for scheduling"); }}
          disabled={isApproved}
          style={{
            display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 6,
            border: `1px solid ${isApproved ? GREEN : `${GREEN}40`}`,
            background: isApproved ? `${GREEN}15` : CARD,
            color: isApproved ? GREEN : MUTED,
            fontSize: 10, fontWeight: 700, cursor: isApproved ? "default" : "pointer",
          }}
        >
          <CheckCircle size={10} /> {isApproved ? "Approved" : "Approve"}
        </button>

        <button
          onClick={() => { scheduleCard(card.id, "Scheduled"); showToast("Added to content calendar"); }}
          style={{
            display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 6,
            border: `1px solid ${BORDER}`, background: CARD, color: MUTED,
            fontSize: 10, fontWeight: 600, cursor: "pointer",
          }}
        >
          <Calendar size={10} /> Schedule
        </button>

        <button
          onClick={() => { downloadCard(card); showToast("Downloaded"); }}
          style={{
            display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 6,
            border: `1px solid ${BORDER}`, background: CARD, color: MUTED,
            fontSize: 10, fontWeight: 600, cursor: "pointer",
          }}
        >
          <Download size={10} /> Download
        </button>

        <button
          onClick={() => showToast("Opening in Canvas…")}
          style={{
            display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 6,
            border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY,
            fontSize: 10, fontWeight: 600, cursor: "pointer",
          }}
        >
          <ExternalLink size={10} /> Canvas
        </button>

        <button
          onClick={() => { pivotCard(card.id); showToast("Format pivoted — select new target"); }}
          style={{
            display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 6,
            border: `1px solid ${BORDER}`, background: CARD, color: MUTED,
            fontSize: 10, fontWeight: 600, cursor: "pointer",
          }}
        >
          <RotateCcw size={10} /> Pivot
        </button>

        <button
          onClick={() => { discardCard(card.id); showToast("Discarded"); }}
          style={{
            display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 6,
            border: `1px solid ${RED}20`, background: CARD, color: RED,
            fontSize: 10, fontWeight: 600, cursor: "pointer",
          }}
        >
          <X size={10} /> Discard
        </button>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute", bottom: 8, right: 12,
              padding: "4px 10px", borderRadius: 6, background: DARK_TEXT,
              color: "#fff", fontSize: 10, fontWeight: 700, pointerEvents: "none",
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function RepurposeOutputBundle() {
  const { outputCards, running, runComplete, downloadAll, exportICS, openDrawer } = useRepurposeStore();
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  if (!running && !runComplete) return null;

  const approved  = outputCards.filter((c) => c.status === "approved").length;
  const discarded = outputCards.filter((c) => c.status === "discarded").length;
  const pending   = outputCards.filter((c) => c.status === "pending").length;
  const avgScore  = outputCards.length > 0
    ? Math.round(outputCards.reduce((s, c) => s + c.predictedScore, 0) / outputCards.length)
    : 0;

  return (
    <div style={{ marginTop: 24 }}>
      {/* Bundle header */}
      <div style={{
        background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
        padding: "14px 18px", marginBottom: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Layers size={15} style={{ color: PRIMARY }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Repurpose Bundle</span>
          {runComplete && (
            <span style={{
              fontSize: 9, fontWeight: 800, padding: "2px 7px", borderRadius: 99,
              background: `${GREEN}15`, color: GREEN, marginLeft: "auto",
            }}>
              {outputCards.length} outputs ready
            </span>
          )}
        </div>

        {runComplete && (
          <>
            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 12 }}>
              {[
                { label: "Total",     value: outputCards.length,     color: PRIMARY },
                { label: "Approved",  value: approved,               color: GREEN   },
                { label: "Pending",   value: pending,                color: AMBER   },
                { label: "Avg Score", value: `${avgScore}/100`,      color: BLUE    },
              ].map((stat) => (
                <div key={stat.label} style={{ textAlign: "center", padding: "8px 0", borderRadius: 8, background: PAGE_BG }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: 9, color: MUTED, fontWeight: 600 }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Bundle actions */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                onClick={() => { downloadAll(); showToast(`Downloading ${outputCards.filter(c => c.status !== "discarded").length} files…`); }}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8,
                  border: "none", background: PRIMARY, color: "#fff",
                  fontSize: 11, fontWeight: 700, cursor: "pointer",
                }}
              >
                <Download size={11} /> Download All ({outputCards.filter(c => c.status !== "discarded").length})
              </button>

              <button
                onClick={() => { exportICS(); showToast("Calendar exported — import .ics into Google Calendar"); }}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8,
                  border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY,
                  fontSize: 11, fontWeight: 600, cursor: "pointer",
                }}
              >
                <Calendar size={11} /> Export ICS
              </button>

              <button
                onClick={() => showToast("Slack digest sent to #marketing-pipeline")}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8,
                  border: `1px solid ${BORDER}`, background: CARD, color: MUTED,
                  fontSize: 11, fontWeight: 600, cursor: "pointer",
                }}
              >
                <Send size={11} /> Send to Slack
              </button>

              <button
                onClick={() => openDrawer()}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8,
                  border: `1px solid ${BORDER}`, background: CARD, color: MUTED,
                  fontSize: 11, fontWeight: 600, cursor: "pointer",
                }}
              >
                <Sparkles size={11} /> New Run
              </button>
            </div>
          </>
        )}

        {running && !runComplete && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: PRIMARY, animation: "ping 1s ease-in-out infinite" }} />
            <span style={{ fontSize: 11, color: MUTED }}>Engine running — 9 agents processing your source…</span>
          </div>
        )}
      </div>

      {/* Cards grid */}
      {runComplete && outputCards.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 0 }}>
          {outputCards.map((card) => (
            <OutputCardItem key={card.id} card={card} />
          ))}
        </div>
      )}

      {/* Predicted impact */}
      {runComplete && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: 16, padding: "14px 18px", borderRadius: 12,
            background: `${GREEN}08`, border: `1px solid ${GREEN}25`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
            <TrendingUp size={13} style={{ color: GREEN }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Predicted Impact — 90 Days</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {[
              { label: "Pipeline Influence",  value: "$2.4M",    icon: <FileText size={11} /> },
              { label: "Estimated Reach",     value: "48,000",   icon: <TrendingUp size={11} /> },
              { label: "Content ROI",         value: "6.8×",     icon: <Layers size={11} /> },
            ].map((item) => (
              <div key={item.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: GREEN, marginBottom: 2 }}>{item.value}</div>
                <div style={{ fontSize: 9, color: MUTED, fontWeight: 600 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Global toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed", bottom: 24, right: 24,
              padding: "10px 18px", borderRadius: 10, background: GREEN,
              color: "#fff", fontSize: 12, fontWeight: 700, zIndex: 2000,
            }}
          >
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@keyframes ping{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );
}
