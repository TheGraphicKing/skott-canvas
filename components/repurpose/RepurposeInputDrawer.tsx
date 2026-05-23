"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X, FileText, Globe, Type, Play, ChevronDown, ChevronUp,
  Layers, Users, Calendar, Mic2, Image, BookOpen,
} from "lucide-react";
import { useState } from "react";
import { useRepurposeStore } from "@/lib/repurpose-store";
import { FORMAT_GROUPS, getFormat } from "@/lib/target-format-library";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const PURPLE    = "#7c3aed";

const AUDIENCE_OPTIONS = [
  "Chief Compliance Officer",
  "CFO",
  "CTO / VP Engineering",
  "Head of AI/ML",
  "CMO / VP Marketing",
  "Sales Leader",
  "Board / Investor",
];

const WINDOW_OPTIONS = ["7 days", "14 days", "30 days", "60 days", "90 days"];
const VOICE_OPTIONS  = ["Lyzr Authoritative", "Thought Leader", "Conversational", "Technical", "Executive Brief"];

function SectionHeader({ label, open, onToggle }: { label: string; open: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        width: "100%", background: "none", border: "none", cursor: "pointer",
        padding: "10px 0", borderBottom: `1px solid ${BORDER}`, marginBottom: 12,
      }}
    >
      <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, textTransform: "uppercase", letterSpacing: "0.07em" }}>
        {label}
      </span>
      {open ? <ChevronUp size={13} color={MUTED} /> : <ChevronDown size={13} color={MUTED} />}
    </button>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <button
        onClick={onChange}
        style={{
          width: 30, height: 16, borderRadius: 8, border: "none", cursor: "pointer",
          background: checked ? PRIMARY : "#d1c7bc", position: "relative", flexShrink: 0,
          transition: "background 0.15s",
        }}
      >
        <div style={{
          position: "absolute", top: 2, width: 12, height: 12, borderRadius: "50%",
          background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
          left: checked ? 16 : 2, transition: "left 0.15s",
        }} />
      </button>
      <span style={{ fontSize: 11, color: MUTED }}>{label}</span>
    </div>
  );
}

export function RepurposeInputDrawer() {
  const {
    drawerOpen, closeDrawer,
    source, selectedFormats, toggleFormat, selectAllFormats, clearFormats,
    audience, setAudience,
    distributionWindow, setDistributionWindow,
    brandVoice, setBrandVoice,
    includeSources, toggleIncludeSources,
    generateVisuals, toggleGenerateVisuals,
    running, runRepurposeEngine,
  } = useRepurposeStore();

  const [sec1, setSec1] = useState(true);
  const [sec2, setSec2] = useState(true);
  const [sec3, setSec3] = useState(true);

  const totalSelected = selectedFormats.length;

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 500 }}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            style={{
              position: "fixed", top: 0, right: 0, bottom: 0, width: 420,
              background: CARD, zIndex: 501,
              boxShadow: "-12px 0 48px rgba(0,0,0,0.18)",
              display: "flex", flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{
              padding: "16px 20px", borderBottom: `1px solid ${BORDER}`,
              background: PAGE_BG, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 2 }}>
                  <Layers size={15} style={{ color: PRIMARY }} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>Content Repurposing Engine</span>
                </div>
                <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>Configure source, formats, and distribution</p>
              </div>
              <button
                onClick={closeDrawer}
                style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable body */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>

              {/* Section 1: Source */}
              <SectionHeader label="1 · Source Artifact" open={sec1} onToggle={() => setSec1(!sec1)} />
              {sec1 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                    {[
                      { type: "pool",  label: "Intelligence Pool", icon: BookOpen },
                      { type: "url",   label: "URL",               icon: Globe },
                      { type: "text",  label: "Paste Text",        icon: Type },
                    ].map(({ type, label, icon: Icon }) => (
                      <button
                        key={type}
                        style={{
                          flex: 1, padding: "8px 0", borderRadius: 8, border: `1px solid ${BORDER}`,
                          background: source?.type === type ? `${PRIMARY}12` : CARD,
                          color: source?.type === type ? PRIMARY : MUTED,
                          fontSize: 10, fontWeight: 700, cursor: "pointer",
                          display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                        }}
                      >
                        <Icon size={13} />
                        {label}
                      </button>
                    ))}
                  </div>

                  {source?.type === "pool" && (
                    <div style={{
                      padding: "10px 12px", borderRadius: 9, border: `1px solid ${PRIMARY}25`,
                      background: `${PRIMARY}06`,
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                        <FileText size={12} style={{ color: PRIMARY }} />
                        <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>
                          {source.title}
                        </span>
                      </div>
                      <p style={{ fontSize: 10, color: MUTED, margin: 0 }}>
                        Pool ID: {source.poolId} · Pre-decomposed intelligence ready
                      </p>
                    </div>
                  )}

                  {source?.type === "url" && (
                    <input
                      placeholder="https://…"
                      style={{
                        width: "100%", padding: "8px 12px", borderRadius: 8,
                        border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT,
                        background: "#fff", outline: "none", boxSizing: "border-box",
                      }}
                    />
                  )}

                  {source?.type === "text" && (
                    <textarea
                      rows={5}
                      placeholder="Paste your source content here…"
                      style={{
                        width: "100%", padding: "8px 12px", borderRadius: 8,
                        border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT,
                        background: "#fff", outline: "none", boxSizing: "border-box",
                        resize: "vertical", fontFamily: "inherit",
                      }}
                    />
                  )}
                </div>
              )}

              {/* Section 2: Output Configuration */}
              <SectionHeader label="2 · Output Configuration" open={sec2} onToggle={() => setSec2(!sec2)} />
              {sec2 && (
                <div style={{ marginBottom: 20 }}>
                  {/* Format selector */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: DARK_TEXT }}>
                        Target Formats
                        <span style={{
                          marginLeft: 6, fontSize: 9, fontWeight: 700, padding: "2px 6px",
                          borderRadius: 99, background: `${PRIMARY}15`, color: PRIMARY,
                        }}>
                          {totalSelected} selected
                        </span>
                      </span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={selectAllFormats}
                          style={{ fontSize: 10, color: PRIMARY, background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}
                        >
                          All
                        </button>
                        <button
                          onClick={clearFormats}
                          style={{ fontSize: 10, color: MUTED, background: "none", border: "none", cursor: "pointer" }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    {FORMAT_GROUPS.map((group) => (
                      <div key={group.label} style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 5 }}>
                          {group.label}
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                          {group.formatIds.map((formatId) => {
                            const selected = selectedFormats.includes(formatId);
                            const def = getFormat(formatId);
                            const displayName = def?.displayName ?? formatId;
                            return (
                              <button
                                key={formatId}
                                onClick={() => toggleFormat(formatId)}
                                style={{
                                  padding: "4px 9px", borderRadius: 6,
                                  border: `1px solid ${selected ? PRIMARY : BORDER}`,
                                  background: selected ? `${PRIMARY}12` : CARD,
                                  color: selected ? PRIMARY : MUTED,
                                  fontSize: 10, fontWeight: selected ? 700 : 500,
                                  cursor: "pointer",
                                }}
                              >
                                {displayName}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Audience */}
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: DARK_TEXT, marginBottom: 6 }}>
                      <Users size={11} style={{ marginRight: 5, verticalAlign: "middle" }} />
                      Primary Audience
                    </label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {AUDIENCE_OPTIONS.map((opt) => {
                        const active = audience.includes(opt);
                        return (
                          <button
                            key={opt}
                            onClick={() => setAudience(active ? audience.replace(opt, "").replace(/,\s*,/g, ",").replace(/^,\s*|,\s*$/g, "").trim() : (audience ? `${audience}, ${opt}` : opt))}
                            style={{
                              padding: "3px 8px", borderRadius: 5,
                              border: `1px solid ${active ? GREEN : BORDER}`,
                              background: active ? `${GREEN}12` : CARD,
                              color: active ? GREEN : MUTED,
                              fontSize: 10, fontWeight: active ? 700 : 400,
                              cursor: "pointer",
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Distribution window */}
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: DARK_TEXT, marginBottom: 6 }}>
                      <Calendar size={11} style={{ marginRight: 5, verticalAlign: "middle" }} />
                      Distribution Window
                    </label>
                    <div style={{ display: "flex", gap: 5 }}>
                      {WINDOW_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setDistributionWindow(opt)}
                          style={{
                            padding: "4px 8px", borderRadius: 5, flex: 1,
                            border: `1px solid ${distributionWindow === opt ? PRIMARY : BORDER}`,
                            background: distributionWindow === opt ? `${PRIMARY}12` : CARD,
                            color: distributionWindow === opt ? PRIMARY : MUTED,
                            fontSize: 9, fontWeight: distributionWindow === opt ? 700 : 400,
                            cursor: "pointer",
                          }}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Brand voice */}
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: DARK_TEXT, marginBottom: 6 }}>
                      <Mic2 size={11} style={{ marginRight: 5, verticalAlign: "middle" }} />
                      Brand Voice
                    </label>
                    <select
                      value={brandVoice}
                      onChange={(e) => setBrandVoice(e.target.value)}
                      style={{
                        width: "100%", padding: "7px 10px", borderRadius: 7, border: `1px solid ${BORDER}`,
                        fontSize: 11, color: DARK_TEXT, background: "#fff", outline: "none",
                      }}
                    >
                      {VOICE_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {/* Section 3: Reference Settings */}
              <SectionHeader label="3 · References & Visuals" open={sec3} onToggle={() => setSec3(!sec3)} />
              {sec3 && (
                <div style={{ marginBottom: 20 }}>
                  <Toggle checked={includeSources} onChange={toggleIncludeSources} label="Include source citations in outputs" />
                  <Toggle checked={generateVisuals} onChange={toggleGenerateVisuals} label="Generate visual asset briefs" />

                  <div style={{
                    marginTop: 12, padding: "10px 12px", borderRadius: 9,
                    background: `${PURPLE}06`, border: `1px solid ${PURPLE}20`,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <Image size={11} style={{ color: PURPLE }} />
                      <span style={{ fontSize: 10, fontWeight: 700, color: PURPLE }}>Visual Concept Pool</span>
                    </div>
                    <p style={{ fontSize: 10, color: MUTED, margin: 0, lineHeight: 1.5 }}>
                      3 concepts available: before-after timeline, compliance stack diagram, Lyzr vs Moveworks comparison table
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer CTA */}
            <div style={{ padding: "16px 20px", borderTop: `1px solid ${BORDER}`, background: PAGE_BG, flexShrink: 0 }}>
              {totalSelected === 0 && (
                <p style={{ fontSize: 10, color: MUTED, textAlign: "center", marginBottom: 8 }}>
                  Select at least one format to continue
                </p>
              )}
              <button
                onClick={() => { closeDrawer(); runRepurposeEngine(); }}
                disabled={running || totalSelected === 0}
                style={{
                  width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  padding: "12px 0", borderRadius: 10, border: "none",
                  background: running || totalSelected === 0 ? `${PRIMARY}40` : PRIMARY,
                  color: "#fff", fontSize: 13, fontWeight: 700,
                  cursor: running || totalSelected === 0 ? "not-allowed" : "pointer",
                }}
              >
                <Play size={13} />
                {running ? "Running…" : `Run Engine · ${totalSelected} formats`}
              </button>
              <p style={{ fontSize: 10, color: MUTED, textAlign: "center", marginTop: 8, margin: "8px 0 0" }}>
                Powered by 9-agent Lyzr AgenticOS graph
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
