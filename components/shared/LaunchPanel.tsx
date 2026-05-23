"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, FileText, CheckCircle2, Loader2, Calendar } from "lucide-react";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const DARK_TEXT = "#3a1f0e";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";

export type LaunchStatus = "draft" | "scheduled" | "live";

interface LaunchPanelProps {
  entityName: string;
  entityType?: string;           // "campaign" | "event"
  currentStatus?: LaunchStatus;
  launchTime?: string;
  scheduledFor?: string;
  onLaunch: (status: LaunchStatus, scheduledFor?: string) => void;
}

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function LaunchPanel({ entityName, entityType = "campaign", currentStatus, launchTime, scheduledFor, onLaunch }: LaunchPanelProps) {
  const [choice, setChoice] = useState<LaunchStatus | null>(currentStatus ?? null);
  const [scheduleDate, setScheduleDate] = useState(scheduledFor ? scheduledFor.slice(0, 16) : "");
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(!!currentStatus);

  async function handleConfirm() {
    if (!choice) return;
    if (choice === "scheduled" && !scheduleDate) return;
    setConfirming(true);
    await new Promise(r => setTimeout(r, 1000));
    setConfirming(false);
    setConfirmed(true);
    onLaunch(choice, choice === "scheduled" ? new Date(scheduleDate).toISOString() : undefined);
  }

  const noun = entityType === "event" ? "event" : "campaign";

  // Already launched — show status card
  if (confirmed && currentStatus) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{
          padding: "20px 24px", borderRadius: 14,
          background: currentStatus === "live" ? GREEN + "0d" : currentStatus === "scheduled" ? BLUE + "0a" : PAGE_BG,
          border: `2px solid ${currentStatus === "live" ? GREEN : currentStatus === "scheduled" ? BLUE : BORDER}`,
          display: "flex", alignItems: "flex-start", gap: 16,
        }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
            background: currentStatus === "live" ? GREEN + "20" : currentStatus === "scheduled" ? BLUE + "15" : BORDER }}>
            {currentStatus === "live"      ? <Zap size={20} color={GREEN} />
            : currentStatus === "scheduled" ? <Clock size={20} color={BLUE} />
            : <FileText size={20} color={MUTED} />}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800,
              color: currentStatus === "live" ? GREEN : currentStatus === "scheduled" ? BLUE : DARK_TEXT }}>
              {currentStatus === "live" ? `🚀 ${entityType === "event" ? "Event Launched!" : "Campaign Live!"}`
                : currentStatus === "scheduled" ? "⏰ Scheduled"
                : "📝 Saved as Draft"}
            </p>
            <p style={{ margin: 0, fontSize: 13, color: MUTED }}>
              {currentStatus === "live" && launchTime && `Launched on ${fmt(launchTime)}`}
              {currentStatus === "scheduled" && scheduledFor && `Scheduled for ${fmt(scheduledFor)}`}
              {currentStatus === "draft" && launchTime && `Draft saved on ${fmt(launchTime)}`}
            </p>
          </div>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => { setConfirmed(false); setChoice(null); }}
            style={{ padding: "6px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 12, fontWeight: 600, cursor: "pointer", flexShrink: 0 }}>
            Change
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      <div style={{ padding: "16px 18px", background: PRIMARY + "08", border: `1px solid ${PRIMARY}20`, borderRadius: 12 }}>
        <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 800, color: DARK_TEXT }}>
          🎉 All stages complete — ready to launch {entityName}
        </p>
        <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Choose how you want to publish this {noun}.</p>
      </div>

      {/* Three options */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {([
          {
            key: "live" as const,
            icon: Zap,
            label: "Post Now",
            sub: "Publish immediately — timestamp saved",
            color: GREEN,
            accentBg: GREEN + "10",
          },
          {
            key: "scheduled" as const,
            icon: Clock,
            label: "Schedule Post",
            sub: "Pick a date & time — we'll publish automatically",
            color: BLUE,
            accentBg: BLUE + "0a",
          },
          {
            key: "draft" as const,
            icon: FileText,
            label: "Save as Draft",
            sub: "Keep editing — nothing goes live yet",
            color: MUTED,
            accentBg: PAGE_BG,
          },
        ] as const).map(opt => {
          const Icon = opt.icon;
          const isSelected = choice === opt.key;
          return (
            <motion.button key={opt.key} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => setChoice(opt.key)}
              style={{
                padding: "18px 16px", borderRadius: 14, cursor: "pointer", textAlign: "left" as const,
                border: `2px solid ${isSelected ? opt.color : BORDER}`,
                background: isSelected ? opt.accentBg : CARD,
                transition: "all 0.15s", display: "flex", flexDirection: "column", gap: 10,
              }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: isSelected ? opt.color + "20" : BORDER + "80",
                display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={16} color={isSelected ? opt.color : MUTED} />
              </div>
              <div>
                <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 800, color: isSelected ? opt.color : DARK_TEXT }}>{opt.label}</p>
                <p style={{ margin: 0, fontSize: 11, color: MUTED, lineHeight: 1.4 }}>{opt.sub}</p>
              </div>
              {isSelected && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                  style={{ width: 18, height: 18, borderRadius: "50%", background: opt.color, display: "flex", alignItems: "center", justifyContent: "center", alignSelf: "flex-end" as const }}>
                  <CheckCircle2 size={11} color="#fff" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Schedule datetime picker */}
      <AnimatePresence>
        {choice === "scheduled" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            style={{ overflow: "hidden" }}>
            <div style={{ padding: "16px 18px", background: BLUE + "08", border: `1px solid ${BLUE}20`, borderRadius: 12, display: "flex", alignItems: "center", gap: 16 }}>
              <Calendar size={16} color={BLUE} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Choose publish date & time</p>
                <input
                  type="datetime-local"
                  value={scheduleDate}
                  min={new Date().toISOString().slice(0, 16)}
                  onChange={e => setScheduleDate(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: 8, border: `1.5px solid ${BLUE}40`, fontSize: 13, color: DARK_TEXT, background: "#fff", outline: "none", fontFamily: "inherit" }}
                />
              </div>
              {scheduleDate && (
                <div style={{ fontSize: 12, color: BLUE, fontWeight: 600, flexShrink: 0 }}>
                  {fmt(new Date(scheduleDate).toISOString())}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm button */}
      <motion.button
        whileHover={{ scale: choice ? 1.02 : 1 }} whileTap={{ scale: choice ? 0.97 : 1 }}
        onClick={handleConfirm}
        disabled={!choice || (choice === "scheduled" && !scheduleDate) || confirming}
        style={{
          padding: "14px", borderRadius: 12, border: "none", fontSize: 14, fontWeight: 700, cursor: choice ? "pointer" : "not-allowed",
          background: !choice ? BORDER
            : confirming ? PRIMARY + "80"
            : choice === "live" ? GREEN
            : choice === "scheduled" ? BLUE
            : PRIMARY,
          color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          transition: "background 0.2s",
        }}>
        {confirming
          ? <><Loader2 size={15} style={{ animation: "spin 0.8s linear infinite" }} /> Confirming…</>
          : choice === "live"      ? <><Zap size={15} /> Launch {entityType === "event" ? "Event" : "Campaign"} Now</>
          : choice === "scheduled" ? <><Clock size={15} /> Confirm Schedule</>
          : choice === "draft"     ? <><FileText size={15} /> Save as Draft</>
          : "Select an option above"}
      </motion.button>
    </motion.div>
  );
}
