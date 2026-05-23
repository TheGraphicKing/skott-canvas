"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp, Play, Loader2, Sparkles, CheckCircle,
  Download, BarChart3, DollarSign, Target, Zap,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine,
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

const FORECAST_DATA = [
  { month: "Jan", actual: 6.1, forecast: null },
  { month: "Feb", actual: 6.5, forecast: null },
  { month: "Mar", actual: 7.1, forecast: null },
  { month: "Apr", actual: 7.8, forecast: null },
  { month: "May", actual: 8.2, forecast: null },
  { month: "Jun", actual: 6.9, forecast: null },
  { month: "Jul", actual: null, forecast: 8.4 },
  { month: "Aug", actual: null, forecast: 9.1 },
  { month: "Sep", actual: null, forecast: 9.8 },
  { month: "Oct", actual: null, forecast: 10.6 },
  { month: "Nov", actual: null, forecast: 11.2 },
  { month: "Dec", actual: null, forecast: 12.0 },
];

const SIGNALS = [
  { label: "Campaign pipeline velocity", impact: "+12%",  direction: "up",   color: GREEN },
  { label: "Lead conversion rate trend", impact: "+4.2%", direction: "up",   color: GREEN },
  { label: "Paid media CAC trend",       impact: "-8%",   direction: "down", color: AMBER },
  { label: "Competitor pricing pressure",impact: "-3%",   direction: "down", color: RED   },
  { label: "Organic traffic momentum",   impact: "+18%",  direction: "up",   color: GREEN },
  { label: "Churn rate signal",          impact: "+1.1%", direction: "down", color: RED   },
];

const AGENT_STEPS = [
  { id: "s1", label: "Pulling pipeline data from HubSpot",   skill: "crm-connector" },
  { id: "s2", label: "Analyzing campaign velocity signals",   skill: "signal-analyzer" },
  { id: "s3", label: "Running revenue projection model",      skill: "forecast-model" },
  { id: "s4", label: "Computing confidence intervals",        skill: "stats-engine" },
  { id: "s5", label: "Generating AI narrative",               skill: "executive-summary-writer" },
];

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function ForecastPage() {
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
      await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));
    }
    setRunning(false);
    setDone(true);
    setStepIndex(-1);
  };

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "0 0 48px" }}>
      <div style={{ borderBottom: `1px solid ${BORDER}`, background: CARD, padding: "20px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <TrendingUp size={18} style={{ color: PRIMARY }} />
          <h1 style={{ fontSize: 20, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif", margin: 0 }}>
            Forecast Agent
          </h1>
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
          AI-generated revenue forecasts with signal analysis, confidence intervals, and narrative explanations
        </p>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 32px" }}>
        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "H2 Forecast",       value: "$62.1M",  delta: "+18%",  icon: <DollarSign size={16} />,  color: GREEN  },
            { label: "Confidence",         value: "87%",     delta: "High",  icon: <Target size={16} />,      color: BLUE   },
            { label: "Pipeline Coverage",  value: "3.4×",    delta: "Target: 3×", icon: <BarChart3 size={16} />, color: PRIMARY },
            { label: "At-Risk Revenue",    value: "$4.2M",   delta: "Monitor",icon: <Zap size={16} />,        color: AMBER  },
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
          {/* Chart */}
          <div>
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "20px 24px", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Revenue Forecast — 2025</div>
                  <div style={{ fontSize: 11, color: MUTED }}>Actuals (Jan–Jun) + AI Forecast (Jul–Dec)</div>
                </div>
                <div style={{ display: "flex", gap: 12, fontSize: 11 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 5, color: PRIMARY }}>
                    <div style={{ width: 12, height: 3, borderRadius: 2, background: PRIMARY }} /> Actual
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 5, color: GREEN }}>
                    <div style={{ width: 12, height: 3, borderRadius: 2, background: GREEN, opacity: 0.7 }} /> Forecast
                  </span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={FORECAST_DATA} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={PRIMARY} stopOpacity={0.15} />
                      <stop offset="100%" stopColor={PRIMARY} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={GREEN} stopOpacity={0.18} />
                      <stop offset="100%" stopColor={GREEN} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={`${BORDER}80`} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}M`} />
                  <Tooltip formatter={(v) => [`$${v}M`, ""]} labelStyle={{ fontSize: 11 }} contentStyle={{ borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 11 }} />
                  <ReferenceLine x="Jun" stroke={MUTED} strokeDasharray="4 4" label={{ value: "Now", fontSize: 10, fill: MUTED }} />
                  <Area type="monotone" dataKey="actual" stroke={PRIMARY} strokeWidth={2} fill="url(#actualGrad)" connectNulls={false} dot={{ r: 3, fill: PRIMARY, strokeWidth: 0 }} />
                  <Area type="monotone" dataKey="forecast" stroke={GREEN} strokeWidth={2} strokeDasharray="5 3" fill="url(#forecastGrad)" connectNulls={false} dot={{ r: 3, fill: GREEN, strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Signals table */}
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>Signal Inputs</span>
              </div>
              {SIGNALS.map((sig, i) => (
                <div key={sig.label} style={{ display: "flex", alignItems: "center", padding: "10px 16px", borderBottom: i < SIGNALS.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                  <span style={{ flex: 1, fontSize: 12, color: DARK_TEXT }}>{sig.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: sig.color }}>{sig.impact}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — agent panel */}
          <div>
            <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
                Agent Skills
              </div>
              {["signal-analyzer", "forecast-model", "stats-engine", "executive-summary-writer", "crm-connector"].map((sk) => (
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
              {running ? "Forecasting…" : done ? "Re-run Forecast" : "Generate Forecast"}
            </button>

            {/* Steps */}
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
                  onClick={() => { downloadFile(JSON.stringify({ forecast: FORECAST_DATA, signals: SIGNALS, generatedAt: new Date().toISOString() }, null, 2), "forecast.json", "application/json"); showToast("Forecast data exported"); }}
                  style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY, fontSize: 11, fontWeight: 600, cursor: "pointer", width: "100%" }}
                >
                  <Download size={12} /> Export Forecast JSON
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
