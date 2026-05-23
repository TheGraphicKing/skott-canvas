"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, MicOff, Play, Loader2, Download, Send, CheckCircle,
  ChevronRight, ChevronLeft, Users, MapPin, Calendar,
  MessageSquare, TrendingUp, AlertTriangle, Sparkles, FileText,
  Radio, Zap, Brain, BarChart2,
} from "lucide-react";
import { useState } from "react";
import {
  useFieldIntelligenceStore,
  type EventType,
  type ConversationCapture,
} from "@/lib/field-intelligence-store";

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

const EVENT_TYPES: Array<{ id: EventType; label: string }> = [
  { id: "conference",      label: "Conference" },
  { id: "trade-show",      label: "Trade Show" },
  { id: "roundtable",      label: "Roundtable" },
  { id: "customer-summit", label: "Customer Summit" },
  { id: "field-sales",     label: "Field Sales" },
  { id: "webinar",         label: "Webinar" },
  { id: "other",           label: "Other" },
];

const SENTIMENT_COLOR: Record<string, string> = {
  positive: GREEN, neutral: AMBER, negative: RED,
};

// ─── Event Config 7-Step Form ─────────────────────────────────────────────────

function StepDot({ n, current }: { n: number; current: number }) {
  const done   = current > n;
  const active = current === n;
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: "50%",
        background: done ? GREEN : active ? PRIMARY : BORDER,
        display: "flex", alignItems: "center", justifyContent: "center",
        border: active ? `2px solid ${PRIMARY}` : "none",
        transition: "all 0.2s",
      }}>
        {done
          ? <CheckCircle size={14} color="#fff" />
          : <span style={{ fontSize: 11, fontWeight: 800, color: active ? "#fff" : MUTED }}>{n}</span>
        }
      </div>
    </div>
  );
}

function EventConfigForm() {
  const { configStep, setConfigStep, event, updateEvent } = useFieldIntelligenceStore();

  const canProceed = () => {
    if (configStep === 1) return !!event.name;
    if (configStep === 2) return !!event.type;
    if (configStep === 3) return !!event.date;
    return true;
  };

  const steps = [
    { label: "Event Name" },
    { label: "Event Type" },
    { label: "Date & Location" },
    { label: "Attendees" },
    { label: "Target Accounts" },
    { label: "Capture Mode" },
    { label: "Slack Setup" },
  ];

  return (
    <div style={{ maxWidth: 600 }}>
      {/* Step indicator */}
      <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 28 }}>
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : 0 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <StepDot n={i + 1} current={configStep} />
              <span style={{ fontSize: 8, color: configStep === i + 1 ? PRIMARY : MUTED, fontWeight: configStep === i + 1 ? 700 : 400, whiteSpace: "nowrap" }}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 1, background: configStep > i + 1 ? GREEN : BORDER, margin: "0 4px", marginTop: -12 }} />
            )}
          </div>
        ))}
      </div>

      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "20px 24px", marginBottom: 16 }}>
        {configStep === 1 && (
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>Event Name *</label>
            <input
              value={event.name}
              onChange={(e) => updateEvent({ name: e.target.value })}
              placeholder="e.g. FinTech India Summit 2026"
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box", fontFamily: "inherit" }}
            />
          </div>
        )}

        {configStep === 2 && (
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Event Type *</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {EVENT_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => updateEvent({ type: t.id })}
                  style={{
                    padding: "10px 0", borderRadius: 8,
                    border: `1px solid ${event.type === t.id ? PRIMARY : BORDER}`,
                    background: event.type === t.id ? `${PRIMARY}12` : CARD,
                    color: event.type === t.id ? PRIMARY : MUTED,
                    fontSize: 11, fontWeight: event.type === t.id ? 700 : 500, cursor: "pointer",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {configStep === 3 && (
          <div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>Event Date *</label>
              <input
                type="date"
                value={event.date}
                onChange={(e) => updateEvent({ date: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box" }}
              />
            </div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>Location</label>
            <input
              value={event.location}
              onChange={(e) => updateEvent({ location: e.target.value })}
              placeholder="e.g. Mumbai, India"
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box", fontFamily: "inherit" }}
            />
          </div>
        )}

        {configStep === 4 && (
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>
              Expected Attendees
            </label>
            <input
              type="number"
              value={event.attendeeCount}
              onChange={(e) => updateEvent({ attendeeCount: Number(e.target.value) })}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box" }}
            />
          </div>
        )}

        {configStep === 5 && (
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>
              Target Accounts (one per line)
            </label>
            <textarea
              rows={5}
              value={event.targetAccounts.join("\n")}
              onChange={(e) => updateEvent({ targetAccounts: e.target.value.split("\n").filter(Boolean) })}
              placeholder="HDFC Bank&#10;Kotak Mahindra&#10;Axis Bank"
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box", resize: "vertical", fontFamily: "inherit" }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
              {event.targetAccounts.filter(Boolean).map((a) => (
                <span key={a} style={{ fontSize: 10, padding: "3px 8px", borderRadius: 99, background: `${PRIMARY}12`, color: PRIMARY, fontWeight: 600 }}>
                  {a}
                </span>
              ))}
            </div>
          </div>
        )}

        {configStep === 6 && (
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>
              Capture Mode
            </label>
            {[
              { id: "voice", label: "Voice Memos",   desc: "Capture conversations by recording voice notes" },
              { id: "form",  label: "Quick Form",    desc: "Structured form for each conversation" },
              { id: "both",  label: "Both (Default)", desc: "Agents transcribe voice + accept form entries" },
            ].map((m) => (
              <div
                key={m.id}
                onClick={() => updateEvent({ captureMode: m.id as "voice" | "form" | "both" })}
                style={{
                  padding: "12px 14px", borderRadius: 9, marginBottom: 8,
                  border: `1px solid ${event.captureMode === m.id ? PRIMARY : BORDER}`,
                  background: event.captureMode === m.id ? `${PRIMARY}06` : CARD,
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{m.label}</div>
                <div style={{ fontSize: 10, color: MUTED }}>{m.desc}</div>
              </div>
            ))}
          </div>
        )}

        {configStep === 7 && (
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>
              Slack Channel (auto-created)
            </label>
            <input
              value={event.slackChannel}
              onChange={(e) => updateEvent({ slackChannel: e.target.value })}
              placeholder="#fi-event-name"
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box", fontFamily: "monospace" }}
            />
            <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 9, background: `${GREEN}06`, border: `1px solid ${GREEN}20` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>Event Configuration Complete</div>
              <p style={{ fontSize: 10, color: MUTED, margin: 0 }}>
                Slack channel will be created, 11-agent intelligence loop armed, and voice capture activated on event day.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: "flex", gap: 10 }}>
        {configStep > 1 && (
          <button
            onClick={() => setConfigStep((configStep - 1) as typeof configStep)}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
          >
            <ChevronLeft size={12} /> Back
          </button>
        )}
        {configStep < 7 ? (
          <button
            onClick={() => setConfigStep((configStep + 1) as typeof configStep)}
            disabled={!canProceed()}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "9px 20px", borderRadius: 8,
              border: "none", background: canProceed() ? PRIMARY : `${PRIMARY}40`,
              color: "#fff", fontSize: 12, fontWeight: 700, cursor: canProceed() ? "pointer" : "not-allowed",
            }}
          >
            Next <ChevronRight size={12} />
          </button>
        ) : (
          <button
            onClick={() => setConfigStep(1)}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "9px 20px", borderRadius: 8,
              border: "none", background: GREEN, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
            }}
          >
            <CheckCircle size={12} /> Activate Event Intelligence
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Voice Memo Capture ───────────────────────────────────────────────────────

function VoiceCapturePanel() {
  const { isRecording, recordingSeconds, startRecording, stopRecording, addConversation, conversations } = useFieldIntelligenceStore();
  const [quickForm, setQuickForm] = useState(false);
  const [form, setForm] = useState({ contactName: "", company: "", role: "", summary: "" });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2000); };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const submitForm = () => {
    if (!form.contactName || !form.company) return;
    const newConv: ConversationCapture = {
      id: `conv_${Date.now()}`,
      contactName: form.contactName,
      company: form.company,
      role: form.role,
      summary: form.summary,
      painPoints: [],
      productSignals: [],
      competitorMentions: [],
      sentiment: "neutral",
      capturedAt: Date.now(),
    };
    addConversation(newConv);
    setForm({ contactName: "", company: "", role: "", summary: "" });
    setQuickForm(false);
    showToast("Conversation captured");
  };

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        {/* Voice recorder */}
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "20px 24px", textAlign: "center" }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{
              width: 56, height: 56, borderRadius: "50%", margin: "0 auto 12px",
              background: isRecording ? `${RED}15` : `${PRIMARY}12`,
              border: `2px solid ${isRecording ? RED : PRIMARY}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              animation: isRecording ? "ping 1s ease-in-out infinite" : "none",
            }}>
              {isRecording ? <MicOff size={22} color={RED} /> : <Mic size={22} color={PRIMARY} />}
            </div>
            {isRecording ? (
              <div style={{ fontSize: 20, fontWeight: 800, color: RED, fontFamily: "monospace" }}>
                {formatTime(recordingSeconds)}
              </div>
            ) : (
              <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Voice Capture</div>
            )}
            <p style={{ fontSize: 10, color: MUTED, margin: "4px 0 12px" }}>
              {isRecording ? "Recording… tap to stop" : "Tap to start voice memo"}
            </p>
          </div>
          <button
            onClick={isRecording ? stopRecording : startRecording}
            style={{
              padding: "8px 24px", borderRadius: 8, border: "none",
              background: isRecording ? RED : PRIMARY, color: "#fff",
              fontSize: 12, fontWeight: 700, cursor: "pointer",
            }}
          >
            {isRecording ? "Stop Recording" : "Start Recording"}
          </button>
        </div>

        {/* Quick form */}
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Quick Capture Form</div>
          {!quickForm ? (
            <button
              onClick={() => setQuickForm(true)}
              style={{ width: "100%", padding: "10px 0", borderRadius: 8, border: `1px dashed ${PRIMARY}30`, background: `${PRIMARY}06`, color: PRIMARY, fontSize: 11, fontWeight: 700, cursor: "pointer" }}
            >
              + Add Conversation
            </button>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {["contactName", "company", "role", "summary"].map((field) => (
                field === "summary"
                  ? <textarea key={field} rows={2} placeholder="Quick summary…" value={form[field as keyof typeof form]}
                      onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                      style={{ padding: "6px 9px", borderRadius: 6, border: `1px solid ${BORDER}`, fontSize: 11, color: DARK_TEXT, background: "#fff", outline: "none", resize: "none", fontFamily: "inherit", width: "100%", boxSizing: "border-box" }} />
                  : <input key={field} placeholder={field === "contactName" ? "Name *" : field === "company" ? "Company *" : "Role"}
                      value={form[field as keyof typeof form]}
                      onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                      style={{ padding: "6px 9px", borderRadius: 6, border: `1px solid ${BORDER}`, fontSize: 11, color: DARK_TEXT, background: "#fff", outline: "none", width: "100%", boxSizing: "border-box" }} />
              ))}
              <button onClick={submitForm} style={{ padding: "6px 0", borderRadius: 6, border: "none", background: PRIMARY, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                Save
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Captured conversations */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "10px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{conversations.length} Conversations Captured</span>
          <div style={{ display: "flex", gap: 8 }}>
            {Object.entries({ positive: GREEN, neutral: AMBER, negative: RED }).map(([s, color]) => {
              const count = conversations.filter(c => c.sentiment === s).length;
              if (count === 0) return null;
              return <span key={s} style={{ fontSize: 9, padding: "2px 6px", borderRadius: 99, background: `${color}12`, color, fontWeight: 700 }}>{count} {s}</span>;
            })}
          </div>
        </div>
        {conversations.map((c, i) => (
          <div key={c.id} style={{ padding: "12px 16px", borderBottom: i < conversations.length - 1 ? `1px solid ${BORDER}` : "none" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
              <div>
                <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{c.contactName}</span>
                <span style={{ fontSize: 11, color: MUTED }}> · {c.company} · {c.role}</span>
              </div>
              <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 99, background: `${SENTIMENT_COLOR[c.sentiment]}12`, color: SENTIMENT_COLOR[c.sentiment], fontWeight: 700, textTransform: "capitalize" }}>
                {c.sentiment}
              </span>
            </div>
            <p style={{ fontSize: 11, color: MUTED, margin: "0 0 4px", lineHeight: 1.5 }}>{c.summary}</p>
            {c.painPoints.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {c.painPoints.slice(0, 2).map((p, j) => (
                  <span key={j} style={{ fontSize: 9, padding: "2px 7px", borderRadius: 4, background: `${RED}08`, color: RED, fontWeight: 600 }}>
                    {p.slice(0, 40)}{p.length > 40 ? "…" : ""}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", bottom: 24, right: 24, padding: "10px 16px", borderRadius: 10, background: GREEN, color: "#fff", fontSize: 12, fontWeight: 700, zIndex: 2000 }}>
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@keyframes ping{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );
}

// ─── Synthesis Panel ──────────────────────────────────────────────────────────

function SynthesisPanel() {
  const {
    realtimeSynthesis, postEventSynthesis, themes, briefingReady,
    runRealtimeSynthesis, runPostEventSynthesis,
    downloadEventReport, downloadVoCPDF, downloadAccountBriefs,
    downloadConversationCSV, downloadThemesJSON, downloadAudioBriefing,
  } = useFieldIntelligenceStore();

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2200); };

  const isRealtime   = realtimeSynthesis.status === "running";
  const isPostEvent  = postEventSynthesis.status === "running";
  const realtimeDone = realtimeSynthesis.status === "complete";
  const postDone     = postEventSynthesis.status === "complete";

  return (
    <div>
      {/* Synthesis mode buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        {/* Real-time */}
        <div style={{ background: CARD, border: `1px solid ${realtimeDone ? `${GREEN}40` : BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
            <Radio size={13} style={{ color: realtimeDone ? GREEN : PRIMARY }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Real-Time Synthesis</span>
            {realtimeDone && <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 99, background: `${GREEN}12`, color: GREEN, fontWeight: 700 }}>LIVE</span>}
          </div>
          <p style={{ fontSize: 10, color: MUTED, margin: "0 0 12px" }}>
            4-agent loop: aggregate → theme → route → briefing. Runs continuously during event.
          </p>
          <button
            onClick={runRealtimeSynthesis}
            disabled={isRealtime}
            style={{
              display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 8,
              border: "none", background: isRealtime ? `${PRIMARY}60` : PRIMARY,
              color: "#fff", fontSize: 11, fontWeight: 700, cursor: isRealtime ? "not-allowed" : "pointer",
            }}
          >
            {isRealtime ? <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} /> : <Play size={11} />}
            {isRealtime ? "Running…" : realtimeDone ? "Re-run" : "Run Live Synthesis"}
          </button>
        </div>

        {/* Post-event */}
        <div style={{ background: CARD, border: `1px solid ${postDone ? `${GREEN}40` : BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
            <Brain size={13} style={{ color: postDone ? GREEN : PURPLE }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Post-Event Synthesis</span>
            {postDone && <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 99, background: `${GREEN}12`, color: GREEN, fontWeight: 700 }}>COMPLETE</span>}
          </div>
          <p style={{ fontSize: 10, color: MUTED, margin: "0 0 12px" }}>
            8-agent deep synthesis: reconstruct → cluster → competitive intel → product signals → full report.
          </p>
          <button
            onClick={runPostEventSynthesis}
            disabled={isPostEvent}
            style={{
              display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 8,
              border: "none", background: isPostEvent ? `${PURPLE}60` : PURPLE,
              color: "#fff", fontSize: 11, fontWeight: 700, cursor: isPostEvent ? "not-allowed" : "pointer",
            }}
          >
            {isPostEvent ? <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} /> : <Zap size={11} />}
            {isPostEvent ? "Running…" : postDone ? "Re-run" : "Run Post-Event Synthesis"}
          </button>
        </div>
      </div>

      {/* Themes */}
      {themes.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Event Themes</div>
          {themes.map((t) => {
            const sentColor = t.sentiment === "positive" ? GREEN : t.sentiment === "concern" ? RED : AMBER;
            return (
              <div key={t.theme} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{t.theme}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: `${sentColor}12`, color: sentColor, textTransform: "capitalize" }}>{t.sentiment}</span>
                    <span style={{ fontSize: 10, color: MUTED }}>{t.frequency}× mentioned</span>
                  </div>
                </div>
                <blockquote style={{ margin: "0 0 4px", padding: "5px 10px", borderLeft: `3px solid ${sentColor}`, background: `${sentColor}04`, fontSize: 10, color: MUTED, fontStyle: "italic" }}>
                  "{t.topQuotes[0]}"
                </blockquote>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                  {t.relatedAccounts.map((a) => (
                    <span key={a} style={{ fontSize: 9, padding: "2px 6px", borderRadius: 99, background: `${PRIMARY}10`, color: PRIMARY, fontWeight: 600 }}>{a}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Artifact downloads */}
      {(realtimeDone || postDone) && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>
            <Sparkles size={13} style={{ marginRight: 6, color: PRIMARY, verticalAlign: "middle" }} />
            Artifact Bundle
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {[
              { label: "Event Intelligence Report",  desc: "12-page PDF",   action: downloadEventReport,      icon: <FileText size={13} /> },
              { label: "Voice of Customer PDF",      desc: "Quotes + themes", action: downloadVoCPDF,         icon: <MessageSquare size={13} /> },
              { label: "Account Brief Pack",         desc: "5 accounts",    action: downloadAccountBriefs,    icon: <Users size={13} /> },
              { label: "Conversation CSV",           desc: "All data rows",  action: downloadConversationCSV, icon: <BarChart2 size={13} /> },
              { label: "Themes JSON",                desc: "Machine-readable", action: downloadThemesJSON,    icon: <Brain size={13} /> },
              { label: "Audio Briefing Script",      desc: "90-sec brief",   action: downloadAudioBriefing,  icon: <Mic size={13} /> },
            ].map((art) => (
              <button
                key={art.label}
                onClick={() => { art.action(); showToast(`${art.label} downloaded`); }}
                style={{
                  padding: "10px 12px", borderRadius: 9, border: `1px solid ${BORDER}`,
                  background: CARD, color: DARK_TEXT, cursor: "pointer", textAlign: "left",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, color: PRIMARY }}>
                  {art.icon}
                  <span style={{ fontSize: 10, fontWeight: 700 }}>{art.label}</span>
                </div>
                <div style={{ fontSize: 9, color: MUTED }}>{art.desc}</div>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", bottom: 24, right: 24, padding: "10px 16px", borderRadius: 10, background: GREEN, color: "#fff", fontSize: 12, fontWeight: 700, zIndex: 2000 }}>
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export function FieldIntelligenceTab() {
  const { event, conversations, themes } = useFieldIntelligenceStore();
  const [subTab, setSubTab] = useState<"config" | "capture" | "synthesis">("config");

  return (
    <div style={{ paddingTop: 16 }}>
      {/* Header */}
      <div style={{
        background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
        padding: "14px 18px", marginBottom: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Radio size={15} style={{ color: PRIMARY }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Field Intelligence Loop</span>
          <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99, background: `${BLUE}12`, color: BLUE, marginLeft: "auto" }}>
            11-agent graph
          </span>
        </div>
        <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>
          Capture conversations at events, extract themes and competitive signals, synthesize into actionable intelligence
        </p>

        {/* Event badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10, fontSize: 10, color: MUTED }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Calendar size={10} /> {event.date}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <MapPin size={10} /> {event.location}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Users size={10} /> {event.attendeeCount} attendees
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <MessageSquare size={10} /> {conversations.length} captured
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <TrendingUp size={10} /> {themes.length} themes
          </span>
        </div>
      </div>

      {/* Sub-tab bar */}
      <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${BORDER}`, marginBottom: 20 }}>
        {[
          { id: "config" as const,    label: "Event Setup",    icon: Calendar },
          { id: "capture" as const,   label: "Field Capture",  icon: Mic },
          { id: "synthesis" as const, label: "Intelligence",   icon: Brain },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "9px 18px",
                borderTop: "none", borderLeft: "none", borderRight: "none",
                borderBottom: subTab === t.id ? `2px solid ${PRIMARY}` : "2px solid transparent",
                background: "none",
                color: subTab === t.id ? PRIMARY : MUTED,
                fontSize: 12, fontWeight: subTab === t.id ? 700 : 500,
                cursor: "pointer",
              }}
            >
              <Icon size={13} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Sub-tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={subTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
        >
          {subTab === "config"    && <EventConfigForm />}
          {subTab === "capture"   && <VoiceCapturePanel />}
          {subTab === "synthesis" && <SynthesisPanel />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
