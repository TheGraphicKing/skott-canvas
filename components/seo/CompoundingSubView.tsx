"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Loader2, Download, Send, TrendingUp, RefreshCw,
  Plus, ArrowRight, AlertTriangle, Sparkles, Target,
} from "lucide-react";
import { useState } from "react";
import { useContentCompoundingStore, type CompoundingStatus, type ContentItem } from "@/lib/content-compounding-store";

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

const STATUS_META: Record<CompoundingStatus, { label: string; color: string; description: string }> = {
  refresh:  { label: "Refresh",  color: AMBER,   description: "Update stale content" },
  expand:   { label: "Expand",   color: BLUE,    description: "Deepen existing coverage" },
  cluster:  { label: "Cluster",  color: PURPLE,  description: "Build topic clusters" },
  new:      { label: "New",      color: GREEN,   description: "Create net-new content" },
  archive:  { label: "Archive",  color: MUTED,   description: "Redirect or retire" },
};

const DEMAND_COLOR: Record<string, string> = {
  rising: GREEN, peak: BLUE, declining: RED, flat: MUTED,
};

function KanbanCard({ item }: { item: ContentItem }) {
  const { moveCard } = useContentCompoundingStore();
  const meta = STATUS_META[item.status];
  const demandColor = DEMAND_COLOR[item.demandWaveAlignment];
  const [toast, setToast] = useState<string | null>(null);

  return (
    <motion.div
      layout
      draggable
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10,
        padding: "10px 12px", marginBottom: 8, cursor: "grab", position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{
          fontSize: 8, fontWeight: 800, padding: "2px 6px", borderRadius: 4,
          background: `${meta.color}12`, color: meta.color, textTransform: "uppercase",
        }}>
          {meta.label}
        </span>
        <span style={{
          fontSize: 8, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
          background: `${demandColor}10`, color: demandColor, textTransform: "capitalize",
        }}>
          {item.demandWaveAlignment}
        </span>
      </div>

      <div style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, lineHeight: 1.4, marginBottom: 4 }}>
        {item.title}
      </div>

      <div style={{ fontSize: 10, color: MUTED, marginBottom: 6, lineHeight: 1.4 }}>
        {item.action}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 9, color: MUTED }}>
        <span>P{item.priorityScore}</span>
        {item.organicSessions > 0 && <span>{(item.organicSessions / 1000).toFixed(1)}K sessions</span>}
        {item.topicCluster && <span style={{ color: PRIMARY, fontWeight: 600 }}>{item.topicCluster}</span>}
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 8, flexWrap: "wrap" }}>
        {(Object.keys(STATUS_META) as CompoundingStatus[])
          .filter((s) => s !== item.status)
          .map((s) => (
            <button
              key={s}
              onClick={() => { moveCard(item.id, s); setToast(`Moved to ${STATUS_META[s].label}`); setTimeout(() => setToast(null), 1500); }}
              style={{
                fontSize: 8, padding: "2px 6px", borderRadius: 4,
                border: `1px solid ${STATUS_META[s].color}30`, background: CARD,
                color: STATUS_META[s].color, cursor: "pointer", fontWeight: 600,
              }}
            >
              → {STATUS_META[s].label}
            </button>
          ))}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "absolute", bottom: 4, right: 8,
              fontSize: 9, fontWeight: 700, color: DARK_TEXT, background: CARD,
              padding: "2px 6px", borderRadius: 4, border: `1px solid ${BORDER}`,
              pointerEvents: "none",
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function KanbanColumn({ status }: { status: CompoundingStatus }) {
  const { contentItems } = useContentCompoundingStore();
  const meta = STATUS_META[status];
  const cards = contentItems.filter((c) => c.status === status);

  return (
    <div style={{
      flex: 1, minWidth: 200, maxWidth: 260,
      background: `${meta.color}04`, border: `1px solid ${meta.color}18`,
      borderRadius: 12, padding: "10px 10px 4px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: meta.color }} />
        <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{meta.label}</span>
        <span style={{
          fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 99,
          background: `${meta.color}15`, color: meta.color, marginLeft: "auto",
        }}>
          {cards.length}
        </span>
      </div>
      <p style={{ fontSize: 9, color: MUTED, margin: "0 0 10px" }}>{meta.description}</p>
      {cards.map((c) => <KanbanCard key={c.id} item={c} />)}
    </div>
  );
}

export function CompoundingSubView() {
  const {
    running, runComplete, runCompoundingEngine,
    topicClusters, actionPlan,
    downloadActionPlanPDF, downloadBoardJSON, downloadSlackDigest,
  } = useContentCompoundingStore();

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const [activeTab, setActiveTab] = useState<"board" | "clusters" | "plan">("board");

  return (
    <div style={{ paddingTop: 16 }}>
      {/* Header */}
      <div style={{
        background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
        padding: "14px 18px", marginBottom: 16,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10,
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <TrendingUp size={15} style={{ color: PRIMARY }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Content Compounding Engine</span>
            {runComplete && (
              <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 7px", borderRadius: 99, background: `${GREEN}15`, color: GREEN }}>
                7-agent run complete
              </span>
            )}
          </div>
          <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>
            Authority gap analysis, half-life profiling, and 90-day compounding action plan
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {runComplete && (
            <>
              <button
                onClick={() => { downloadActionPlanPDF(); showToast("90-day plan exported"); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 13px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
              >
                <Download size={11} /> PDF Plan
              </button>
              <button
                onClick={() => { downloadBoardJSON(); showToast("Board JSON exported"); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 13px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
              >
                <Download size={11} /> Board JSON
              </button>
              <button
                onClick={() => { downloadSlackDigest(); showToast("Slack digest downloaded"); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 13px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
              >
                <Send size={11} /> Slack Digest
              </button>
            </>
          )}
          <button
            onClick={runCompoundingEngine}
            disabled={running}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8,
              border: "none", background: running ? `${PRIMARY}60` : PRIMARY,
              color: "#fff", fontSize: 11, fontWeight: 700, cursor: running ? "not-allowed" : "pointer",
            }}
          >
            {running ? <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} /> : <Play size={12} />}
            {running ? "Running…" : runComplete ? "Re-run" : "Run Engine"}
          </button>
        </div>
      </div>

      {/* Projected impact stats */}
      {runComplete && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 16 }}
        >
          {[
            { label: "Projected Session Lift",  value: "+34%",     color: GREEN,   sub: "by day 90" },
            { label: "Refresh Queue",            value: "2 urgent", color: AMBER,   sub: "past half-life" },
            { label: "New Content Targets",      value: "2",        color: BLUE,    sub: "8,500/mo potential" },
            { label: "Authority Gap: Critical",  value: "1 cluster",color: RED,     sub: "AI Compliance" },
          ].map((s) => (
            <div key={s.label} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, fontWeight: 600, color: DARK_TEXT, marginTop: 1 }}>{s.label}</div>
              <div style={{ fontSize: 9, color: MUTED }}>{s.sub}</div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Sub-tabs */}
      <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${BORDER}`, marginBottom: 16 }}>
        {[
          { id: "board" as const,    label: "Kanban Board" },
          { id: "clusters" as const, label: "Topic Authority" },
          { id: "plan" as const,     label: "90-Day Plan" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              padding: "8px 16px",
              borderTop: "none", borderLeft: "none", borderRight: "none",
              borderBottom: activeTab === t.id ? `2px solid ${PRIMARY}` : "2px solid transparent",
              background: "none",
              color: activeTab === t.id ? PRIMARY : MUTED, fontSize: 12, fontWeight: activeTab === t.id ? 700 : 500,
              cursor: "pointer",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Kanban board */}
      {activeTab === "board" && (
        <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 16 }}>
          {(Object.keys(STATUS_META) as CompoundingStatus[]).map((s) => (
            <KanbanColumn key={s} status={s} />
          ))}
        </div>
      )}

      {/* Topic authority */}
      {activeTab === "clusters" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12 }}>
          {topicClusters.map((c) => {
            const gapColor = c.gap === "critical" ? RED : c.gap === "moderate" ? AMBER : GREEN;
            return (
              <div key={c.cluster} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{c.cluster}</span>
                  <span style={{
                    fontSize: 9, fontWeight: 800, padding: "2px 7px", borderRadius: 4,
                    background: `${gapColor}12`, color: gapColor, textTransform: "uppercase",
                  }}>
                    {c.gap} gap
                  </span>
                </div>
                <div style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 10, color: MUTED }}>Authority Score</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{c.authorityScore}/100</span>
                  </div>
                  <div style={{ height: 5, background: BORDER, borderRadius: 3 }}>
                    <div style={{ width: `${c.authorityScore}%`, height: "100%", background: c.authorityScore >= 80 ? GREEN : c.authorityScore >= 65 ? BLUE : AMBER, borderRadius: 3 }} />
                  </div>
                </div>
                <div style={{ fontSize: 10, color: MUTED, marginBottom: 8 }}>
                  {c.contentCount} pieces · Keywords: {c.targetKeywords.slice(0, 2).join(", ")}
                </div>
                <div style={{ padding: "7px 9px", borderRadius: 7, background: `${PRIMARY}06`, border: `1px solid ${PRIMARY}15` }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 5 }}>
                    <ArrowRight size={10} style={{ color: PRIMARY, marginTop: 2, flexShrink: 0 }} />
                    <span style={{ fontSize: 10, color: DARK_TEXT, lineHeight: 1.5 }}>{c.recommendedAction}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 90-day action plan */}
      {activeTab === "plan" && (
        <div>
          {[1, 2, 3, 4].map((week) => {
            const weekItems = actionPlan.filter((a) => a.week === week);
            if (weekItems.length === 0) return null;
            return (
              <div key={week} style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: `${PRIMARY}12`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: PRIMARY }}>{week}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Week {week}</span>
                </div>
                {weekItems.map((item) => {
                  const effortColor = item.effort === "high" ? RED : item.effort === "medium" ? AMBER : GREEN;
                  return (
                    <div key={item.contentId} style={{
                      background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "12px 14px", marginBottom: 8,
                    }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 2 }}>{item.action}</div>
                          <div style={{ fontSize: 10, color: MUTED }}>Content: {item.contentTitle}</div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: `${effortColor}12`, color: effortColor, textTransform: "capitalize" }}>
                            {item.effort}
                          </span>
                        </div>
                      </div>
                      <div style={{ marginTop: 8, padding: "5px 8px", borderRadius: 6, background: `${GREEN}08`, border: `1px solid ${GREEN}15` }}>
                        <span style={{ fontSize: 10, color: GREEN, fontWeight: 600 }}>↑ {item.expectedImpact}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
          <div style={{
            marginTop: 8, padding: "12px 16px", borderRadius: 10,
            background: `${GREEN}06`, border: `1px solid ${GREEN}20`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4 }}>
              <Sparkles size={12} style={{ color: GREEN }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>Compound Effect Projection</span>
            </div>
            <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>
              If all 6 actions are executed within 30 days: <strong style={{ color: DARK_TEXT }}>+34% organic sessions by day 90</strong>,
              authority score increase from 74 → 88 in AI Compliance cluster, 2 new keyword pages entering top-10.
            </p>
          </div>
        </div>
      )}

      {/* Toast */}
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
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
