"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Lightbulb } from "lucide-react";
import { useCompetitorIntelStore, type GapCell, type GapStatus } from "@/lib/competitor-intel-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";

const STATUS_COLOR: Record<GapStatus, string> = { Strong: GREEN, Parity: AMBER, Gap: RED };
const STATUS_BG:    Record<GapStatus, string> = { Strong: `${GREEN}14`, Parity: `${AMBER}14`, Gap: `${RED}14` };

const COMPETITORS = [
  { key: "lyzr" as const,     name: "Lyzr",       domain: "lyzr.ai",         isUs: true },
  { key: "moveworks" as const, name: "Moveworks",  domain: "moveworks.com",   isUs: false },
  { key: "adeptAi" as const,  name: "Adept AI",   domain: "adept.ai",        isUs: false },
  { key: "sierraAi" as const, name: "Sierra AI",  domain: "sierra.ai",       isUs: false },
  { key: "cognigy" as const,  name: "Cognigy",    domain: "cognigy.com",     isUs: false },
];

function CompetitorLogo({ domain, name }: { domain: string; name: string }) {
  return (
    <img
      src={`https://logo.clearbit.com/${domain}`}
      alt={name}
      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
      style={{ width: 20, height: 20, borderRadius: 4, objectFit: "contain" }}
    />
  );
}

function GapPill({ cell, pillar, competitor, isUs }: { cell: GapCell; pillar: string; competitor: string; isUs: boolean }) {
  const { setOpenGapPanel } = useCompetitorIntelStore();
  const clickable = !isUs && (cell.status === "Gap" || (cell.recommendations && cell.recommendations.length > 0));

  return (
    <button
      onClick={() => clickable && setOpenGapPanel({ pillar, competitor, cell })}
      disabled={!clickable}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700,
        background: STATUS_BG[cell.status], color: STATUS_COLOR[cell.status],
        border: `1px solid ${STATUS_COLOR[cell.status]}30`,
        cursor: clickable ? "pointer" : "default",
        transition: "opacity 0.15s",
        whiteSpace: "nowrap",
      }}
      title={cell.detail}
    >
      {cell.status}
    </button>
  );
}

function GapPanel() {
  const { openGapPanel, setOpenGapPanel } = useCompetitorIntelStore();

  return (
    <AnimatePresence>
      {openGapPanel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ position: "fixed", inset: 0, zIndex: 800, background: "rgba(0,0,0,0.3)" }}
          onClick={() => setOpenGapPanel(null)}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "absolute", right: 0, top: 0, bottom: 0, width: 400,
              background: "#fff", boxShadow: "-8px 0 32px rgba(0,0,0,0.15)",
              display: "flex", flexDirection: "column", overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG, flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, padding: "1px 8px", borderRadius: 999, background: `${RED}15`, color: RED, fontWeight: 700 }}>
                      {openGapPanel.cell.status}
                    </span>
                    <span style={{ fontSize: 10, color: MUTED }}>vs {openGapPanel.competitor}</span>
                  </div>
                  <p style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>{openGapPanel.pillar}</p>
                </div>
                <button onClick={() => setOpenGapPanel(null)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}>
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
              {/* Competitor position */}
              <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                  {openGapPanel.competitor} Position
                </p>
                <div style={{ padding: "12px 14px", borderRadius: 10, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
                  <p style={{ fontSize: 12, color: DARK_TEXT, margin: 0, lineHeight: 1.6 }}>{openGapPanel.cell.detail}</p>
                </div>
              </div>

              {/* Recommendations */}
              {openGapPanel.cell.recommendations && openGapPanel.cell.recommendations.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    <Lightbulb size={13} style={{ color: AMBER }} />
                    <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>
                      Gap Closer Recommendations
                    </p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {openGapPanel.cell.recommendations.map((rec, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 12px", borderRadius: 10, background: CARD, border: `1px solid ${BORDER}` }}>
                        <div style={{ width: 18, height: 18, borderRadius: "50%", background: `${PRIMARY}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: PRIMARY, flexShrink: 0 }}>
                          {i + 1}
                        </div>
                        <p style={{ fontSize: 12, color: DARK_TEXT, margin: 0, lineHeight: 1.5 }}>{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function GapMatrix() {
  const { gapMatrix } = useCompetitorIntelStore();

  const countByStatus = (status: GapStatus) =>
    gapMatrix.reduce((n, row) =>
      n + COMPETITORS.filter((c) => !c.isUs && row[c.key].status === status).length, 0
    );

  return (
    <div style={{ padding: "20px 0" }}>
      {/* Summary chips */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        {[
          { label: `${countByStatus("Gap")} Gaps`, color: RED },
          { label: `${countByStatus("Parity")} Parity`, color: AMBER },
          { label: `${countByStatus("Strong")} Strong (competitors)`, color: GREEN },
        ].map((c) => (
          <span key={c.label} style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: `${c.color}14`, color: c.color }}>
            {c.label}
          </span>
        ))}
        <span style={{ fontSize: 11, color: MUTED, marginLeft: "auto" }}>Click any Gap cell for recommendations</span>
      </div>

      {/* Matrix table */}
      <div style={{ borderRadius: 14, overflow: "hidden", border: `1px solid ${BORDER}`, background: CARD }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: PAGE_BG }}>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: MUTED, minWidth: 200, borderRight: `1px solid ${BORDER}` }}>
                  Positioning Pillar
                </th>
                {COMPETITORS.map((c) => (
                  <th key={c.key} style={{ padding: "12px 14px", textAlign: "center", fontWeight: 700, fontSize: 11, color: c.isUs ? PRIMARY : DARK_TEXT, minWidth: 120, borderRight: c.key !== "cognigy" ? `1px solid ${BORDER}` : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                      <CompetitorLogo domain={c.domain} name={c.name} />
                      {c.name}
                      {c.isUs && <span style={{ fontSize: 9, background: `${PRIMARY}15`, color: PRIMARY, padding: "1px 5px", borderRadius: 999, fontWeight: 800 }}>US</span>}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {gapMatrix.map((row, i) => (
                <motion.tr
                  key={row.pillar}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  style={{ borderTop: `1px solid ${BORDER}`, background: i % 2 === 0 ? "white" : `${PAGE_BG}60` }}
                >
                  <td style={{ padding: "12px 16px", fontWeight: 600, color: DARK_TEXT, borderRight: `1px solid ${BORDER}`, fontSize: 12 }}>
                    {row.pillar}
                  </td>
                  {COMPETITORS.map((c) => {
                    const cell = row[c.key];
                    return (
                      <td key={c.key} style={{ padding: "10px 14px", textAlign: "center", borderRight: c.key !== "cognigy" ? `1px solid ${BORDER}` : "none" }}>
                        <GapPill cell={cell} pillar={row.pillar} competitor={c.name} isUs={c.isUs} />
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <GapPanel />
    </div>
  );
}
