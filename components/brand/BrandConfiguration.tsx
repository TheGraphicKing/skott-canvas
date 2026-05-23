"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, X, Shield, Bell, Globe } from "lucide-react";
import { useBrandReputationStore, type Platform } from "@/lib/brand-reputation-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";
const PURPLE    = "#7c3aed";

const ALL_PLATFORMS: Array<{ value: Platform; label: string; color: string }> = [
  { value: "g2",          label: "G2",           color: "#FF4B4B" },
  { value: "capterra",    label: "Capterra",      color: "#0070C0" },
  { value: "linkedin",    label: "LinkedIn",      color: "#0077b5" },
  { value: "twitter",     label: "Twitter/X",     color: "#1d9bf0" },
  { value: "reddit",      label: "Reddit",        color: "#ff4500" },
  { value: "booking",     label: "Booking.com",   color: "#003580" },
  { value: "trustpilot",  label: "Trustpilot",    color: "#00b67a" },
  { value: "glassdoor",   label: "Glassdoor",     color: "#0caa41" },
  { value: "producthunt", label: "Product Hunt",  color: "#da552f" },
];

export function BrandConfiguration() {
  const { brands, addCrisisWord, removeCrisisWord, addCrisisWordModalOpen, setAddCrisisWordModalOpen } = useBrandReputationStore();
  const [newWord, setNewWord] = useState("");
  const brand = brands[0];

  const handleAddWord = () => {
    const w = newWord.trim().toLowerCase();
    if (w && !brand.crisisWords.includes(w)) {
      addCrisisWord(w);
      setNewWord("");
      setAddCrisisWordModalOpen(false);
    }
  };

  return (
    <div style={{ padding: "20px 0", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Monitored Brand */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Globe size={14} style={{ color: PRIMARY }} />
          <h3 style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Monitored Brand</h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img
            src={`https://logo.clearbit.com/${brand.domain}`}
            alt={brand.name}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            style={{ width: 36, height: 36, borderRadius: 8, objectFit: "contain", border: `1px solid ${BORDER}`, background: "white" }}
          />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>{brand.name}</div>
            <div style={{ fontSize: 11, color: MUTED }}>{brand.domain}</div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, color: GREEN }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: GREEN }} />
            Active
          </div>
        </div>
      </motion.div>

      {/* Platform Monitoring */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }}
        style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Bell size={14} style={{ color: PRIMARY }} />
          <h3 style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Platform Monitoring</h3>
          <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>{brand.platforms.length} active</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {ALL_PLATFORMS.map((p) => {
            const active = brand.platforms.includes(p.value);
            return (
              <div
                key={p.value}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 12px", borderRadius: 10,
                  background: active ? `${p.color}10` : PAGE_BG,
                  border: `1px solid ${active ? `${p.color}30` : BORDER}`,
                  cursor: "default",
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: active ? p.color : BORDER }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: active ? DARK_TEXT : MUTED }}>{p.label}</span>
                <span style={{ fontSize: 10, color: active ? GREEN : MUTED, marginLeft: "auto", fontWeight: 600 }}>
                  {active ? "On" : "Off"}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Crisis Word Watchlist */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
        style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Shield size={14} style={{ color: PURPLE }} />
          <h3 style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Crisis Word Watchlist</h3>
          <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>{brand.crisisWords.length} keywords</span>
        </div>
        <p style={{ fontSize: 11, color: MUTED, margin: "0 0 14px", lineHeight: 1.5 }}>
          Any mention containing these keywords triggers an immediate Critical alert across all monitored platforms.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {brand.crisisWords.map((word) => (
            <span
              key={word}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "4px 10px 4px 12px", borderRadius: 999,
                background: `${PURPLE}12`, color: PURPLE,
                fontSize: 11, fontWeight: 700,
                border: `1px solid ${PURPLE}25`,
              }}
            >
              {word}
              <button
                onClick={() => removeCrisisWord(word)}
                style={{ display: "flex", alignItems: "center", background: "none", border: "none", cursor: "pointer", padding: 0, color: `${PURPLE}80` }}
              >
                <X size={10} />
              </button>
            </span>
          ))}
        </div>

        {addCrisisWordModalOpen ? (
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddWord()}
              placeholder="e.g. breach, lawsuit..."
              autoFocus
              style={{
                flex: 1, padding: "8px 12px", borderRadius: 8,
                border: `1px solid ${PURPLE}40`, fontSize: 12, color: DARK_TEXT,
                background: PAGE_BG, outline: "none",
              }}
            />
            <button
              onClick={handleAddWord}
              style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: PURPLE, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
            >
              Add
            </button>
            <button
              onClick={() => { setAddCrisisWordModalOpen(false); setNewWord(""); }}
              style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: "none", color: MUTED, fontSize: 12, cursor: "pointer" }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAddCrisisWordModalOpen(true)}
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, padding: "8px 16px", borderRadius: 8, border: `1px dashed ${PURPLE}40`, background: `${PURPLE}08`, color: PURPLE, cursor: "pointer" }}
          >
            <Plus size={13} /> Add crisis word
          </button>
        )}
      </motion.div>

      {/* Alert Thresholds */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
        style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Bell size={14} style={{ color: AMBER }} />
          <h3 style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Alert Thresholds</h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { label: "Negative spike alert", value: `>${brand.alertThresholds.negativeSpike}% negative mentions in 24h`, color: RED },
            { label: "Sentiment drop alert", value: `>${brand.alertThresholds.sentimentDrop} point drop in 7-day score`, color: AMBER },
            { label: "Crisis keyword", value: "Immediate CRITICAL alert on any match", color: PURPLE },
            { label: "Unanswered review", value: "Reminder after 48h if negative review unresponded", color: PRIMARY },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: 8, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>{row.label}</span>
              <span style={{ fontSize: 11, color: row.color, fontWeight: 600 }}>{row.value}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
