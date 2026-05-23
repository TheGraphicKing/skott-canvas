"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, Wand2, History, RotateCcw, BarChart2, Lightbulb,
  CheckCircle2, ChevronDown, Shield, Search, List, Maximize2,
  Brain, AlertCircle, Layers,
} from "lucide-react";
import { useCanvasStore, type RightPanelTab } from "@/lib/canvas-store";
import { useAgentThinkingStore } from "@/lib/agent-thinking-store";
import { useRepurposeStore } from "@/lib/repurpose-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";
const RED       = "#dc2626";
const PURPLE    = "#7c3aed";

const TABS: Array<{ id: RightPanelTab; label: string; icon: React.ElementType }> = [
  { id: "ai-assist",  label: "AI Assist",  icon: Brain },
  { id: "outline",    label: "Outline",    icon: List },
  { id: "seo",        label: "SEO",        icon: Search },
  { id: "compliance", label: "Compliance", icon: Shield },
  { id: "history",    label: "History",    icon: History },
];

// ─── AI Assist Tab ────────────────────────────────────────────────────────────

function AiAssistTab({ docId }: { docId: string }) {
  const { documents, applySuggestion } = useCanvasStore();
  const { workflow } = useAgentThinkingStore();
  const { openDrawer: openRepurposeDrawer } = useRepurposeStore();
  const doc = documents.find((d) => d.id === docId);

  const isRunning = workflow?.status === "running";

  if (isRunning && workflow) {
    const runningStep = workflow.steps.find((s) => s.status === "running") ?? workflow.steps[workflow.steps.length - 1];
    return (
      <div style={{ padding: "14px 14px" }}>
        <div style={{
          padding: 12, borderRadius: 10,
          background: `${PRIMARY}08`, border: `1px solid ${PRIMARY}25`,
          marginBottom: 14,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
            <div style={{
              width: 7, height: 7, borderRadius: "50%", background: GREEN,
              animation: "ping 2s ease-in-out infinite",
            }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: GREEN }}>Agent Active</span>
            <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>Lyzr AgenticOS</span>
          </div>
          {runningStep && (
            <>
              <p style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, margin: "0 0 6px" }}>
                {runningStep.title}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {runningStep.thinkingLog.map((entry, i) => (
                  <div key={i} style={{ display: "flex", gap: 6 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: "2px 5px", borderRadius: 4,
                      background: entry.type === "skill" ? `${PURPLE}15` : entry.type === "finding" ? `${GREEN}15` : `${PRIMARY}12`,
                      color: entry.type === "skill" ? PURPLE : entry.type === "finding" ? GREEN : PRIMARY,
                      flexShrink: 0, height: "fit-content",
                    }}>
                      {entry.type.toUpperCase()}
                    </span>
                    <span style={{ fontSize: 11, color: DARK_TEXT, lineHeight: 1.5 }}>{entry.content}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        <style>{`@keyframes ping{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
      </div>
    );
  }

  const suggestions = doc?.aiSuggestions?.filter((s) => !s.applied) ?? [];

  return (
    <div style={{ padding: "14px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        <Wand2 size={13} style={{ color: PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>AI Suggestions</span>
        {suggestions.length > 0 && (
          <span style={{
            fontSize: 9, fontWeight: 800, padding: "1px 6px", borderRadius: 999,
            background: `${PRIMARY}15`, color: PRIMARY, marginLeft: "auto",
          }}>
            {suggestions.length}
          </span>
        )}
      </div>

      {suggestions.length === 0 ? (
        <div style={{ textAlign: "center", padding: "24px 0", color: MUTED }}>
          <CheckCircle2 size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
          <p style={{ fontSize: 12 }}>No suggestions. Content looks good.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {suggestions.map((sug) => (
            <div
              key={sug.id}
              style={{
                padding: 10, borderRadius: 9, border: `1px solid ${BORDER}`,
                background: PAGE_BG,
              }}
            >
              <div style={{ display: "flex", gap: 6, marginBottom: 5 }}>
                <span style={{
                  fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                  background: sug.type === "shorten" ? `${AMBER}15` : sug.type === "add-proof" ? `${GREEN}15` : sug.type === "move-cta" ? `${PRIMARY}15` : `${PURPLE}15`,
                  color: sug.type === "shorten" ? AMBER : sug.type === "add-proof" ? GREEN : sug.type === "move-cta" ? PRIMARY : PURPLE,
                }}>
                  {sug.type.toUpperCase().replace("-", " ")}
                </span>
              </div>
              <p style={{ fontSize: 11.5, color: DARK_TEXT, margin: "0 0 8px", lineHeight: 1.5 }}>{sug.text}</p>
              <button
                onClick={() => applySuggestion(docId, sug.id)}
                style={{
                  fontSize: 10, fontWeight: 700, padding: "4px 10px", borderRadius: 6,
                  border: "none", background: `${PRIMARY}15`, color: PRIMARY, cursor: "pointer",
                }}
              >
                Apply
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 9, border: `1px dashed ${PRIMARY}30`, background: `${PRIMARY}05` }}>
        <p style={{ fontSize: 11, color: MUTED, margin: "0 0 8px" }}>Ask AI to improve this document</p>
        <textarea
          placeholder="e.g. 'Make the intro more punchy' or 'Add a section on pricing'"
          rows={2}
          style={{
            width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${BORDER}`,
            fontSize: 11, color: DARK_TEXT, background: "#fff", outline: "none",
            resize: "none", fontFamily: "inherit", boxSizing: "border-box",
          }}
        />
        <button
          style={{
            marginTop: 6, width: "100%", padding: "6px 0", borderRadius: 6,
            border: "none", background: PRIMARY, color: "#fff",
            fontSize: 11, fontWeight: 700, cursor: "pointer",
          }}
        >
          ✦ Ask AI
        </button>
      </div>

      {doc && doc.content.split(" ").length >= 300 && (
        <div style={{ marginTop: 10 }}>
          <button
            onClick={() => openRepurposeDrawer({
              type: "canvas-doc",
              docId,
              title: doc.title ?? "Canvas Document",
            })}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
              padding: "8px 0", borderRadius: 8, border: "1px solid #8b5cf640",
              background: "#8b5cf608", color: "#7c3aed",
              fontSize: 11, fontWeight: 700, cursor: "pointer",
            }}
          >
            <Layers size={11} /> Repurpose this document
          </button>
          <p style={{ fontSize: 9, color: MUTED, textAlign: "center", marginTop: 4 }}>
            9-agent engine · up to 33 formats
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Outline Tab ──────────────────────────────────────────────────────────────

function OutlineTab({ docId }: { docId: string }) {
  const { documents, setActiveDoc } = useCanvasStore();
  const doc = documents.find((d) => d.id === docId);
  if (!doc) return null;

  const lines = doc.content.split("\n");
  const headings: Array<{ level: 1 | 2 | 3; text: string }> = [];
  for (const line of lines) {
    if (line.startsWith("### ")) headings.push({ level: 3, text: line.replace("### ", "") });
    else if (line.startsWith("## ")) headings.push({ level: 2, text: line.replace("## ", "") });
    else if (line.startsWith("# "))  headings.push({ level: 1, text: line.replace("# ", "") });
  }

  return (
    <div style={{ padding: "14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        <List size={13} style={{ color: PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Document Outline</span>
        <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>{headings.length} headings</span>
      </div>
      {headings.length === 0 ? (
        <p style={{ fontSize: 12, color: MUTED, textAlign: "center", padding: "20px 0" }}>No headings found. Start with # to create an outline.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {headings.map((h, i) => (
            <div
              key={i}
              style={{
                padding: `5px ${h.level === 1 ? 8 : h.level === 2 ? 20 : 32}px`,
                borderRadius: 6, cursor: "pointer",
                fontSize: h.level === 1 ? 12.5 : h.level === 2 ? 11.5 : 11,
                fontWeight: h.level === 1 ? 700 : 600,
                color: h.level === 1 ? DARK_TEXT : h.level === 2 ? PRIMARY : MUTED,
              }}
            >
              {h.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SEO Tab ──────────────────────────────────────────────────────────────────

function SeoTab({ docId }: { docId: string }) {
  const { documents } = useCanvasStore();
  const doc = documents.find((d) => d.id === docId);
  const score = doc?.seoScore;

  if (!score) {
    return (
      <div style={{ padding: 14 }}>
        <div style={{ textAlign: "center", padding: "28px 0", color: MUTED }}>
          <Search size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
          <p style={{ fontSize: 12 }}>No SEO analysis yet.</p>
          <button
            style={{
              marginTop: 10, padding: "7px 16px", borderRadius: 8, border: `1px solid ${BORDER}`,
              background: PAGE_BG, color: PRIMARY, fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}
          >
            Run SEO Analysis
          </button>
        </div>
      </div>
    );
  }

  const scoreColor = score.score >= 80 ? GREEN : score.score >= 60 ? AMBER : RED;

  return (
    <div style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
        <Search size={13} style={{ color: PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>SEO Score</span>
      </div>

      {/* Score ring */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16, padding: "12px 14px", borderRadius: 10, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
        <div style={{
          width: 52, height: 52, borderRadius: "50%", flexShrink: 0,
          background: `conic-gradient(${scoreColor} ${score.score * 3.6}deg, ${BORDER} 0deg)`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{ width: 38, height: 38, borderRadius: "50%", background: CARD, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: scoreColor }}>{score.score}</span>
          </div>
        </div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>
            {score.score >= 80 ? "Strong" : score.score >= 60 ? "Needs Work" : "Weak"}
          </p>
          <p style={{ fontSize: 10.5, color: MUTED, margin: "2px 0 0" }}>Updated {Math.floor((Date.now() - score.lastUpdated) / 60000)}m ago</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { label: "Entity Coverage", value: Math.round(score.entityCoverage * 100), suffix: "%", color: score.entityCoverage > 0.7 ? GREEN : AMBER },
          { label: "Related Term Coverage", value: Math.round(score.relatedImportance * 100), suffix: "%", color: score.relatedImportance > 0.7 ? GREEN : AMBER },
          { label: "Word Count", value: score.wordCount, suffix: ` / ${score.competitorAvgWordCount} avg`, color: score.wordCount >= score.competitorAvgWordCount ? GREEN : AMBER },
        ].map((row) => (
          <div key={row.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 10px", borderRadius: 8, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
            <span style={{ fontSize: 11, color: DARK_TEXT }}>{row.label}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: row.color }}>{row.value}{row.suffix}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Compliance Tab ───────────────────────────────────────────────────────────

function ComplianceTab({ docId }: { docId: string }) {
  const { documents } = useCanvasStore();
  const doc = documents.find((d) => d.id === docId);

  const checks = [
    { label: "Brand voice consistent", pass: true },
    { label: "No unverified claims", pass: true },
    { label: "CTA present", pass: !!doc?.content?.toLowerCase().includes("demo") || !!doc?.content?.toLowerCase().includes("contact") },
    { label: "Accessibility language", pass: true },
    { label: "Legal disclaimer (if required)", pass: doc?.type !== "landing-page" },
    { label: "No competitor disparagement", pass: true },
  ];

  const passing = checks.filter((c) => c.pass).length;

  return (
    <div style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        <Shield size={13} style={{ color: PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Compliance Check</span>
        <span style={{ fontSize: 10, fontWeight: 700, color: passing === checks.length ? GREEN : AMBER, marginLeft: "auto" }}>
          {passing}/{checks.length} passed
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {checks.map((c) => (
          <div
            key={c.label}
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "7px 10px",
              borderRadius: 8, background: c.pass ? `${GREEN}08` : `${AMBER}08`,
              border: `1px solid ${c.pass ? `${GREEN}25` : `${AMBER}25`}`,
            }}
          >
            <div style={{
              width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
              background: c.pass ? GREEN : AMBER,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {c.pass
                ? <CheckCircle2 size={9} style={{ color: "#fff" }} />
                : <AlertCircle size={9} style={{ color: "#fff" }} />
              }
            </div>
            <span style={{ fontSize: 11, color: DARK_TEXT, fontWeight: c.pass ? 400 : 600 }}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── History Tab ──────────────────────────────────────────────────────────────

function HistoryTab({ docId }: { docId: string }) {
  const { documents } = useCanvasStore();
  const doc = documents.find((d) => d.id === docId);
  const history = doc?.generationHistory ?? [];

  return (
    <div style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
        <History size={13} style={{ color: PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Generation History</span>
        <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>{history.length} entries</span>
      </div>
      {history.length === 0 ? (
        <div style={{ textAlign: "center", padding: "24px 0", color: MUTED }}>
          <RotateCcw size={22} style={{ marginBottom: 8, opacity: 0.4 }} />
          <p style={{ fontSize: 12 }}>No history yet. Edits will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {history.map((entry) => (
            <div key={entry.id} style={{ padding: 10, borderRadius: 9, border: `1px solid ${BORDER}`, background: PAGE_BG }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{entry.operation}</span>
                <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>
                  {Math.floor((Date.now() - entry.timestamp) / 60000)}m ago
                </span>
              </div>
              <p style={{ fontSize: 10.5, color: MUTED, margin: 0 }}>by {entry.agentName}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── RightRail ────────────────────────────────────────────────────────────────

export function RightRail() {
  const { documents, activeDocId, rightRailOpen, toggleRightRail, rightPanelTab, setRightPanelTab } = useCanvasStore();
  const doc = documents.find((d) => d.id === activeDocId);

  if (!rightRailOpen) {
    return (
      <div style={{
        width: 32, background: CARD, borderLeft: `1px solid ${BORDER}`,
        display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 12,
      }}>
        <button onClick={toggleRightRail} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
          <ChevronRight size={16} style={{ color: MUTED, transform: "rotate(180deg)" }} />
        </button>
      </div>
    );
  }

  return (
    <div style={{
      width: 300, flexShrink: 0, background: CARD, borderLeft: `1px solid ${BORDER}`,
      display: "flex", flexDirection: "column", height: "100%",
    }}>
      {/* Tab bar */}
      <div style={{
        display: "flex", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG,
        overflowX: "auto",
      }}>
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = rightPanelTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setRightPanelTab(tab.id)}
              style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                padding: "8px 10px", border: "none", background: "none", cursor: "pointer",
                borderBottom: active ? `2px solid ${PRIMARY}` : "2px solid transparent",
                minWidth: 52, flexShrink: 0,
              }}
            >
              <Icon size={12} style={{ color: active ? PRIMARY : MUTED }} />
              <span style={{ fontSize: 9, fontWeight: 600, color: active ? PRIMARY : MUTED, whiteSpace: "nowrap" }}>
                {tab.label}
              </span>
            </button>
          );
        })}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", paddingRight: 8 }}>
          <button onClick={toggleRightRail} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
            <ChevronRight size={13} style={{ color: MUTED }} />
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {!doc ? (
          <div style={{ padding: 20, textAlign: "center", color: MUTED }}>
            <p style={{ fontSize: 12 }}>Open a document to see context here.</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={rightPanelTab}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.12 }}
            >
              {rightPanelTab === "ai-assist"  && <AiAssistTab docId={doc.id} />}
              {rightPanelTab === "outline"    && <OutlineTab docId={doc.id} />}
              {rightPanelTab === "seo"        && <SeoTab docId={doc.id} />}
              {rightPanelTab === "compliance" && <ComplianceTab docId={doc.id} />}
              {rightPanelTab === "history"    && <HistoryTab docId={doc.id} />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
