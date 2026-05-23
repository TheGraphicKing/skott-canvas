"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Radio, Settings, X, Plus, Trash2, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ActivityFeed } from "@/components/competitor/ActivityFeed";
import { GapMatrix } from "@/components/competitor/GapMatrix";
import { RivalPosts } from "@/components/competitor/RivalPosts";
import {
  useCompetitorIntelStore,
  generateMoveworksScanSignals,
} from "@/lib/competitor-intel-store";
import { COMPETITOR_CHIPS } from "@/lib/demo-chips";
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDuration(ms: number): string {
  const totalSecs = Math.floor(ms / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  if (mins === 0) return `${secs}s ago`;
  return `${mins}m ${secs}s ago`;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "now";
  const totalMins = Math.floor(ms / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0) return `in ${mins}m`;
  return `in ${hrs}h ${mins}m`;
}

// ─── Status pill ──────────────────────────────────────────────────────────────

function ScanStatusPill() {
  const { lastScanAt, scanIntervalHours, isScanning } = useCompetitorIntelStore();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const sinceMs = Date.now() - new Date(lastScanAt).getTime();
  const nextMs  = scanIntervalHours * 3_600_000 - sinceMs;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 999, background: CARD, border: `1px solid ${BORDER}`, fontSize: 11 }}>
      {isScanning ? (
        <>
          <Loader2 size={11} style={{ color: AMBER, animation: "spin 1s linear infinite" }} />
          <span style={{ color: AMBER, fontWeight: 700 }}>Scanning…</span>
        </>
      ) : (
        <>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: GREEN, flexShrink: 0 }} />
          <span style={{ color: MUTED }}>
            Last scan: <strong style={{ color: DARK_TEXT }}>{formatDuration(sinceMs)}</strong>
            {" · "}
            Next scan: <strong style={{ color: DARK_TEXT }}>{formatCountdown(nextMs)}</strong>
          </span>
        </>
      )}
    </div>
  );
}

// ─── Schedule modal ───────────────────────────────────────────────────────────

function ScheduleModal() {
  const {
    scheduleModalOpen, setScheduleModalOpen, scanIntervalHours, setScanInterval,
    trackedCompetitors, addCompetitor, removeCompetitor,
  } = useCompetitorIntelStore();
  const [intervalInput, setIntervalInput] = useState(String(scanIntervalHours));
  const [newName, setNewName] = useState("");
  const [newDomain, setNewDomain] = useState("");

  if (!scheduleModalOpen) return null;

  const handleAddCompetitor = () => {
    if (!newName.trim() || !newDomain.trim()) return;
    addCompetitor(newName.trim(), newDomain.trim());
    setNewName(""); setNewDomain("");
  };

  const handleSaveInterval = () => {
    const v = parseInt(intervalInput, 10);
    if (!isNaN(v) && v >= 1) setScanInterval(v);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
      onClick={() => setScheduleModalOpen(false)}
    >
      <motion.div
        initial={{ scale: 0.95, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 12 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 500, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden" }}
      >
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Scan Configuration</p>
          <button onClick={() => setScheduleModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 24 }}>
          {/* Scan interval */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
              Scan Interval
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: DARK_TEXT }}>Scan competitors every</span>
              <input
                type="number" min={1} max={24}
                value={intervalInput}
                onChange={(e) => setIntervalInput(e.target.value)}
                style={{ width: 52, padding: "6px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, outline: "none", textAlign: "center" }}
              />
              <span style={{ fontSize: 13, color: DARK_TEXT }}>hours.</span>
              <button
                onClick={handleSaveInterval}
                style={{ padding: "6px 14px", borderRadius: 8, background: PRIMARY, color: "#fff", border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
              >
                Save
              </button>
            </div>
          </div>

          {/* Tracked competitors */}
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              Tracked Competitors
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
              {trackedCompetitors.map((c) => (
                <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", borderRadius: 8, background: CARD, border: `1px solid ${BORDER}` }}>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT }}>{c.name}</span>
                    <span style={{ fontSize: 11, color: MUTED, marginLeft: 8 }}>{c.domain}</span>
                    {c.isProfileBuilding && (
                      <span style={{ fontSize: 10, color: AMBER, marginLeft: 8, fontWeight: 600 }}>Building profile…</span>
                    )}
                  </div>
                  <button onClick={() => removeCompetitor(c.id)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add new */}
            <div style={{ display: "flex", gap: 6 }}>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Company name"
                style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT, outline: "none", background: CARD }}
              />
              <input
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="domain.com"
                style={{ width: 130, padding: "8px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT, outline: "none", background: CARD, fontFamily: "monospace" }}
              />
              <button
                onClick={handleAddCompetitor}
                style={{ display: "flex", alignItems: "center", gap: 4, padding: "8px 14px", borderRadius: 8, background: PRIMARY, color: "#fff", border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
              >
                <Plus size={12} /> Add
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Add Competitor Modal ─────────────────────────────────────────────────────

function AddCompetitorModal() {
  const { addCompetitorModalOpen, setAddCompetitorModalOpen, addCompetitor } = useCompetitorIntelStore();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");

  if (!addCompetitorModalOpen) return null;

  const handleAdd = () => {
    if (!name.trim() || !domain.trim()) return;
    addCompetitor(name.trim(), domain.trim());
    setName(""); setDomain("");
    setAddCompetitorModalOpen(false);
    // Run the profile-build workflow
    void runStubWorkflow(COMPETITOR_CHIPS[5].workflowName, COMPETITOR_CHIPS[5].steps);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
      onClick={() => setAddCompetitorModalOpen(false)}
    >
      <motion.div
        initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden" }}
      >
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>Track New Competitor</p>
          <button onClick={() => setAddCompetitorModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}>
            <X size={16} />
          </button>
        </div>
        <div style={{ padding: 24 }}>
          <p style={{ fontSize: 12, color: MUTED, marginBottom: 16, lineHeight: 1.5 }}>
            Enter a competitor's name and domain. The agent will run an initial profile build and then include them in every scheduled scan.
          </p>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Company Name</label>
            <input
              value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aisera" autoFocus
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, outline: "none", background: CARD }}
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Domain or LinkedIn URL</label>
            <input
              value={domain} onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. aisera.com"
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, outline: "none", background: CARD, fontFamily: "monospace" }}
            />
          </div>
          <button
            onClick={handleAdd}
            disabled={!name.trim() || !domain.trim()}
            style={{ width: "100%", padding: "11px 20px", borderRadius: 10, background: (!name.trim() || !domain.trim()) ? MUTED : PRIMARY, color: "#fff", border: "none", fontSize: 14, fontWeight: 700, cursor: (!name.trim() || !domain.trim()) ? "not-allowed" : "pointer" }}
          >
            Add &amp; Build Profile
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Mock Slack alert toast ───────────────────────────────────────────────────

function SlackToast() {
  const { slackAlert, dismissSlackAlert } = useCompetitorIntelStore();

  useEffect(() => {
    if (slackAlert) {
      const id = setTimeout(dismissSlackAlert, 8000);
      return () => clearTimeout(id);
    }
  }, [slackAlert, dismissSlackAlert]);

  return (
    <AnimatePresence>
      {slackAlert && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          style={{
            position: "fixed", bottom: 24, right: 24, zIndex: 2000,
            background: "#1a1d21", borderRadius: 14, maxWidth: 420, width: "100%",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)", overflow: "hidden",
          }}
        >
          {/* Slack-style header bar */}
          <div style={{ height: 4, background: "linear-gradient(90deg, #4a154b, #36c5f0)" }} />
          <div style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "#4a154b", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>
                #
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>Skott</span>
                  <span style={{ fontSize: 10, color: "#666", padding: "1px 5px", borderRadius: 4, background: "#2d3136" }}>APP</span>
                  <span style={{ fontSize: 10, color: "#666", marginLeft: "auto" }}>just now</span>
                </div>
                <p style={{ fontSize: 12, color: "#d1d2d3", margin: "0 0 6px", lineHeight: 1.5 }}>
                  <strong style={{ color: "#fff" }}>#marketing-leadership</strong>
                </p>
                <p style={{ fontSize: 12, color: "#d1d2d3", margin: 0, lineHeight: 1.5 }}>{slackAlert.message}</p>
              </div>
              <button onClick={dismissSlackAlert} style={{ background: "none", border: "none", cursor: "pointer", color: "#666", padding: 2 }}>
                <X size={14} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Sub-tab bar ──────────────────────────────────────────────────────────────

const SUB_TABS = [
  { id: "activity" as const, label: "Activity Feed" },
  { id: "gap-analysis" as const, label: "Gap Analysis" },
  { id: "rival-posts" as const, label: "Rival Posts" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CompetitorIntelligencePage() {
  const {
    activeSubTab, setActiveSubTab,
    scheduleModalOpen, setScheduleModalOpen,
    addCompetitorModalOpen, setAddCompetitorModalOpen,
    addSignals, addRivalPost, showSlackAlert, markScanComplete, setIsScanning,
    setActiveSubTab: switchTab,
    rivalPosts,
  } = useCompetitorIntelStore();

  const handleMoveworksScan = useCallback(async () => {
    setIsScanning(true);
    await runStubWorkflow(COMPETITOR_CHIPS[0].workflowName, COMPETITOR_CHIPS[0].steps);
    // Post-workflow: add fresh signals + rival post + slack alert
    addSignals(generateMoveworksScanSignals());
    const now = new Date().toISOString();
    addRivalPost({
      id: `rp_mw_${Date.now()}`,
      type: "linkedin-post",
      title: "Why we don't publish a $45/seat enterprise tier",
      excerpt: "Moveworks just launched Enterprise Plus at $45/user/month. Here is what enterprise AI pricing should actually look like...",
      content: `Moveworks just launched Enterprise Plus at $45/user/month.

That is a data point. Here is why we at Lyzr take a different approach.

When you deploy Lyzr across BFSI operations, you are not counting seats. You are counting agent workflows that run autonomously: onboarding, compliance checks, exception handling.

Pricing per seat incentivises vendors to make AI visible to humans. We believe the opposite.

Three questions every enterprise should ask before accepting a per-seat AI price:
1. How many workflows could run without human intervention this quarter?
2. What is your current SLA on exception handling?
3. Where does manual work create compliance risk?

$45/seat might look transparent. But if your deployment runs 200 autonomous workflows touching zero seats, you have just paid for something you are not using.

We publish pricing differently. Not per-seat. Per-outcome.`,
      competitor: "Moveworks",
      createdAt: now,
      sentToCanvas: false,
    });
    showSlackAlert("HIGH IMPACT — Moveworks launched Enterprise Plus tier at $45/user. Draft response in Canvas. Suggested 24h turnaround.");
    markScanComplete();
    switchTab("activity");
  }, [setIsScanning, addSignals, addRivalPost, showSlackAlert, markScanComplete, switchTab]);

  const handleAdeptScan = useCallback(async () => {
    setIsScanning(true);
    await runStubWorkflow(COMPETITOR_CHIPS[1].workflowName, COMPETITOR_CHIPS[1].steps);
    const now = new Date().toISOString();
    addSignals([{
      id: `s_adept_${Date.now()}`,
      competitor: "Adept AI", competitorDomain: "adept.ai",
      signalType: "product-launch",
      headline: "Adept ACT-2 benchmark published — 3.4× faster than ACT-1 on enterprise workflows",
      summary: "Official benchmark confirms ACT-2 speed improvement. Enterprise API now processing 10K+ actions/day for beta customers.",
      source: "adept.ai/blog",
      impactLevel: "High",
      suggestedAction: "Publish Lyzr agent execution speed benchmark vs ACT-2 for enterprise ops — 14-day engineering sprint",
      timestamp: now, isNew: true,
    }]);
    markScanComplete();
  }, [setIsScanning, addSignals, markScanComplete]);

  const handleGapAnalysis = useCallback(async () => {
    await runStubWorkflow(COMPETITOR_CHIPS[2].workflowName, COMPETITOR_CHIPS[2].steps);
    switchTab("gap-analysis");
  }, [switchTab]);

  const handleTcoRivalPost = useCallback(async () => {
    await runStubWorkflow(COMPETITOR_CHIPS[3].workflowName, COMPETITOR_CHIPS[3].steps);
    const now = new Date().toISOString();
    addRivalPost({
      id: `rp_tco_${Date.now()}`,
      type: "linkedin-post",
      title: "When Moveworks says 'lowest TCO' — here is what they are not counting",
      excerpt: "The TCO claim sounds compelling. But there are 3 costs Moveworks consistently leaves out of the calculation...",
      content: `Moveworks recently claimed "lowest TCO in enterprise AI."

That is a bold claim. Here is a more complete picture.

The 3 costs missing from Moveworks' TCO:

1. Implementation complexity. G2 reviewers average 4 months before seeing ROI. At enterprise IT labour rates, that is $180K–$400K in deployment cost before you count licensing.

2. Cloud-only lock-in. Every query, every agent action, every enterprise data point flows through Moveworks' cloud. For BFSI organisations with data residency requirements, that is not a cost line — it is a blocker.

3. Per-seat scaling at 10K+ seats. At $45/user/month, a 15,000-seat enterprise pays $8.1M/year. Lyzr's outcome-based model means you pay for workflows executed, not seats provisioned.

We are not saying Moveworks isn't good. We are saying "lowest TCO" needs context.

If you are evaluating enterprise AI and TCO is a decision factor — ask your vendor to include all four cost categories in the model. We will.`,
      competitor: "Moveworks",
      createdAt: now,
      sentToCanvas: false,
    });
    showSlackAlert("Rival post ready — Moveworks TCO counter. LinkedIn draft in Canvas. Recommend publishing within 48h.");
    switchTab("rival-posts");
  }, [addRivalPost, showSlackAlert, switchTab]);

  const handleWeeklyDigest = useCallback(async () => {
    await runStubWorkflow(COMPETITOR_CHIPS[4].workflowName, COMPETITOR_CHIPS[4].steps);
    showSlackAlert("Weekly competitor digest sent to #marketing-leadership. 3 themes, 7 priority signals.");
  }, [showSlackAlert]);

  const handleTrackCompetitor = useCallback(() => {
    setAddCompetitorModalOpen(true);
  }, [setAddCompetitorModalOpen]);

  // Build chips with callbacks injected
  const chips: DemoChipConfig[] = [
    { ...COMPETITOR_CHIPS[0], onClick: () => void handleMoveworksScan() },
    { ...COMPETITOR_CHIPS[1], onClick: () => void handleAdeptScan() },
    { ...COMPETITOR_CHIPS[2], onClick: () => void handleGapAnalysis() },
    { ...COMPETITOR_CHIPS[3], onClick: () => void handleTcoRivalPost() },
    { ...COMPETITOR_CHIPS[4], onClick: () => void handleWeeklyDigest() },
    { ...COMPETITOR_CHIPS[5], onClick: handleTrackCompetitor },
  ];

  const rivalPostCount = rivalPosts.length;

  return (
    <div className="min-h-full p-6" style={{ background: PAGE_BG }}>
      <PageHeader
        icon={<Brain size={20} />}
        title="Competitor Intelligence"
        description="Automated scraping every 3 hours · gap analysis · rival post counter-generation"
        chips={chips}
        primaryCta={{
          label: "Run Scan Now",
          icon: <Radio size={14} />,
          onClick: () => void handleMoveworksScan(),
        }}
      />

      {/* Status pill + settings */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
        <ScanStatusPill />
        <button
          onClick={() => setScheduleModalOpen(true)}
          style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600, color: MUTED, background: CARD, border: `1px solid ${BORDER}`, cursor: "pointer" }}
        >
          <Settings size={11} /> Configure schedule
        </button>
      </div>

      {/* Sub-tabs */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 4, borderBottom: `1px solid ${BORDER}`, position: "relative" }}>
          {SUB_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              style={{
                padding: "10px 16px", background: "none", border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: activeSubTab === tab.id ? 700 : 500,
                color: activeSubTab === tab.id ? PRIMARY : MUTED,
                position: "relative", transition: "color 0.15s",
              }}
            >
              {tab.label}
              {tab.id === "rival-posts" && rivalPostCount > 0 && (
                <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: `${PRIMARY}15`, color: PRIMARY }}>
                  {rivalPostCount}
                </span>
              )}
              {activeSubTab === tab.id && (
                <motion.div
                  layoutId="competitor-subtab-indicator"
                  style={{ position: "absolute", bottom: -1, left: 0, right: 0, height: 2, background: PRIMARY, borderRadius: 2 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-view content */}
      {activeSubTab === "activity"     && <ActivityFeed />}
      {activeSubTab === "gap-analysis" && <GapMatrix />}
      {activeSubTab === "rival-posts"  && <RivalPosts />}

      {/* Modals */}
      <AnimatePresence>
        {scheduleModalOpen && <ScheduleModal key="schedule-modal" />}
        {addCompetitorModalOpen && <AddCompetitorModal key="add-competitor-modal" />}
      </AnimatePresence>

      {/* Mock Slack toast */}
      <SlackToast />
    </div>
  );
}
