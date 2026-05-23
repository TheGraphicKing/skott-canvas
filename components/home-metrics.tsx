"use client";

import { motion } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, CartesianGrid, Line, ComposedChart, Legend,
} from "recharts";
import { TrendingUp, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

// ── Gauge Arc ─────────────────────────────────────────────────
function GaugeArc({ value, max, label, color, size = 120 }: {
  value: number; max: number; label: string; color: string; size?: number;
}) {
  const pct = Math.min(value / max, 1);
  const cx = size / 2;
  const cy = size / 2 + 2;
  const r = size / 2 - 12;
  const circumference = Math.PI * r;
  const offset = circumference * (1 - pct);
  const needleAngle = Math.PI * (1 - pct);
  const needleLen = r - 8;
  const nx = cx + needleLen * Math.cos(needleAngle);
  const ny = cy - needleLen * Math.sin(needleAngle);

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 14} viewBox={`0 0 ${size} ${size / 2 + 14}`}>
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none" stroke="#f0f0f0" strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none" stroke={color} strokeWidth={8} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          className="transition-all duration-1000" />
        <line x1={cx} y1={cy} x2={nx} y2={ny}
          stroke="#1a1a1a" strokeWidth={2} strokeLinecap="round"
          className="transition-all duration-1000" />
        <circle cx={cx} cy={cy} r={4} fill="#1a1a1a" />
        <circle cx={cx} cy={cy} r={1.5} fill="white" />
        <text x={cx} y={cy - 18} textAnchor="middle" className="fill-foreground" fontSize={14} fontWeight={700}>
          {value}%
        </text>
      </svg>
      <span className="text-[10px] font-semibold text-muted-foreground mt-1 text-center leading-tight">{label}</span>
    </div>
  );
}

// ── 1. Pipeline Health Gauges ─────────────────────────────────
function PipelineHealth() {
  return (
    <motion.div variants={itemVariants}
      className="bg-white/70 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Pipeline Health Indicators</h3>
        <span className="text-[8px] font-medium text-warning bg-warning/10 px-1.5 py-0.5 rounded-full">Pipeline 27% below plan</span>
      </div>
      <div className="flex items-center justify-around">
        <GaugeArc value={73} max={100} label="Pipeline to Plan" color="hsl(25, 62%, 25%)" />
        <GaugeArc value={84} max={100} label="MQL Conversion" color="hsl(25, 50%, 35%)" />
        <GaugeArc value={91} max={100} label="CAC Efficiency" color="hsl(30, 55%, 45%)" />
      </div>
    </motion.div>
  );
}

// ── 2. Campaign Launch Pipeline ───────────────────────────────
const campaignStages = [
  { name: "Strategy", status: "done" as const, count: "8/8" },
  { name: "Brief & Assets", status: "done" as const, count: "8/8" },
  { name: "Review", status: "active" as const, count: "5/8" },
  { name: "Launch Ready", status: "pending" as const, count: "0/8" },
  { name: "Live", status: "pending" as const, count: "0/8" },
];

function CampaignPipeline() {
  return (
    <motion.div variants={itemVariants}
      className="bg-white/70 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Q3 Campaign Launch Pipeline — 8 Campaigns</h3>
        <span className="text-[8px] font-semibold text-[hsl(25,62%,25%)] bg-[hsl(25,62%,25%)]/10 px-1.5 py-0.5 rounded-full">5 in review</span>
      </div>
      <div className="flex items-stretch gap-1.5">
        {campaignStages.map((stage) => (
          <div key={stage.name}
            className={cn(
              "flex-1 rounded-lg px-3 py-3 flex flex-col items-center justify-center text-center gap-1 transition-all",
              stage.status === "done" && "bg-[hsl(25,62%,25%)] text-white",
              stage.status === "active" && "bg-[hsl(30,55%,45%)]/20 ring-1 ring-[hsl(30,55%,45%)] text-foreground",
              stage.status === "pending" && "bg-gray-50 text-muted-foreground"
            )}>
            <span className={cn("text-[10px] font-semibold leading-tight",
              stage.status === "done" && "text-white")}>{stage.name}</span>
            <span className={cn("text-[10px] font-mono font-bold",
              stage.status === "done" ? "text-white/70" : "text-muted-foreground")}>{stage.count}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ── 3. Pipeline Trend ─────────────────────────────────────────
const pipelineTrend = [
  { week: "W1", pipeline: 4.2 },
  { week: "W2", pipeline: 4.8 },
  { week: "W3", pipeline: 5.1 },
  { week: "W4", pipeline: 5.4 },
  { week: "W5", pipeline: 5.9 },
  { week: "W6", pipeline: 6.0 },
  { week: "Now", pipeline: 6.2 },
];

function PipelineTrend() {
  const current = pipelineTrend[pipelineTrend.length - 1].pipeline;
  const prev = pipelineTrend[pipelineTrend.length - 2].pipeline;
  const change = ((current - prev) / prev * 100).toFixed(1);

  return (
    <motion.div variants={itemVariants}
      className="bg-white/70 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Pipeline Trend (6-Week)</h3>
        <span className="text-[8px] font-medium text-success bg-success/10 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
          <TrendingUp className="w-2.5 h-2.5" /> +{change}%
        </span>
      </div>
      <div className="flex items-end gap-4">
        <div>
          <span className="text-3xl font-bold font-mono text-[hsl(25,62%,25%)]">${current}M</span>
          <p className="text-[9px] text-muted-foreground mt-0.5">Target: $8.5M</p>
        </div>
        <div className="flex-1 h-16">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={pipelineTrend} margin={{ top: 2, right: 2, bottom: 0, left: 2 }}>
              <defs>
                <linearGradient id="pipeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(25, 62%, 25%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(25, 62%, 25%)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="pipeline" stroke="hsl(25, 62%, 25%)" strokeWidth={2} fill="url(#pipeGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

// ── 4. Channel Attribution ────────────────────────────────────
const channelData = [
  { name: "LinkedIn ABM", value: 34, color: "hsl(25, 62%, 25%)" },
  { name: "Content & SEO", value: 24, color: "hsl(25, 50%, 35%)" },
  { name: "Paid Search", value: 18, color: "hsl(30, 55%, 45%)" },
  { name: "Email Nurture", value: 14, color: "hsl(35, 50%, 55%)" },
  { name: "Events", value: 10, color: "#ef4444" },
];

const mqls = [
  { from: "LinkedIn", to: "SQL", count: "142 MQLs", pct: "+12%" },
  { from: "Content", to: "SQL", count: "98 MQLs", pct: "+8%" },
];

function ChannelAttribution() {
  return (
    <motion.div variants={itemVariants}
      className="bg-white/70 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Channel Attribution — % of Pipeline</h3>
        <span className="text-[8px] font-medium text-[hsl(25,62%,25%)] bg-[hsl(25,62%,25%)]/10 px-1.5 py-0.5 rounded-full">LinkedIn leads</span>
      </div>
      <div className="flex gap-4">
        <div className="flex-1 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={channelData} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
              <XAxis type="number" domain={[0, 40]} hide />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 8, fill: "#6b7280" }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v) => [`${v}%`, "Pipeline share"]}
                contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={14}>
                {channelData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col justify-center gap-2 min-w-27.5">
          <p className="text-[8px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Top MQL Sources</p>
          {mqls.map((m) => (
            <div key={m.from} className="flex items-center gap-1.5 text-[9px]">
              <span className="font-medium text-foreground">{m.from}</span>
              <ArrowRight className="w-2.5 h-2.5 text-[hsl(25,62%,25%)]" />
              <span className="font-medium text-foreground">{m.to}</span>
              <span className="font-mono text-muted-foreground ml-auto">{m.count}</span>
              <span className="text-success font-semibold">{m.pct}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── 5. Budget vs Actuals ──────────────────────────────────────
const budgetData = [
  { cat: "Paid Media", budget: 120, actual: 112, variance: -8 },
  { cat: "Content", budget: 45, actual: 48, variance: 3 },
  { cat: "Events", budget: 80, actual: 87, variance: 7 },
  { cat: "SEO/Tools", budget: 30, actual: 29, variance: -1 },
  { cat: "Brand", budget: 25, actual: 22, variance: -3 },
  { cat: "Other", budget: 20, actual: 24, variance: 4 },
];

function BudgetVariance() {
  return (
    <motion.div variants={itemVariants}
      className="bg-white/70 backdrop-blur-2xl rounded-2xl p-5 border border-white/90 shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Budget vs Actuals by Category ($K)</h3>
        <span className="text-[8px] font-medium text-warning bg-warning/10 px-1.5 py-0.5 rounded-full">Events +$7K over</span>
      </div>
      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={budgetData} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="cat" tick={{ fontSize: 8, fill: "#6b7280" }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 8, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e5e7eb" }}
              formatter={(v, name) => [`$${v}K`, name === "budget" ? "Budget" : name === "actual" ? "Actual" : "Variance"]} />
            <Legend wrapperStyle={{ fontSize: 9 }} iconSize={8} />
            <Bar dataKey="budget" name="Budget" fill="hsl(25, 62%, 25%)" opacity={0.25} radius={[3, 3, 0, 0]} barSize={14} />
            <Bar dataKey="actual" name="Actual" fill="hsl(25, 62%, 25%)" radius={[3, 3, 0, 0]} barSize={14} />
            <Line type="monotone" dataKey="variance" name="Variance" stroke="hsl(30, 55%, 45%)" strokeWidth={2} dot={{ r: 3, fill: "hsl(30, 55%, 45%)" }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export default function HomeMetrics() {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-3">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <PipelineHealth />
        <PipelineTrend />
      </div>
      <CampaignPipeline />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <ChannelAttribution />
        <BudgetVariance />
      </div>
    </motion.div>
  );
}
