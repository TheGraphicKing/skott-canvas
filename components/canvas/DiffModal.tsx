"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Check, RotateCcw, ArrowRight } from "lucide-react";
import { useCanvasStore } from "@/lib/canvas-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const GREEN_BG  = "hsl(142,55%,96%)";
const RED_BG    = "hsl(0,72%,96%)";

export function DiffModal() {
  const { diff, closeDiff } = useCanvasStore();

  const handleAccept = () => {
    diff.onAccept?.(diff.newText);
    closeDiff();
  };

  return (
    <AnimatePresence>
      {diff.isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDiff}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 200 }}
          />
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            style={{
              position: "fixed", top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(880px, 92vw)", maxHeight: "85vh",
              background: CARD, borderRadius: 18, zIndex: 201,
              display: "flex", flexDirection: "column",
              boxShadow: "0 24px 64px rgba(0,0,0,0.22)",
              border: `1px solid ${BORDER}`,
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "16px 20px", borderBottom: `1px solid ${BORDER}`,
              background: PAGE_BG,
            }}>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif" }}>
                  {diff.operation}
                </p>
                <p style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>
                  Review the change before applying
                </p>
              </div>
              <button onClick={closeDiff} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8 }}>
                <X size={16} style={{ color: MUTED }} />
              </button>
            </div>

            {/* Diff columns */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", flex: 1, overflow: "hidden", minHeight: 0 }}>
              {/* Original */}
              <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <div style={{ padding: "8px 16px", borderBottom: `1px solid ${BORDER}`, background: "#fee2e2" }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#dc2626", textTransform: "uppercase", letterSpacing: "0.06em" }}>Original</span>
                </div>
                <div style={{ flex: 1, padding: "16px", overflowY: "auto", background: RED_BG }}>
                  <p style={{
                    fontSize: 13, lineHeight: 1.7, color: DARK_TEXT,
                    fontFamily: "'Georgia', serif", whiteSpace: "pre-wrap",
                    textDecoration: "line-through", opacity: 0.6,
                  }}>
                    {diff.originalText}
                  </p>
                </div>
              </div>

              {/* Arrow divider */}
              <div style={{ display: "flex", alignItems: "center", padding: "0 12px", background: CARD, borderLeft: `1px solid ${BORDER}`, borderRight: `1px solid ${BORDER}` }}>
                <ArrowRight size={18} style={{ color: MUTED }} />
              </div>

              {/* New */}
              <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <div style={{ padding: "8px 16px", borderBottom: `1px solid ${BORDER}`, background: "#dcfce7" }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.06em" }}>Rewritten</span>
                </div>
                <div style={{ flex: 1, padding: "16px", overflowY: "auto", background: GREEN_BG }}>
                  <p style={{
                    fontSize: 13, lineHeight: 1.7, color: DARK_TEXT,
                    fontFamily: "'Georgia', serif", whiteSpace: "pre-wrap",
                  }}>
                    {diff.newText}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10,
              padding: "14px 20px", borderTop: `1px solid ${BORDER}`, background: PAGE_BG,
            }}>
              <button
                onClick={closeDiff}
                style={{
                  padding: "8px 20px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                  background: CARD, border: `1px solid ${BORDER}`, color: MUTED, cursor: "pointer",
                }}
              >
                Reject
              </button>
              <button
                onClick={closeDiff}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 20px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                  background: CARD, border: `1px solid ${BORDER}`, color: PRIMARY, cursor: "pointer",
                }}
              >
                <RotateCcw size={13} /> Regenerate
              </button>
              <button
                onClick={handleAccept}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 24px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                  background: PRIMARY, border: "none", color: "#fff", cursor: "pointer",
                }}
              >
                <Check size={13} /> Accept
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
