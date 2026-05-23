"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Shield, X, Check } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { BRAND_CHIPS } from "@/lib/demo-chips";
import { LiveFeed } from "@/components/brand/LiveFeed";
import { AlertsView } from "@/components/brand/AlertsView";
import { BrandConfiguration } from "@/components/brand/BrandConfiguration";
import {
  useBrandReputationStore,
  generateCrisisMentions,
  type AlertSeverity,
} from "@/lib/brand-reputation-store";
import { runStubWorkflow } from "@/lib/demo-runner";
import type { DemoChipConfig } from "@/lib/demo-chips";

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

const SUB_TABS = ["Live Feed", "Alerts", "Configuration"] as const;
type SubTab = typeof SUB_TABS[number];

// ─── Slack Toast ─────────────────────────────────────────────────────────────

const SEV_COLOR: Record<AlertSeverity, string> = {
  low: MUTED, medium: AMBER, high: RED, critical: PURPLE,
};

function SlackToast() {
  const { slackToast, dismissSlackToast } = useBrandReputationStore();

  useEffect(() => {
    if (!slackToast) return;
    const t = setTimeout(dismissSlackToast, 9000);
    return () => clearTimeout(t);
  }, [slackToast, dismissSlackToast]);

  return (
    <AnimatePresence>
      {slackToast && (
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          style={{
            position: "fixed", bottom: 28, right: 28, zIndex: 900,
            background: "#1a1d21", borderRadius: 12,
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)", width: 360,
            overflow: "hidden",
          }}
        >
          <div style={{ height: 3, background: SEV_COLOR[slackToast.severity] }} />
          <div style={{ padding: "14px 18px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <div style={{ width: 22, height: 22, borderRadius: 5, background: SEV_COLOR[slackToast.severity], display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Shield size={12} style={{ color: "#fff" }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>Brand Alerts</span>
              <span style={{ fontSize: 10, color: "#9ca3af", marginLeft: "auto" }}>#brand-alerts</span>
              <button onClick={dismissSlackToast} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 2 }}>
                <X size={13} />
              </button>
            </div>
            <p style={{ fontSize: 12.5, color: "#e5e7eb", margin: 0, lineHeight: 1.5 }}>{slackToast.message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Scan Status Pill ─────────────────────────────────────────────────────────

function ScanStatusPill() {
  const { lastCheckAt, isMonitoring, brands } = useBrandReputationStore();
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const id = setInterval(() => forceUpdate((n) => n + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const sinceMs = Date.now() - new Date(lastCheckAt).getTime();
  const sinceMin = Math.floor(sinceMs / 60000);
  const sinceLabel = sinceMin < 60 ? `${sinceMin} minutes ago` : `${Math.floor(sinceMin / 60)}h ago`;

  const intervalH = 3;
  const nextMs = intervalH * 3_600_000 - sinceMs;
  const nextMin = Math.max(0, Math.floor(nextMs / 60000));
  const nextH = Math.floor(nextMin / 60);
  const nextRemMin = nextMin % 60;
  const nextLabel = nextH > 0 ? `in ${nextH}h ${nextRemMin}m` : `in ${nextMin}m`;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999, background: `${GREEN}12`, border: `1px solid ${GREEN}30` }}>
      <div style={{ width: 7, height: 7, borderRadius: "50%", background: isMonitoring ? GREEN : MUTED, animation: isMonitoring ? "ping 2s ease-in-out infinite" : "none" }} />
      <span style={{ fontSize: 11, fontWeight: 600, color: GREEN }}>
        Monitoring {brands.length} brand · Last check: {sinceLabel} · Next check: {nextLabel}
      </span>
      <style>{`@keyframes ping { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}

// ─── Add Brand Modal ──────────────────────────────────────────────────────────

function AddBrandModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 800, background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 16, padding: 28, width: 400, boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Add Brand to Monitor</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}>
            <X size={16} />
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>Brand Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Lyzr AI"
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, outline: "none", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>Domain</label>
            <input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. lyzr.ai"
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, outline: "none", boxSizing: "border-box" }}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: "none", fontSize: 13, color: MUTED, cursor: "pointer" }}>
            Cancel
          </button>
          <button
            onClick={onClose}
            style={{ flex: 2, padding: "10px", borderRadius: 8, border: "none", background: PRIMARY, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
          >
            Start Monitoring
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BrandReputationPage() {
  const [activeTab, setActiveTab] = useState<SubTab>("Live Feed");
  const [showAddBrand, setShowAddBrand] = useState(false);

  const {
    addMentions, addAlert, setAddCrisisWordModalOpen, markCheckComplete,
    showSlackToast, alerts,
  } = useBrandReputationStore();

  const handleMonitorScan = async () => {
    await runStubWorkflow(BRAND_CHIPS[0].workflowName, BRAND_CHIPS[0].steps);
    addMentions(generateCrisisMentions());
    markCheckComplete();
    showSlackToast(
      "Brand scan complete: 147 new mentions. 1 CRITICAL alert — G2 refund review (47 votes). 3 alerts routed to #brand-alerts.",
      "critical"
    );
    setActiveTab("Live Feed");
  };

  const handleCrisisAlertDemo = async () => {
    await runStubWorkflow(BRAND_CHIPS[1].workflowName, BRAND_CHIPS[1].steps);
    addAlert({
      id: `a_${Date.now()}`,
      brandId: "lyzr-ai",
      severity: "critical",
      headline: "Crisis word 'refund' detected — new 1-star G2 review",
      detail: "DisgruntledCMO_2026 posted a 1-star review mentioning 'refund'. Review visibility score: 91/100. 3h response window. Draft response ready for CMO approval.",
      platform: "g2",
      timestamp: new Date().toISOString(),
      isNew: true,
      resolved: false,
    });
    showSlackToast(
      "CRITICAL — New 1-star G2 review: 'refund' keyword detected. 47 votes already. Response window: 3h. Draft ready in Alerts tab.",
      "critical"
    );
    setActiveTab("Alerts");
  };

  const handleResortScenario = async () => {
    await runStubWorkflow(BRAND_CHIPS[2].workflowName, BRAND_CHIPS[2].steps);
    showSlackToast(
      "Resort crisis response complete. Booking.com draft response (96/100 empathy) sent to GM Marco Rossi. Pest control booked 14:00. 30-min monitoring active.",
      "critical"
    );
  };

  const handleDraftResponse = async () => {
    await runStubWorkflow(BRAND_CHIPS[3].workflowName, BRAND_CHIPS[3].steps);
    showSlackToast("G2 response drafted (94 words) and saved to Canvas. Routed to brand team approval queue.", "medium");
    setActiveTab("Alerts");
  };

  const handleSentimentReport = async () => {
    await runStubWorkflow(BRAND_CHIPS[4].workflowName, BRAND_CHIPS[4].steps);
    showSlackToast("7-day sentiment report complete: 892 mentions, 68% positive (+3 pts WoW). New negative theme: 'pricing complexity'. Report in Canvas.", "medium");
  };

  const handleAddCrisisWord = () => {
    setAddCrisisWordModalOpen(true);
    setActiveTab("Configuration");
    void runStubWorkflow(BRAND_CHIPS[5].workflowName, BRAND_CHIPS[5].steps);
  };

  const chips: DemoChipConfig[] = useMemo(() => [
    { ...BRAND_CHIPS[0], onClick: () => void handleMonitorScan() },
    { ...BRAND_CHIPS[1], onClick: () => void handleCrisisAlertDemo() },
    { ...BRAND_CHIPS[2], onClick: () => void handleResortScenario() },
    { ...BRAND_CHIPS[3], onClick: () => void handleDraftResponse() },
    { ...BRAND_CHIPS[4], onClick: () => void handleSentimentReport() },
    { ...BRAND_CHIPS[5], onClick: handleAddCrisisWord },
  ], []);

  const newAlertCount = alerts.filter((a) => a.isNew && !a.resolved).length;

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "0 0 48px" }}>
      <PageHeader
        title="Brand & Reputation"
        description="Monitor brand mentions, detect crises in real-time, and draft responses across all platforms."
        chips={chips}
        primaryCta={{
          label: "Add Brand to Monitor",
          icon: <Plus size={14} />,
          onClick: () => setShowAddBrand(true),
        }}
      />

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 28px" }}>
        {/* Status pill */}
        <div style={{ marginBottom: 20 }}>
          <ScanStatusPill />
        </div>

        {/* Sub-tabs */}
        <div style={{ display: "flex", gap: 2, borderBottom: `1px solid ${BORDER}`, marginBottom: 0 }}>
          {SUB_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                position: "relative", padding: "10px 18px", fontSize: 13, fontWeight: 600,
                background: "none", border: "none", cursor: "pointer",
                color: activeTab === tab ? PRIMARY : MUTED,
              }}
            >
              {tab}
              {tab === "Alerts" && newAlertCount > 0 && (
                <span style={{ marginLeft: 6, fontSize: 9, fontWeight: 800, padding: "1px 5px", borderRadius: 999, background: RED, color: "#fff", verticalAlign: "middle" }}>
                  {newAlertCount}
                </span>
              )}
              {activeTab === tab && (
                <motion.div
                  layoutId="brand-subtab-indicator"
                  style={{ position: "absolute", bottom: -1, left: 0, right: 0, height: 2, background: PRIMARY, borderRadius: "2px 2px 0 0" }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === "Live Feed" && <LiveFeed />}
            {activeTab === "Alerts" && <AlertsView />}
            {activeTab === "Configuration" && <BrandConfiguration />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAddBrand && <AddBrandModal onClose={() => setShowAddBrand(false)} />}
      </AnimatePresence>

      <SlackToast />
    </div>
  );
}
