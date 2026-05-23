"use client";

import { motion } from "framer-motion";
import { BarChart2, TrendingUp, Zap, CheckCircle, Clock, AlertCircle, Bot } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, AreaChart, Area, CartesianGrid } from "recharts";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const DARK_TEXT = "#3a1f0e";

const agentStats = [
  { name: "Campaign Strategist",  runs: 487, successRate: 97.2, avgDuration: "1m 24s", tokens: "142K",  status: "active"   as const },
  { name: "Content Strategist",   runs: 1203, successRate: 98.8, avgDuration: "2m 02s", tokens: "318K",  status: "active"   as const },
  { name: "SEO Intelligence",     runs: 312,  successRate: 95.4, avgDuration: "3m 15s", tokens: "247K",  status: "active"   as const },
  { name: "Brand QC",             runs: 642,  successRate: 99.1, avgDuration: "0m 47s", tokens: "89K",   status: "active"   as const },
  { name: "Competitor Intel",     runs: 228,  successRate: 93.8, avgDuration: "4m 30s", tokens: "312K",  status: "active"   as const },
  { name: "Events Manager",       runs: 84,   successRate: 96.4, avgDuration: "2m 48s", tokens: "198K",  status: "idle"     as const },
  { name: "Chief of Staff",       runs: 156,  successRate: 98.1, avgDuration: "1m 18s", tokens: "112K",  status: "active"   as const },
  { name: "Wiki Curator",         runs: 67,   successRate: 99.7, avgDuration: "0m 52s", tokens: "76K",   status: "idle"     as const },
];

const weeklyRuns = [
  { day: "Mon", runs: 124, success: 121, failed: 3 },
  { day: "Tue", runs: 187, success: 182, failed: 5 },
  { day: "Wed", runs: 203, success: 196, failed: 7 },
  { day: "Thu", runs: 167, success: 163, failed: 4 },
  { day: "Fri", runs: 241, success: 235, failed: 6 },
  { day: "Sat", runs: 89,  success: 87,  failed: 2 },
  { day: "Sun", runs: 72,  success: 71,  failed: 1 },
];

const tokenTrend = [
  { day: "Mon", tokens: 820 }, { day: "Tue", tokens: 1240 }, { day: "Wed", tokens: 1480 },
  { day: "Thu", tokens: 1120 }, { day: "Fri", tokens: 1690 }, { day: "Sat", tokens: 680 },
  { day: "Sun", tokens: 510 },
];

const statusColor = { active: GREEN, idle: MUTED };

export default function AgentMetricsPage() {
  const totalRuns = agentStats.reduce((s, a) => s + a.runs, 0);
  const avgSuccess = agentStats.reduce((s, a) => s + a.successRate, 0) / agentStats.length;

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "24px" }}>
      <PageHeader
        icon={<BarChart2 size={20} />}
        title="Agent Metrics"
        description="Performance telemetry across all 10 Lyzr agents — runs, success rates, token usage, and latency."
      />

      {/* Summary KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Runs (7d)", value: totalRuns.toLocaleString(), icon: Zap, color: PRIMARY },
          { label: "Avg Success Rate", value: `${avgSuccess.toFixed(1)}%`, icon: CheckCircle, color: GREEN },
          { label: "Active Agents", value: String(agentStats.filter(a => a.status === "active").length), icon: Bot, color: PRIMARY },
          { label: "Avg Latency", value: "1m 52s", icon: Clock, color: MUTED },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Icon size={14} style={{ color }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif" }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "18px 20px" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>Agent Runs (7 days)</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyRuns} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(36,33%,97%)", border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="success" fill={GREEN} radius={[4, 4, 0, 0]} name="Success" />
              <Bar dataKey="failed" fill="#dc2626" radius={[4, 4, 0, 0]} name="Failed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "18px 20px" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 14 }}>Token Usage (K tokens/day)</p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={tokenTrend}>
              <defs>
                <linearGradient id="tokenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={PRIMARY} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={PRIMARY} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(36,33%,97%)", border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }} formatter={(v) => [`${v}K`, "Tokens"]} />
              <Area type="monotone" dataKey="tokens" stroke={PRIMARY} strokeWidth={2} fill="url(#tokenGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Per-agent table */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BORDER}` }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Per-Agent Breakdown</p>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: PAGE_BG }}>
              {["Agent", "Status", "Total Runs (7d)", "Success Rate", "Avg Duration", "Tokens Used"].map((h) => (
                <th key={h} style={{ padding: "10px 16px", fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "left" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {agentStats.map((agent, i) => (
              <motion.tr
                key={agent.name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{ borderTop: `1px solid ${BORDER}` }}
              >
                <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: DARK_TEXT }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Bot size={14} style={{ color: MUTED }} />
                    {agent.name}
                  </div>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600,
                    padding: "2px 10px", borderRadius: 999,
                    background: agent.status === "active" ? `${GREEN}15` : `${MUTED}15`,
                    color: statusColor[agent.status],
                  }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor[agent.status], display: "inline-block" }} />
                    {agent.status}
                  </span>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: DARK_TEXT }}>{agent.runs.toLocaleString()}</td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: agent.successRate >= 97 ? GREEN : "#d97706" }}>
                  {agent.successRate}%
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: MUTED, fontFamily: "monospace" }}>{agent.avgDuration}</td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: MUTED }}>{agent.tokens}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
