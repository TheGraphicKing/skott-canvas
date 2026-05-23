"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3, Play, Loader2, Sparkles, CheckCircle, Download,
  TrendingUp, TrendingDown, Eye, MousePointer, Share2,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, CartesianGrid,
} from "recharts";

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

const CONTENT_DATA = [
  { title: "AgenticOS for BFSI — Blog",      views: 12400, ctr: 4.2, shares: 87,  score: 91, status: "top" },
  { title: "AI in Lending — Whitepaper",     views: 8900,  ctr: 3.8, shares: 142, score: 88, status: "top" },
  { title: "Competitor Comparison — Moveworks", views: 6200, ctr: 2.1, shares: 34, score: 62, status: "decline" },
  { title: "SEO for SaaS — Email Series",    views: 5800,  ctr: 5.1, shares: 61,  score: 85, status: "rising" },
  { title: "Crisis Playbook — BFSI",         views: 4100,  ctr: 1.8, shares: 18,  score: 48, status: "low" },
  { title: "ROI Calculator Landing Page",    views: 9200,  ctr: 6.3, shares: 203, score: 95, status: "top" },
];

const CHART_DATA = CONTENT_DATA.map((c) => ({ name: c.title.slice(0, 20) + "…", score: c.score }));

const RECOMMENDATIONS = [
  { content: "AgenticOS for BFSI — Blog", action: "Repurpose as LinkedIn carousel (87 shares → potential 400+)", impact: "High", color: GREEN },
  { content: "Competitor Comparison — Moveworks", action: "Update with Q3 data — declining CTR signal", impact: "High", color: AMBER },
  { content: "Crisis Playbook — BFSI", action: "Add interactive elements + SEO recipe #2", impact: "Medium", color: BLUE },
];

const AGENT_STEPS = [
  { id: "s1", label: "Pulling GA4 + HubSpot analytics",   skill: "analytics-connector" },
  { id: "s2", label: "Scoring content performance",        skill: "content-scorer" },
  { id: "s3", label: "Detecting trends and anomalies",     skill: "signal-analyzer" },
  { id: "s4", label: "Generating recommendations",         skill: "brief-analyzer" },
  { id: "s5", label: "Writing performance narrative",      skill: "executive-summary-writer" },
];

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function ContentPerformancePage() {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const handleRun = async () => {
    setRunning(true);
    setDone(false);
    for (let i = 0; i < AGENT_STEPS.length; i++) {
      setStepIndex(i);
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));
    }
    setRunning(false);
    setDone(true);
    setStepIndex(-1);
  };

  const STATUS_COLOR: Record<string, string> = { top: GREEN, rising: BLUE, decline: AMBER, low: RED };
  const STATUS_LABEL: Record<string, string> = { top: "Top Performer", rising: "Rising", decline: "Declining", low: "Low" };

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "0 0 48px" }}>
      <div style={{ borderBottom: `1px solid ${BORDER}`, background: CARD, padding: "20px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <BarChart3 size={18} style={{ color: PRIMARY }} />
          <h1 style={{ fontSize: 20, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif", margin: 0 }}>
            Content Performance Agent
          </h1>
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
          AI scoring, trend detection, and recommendations across all published content
        </p>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 32px" }}>
        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Total Views",   value: "46.6K", delta: "+22% MoM", icon: <Eye size={16} />,         color: PRIMARY },
            { label: "Avg CTR",       value: "3.9%",  delta: "+0.8pts",  icon: <MousePointer size={16} />, color: GREEN   },
            { label: "Top Pieces",    value: "3",     delta: "Score >85", icon: <TrendingUp size={16} />,  color: BLUE    },
            { label: "Social Shares", value: "545",   delta: "+143 wk",  icon: <Share2 size={16} />,      color: PURPLE  },
          ].map((kpi) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, color: kpi.color }}>
                {kpi.icon}
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>{kpi.label}</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: DARK_TEXT }}>{kpi.value}</div>
              <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{kpi.delta}</div>
            </motion.div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>
          {/* Left content */}
          <div>
            {/* Score chart */}
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "20px 24px", marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 16 }}>Content Performance Scores</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={CHART_DATA} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={`${BORDER}80`} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: MUTED }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => [`${v}/100`, "Score"]} contentStyle={{ borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 11 }} />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {CHART_DATA.map((entry, index) => (
                      <Cell key={index} fill={entry.score >= 85 ? GREEN : entry.score >= 65 ? PRIMARY : AMBER} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Content table */}
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{CONTENT_DATA.length} content pieces analyzed</span>
              </div>
              {CONTENT_DATA.map((c, i) => {
                const col = STATUS_COLOR[c.status];
                return (
                  <div key={c.title} style={{ display: "grid", gridTemplateColumns: "1fr 80px 60px 60px 80px", alignItems: "center", padding: "12px 16px", borderBottom: i < CONTENT_DATA.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>{c.title}</div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: `${col}15`, color: col, textAlign: "center" }}>
                      {STATUS_LABEL[c.status]}
                    </span>
                    <span style={{ fontSize: 12, color: MUTED, textAlign: "center" }}>{(c.views / 1000).toFixed(1)}K</span>
                    <span style={{ fontSize: 12, color: MUTED, textAlign: "center" }}>{c.ctr}%</span>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4 }}>
                      <div style={{ flex: 1, background: `${BORDER}`, borderRadius: 2, height: 4, maxWidth: 40 }}>
                        <div style={{ width: `${c.score}%`, background: c.score >= 85 ? GREEN : c.score >= 65 ? PRIMARY : AMBER, height: "100%", borderRadius: 2 }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{c.score}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AI recommendations */}
            {done && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 16 }}>
                <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
                  <div style={{ padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", alignItems: "center", gap: 6 }}>
                    <Sparkles size={13} style={{ color: PRIMARY }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>AI Recommendations</span>
                  </div>
                  {RECOMMENDATIONS.map((r, i) => (
                    <div key={i} style={{ padding: "12px 16px", borderBottom: i < RECOMMENDATIONS.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>{r.content}</div>
                      <div style={{ fontSize: 11, color: MUTED, marginBottom: 6 }}>{r.action}</div>
                      <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: `${r.color}15`, color: r.color }}>
                        {r.impact} Impact
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right — agent */}
          <div>
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>Agent Skills</div>
              {["analytics-connector", "content-scorer", "signal-analyzer", "brief-analyzer", "executive-summary-writer"].map((sk) => (
                <div key={sk} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <Sparkles size={10} style={{ color: PRIMARY }} />
                  <span style={{ fontSize: 11, color: MUTED, fontFamily: "monospace" }}>skill:{sk}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleRun}
              disabled={running}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 10, border: "none", background: running ? `${PRIMARY}60` : PRIMARY, color: "#fff", fontSize: 12, fontWeight: 700, cursor: running ? "not-allowed" : "pointer", width: "100%", justifyContent: "center", marginBottom: 16 }}
            >
              {running ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : <Play size={13} />}
              {running ? "Analyzing…" : done ? "Re-analyze" : "Run Analysis"}
            </button>

            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
              {AGENT_STEPS.map((step, i) => (
                <div key={step.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: i < AGENT_STEPS.length - 1 ? `1px solid ${BORDER}` : "none", background: stepIndex === i ? `${PRIMARY}05` : "transparent" }}>
                  <div style={{ width: 20, height: 20, borderRadius: 5, background: `${PRIMARY}10`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {done || (running && i < stepIndex) ? <CheckCircle size={11} style={{ color: GREEN }} /> :
                     running && i === stepIndex ? <Loader2 size={11} style={{ color: PRIMARY, animation: "spin 1s linear infinite" }} /> :
                     <div style={{ width: 5, height: 5, borderRadius: "50%", background: MUTED }} />}
                  </div>
                  <span style={{ fontSize: 11, color: stepIndex === i && running ? DARK_TEXT : MUTED }}>{step.label}</span>
                </div>
              ))}
            </div>

            {done && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <button
                  onClick={() => { downloadFile(JSON.stringify({ content: CONTENT_DATA, recommendations: RECOMMENDATIONS, generatedAt: new Date().toISOString() }, null, 2), "content-performance.json", "application/json"); showToast("Performance report exported"); }}
                  style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY, fontSize: 11, fontWeight: 600, cursor: "pointer", width: "100%" }}
                >
                  <Download size={12} /> Export Performance JSON
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, padding: "10px 16px", borderRadius: 10, background: GREEN, color: "#fff", fontSize: 12, fontWeight: 700, zIndex: 2000 }}>
          ✓ {toast}
        </div>
      )}
    </div>
  );
}
