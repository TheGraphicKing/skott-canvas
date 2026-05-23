"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, Search, Download, Filter } from "lucide-react";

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

type LogAction = "workflow_run" | "document_created" | "alert_triggered" | "user_action" | "system";

const ACTION_COLORS: Record<LogAction, string> = {
  workflow_run: PRIMARY,
  document_created: GREEN,
  alert_triggered: RED,
  user_action: PURPLE,
  system: MUTED,
};

function h(hrs: number) { return new Date(Date.now() - hrs * 3_600_000).toISOString(); }

const LOGS = [
  { id: "l1",  timestamp: h(0.1),  actor: "Brand Agent",        action: "workflow_run" as LogAction,      resource: "Brand Monitor: Lyzr AI",       detail: "147 mentions scanned, 1 critical alert raised" },
  { id: "l2",  timestamp: h(0.2),  actor: "Sarah Chen",         action: "document_created" as LogAction,  resource: "Canvas Doc: BFSI Compliance Guide", detail: "Blog post created via AI generation" },
  { id: "l3",  timestamp: h(0.5),  actor: "Alert System",       action: "alert_triggered" as LogAction,   resource: "Brand Alert: G2 Review — refund", detail: "Crisis keyword 'refund' detected on G2" },
  { id: "l4",  timestamp: h(1.2),  actor: "SEO Agent",          action: "workflow_run" as LogAction,      resource: "SEO Recipe: Technical Audit",   detail: "32 pages audited, 7 critical issues found" },
  { id: "l5",  timestamp: h(2.1),  actor: "Marcus Lee",         action: "user_action" as LogAction,       resource: "Campaign: AgenticOS 2.0 BFSI",  detail: "Campaign status changed to Active" },
  { id: "l6",  timestamp: h(3.4),  actor: "Content Agent",      action: "workflow_run" as LogAction,      resource: "Email Sequence: 5-Email BFSI",  detail: "5 emails generated, routed to approval" },
  { id: "l7",  timestamp: h(5.0),  actor: "Competitor Agent",   action: "workflow_run" as LogAction,      resource: "Competitor Scan: Weekly",       detail: "7 new signals found across 5 competitors" },
  { id: "l8",  timestamp: h(6.8),  actor: "System",             action: "system" as LogAction,            resource: "Platform Health Check",         detail: "All agents healthy · API latency p99: 320ms" },
  { id: "l9",  timestamp: h(10),   actor: "Priya Nair",         action: "user_action" as LogAction,       resource: "Integration: HubSpot",          detail: "API credentials rotated" },
  { id: "l10", timestamp: h(14),   actor: "Crisis Agent",       action: "workflow_run" as LogAction,      resource: "Crisis Response: Beach Paradise", detail: "Booking.com response drafted and sent to GM" },
  { id: "l11", timestamp: h(22),   actor: "Report Builder",     action: "document_created" as LogAction,  resource: "SEO Audit Report — lyzr.ai",    detail: "HTML + PDF report generated and emailed" },
  { id: "l12", timestamp: h(26),   actor: "System",             action: "system" as LogAction,            resource: "Scheduled Workflow: Brand Monitor", detail: "Cron triggered at 09:00 IST" },
];

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<"all" | LogAction>("all");

  const filtered = LOGS.filter((l) => {
    const matchAction = actionFilter === "all" || l.action === actionFilter;
    const matchSearch = !search || l.resource.toLowerCase().includes(search.toLowerCase()) || l.actor.toLowerCase().includes(search.toLowerCase());
    return matchAction && matchSearch;
  });

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "0 0 48px" }}>
      <div style={{ borderBottom: `1px solid ${BORDER}`, background: CARD, padding: "20px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <ClipboardList size={18} style={{ color: PRIMARY }} />
          <h1 style={{ fontSize: 20, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif", margin: 0 }}>
            Audit Logs
          </h1>
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
          {LOGS.length} events · Last 7 days · All agent and user actions logged
        </p>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 32px" }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200, display: "flex", alignItems: "center", gap: 8, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 9, padding: "8px 12px" }}>
            <Search size={13} style={{ color: MUTED }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs…"
              style={{ flex: 1, background: "none", border: "none", outline: "none", fontSize: 13, color: DARK_TEXT }}
            />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {(["all", "workflow_run", "document_created", "alert_triggered", "user_action", "system"] as const).map((a) => (
              <button
                key={a}
                onClick={() => setActionFilter(a)}
                style={{
                  padding: "5px 10px", borderRadius: 999, fontSize: 10, fontWeight: 600, cursor: "pointer",
                  border: `1px solid ${BORDER}`,
                  background: actionFilter === a ? PRIMARY : CARD,
                  color: actionFilter === a ? "#fff" : MUTED,
                }}
              >
                {a === "all" ? "All" : a.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </button>
            ))}
          </div>
          <button style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
            <Download size={11} /> Export CSV
          </button>
        </div>

        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "140px 1fr 160px 80px", padding: "8px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
            {["Actor", "Resource & Detail", "Action", "Time"].map((h) => (
              <span key={h} style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</span>
            ))}
          </div>
          {filtered.map((log, i) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.02 }}
              style={{
                display: "grid", gridTemplateColumns: "140px 1fr 160px 80px",
                padding: "11px 16px", borderBottom: i < filtered.length - 1 ? `1px solid ${BORDER}` : "none",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>{log.actor}</span>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT, margin: "0 0 2px" }}>{log.resource}</p>
                <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>{log.detail}</p>
              </div>
              <span style={{
                fontSize: 9, fontWeight: 700, padding: "3px 8px", borderRadius: 4,
                background: `${ACTION_COLORS[log.action]}15`,
                color: ACTION_COLORS[log.action],
                display: "inline-block", width: "fit-content",
              }}>
                {log.action.replace("_", " ").toUpperCase()}
              </span>
              <span style={{ fontSize: 11, color: MUTED }}>{timeAgo(log.timestamp)}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
