"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Check, X, ChevronRight, Send, MessageSquare, Edit3, ArrowUpCircle, Heart, Gift } from "lucide-react";
import { useBrandReputationStore, type BrandAlert, type AlertSeverity, type Platform } from "@/lib/brand-reputation-store";
import { useCanvasStore } from "@/lib/canvas-store";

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

const SEVERITY_COLOR: Record<AlertSeverity, string> = {
  low: MUTED, medium: AMBER, high: RED, critical: PURPLE,
};

const SEVERITY_LABEL: Record<AlertSeverity, string> = {
  low: "Low", medium: "Medium", high: "High", critical: "Critical",
};

const PLATFORM_LABEL: Record<Platform, string> = {
  g2: "G2", capterra: "Capterra", linkedin: "LinkedIn", twitter: "Twitter/X",
  reddit: "Reddit", booking: "Booking.com", trustpilot: "Trustpilot",
  glassdoor: "Glassdoor", producthunt: "Product Hunt",
};

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function AlertCard({ alert }: { alert: BrandAlert }) {
  const [expanded, setExpanded] = useState(alert.severity === "critical" && !alert.resolved);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const { resolveAlert, setDraftResponse, mentions } = useBrandReputationStore();
  const createDocument = useCanvasStore((s) => s.createDocument);

  const toast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 2200); };

  const sevColor = SEVERITY_COLOR[alert.severity];
  const linkedMention = alert.mentionId ? mentions.find((m) => m.id === alert.mentionId) : null;

  const handleDraftResponse = () => {
    const draft = `Thank you for sharing your experience. We sincerely apologize for the inconvenience described. Our team is prioritizing this and our VP of Customer Success will reach out directly within 2 hours. We are committed to making this right and appreciate you taking the time to let us know. Please contact us directly at support@lyzr.ai for immediate assistance.`;
    if (alert.mentionId) setDraftResponse(alert.mentionId, draft);
    createDocument({
      type: "social",
      title: `Crisis Response Draft — ${PLATFORM_LABEL[alert.platform]}`,
      content: draft,
      status: "draft",
      brandVoice: "Lyzr Authoritative",
      audience: "Review respondent",
      kbDocs: [],
      meta: { source: "brand-alerts", alertId: alert.id },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: alert.resolved ? `${PAGE_BG}80` : CARD,
        border: `1px solid ${alert.resolved ? BORDER : `${sevColor}40`}`,
        borderRadius: 12,
        overflow: "hidden",
        opacity: alert.resolved ? 0.7 : 1,
      }}
    >
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: `${sevColor}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <AlertTriangle size={14} style={{ color: sevColor }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 999, background: `${sevColor}15`, color: sevColor, fontWeight: 800 }}>
                {SEVERITY_LABEL[alert.severity]}
              </span>
              <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 999, background: `${PRIMARY}10`, color: PRIMARY, fontWeight: 600 }}>
                {PLATFORM_LABEL[alert.platform]}
              </span>
              {alert.isNew && !alert.resolved && (
                <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 999, background: `${RED}15`, color: RED, fontWeight: 800 }}>NEW</span>
              )}
              {alert.resolved && (
                <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 9, padding: "1px 6px", borderRadius: 999, background: `${GREEN}15`, color: GREEN, fontWeight: 800 }}>
                  <Check size={9} /> Resolved
                </span>
              )}
              <span style={{ fontSize: 10, color: MUTED, marginLeft: "auto" }}>{timeAgo(alert.timestamp)}</span>
            </div>
            <p style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: "0 0 3px", lineHeight: 1.3 }}>{alert.headline}</p>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ overflow: "hidden" }}
            >
              <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 8, background: PAGE_BG, border: `1px solid ${BORDER}` }}>
                <p style={{ fontSize: 12, color: DARK_TEXT, margin: 0, lineHeight: 1.6 }}>{alert.detail}</p>
                {linkedMention && (
                  <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 6, background: `${PURPLE}08`, border: `1px solid ${PURPLE}20` }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: PURPLE, marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.04em" }}>Original Review</div>
                    <p style={{ fontSize: 11, color: DARK_TEXT, margin: 0, lineHeight: 1.5, fontStyle: "italic" }}>"{linkedMention.content}"</p>
                    <p style={{ fontSize: 10, color: MUTED, margin: "4px 0 0" }}>— {linkedMention.author}</p>
                  </div>
                )}
                {alert.responseContent && (
                  <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 6, background: `${GREEN}08`, border: `1px solid ${GREEN}20` }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: GREEN, marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.04em" }}>Draft Response</div>
                    <p style={{ fontSize: 11, color: DARK_TEXT, margin: 0, lineHeight: 1.5 }}>{alert.responseContent}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {actionToast && (
          <div style={{ marginTop: 8, padding: "5px 10px", borderRadius: 6, background: `${GREEN}15`, color: GREEN, fontSize: 11, fontWeight: 600 }}>
            {actionToast}
          </div>
        )}

        <div style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <button
              onClick={() => setExpanded((x) => !x)}
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: MUTED, background: "none", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "4px 9px", cursor: "pointer" }}
            >
              {expanded ? "Collapse" : "Details"}
              <ChevronRight size={10} style={{ transform: expanded ? "rotate(90deg)" : "none", transition: "transform 0.15s" }} />
            </button>

            {!alert.resolved && (
              <>
                <button
                  onClick={handleDraftResponse}
                  style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: "none", background: `${PRIMARY}15`, color: PRIMARY, cursor: "pointer" }}
                >
                  <MessageSquare size={10} /> Approve & Post
                </button>
                <button
                  onClick={() => toast("Response opened for editing in Canvas")}
                  style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "none", color: MUTED, cursor: "pointer" }}
                >
                  <Edit3 size={10} /> Edit Response
                </button>
                <button
                  onClick={() => toast("Escalated to Manager — Slack notification sent")}
                  style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${AMBER}30`, background: `${AMBER}08`, color: AMBER, cursor: "pointer" }}
                >
                  <ArrowUpCircle size={10} /> Escalate
                </button>
                <button
                  onClick={() => {
                    createDocument({ type: "social", title: `Apology Letter — ${PLATFORM_LABEL[alert.platform]}`, content: `Dear valued customer,\n\nWe sincerely apologize for the experience you described. This falls below the standard we hold ourselves to, and we take full responsibility.\n\nWe are personally committed to making this right. Please reach out to our dedicated resolution team at support@lyzr.ai.\n\nThank you for your patience.\n\nSincerely,\nThe Lyzr Team`, status: "draft", brandVoice: "Lyzr Authoritative", audience: "Review respondent", kbDocs: [], meta: {} });
                    toast("Apology letter created in Canvas");
                  }}
                  style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${PURPLE}25`, background: `${PURPLE}08`, color: PURPLE, cursor: "pointer" }}
                >
                  <Heart size={10} /> Apology Letter
                </button>
                <button
                  onClick={() => toast("Compensation offer template created in Canvas")}
                  style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6, border: `1px solid ${GREEN}25`, background: `${GREEN}08`, color: GREEN, cursor: "pointer" }}
                >
                  <Gift size={10} /> Offer Compensation
                </button>
                <button
                  onClick={() => resolveAlert(alert.id)}
                  style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 6, border: "none", background: GREEN, color: "#fff", cursor: "pointer", marginLeft: "auto" }}
                >
                  <Check size={10} /> Mark Resolved
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function AlertsView() {
  const { alerts } = useBrandReputationStore();
  const [showResolved, setShowResolved] = useState(false);

  const active = alerts.filter((a) => !a.resolved);
  const resolved = alerts.filter((a) => a.resolved);
  const visible = showResolved ? alerts : active;

  const criticalCount = active.filter((a) => a.severity === "critical").length;
  const highCount = active.filter((a) => a.severity === "high").length;

  return (
    <div style={{ padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {criticalCount > 0 && (
            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: `${PURPLE}15`, color: PURPLE }}>
              {criticalCount} Critical
            </span>
          )}
          {highCount > 0 && (
            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: `${RED}15`, color: RED }}>
              {highCount} High
            </span>
          )}
          {active.length === 0 && (
            <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: `${GREEN}15`, color: GREEN }}>
              All clear
            </span>
          )}
        </div>

        <button
          onClick={() => setShowResolved((x) => !x)}
          style={{ fontSize: 11, color: MUTED, background: "none", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "5px 11px", cursor: "pointer", marginLeft: "auto" }}
        >
          {showResolved ? `Hide resolved (${resolved.length})` : `Show resolved (${resolved.length})`}
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {visible.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48, color: MUTED }}>
            <Check size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p style={{ fontSize: 14 }}>No active alerts. Brand health is good.</p>
          </div>
        ) : (
          visible.map((a) => <AlertCard key={a.id} alert={a} />)
        )}
      </div>
    </div>
  );
}
