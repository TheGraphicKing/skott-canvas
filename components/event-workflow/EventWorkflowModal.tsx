"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, ChevronRight, ChevronLeft, CheckCircle2, Loader2, Download,
  Minimize2, Maximize2, Zap, Mail, Image, Users, TrendingUp,
  Calendar, Eye, ExternalLink, Copy, Check, RefreshCw, Star,
} from "lucide-react";
import {
  useEventStore, EventWorkflow, EventWorkflowStep,
  AIPlan, EventPromotionContent, EventCreatives,
  EVENT_WORKFLOW_STEPS,
} from "@/lib/event-store";
import { LaunchPanel } from "@/components/shared/LaunchPanel";

// ─── Tokens ──────────────────────────────────────────────────────────────────
const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const DARK_TEXT = "#3a1f0e";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";
const RED       = "#dc2626";

const STEP_META: Record<EventWorkflowStep, { icon: string; color: string; description: string }> = {
  events:   { icon: "📅", color: PRIMARY, description: "Event details & AI-powered planning" },
  content:  { icon: "✍️", color: BLUE,    description: "Landing page, emails, social posts & speaker scripts" },
  creative: { icon: "🎨", color: "#7c3aed", description: "Banners, social graphics & email headers" },
  email:    { icon: "📧", color: AMBER,   description: "Invite sequences & post-event follow-ups" },
  leads:    { icon: "👥", color: GREEN,   description: "Attendee tracking & nurture actions" },
  sales:    { icon: "💰", color: RED,     description: "Pipeline, ROI & case study requests" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <p style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, letterSpacing: "0.07em", margin: "0 0 12px" }}>{title}</p>
      {children}
    </div>
  );
}

function InfoGrid({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
      {items.map(({ label, value }) => (
        <div key={label} style={{ background: PAGE_BG, borderRadius: 10, padding: "10px 14px", border: `1px solid ${BORDER}` }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, letterSpacing: "0.05em", margin: "0 0 3px" }}>{label}</p>
          <p style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>{value}</p>
        </div>
      ))}
    </div>
  );
}

function GenerateButton({ label, loading, done, onClick, color = PRIMARY }: {
  label: string; loading: boolean; done: boolean; onClick: () => void; color?: string;
}) {
  return (
    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
      onClick={onClick} disabled={loading}
      style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 10, border: "none",
        background: done ? GREEN : color, color: "#fff", fontSize: 13, fontWeight: 700, cursor: loading ? "default" : "pointer", transition: "background 0.3s" }}>
      {loading ? <><Loader2 size={14} style={{ animation: "spin 0.8s linear infinite" }} /> Generating…</>
        : done ? <><CheckCircle2 size={14} /> Generated</>
        : <><Zap size={14} /> {label}</>}
    </motion.button>
  );
}

// ─── New Event Creation Form (shown when modal opened with "__new__") ─────────
const EVENT_TYPES_LIST = ["Webinar","Conference","Virtual","Workshop","Summit","Dinner","Roundtable"];

function NewEventForm() {
  const { addWorkflow, updateAIPlan, openModal, closeModal } = useEventStore();
  const [formStep, setFormStep] = useState<"form" | "loading" | "plan">("form");
  const [aiPlan, setAiPlan] = useState<AIPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", type: "Webinar", date: "", budget: "", audience: "", attendees: "",
  });

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFormStep("loading");
    try {
      const res = await fetch("/api/event-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to generate plan");
      const plan: AIPlan = await res.json();
      setAiPlan(plan);
      setFormStep("plan");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setFormStep("form");
    }
  }

  async function handleConfirm() {
    if (!aiPlan) return;
    const id = await addWorkflow({
      name: form.name, type: form.type, date: form.date,
      budget: form.budget, audience: form.audience, attendees: form.attendees,
      status: "planning",
    });
    updateAIPlan(id, aiPlan);
    openModal(id);
  }

  return (
    <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
      {formStep === "form" && (
        <form onSubmit={handleGenerate} style={{ padding: "40px 60px", maxWidth: 680, margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ textAlign: "center", marginBottom: 8 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: DARK_TEXT, margin: "0 0 6px" }}>Plan a New Event</h2>
            <p style={{ fontSize: 14, color: MUTED, margin: 0 }}>Fill in the details and the AI agent will generate a complete event plan with optimal timing, channels, budget breakdown & risk analysis.</p>
          </div>

          {error && (
            <div style={{ padding: "10px 14px", borderRadius: 10, background: "#fee2e2", border: "1px solid #fca5a5", fontSize: 13, color: RED }}>{error}</div>
          )}

          {/* Event Name */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 6 }}>Event Name <span style={{ color: RED }}>*</span></label>
            <input required type="text" placeholder="e.g. Lyzr AI Summit 2026"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${BORDER}`, fontSize: 14, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box" as const }} />
          </div>

          {/* Type */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>Event Type</label>
            <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8 }}>
              {EVENT_TYPES_LIST.map(t => (
                <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))}
                  style={{ padding: "7px 16px", borderRadius: 99, fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
                    background: form.type === t ? PRIMARY : CARD,
                    color: form.type === t ? "#fff" : MUTED,
                    border: `1.5px solid ${form.type === t ? PRIMARY : BORDER}` }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 6 }}>Event Date <span style={{ color: RED }}>*</span></label>
            <input required type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${BORDER}`, fontSize: 14, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box" as const }} />
          </div>

          {/* Budget + Attendees */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 6 }}>Budget ($)</label>
              <input type="number" placeholder="10000" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${BORDER}`, fontSize: 14, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box" as const }} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 6 }}>Expected Attendees</label>
              <input type="number" placeholder="300" value={form.attendees} onChange={e => setForm(f => ({ ...f, attendees: e.target.value }))}
                style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${BORDER}`, fontSize: 14, color: DARK_TEXT, background: "#fff", outline: "none", boxSizing: "border-box" as const }} />
            </div>
          </div>

          {/* Audience */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 6 }}>Target Audience <span style={{ color: RED }}>*</span></label>
            <textarea required rows={3} placeholder="e.g. BFSI enterprise CTOs and VPs of Technology"
              value={form.audience} onChange={e => setForm(f => ({ ...f, audience: e.target.value }))}
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${BORDER}`, fontSize: 14, color: DARK_TEXT, background: "#fff", outline: "none", resize: "vertical" as const, fontFamily: "inherit", lineHeight: 1.5, boxSizing: "border-box" as const }} />
          </div>

          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="submit"
            style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: PRIMARY, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <Zap size={16} /> Generate AI Event Plan
          </motion.button>
        </form>
      )}

      {formStep === "loading" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 60 }}>
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
            style={{ width: 56, height: 56, borderRadius: "50%", border: `4px solid ${PRIMARY}20`, borderTop: `4px solid ${PRIMARY}` }} />
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
            <p style={{ fontSize: 16, fontWeight: 700, color: DARK_TEXT, margin: 0 }}>AI Planner Agent is analyzing your event…</p>
            <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>Researching optimal timing, channels & budget breakdown</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map(i => (
              <motion.div key={i} animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                style={{ width: 8, height: 8, borderRadius: "50%", background: PRIMARY }} />
            ))}
          </div>
        </div>
      )}

      {formStep === "plan" && aiPlan && (
        <div style={{ padding: "32px 60px", maxWidth: 800, margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: GREEN + "0d", border: `1px solid ${GREEN}30`, borderRadius: 12 }}>
            <CheckCircle2 size={18} color={GREEN} />
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: GREEN }}>AI Event Plan Generated!</p>
              <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Review the plan below, then confirm to start the full workflow.</p>
            </div>
          </div>

          <Section title="Optimal Timing">
            <div style={{ padding: "14px 18px", background: PRIMARY + "08", border: `1px solid ${PRIMARY}20`, borderRadius: 12 }}>
              <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>{aiPlan.optimalDateTime}</p>
              <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{aiPlan.optimalDateReason}</p>
            </div>
          </Section>

          <Section title="Channel Strategy">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {aiPlan.channels.map((ch, i) => (
                <div key={i} style={{ padding: "12px 14px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                  <div>
                    <p style={{ margin: "0 0 3px", fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{ch.name}</p>
                    <p style={{ margin: 0, fontSize: 11, color: MUTED }}>{ch.tactic}</p>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY, background: PRIMARY + "10", padding: "2px 8px", borderRadius: 6, flexShrink: 0 }}>{ch.reach}</span>
                </div>
              ))}
            </div>
          </Section>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Section title="Budget Breakdown">
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {aiPlan.budget.breakdown.map((b, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 120, fontSize: 12, color: DARK_TEXT, flexShrink: 0 }}>{b.category}</span>
                    <div style={{ flex: 1, height: 6, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${b.pct}%` }} transition={{ duration: 0.8, delay: i * 0.07 }}
                        style={{ height: "100%", background: PRIMARY, borderRadius: 99 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY, minWidth: 60, textAlign: "right" as const }}>${b.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Risks">
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {aiPlan.risks.slice(0, 3).map((r, i) => (
                  <div key={i} style={{ padding: "10px 12px", background: AMBER + "08", border: `1px solid ${AMBER}25`, borderRadius: 8 }}>
                    <p style={{ margin: "0 0 2px", fontSize: 11, fontWeight: 700, color: AMBER }}>⚠ {r.risk}</p>
                    <p style={{ margin: 0, fontSize: 11, color: MUTED }}>{r.mitigation}</p>
                  </div>
                ))}
              </div>
            </Section>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={() => setFormStep("form")}
              style={{ flex: 1, padding: "12px", borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              ← Edit Details
            </button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleConfirm}
              style={{ flex: 2, padding: "12px", borderRadius: 10, border: "none", background: GREEN, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <CheckCircle2 size={15} /> Confirm Plan & Start Workflow
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stage 1: Events ──────────────────────────────────────────────────────────
function StageEvents({ wf, onComplete }: { wf: EventWorkflow; onComplete: () => void }) {
  const { updateAIPlan, completeStep } = useEventStore();
  const [loading, setLoading] = useState(false);

  const hasPlan = !!wf.aiPlan;

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/event-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: wf }),
      });
      const plan: AIPlan = await res.json();
      updateAIPlan(wf.id, plan);
      completeStep(wf.id, "events");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Section title="Event Details">
        <InfoGrid items={[
          { label: "Event Name", value: wf.name },
          { label: "Type",       value: wf.type },
          { label: "Date",       value: wf.date },
          { label: "Audience",   value: wf.audience },
          { label: "Attendees",  value: wf.attendees },
          { label: "Budget",     value: `$${wf.budget}` },
        ]} />
      </Section>

      {!hasPlan && (
        <div style={{ padding: "20px", background: PRIMARY + "08", borderRadius: 12, border: `1px solid ${PRIMARY}20`, textAlign: "center" }}>
          <p style={{ margin: "0 0 14px", fontSize: 13, color: MUTED }}>Generate an AI-powered event plan with optimal timing, channel strategy, budget breakdown & risk analysis.</p>
          <GenerateButton label="Generate AI Event Plan" loading={loading} done={false} onClick={generate} />
        </div>
      )}

      {hasPlan && wf.aiPlan && (
        <>
          <Section title="Optimal Timing">
            <div style={{ padding: "14px 18px", background: GREEN + "0a", border: `1px solid ${GREEN}25`, borderRadius: 12 }}>
              <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>{wf.aiPlan.optimalDateTime}</p>
              <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{wf.aiPlan.optimalDateReason}</p>
            </div>
          </Section>

          <Section title="Channel Strategy">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {wf.aiPlan.channels.map((ch, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{ch.name}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 11, color: MUTED }}>{ch.tactic}</p>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY, background: PRIMARY + "10", padding: "2px 8px", borderRadius: 6 }}>{ch.reach}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Budget Breakdown">
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {wf.aiPlan.budget.breakdown.map((b, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 140, fontSize: 12, color: DARK_TEXT, fontWeight: 600, flexShrink: 0 }}>{b.category}</span>
                  <div style={{ flex: 1, height: 8, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${b.pct}%` }} transition={{ duration: 0.8, delay: i * 0.07 }}
                      style={{ height: "100%", background: PRIMARY, borderRadius: 99 }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: PRIMARY, minWidth: 70, textAlign: "right" as const }}>${b.amount.toLocaleString()} ({b.pct}%)</span>
                </div>
              ))}
              <p style={{ margin: "6px 0 0", fontSize: 12, fontWeight: 700, color: DARK_TEXT, textAlign: "right" as const }}>Total: ${wf.aiPlan.budget.total.toLocaleString()}</p>
            </div>
          </Section>

          <Section title="Registration Prediction">
            <div style={{ padding: "14px 18px", background: BLUE + "08", border: `1px solid ${BLUE}20`, borderRadius: 12 }}>
              <p style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800, color: BLUE }}>{wf.aiPlan.registrationPrediction.expectedRate}% expected registration rate</p>
              <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{wf.aiPlan.registrationPrediction.reasoning}</p>
            </div>
          </Section>

          <Section title="Risks & Mitigations">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {wf.aiPlan.risks.map((r, i) => (
                <div key={i} style={{ padding: "12px 16px", background: AMBER + "08", border: `1px solid ${AMBER}25`, borderRadius: 10 }}>
                  <p style={{ margin: "0 0 3px", fontSize: 12, fontWeight: 700, color: AMBER }}>⚠ {r.risk}</p>
                  <p style={{ margin: 0, fontSize: 12, color: MUTED }}>{r.mitigation}</p>
                </div>
              ))}
            </div>
          </Section>

          {!wf.completedSteps.includes("events") && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onComplete}
                style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 24px", borderRadius: 10, border: "none", background: GREEN, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                <CheckCircle2 size={14} /> Approve Plan & Continue
              </motion.button>
            </div>
          )}
          {wf.completedSteps.includes("events") && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", background: GREEN + "0d", border: `1px solid ${GREEN}25`, borderRadius: 10 }}>
              <CheckCircle2 size={14} color={GREEN} />
              <span style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>Stage complete — AI plan approved</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Stage 2: Content ─────────────────────────────────────────────────────────
function StageContent({ wf, onComplete }: { wf: EventWorkflow; onComplete: () => void }) {
  const { updatePromotionContent, completeStep } = useEventStore();
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<"landing" | "email" | "social" | "speaker">("landing");

  const content = wf.promotionContent;

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/event-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: wf }),
      });
      const data: EventPromotionContent = await res.json();
      updatePromotionContent(wf.id, data);
      completeStep(wf.id, "content");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {!content && (
        <div style={{ padding: "24px", background: BLUE + "08", borderRadius: 12, border: `1px solid ${BLUE}20`, textAlign: "center" }}>
          <p style={{ margin: "0 0 14px", fontSize: 13, color: MUTED }}>
            Generate landing page copy, 5-email invite sequence, social posts for LinkedIn/Twitter/Instagram, and speaker scripts — all tailored to {wf.name}.
          </p>
          <GenerateButton label="Generate Promotion Content" loading={loading} done={false} onClick={generate} color={BLUE} />
        </div>
      )}

      {content && (
        <>
          {/* Section tabs */}
          <div style={{ display: "flex", gap: 3, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 4, width: "fit-content" }}>
            {([
              { key: "landing", label: "🌐 Landing Page" },
              { key: "email",   label: "📧 Emails" },
              { key: "social",  label: "📱 Social" },
              { key: "speaker", label: "🎤 Speaker" },
            ] as const).map(s => (
              <button key={s.key} onClick={() => setActiveSection(s.key)}
                style={{ padding: "6px 16px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700,
                  background: activeSection === s.key ? PRIMARY : "transparent",
                  color: activeSection === s.key ? "#fff" : MUTED, transition: "all 0.15s" }}>
                {s.label}
              </button>
            ))}
          </div>

          {activeSection === "landing" && (
            <Section title="Landing Page Copy">
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ padding: "16px 18px", background: CARD, borderRadius: 12, border: `1px solid ${BORDER}` }}>
                  <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, margin: "0 0 6px" }}>Headline</p>
                  <p style={{ fontSize: 18, fontWeight: 800, color: DARK_TEXT, margin: 0 }}>{content.landingPage.headline}</p>
                </div>
                <div style={{ padding: "14px 18px", background: CARD, borderRadius: 12, border: `1px solid ${BORDER}` }}>
                  <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, margin: "0 0 6px" }}>Subheadline</p>
                  <p style={{ fontSize: 14, color: DARK_TEXT, margin: 0 }}>{content.landingPage.subheadline}</p>
                </div>
                <div style={{ padding: "14px 18px", background: CARD, borderRadius: 12, border: `1px solid ${BORDER}` }}>
                  <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, margin: "0 0 8px" }}>Why Attend</p>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {content.landingPage.whyAttend.map((item, i) => (
                      <li key={i} style={{ fontSize: 13, color: DARK_TEXT, marginBottom: 4 }}>{item}</li>
                    ))}
                  </ul>
                </div>
                {content.landingPage.faqItems?.map((faq, i) => (
                  <div key={i} style={{ padding: "12px 16px", background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
                    <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Q: {faq.question}</p>
                    <p style={{ margin: 0, fontSize: 12, color: MUTED }}>A: {faq.answer}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {activeSection === "email" && (
            <Section title="Email Sequence">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {content.emailSequence.map((email, i) => (
                  <div key={i} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
                    <div style={{ padding: "12px 16px", background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 22, height: 22, borderRadius: "50%", background: BLUE, color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{email.type}</span>
                        <span style={{ fontSize: 11, color: MUTED }}>· {email.sendTiming}</span>
                      </div>
                    </div>
                    <div style={{ padding: "12px 16px" }}>
                      <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Subject: {email.subject}</p>
                      <p style={{ margin: "0 0 8px", fontSize: 11, color: MUTED }}>Preheader: {email.preheader}</p>
                      <p style={{ margin: 0, fontSize: 12, color: DARK_TEXT, lineHeight: 1.6, whiteSpace: "pre-line" as const }}>{email.body.slice(0, 300)}{email.body.length > 300 ? "…" : ""}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {activeSection === "social" && (
            <Section title="Social Series">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {content.socialSeries.map((post, i) => (
                  <div key={i} style={{ padding: "14px 16px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: PRIMARY + "12", color: PRIMARY }}>{post.platform}</span>
                      <span style={{ fontSize: 11, color: MUTED }}>{post.type}</span>
                    </div>
                    <p style={{ margin: "0 0 6px", fontSize: 13, color: DARK_TEXT, lineHeight: 1.5 }}>{post.copy.slice(0, 200)}{post.copy.length > 200 ? "…" : ""}</p>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" as const }}>
                      {(post.hashtags ?? []).map((h, hi) => (
                        <span key={hi} style={{ fontSize: 11, color: BLUE, fontWeight: 600 }}>{h}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {activeSection === "speaker" && (
            <Section title="Speaker Scripts">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {content.speakerScripts.map((script, i) => (
                  <div key={i} style={{ padding: "14px 16px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{script.format}</span>
                      <span style={{ fontSize: 11, color: MUTED }}>· {script.duration}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, color: DARK_TEXT, lineHeight: 1.6, whiteSpace: "pre-line" as const }}>{script.script.slice(0, 400)}{script.script.length > 400 ? "…" : ""}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {!wf.completedSteps.includes("content") && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onComplete}
                style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 24px", borderRadius: 10, border: "none", background: GREEN, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                <CheckCircle2 size={14} /> Approve Content & Continue
              </motion.button>
            </div>
          )}
          {wf.completedSteps.includes("content") && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", background: GREEN + "0d", border: `1px solid ${GREEN}25`, borderRadius: 10 }}>
              <CheckCircle2 size={14} color={GREEN} /><span style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>Content approved</span>
              <button onClick={generate} disabled={loading} style={{ marginLeft: "auto", fontSize: 11, color: MUTED, background: "none", border: `1px solid ${BORDER}`, borderRadius: 7, padding: "4px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                <RefreshCw size={10} /> Regenerate
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Stage 3: Creative ────────────────────────────────────────────────────────
function StageCreative({ wf, onComplete }: { wf: EventWorkflow; onComplete: () => void }) {
  const { saveEventCreatives, completeStep } = useEventStore();
  const [loading, setLoading] = useState(false);
  const [activeAsset, setActiveAsset] = useState<string>("banner");

  const creatives = wf.eventCreatives;

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/event-creative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: wf }),
      });
      const data: EventCreatives = await res.json();
      saveEventCreatives(wf.id, data);
      completeStep(wf.id, "creative");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const assetTabs = creatives ? [
    { key: "banner",   label: "🖼 Event Banner",    asset: creatives.eventBanner },
    { key: "linkedin", label: "💼 LinkedIn",         asset: creatives.socialGraphics.linkedin },
    { key: "twitter",  label: "🐦 Twitter/X",        asset: creatives.socialGraphics.twitter },
    { key: "ig",       label: "📸 Instagram",        asset: creatives.socialGraphics.instagramSquare },
    { key: "email",    label: "📧 Email Header",     asset: creatives.emailHeader },
    { key: "landing",  label: "🌐 Landing Page",     asset: { html: creatives.landingPage.html, width: 1440, height: 900, label: "Landing Page" } },
  ] : [];

  const currentAssetData = assetTabs.find(t => t.key === activeAsset)?.asset;

  function openInTab(html: string) {
    const blob = new Blob([html], { type: "text/html" });
    window.open(URL.createObjectURL(blob), "_blank");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {!creatives && (
        <div style={{ padding: "24px", background: "#7c3aed08", borderRadius: 12, border: "1px solid #7c3aed20", textAlign: "center" }}>
          <p style={{ margin: "0 0 14px", fontSize: 13, color: MUTED }}>
            Generate 9 creative assets in parallel: event banner, 5 social graphics, email header, speaker slide & full landing page — all branded to Lyzr AgenticOS.
          </p>
          <GenerateButton label="Generate All Creative Assets" loading={loading} done={false} onClick={generate} color="#7c3aed" />
          {loading && (
            <p style={{ margin: "12px 0 0", fontSize: 12, color: MUTED }}>This takes ~30–60 seconds — 9 assets generating in parallel…</p>
          )}
        </div>
      )}

      {creatives && (
        <>
          {/* Asset picker */}
          <div style={{ display: "flex", gap: 3, flexWrap: "wrap" as const }}>
            {assetTabs.map(tab => (
              <button key={tab.key} onClick={() => setActiveAsset(tab.key)}
                style={{ padding: "6px 14px", borderRadius: 8, border: `1px solid ${activeAsset === tab.key ? "#7c3aed" : BORDER}`, cursor: "pointer", fontSize: 11, fontWeight: 700,
                  background: activeAsset === tab.key ? "#7c3aed" : CARD,
                  color: activeAsset === tab.key ? "#fff" : MUTED, transition: "all 0.15s" }}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Asset preview */}
          {currentAssetData && (
            <div style={{ background: "#1a1a2e", borderRadius: 14, overflow: "hidden" }}>
              {/* Chrome bar for landing page */}
              {activeAsset === "landing" && (
                <div style={{ background: "#2d2d44", padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ display: "flex", gap: 5 }}>
                    {["#ff5f57","#febc2e","#28c840"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
                  </div>
                  <div style={{ flex: 1, background: "#3a3a5a", borderRadius: 5, padding: "3px 10px", fontSize: 10, color: "#9090b0", fontFamily: "monospace" }}>
                    {wf.name.toLowerCase().replace(/\s+/g, "-")}.lyzr.ai
                  </div>
                </div>
              )}
              <div style={{ position: "relative", overflow: "hidden", background: "#f5ede0" }}>
                {(() => {
                  const maxW = 840;
                  const maxH = 420;
                  const scale = Math.min(1, maxW / currentAssetData.width, maxH / currentAssetData.height);
                  const iframeW = currentAssetData.width;
                  const iframeH = currentAssetData.height;
                  const containerH = Math.min(iframeH * scale, maxH);
                  return (
                    <div style={{ width: "100%", height: containerH, overflow: "hidden", position: "relative" }}>
                      <iframe
                        srcDoc={currentAssetData.html}
                        sandbox="allow-scripts"
                        style={{ width: iframeW, height: iframeH, border: "none", transformOrigin: "top left", transform: `scale(${scale})`, pointerEvents: "none" }}
                      />
                    </div>
                  );
                })()}
              </div>
              <div style={{ padding: "10px 16px", background: "#2d2d44", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 11, color: "#9090b0" }}>{currentAssetData.width}×{currentAssetData.height}px · {currentAssetData.label}</span>
                <button onClick={() => openInTab(currentAssetData.html)}
                  style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: "#c0a0ff", background: "none", border: "1px solid #4a4a6a", borderRadius: 7, padding: "4px 10px", cursor: "pointer" }}>
                  <ExternalLink size={10} /> Open Full Size
                </button>
              </div>
            </div>
          )}

          {/* Creative brief */}
          <Section title="Creative Brief">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ padding: "14px 16px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12 }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, margin: "0 0 6px" }}>Visual Tone</p>
                <p style={{ fontSize: 13, color: DARK_TEXT, margin: 0, lineHeight: 1.5 }}>{creatives.creativeBrief.visualTone}</p>
              </div>
              <div style={{ padding: "14px 16px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12 }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, margin: "0 0 8px" }}>Mood Keywords</p>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" as const }}>
                  {creatives.creativeBrief.moodKeywords.map((k, i) => (
                    <span key={i} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: "#7c3aed10", color: "#7c3aed", fontWeight: 600 }}>{k}</span>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          {!wf.completedSteps.includes("creative") && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onComplete}
                style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 24px", borderRadius: 10, border: "none", background: GREEN, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                <CheckCircle2 size={14} /> Approve Creatives & Continue
              </motion.button>
            </div>
          )}
          {wf.completedSteps.includes("creative") && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", background: GREEN + "0d", border: `1px solid ${GREEN}25`, borderRadius: 10 }}>
              <CheckCircle2 size={14} color={GREEN} /><span style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>9 creative assets approved</span>
              <button onClick={generate} disabled={loading} style={{ marginLeft: "auto", fontSize: 11, color: MUTED, background: "none", border: `1px solid ${BORDER}`, borderRadius: 7, padding: "4px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                <RefreshCw size={10} /> Regenerate
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Stage 4: Email ───────────────────────────────────────────────────────────
function StageEmail({ wf, onComplete }: { wf: EventWorkflow; onComplete: () => void }) {
  const [sentIds, setSentIds] = useState<Set<number>>(new Set());

  const emails = wf.promotionContent?.emailSequence ?? [];

  const POST_EVENT = [
    { type: "Thank You + Recording", subject: `Thanks for attending ${wf.name} — Your recording is ready`, body: `Hi there,\n\nThank you for joining us at ${wf.name}! Here's your event recording and slide deck.\n\nWe hope to see you at our next event.`, timing: "T+1 day" },
    { type: "No-Show Follow-up",     subject: `We missed you at ${wf.name} — Here's what you missed`, body: `Hi there,\n\nWe noticed you couldn't make it to ${wf.name}. No worries — here's the full recording and key highlights.\n\nRegister for our next session?`, timing: "T+2 days" },
    { type: "Next Event Invite",     subject: `You're invited to our next event — Don't miss it`, body: `Hi there,\n\nBased on your interest in ${wf.name}, we'd love to see you at our upcoming event.\n\nEarly bird spots are limited.`, timing: "T+14 days" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {emails.length === 0 && (
        <div style={{ padding: "20px", background: AMBER + "08", border: `1px solid ${AMBER}20`, borderRadius: 12, textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Complete the Content stage first to generate your email sequences here.</p>
        </div>
      )}

      {emails.length > 0 && (
        <Section title={`Invite Sequence (${emails.length} emails)`}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {emails.map((email, i) => {
              const isSent = sentIds.has(i);
              return (
                <div key={i} style={{ background: CARD, border: `1px solid ${isSent ? GREEN : BORDER}`, borderRadius: 12, overflow: "hidden", transition: "border-color 0.2s" }}>
                  <div style={{ padding: "12px 16px", background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 24, height: 24, borderRadius: "50%", background: isSent ? GREEN : AMBER, color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                      <div>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{email.type}</p>
                        <p style={{ margin: 0, fontSize: 10, color: MUTED }}>{email.sendTiming}</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {isSent
                        ? <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={11} /> Scheduled</span>
                        : <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            onClick={() => setSentIds(prev => new Set([...prev, i]))}
                            style={{ padding: "4px 12px", borderRadius: 7, border: "none", background: AMBER, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                            Schedule
                          </motion.button>
                      }
                    </div>
                  </div>
                  <div style={{ padding: "12px 16px" }}>
                    <p style={{ margin: "0 0 3px", fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Subject: {email.subject}</p>
                    <p style={{ margin: 0, fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{email.body.slice(0, 200)}…</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      <Section title="Post-Event Sequence">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {POST_EVENT.map((email, i) => {
            const idx = emails.length + i;
            const isSent = sentIds.has(idx);
            return (
              <div key={i} style={{ background: CARD, border: `1px solid ${isSent ? GREEN : BORDER}`, borderRadius: 12, overflow: "hidden" }}>
                <div style={{ padding: "12px 16px", background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", background: isSent ? GREEN : BLUE, color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                    <div>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{email.type}</p>
                      <p style={{ margin: 0, fontSize: 10, color: MUTED }}>{email.timing}</p>
                    </div>
                  </div>
                  {isSent
                    ? <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={11} /> Scheduled</span>
                    : <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                        onClick={() => setSentIds(prev => new Set([...prev, idx]))}
                        style={{ padding: "4px 12px", borderRadius: 7, border: "none", background: BLUE, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                        Schedule
                      </motion.button>
                  }
                </div>
                <div style={{ padding: "12px 16px" }}>
                  <p style={{ margin: "0 0 3px", fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>Subject: {email.subject}</p>
                  <p style={{ margin: 0, fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{email.body.slice(0, 200)}…</p>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {!wf.completedSteps.includes("email") && (
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onComplete}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 24px", borderRadius: 10, border: "none", background: GREEN, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
            <CheckCircle2 size={14} /> Complete Email Stage
          </motion.button>
        </div>
      )}
      {wf.completedSteps.includes("email") && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", background: GREEN + "0d", border: `1px solid ${GREEN}25`, borderRadius: 10 }}>
          <CheckCircle2 size={14} color={GREEN} /><span style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>Email sequences configured</span>
        </div>
      )}
    </div>
  );
}

// ─── Stage 5: Lead Ops ────────────────────────────────────────────────────────
const MOCK_ATTENDEES = [
  { name: "Priya Mehta",     company: "HDFC Bank",  initials: "PM", engScore: 91, attended: true,  askedQ: true,  status: "Nurturing" },
  { name: "Kevin Osei",      company: "Barclays",   initials: "KO", engScore: 95, attended: true,  askedQ: true,  status: "Hot — Alert Sales" },
  { name: "Arjun Kapoor",    company: "Kotak Bank", initials: "AK", engScore: 97, attended: true,  askedQ: true,  status: "Hot — Alert Sales" },
  { name: "Ana Lima",        company: "RevOps Co",  initials: "AL", engScore: 72, attended: true,  askedQ: false, status: "Pending" },
  { name: "Carlos Restrepo", company: "Santander",  initials: "CR", engScore: 18, attended: false, askedQ: false, status: "No-show" },
  { name: "Lior Ben-David",  company: "Finastra",   initials: "LB", engScore: 88, attended: true,  askedQ: true,  status: "Nurturing" },
];

function StageLeads({ wf, onComplete }: { wf: EventWorkflow; onComplete: () => void }) {
  const [actions, setActions] = useState<Record<string, string>>({});

  const attended = MOCK_ATTENDEES.filter(a => a.attended).length;
  const hot = MOCK_ATTENDEES.filter(a => a.engScore >= 80).length;

  function doAction(name: string, action: string) {
    setActions(prev => ({ ...prev, [name]: action }));
  }

  function statusColor(s: string) {
    if (s.startsWith("Hot")) return RED;
    if (s === "Nurturing") return GREEN;
    if (s === "No-show") return AMBER;
    return MUTED;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        {[
          { label: "Registered",      value: MOCK_ATTENDEES.length, color: BLUE  },
          { label: "Attended",         value: attended,              color: GREEN },
          { label: "High Engagement",  value: hot,                   color: RED   },
          { label: "No-shows",         value: MOCK_ATTENDEES.filter(a => !a.attended).length, color: AMBER },
        ].map(({ label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px" }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, letterSpacing: "0.06em", margin: "0 0 5px" }}>{label}</p>
            <p style={{ fontSize: 24, fontWeight: 800, color, margin: 0 }}>{value}</p>
            <div style={{ marginTop: 7, height: 4, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${(value / MOCK_ATTENDEES.length) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.07 + 0.2 }}
                style={{ height: "100%", background: color, borderRadius: 99 }} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Attendees table */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: PAGE_BG }}>
              {["Attendee","Company","Score","Status","Actions"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.04em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_ATTENDEES.map((a, i) => {
              const done = actions[a.name];
              const currentStatus = done === "nurture" ? "Nurturing" : done === "sales" ? "Sales Alerted" : done === "thanks" ? "Email Sent" : a.status;
              return (
                <motion.tr key={a.name} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  style={{ borderTop: `1px solid ${BORDER}`, background: i % 2 === 1 ? PAGE_BG + "60" : "transparent" }}>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: PRIMARY + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span style={{ fontSize: 9, fontWeight: 800, color: PRIMARY }}>{a.initials}</span>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{a.name}</p>
                        {a.askedQ && <span style={{ fontSize: 10, color: BLUE, fontWeight: 600 }}>Asked Q</span>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: MUTED }}>{a.company}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <div style={{ width: 60, height: 6, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${a.engScore}%` }} transition={{ duration: 0.7, delay: i * 0.05 + 0.2 }}
                          style={{ height: "100%", background: a.engScore >= 80 ? GREEN : a.engScore >= 50 ? AMBER : RED, borderRadius: 99 }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: a.engScore >= 80 ? GREEN : a.engScore >= 50 ? AMBER : RED }}>{a.engScore}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: statusColor(currentStatus) + "18", color: statusColor(currentStatus) }}>{currentStatus}</span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    {!done ? (
                      <div style={{ display: "flex", gap: 5 }}>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => doAction(a.name, "nurture")}
                          style={{ padding: "4px 9px", borderRadius: 99, fontSize: 10, fontWeight: 700, cursor: "pointer", border: `1px solid ${GREEN}30`, background: GREEN + "12", color: GREEN }}>+ Nurture</motion.button>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => doAction(a.name, "sales")}
                          style={{ padding: "4px 9px", borderRadius: 99, fontSize: 10, fontWeight: 700, cursor: "pointer", border: `1px solid ${AMBER}30`, background: AMBER + "12", color: AMBER }}>Alert Sales</motion.button>
                        {a.attended && (
                          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => doAction(a.name, "thanks")}
                            style={{ padding: "4px 9px", borderRadius: 99, fontSize: 10, fontWeight: 700, cursor: "pointer", border: `1px solid ${BLUE}30`, background: BLUE + "10", color: BLUE }}>Thank You</motion.button>
                        )}
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={11} /> Done</span>
                    )}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!wf.completedSteps.includes("leads") && (
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onComplete}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 24px", borderRadius: 10, border: "none", background: GREEN, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
            <CheckCircle2 size={14} /> Complete Lead Ops Stage
          </motion.button>
        </div>
      )}
      {wf.completedSteps.includes("leads") && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", background: GREEN + "0d", border: `1px solid ${GREEN}25`, borderRadius: 10 }}>
          <CheckCircle2 size={14} color={GREEN} /><span style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>Lead ops complete</span>
        </div>
      )}
    </div>
  );
}

// ─── Stage 6: Sales ───────────────────────────────────────────────────────────
function StageSales({ wf, onComplete }: { wf: EventWorkflow; onComplete: () => void }) {
  const { setLaunch } = useEventStore();
  const costRaw = Number(wf.budget) || 12000;
  const attendees = Number(wf.attendees) || 231;
  const mqls = Math.round(attendees * 0.21);
  const sqls = Math.round(mqls * 0.25);
  const pipeline = sqls * 35000;
  const revenue  = Math.round(pipeline * 0.21);
  const roi      = (pipeline / costRaw).toFixed(1);

  const [csDone, setCsDone] = useState<Set<string>>(new Set());

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* ROI summary */}
      <Section title="Event ROI Summary">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { label: "Pipeline Generated", value: `$${(pipeline/1000).toFixed(0)}K`, color: PRIMARY },
            { label: "Revenue Attributed", value: `$${(revenue/1000).toFixed(0)}K`,  color: GREEN   },
            { label: "ROI",                value: `${roi}×`,                          color: roi >= "5" ? GREEN : AMBER },
          ].map(({ label, value, color }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px", textAlign: "center" as const }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, letterSpacing: "0.06em", margin: "0 0 8px" }}>{label}</p>
              <p style={{ fontSize: 28, fontWeight: 800, color, margin: 0 }}>{value}</p>
            </motion.div>
          ))}
        </div>
        <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
          {[
            { label: "Attendees",    value: attendees, color: BLUE  },
            { label: "MQLs",         value: mqls,      color: PRIMARY },
            { label: "SQLs",         value: sqls,      color: GREEN },
            { label: "Cost / MQL",   value: `$${Math.round(costRaw/mqls)}`, color: AMBER },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "10px 14px" }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase" as const, margin: "0 0 4px" }}>{label}</p>
              <p style={{ fontSize: 18, fontWeight: 800, color, margin: 0 }}>{value}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Content produced */}
      <Section title="Content Produced">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {[
            { icon: "🎬", label: "Recording",     count: wf.eventCreatives ? "1 ready"   : "Pending creatives" },
            { icon: "📊", label: "Slide Deck",    count: wf.promotionContent ? "Generated" : "Pending content" },
            { icon: "✍️", label: "Recap Blog",    count: wf.promotionContent ? "1 draft"   : "Pending content" },
          ].map(item => (
            <div key={item.label} style={{ padding: "12px 14px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{item.label}</p>
                <p style={{ margin: 0, fontSize: 11, color: MUTED }}>{item.count}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Case studies */}
      <Section title="Request Case Studies — High Engagement Attendees">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {MOCK_ATTENDEES.filter(a => a.engScore >= 80).map(a => {
            const done = csDone.has(a.name);
            return (
              <div key={a.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: PRIMARY + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: PRIMARY }}>{a.initials}</span>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{a.name}</p>
                    <p style={{ margin: 0, fontSize: 10, color: MUTED }}>{a.company} · Score {a.engScore}</p>
                  </div>
                </div>
                {done
                  ? <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={11} /> Requested</span>
                  : <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setCsDone(prev => new Set([...prev, a.name]))}
                      style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 8, border: "none", background: PRIMARY, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                      <Star size={10} /> Case Study
                    </motion.button>
                }
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Launch Event">
        <LaunchPanel
          entityName={wf.name}
          entityType="event"
          currentStatus={wf.launchStatus}
          launchTime={wf.launchTime}
          scheduledFor={wf.scheduledFor}
          onLaunch={(status, scheduledFor) => {
            setLaunch(wf.id, status, scheduledFor);
            onComplete();
          }}
        />
      </Section>
    </div>
  );
}

// ─── Sidebar colour per step ─────────────────────────────────────────────────
const SIDEBAR_BG = "#3a1f0e";

// ─── Main Modal ───────────────────────────────────────────────────────────────
const STEP_ORDER: EventWorkflowStep[] = ["events","content","creative","email","leads","sales"];

const STEP_LABELS: Record<EventWorkflowStep, string> = {
  events:   "Event Plan",
  content:  "Content",
  creative: "Creatives",
  email:    "Emails",
  leads:    "Lead Ops",
  sales:    "Sales & ROI",
};

export function EventWorkflowModal() {
  const { workflows, modalWorkflowId, closeModal, completeStep } = useEventStore();
  const [minimized, setMinimized] = useState(false);
  const [activeStep, setActiveStep] = useState<EventWorkflowStep>("events");
  const [copied, setCopied] = useState(false);

  const isNewEvent = modalWorkflowId === "__new__";
  const wf = isNewEvent ? undefined : workflows.find(w => w.id === modalWorkflowId);

  const prevId = useRef<string | null>(null);
  if (wf && prevId.current !== wf.id) {
    prevId.current = wf.id;
    setActiveStep(wf.currentStep ?? "events");
  }

  if (!modalWorkflowId) return null;

  const currentIdx = STEP_ORDER.indexOf(activeStep);
  const meta = STEP_META[activeStep];

  function isStepAccessible(step: EventWorkflowStep) {
    if (!wf) return false;
    if (wf.completedSteps.includes(step)) return true;
    const lastCompletedIdx = Math.max(-1, ...wf.completedSteps.map(s => STEP_ORDER.indexOf(s)));
    return STEP_ORDER.indexOf(step) <= lastCompletedIdx + 1;
  }

  function handleComplete() {
    completeStep(wf!.id, activeStep);
    const next = STEP_ORDER[currentIdx + 1];
    if (next) setActiveStep(next);
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(wf, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${wf!.name.replace(/\s+/g, "-").toLowerCase()}-workflow.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copyJSON() {
    navigator.clipboard.writeText(JSON.stringify(wf, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const completedCount = wf?.completedSteps.length ?? 0;

  return (
    <AnimatePresence>
      {minimized ? (
        <motion.button key="pill"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          onClick={() => setMinimized(false)}
          style={{ position: "fixed", bottom: 28, right: 28, zIndex: 1000, display: "flex", alignItems: "center", gap: 10,
            padding: "12px 20px", borderRadius: 999, border: "none", background: SIDEBAR_BG, color: "#fff", cursor: "pointer",
            boxShadow: "0 8px 32px rgba(0,0,0,0.35)", fontSize: 13, fontWeight: 700 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: GREEN, boxShadow: `0 0 0 3px ${GREEN}40` }} />
          {isNewEvent ? "New Event" : (wf?.name ?? "Event")}
          <Maximize2 size={14} />
        </motion.button>
      ) : (
        <motion.div key="modal"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{ position: "fixed", inset: 0, zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "DM Sans, sans-serif" }}>

          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeModal}
            style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)" }} />

          {/* Modal container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            style={{ position: "relative", display: "flex",
              width: "min(96vw, 1100px)", height: "min(95vh, 780px)",
              background: "#fff", borderRadius: 18, overflow: "hidden",
              boxShadow: "0 40px 100px rgba(0,0,0,0.4)" }}>

            {/* ── Left Sidebar ── */}
            <div style={{ width: 220, background: SIDEBAR_BG, display: "flex", flexDirection: "column", flexShrink: 0 }}>

              {/* Sidebar header */}
              <div style={{ padding: "22px 18px 18px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4 }}>
                  <span style={{ fontSize: 16 }}>📅</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>Event Workflow</span>
                </div>
                {wf ? (
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", lineHeight: 1.4, marginTop: 4 }}>
                    <div style={{ color: "rgba(255,255,255,0.8)", fontWeight: 600, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>{wf.name}</div>
                    <div style={{ marginTop: 2 }}>{wf.type} · {wf.date}</div>
                  </div>
                ) : (
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>Create a new event</div>
                )}
              </div>

              {/* Progress bar */}
              {wf && (
                <div style={{ padding: "12px 18px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>PROGRESS</span>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", fontWeight: 700 }}>{completedCount}/{STEP_ORDER.length}</span>
                  </div>
                  <div style={{ height: 3, background: "rgba(255,255,255,0.1)", borderRadius: 2, marginBottom: 14 }}>
                    <div style={{ width: `${(completedCount / STEP_ORDER.length) * 100}%`, height: "100%", background: GREEN, borderRadius: 2, transition: "width 0.4s" }} />
                  </div>
                </div>
              )}

              {/* Workflow steps */}
              <div style={{ flex: 1, padding: "12px 0", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
                {isNewEvent ? (
                  /* New event — show the full pipeline; only the first step is accessible. */
                  STEP_ORDER.map((step, i) => {
                    const isActive = i === 0;
                    const sm = STEP_META[step];
                    return (
                      <div key={step}
                        style={{ padding: "11px 18px", display: "flex", alignItems: "center", gap: 10,
                          background: isActive ? "rgba(255,255,255,0.1)" : "transparent",
                          borderLeft: `3px solid ${isActive ? "#fff" : "transparent"}`,
                          opacity: isActive ? 1 : 0.38 }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                          background: isActive ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.07)" }}>
                          <span style={{ fontSize: 14 }}>{sm.icon}</span>
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive ? "#fff" : "rgba(255,255,255,0.65)", lineHeight: 1.2 }}>
                            {STEP_LABELS[step]}
                          </div>
                          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>
                            {isActive ? "Fill in details to generate plan" : "Unlocks after Setup"}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  STEP_ORDER.map((step) => {
                    const accessible = isStepAccessible(step);
                    const isActive   = activeStep === step;
                    const isDone     = wf!.completedSteps.includes(step);
                    const sm         = STEP_META[step];
                    return (
                      <button key={step}
                        onClick={() => accessible && setActiveStep(step)}
                        disabled={!accessible}
                        style={{ padding: "11px 18px", display: "flex", alignItems: "center", gap: 10,
                          background: isActive ? "rgba(255,255,255,0.1)" : "transparent",
                          border: "none", cursor: accessible ? "pointer" : "default", textAlign: "left" as const,
                          borderLeft: `3px solid ${isActive ? "#fff" : "transparent"}`,
                          opacity: accessible ? 1 : 0.38, transition: "all 0.15s" }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                          background: isDone ? GREEN : isActive ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.07)" }}>
                          {isDone
                            ? <CheckCircle2 size={14} color="#fff" />
                            : <span style={{ fontSize: 14 }}>{sm.icon}</span>}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive ? "#fff" : "rgba(255,255,255,0.65)", lineHeight: 1.2 }}>{STEP_LABELS[step]}</div>
                          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>{sm.description}</div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Sidebar footer actions */}
              <div style={{ padding: "14px 18px", borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", gap: 7 }}>
                {!isNewEvent && (
                  <button onClick={copyJSON}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.06)",
                      color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                    {copied ? <><Check size={11} /> Copied!</> : <><Copy size={11} /> Copy JSON</>}
                  </button>
                )}
                {!isNewEvent && (
                  <button onClick={exportJSON}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.06)",
                      color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                    <Download size={11} /> Export JSON
                  </button>
                )}
                <button onClick={() => setMinimized(true)}
                  style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.06)",
                    color: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                  <Minimize2 size={11} /> Minimize
                </button>
              </div>
            </div>

            {/* ── Main Content ── */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

              {/* Header */}
              <div style={{ padding: "18px 26px 14px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, background: "#fff" }}>
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ fontSize: 17, fontWeight: 800, color: DARK_TEXT, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                    <span>{meta.icon}</span>
                    {isNewEvent ? "New Event Setup" : STEP_LABELS[activeStep]}
                  </h2>
                  <p style={{ fontSize: 11, color: MUTED, margin: "3px 0 0" }}>
                    {isNewEvent ? "Fill in details and generate an AI-powered event plan" : meta.description}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  {wf && (
                    <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99, background: GREEN + "18", color: GREEN, fontWeight: 700 }}>
                      {completedCount}/6 stages done
                    </span>
                  )}
                  <button onClick={closeModal}
                    style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${BORDER}`, background: PAGE_BG, color: MUTED, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", background: PAGE_BG }}>
                {isNewEvent ? (
                  <NewEventForm />
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div key={activeStep} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
                      {activeStep === "events"   && <StageEvents   wf={wf!} onComplete={handleComplete} />}
                      {activeStep === "content"  && <StageContent  wf={wf!} onComplete={handleComplete} />}
                      {activeStep === "creative" && <StageCreative wf={wf!} onComplete={handleComplete} />}
                      {activeStep === "email"    && <StageEmail    wf={wf!} onComplete={handleComplete} />}
                      {activeStep === "leads"    && <StageLeads    wf={wf!} onComplete={handleComplete} />}
                      {activeStep === "sales"    && <StageSales    wf={wf!} onComplete={handleComplete} />}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              {/* Footer */}
              {!isNewEvent && (
                <div style={{ padding: "12px 26px", borderTop: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, background: CARD }}>
                  <button onClick={() => { const prev = STEP_ORDER[currentIdx - 1]; if (prev) setActiveStep(prev); }}
                    disabled={currentIdx === 0}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 9, border: `1px solid ${BORDER}`, background: "transparent",
                      color: currentIdx === 0 ? BORDER : MUTED, fontSize: 12, fontWeight: 600, cursor: currentIdx === 0 ? "not-allowed" : "pointer" }}>
                    <ChevronLeft size={13} /> Previous
                  </button>

                  {/* Step dots */}
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    {STEP_ORDER.map(s => {
                      const done = wf!.completedSteps.includes(s);
                      const active = s === activeStep;
                      return (
                        <div key={s} style={{ width: active ? 18 : 6, height: 6, borderRadius: 3,
                          background: done ? GREEN : active ? meta.color : BORDER, transition: "all 0.2s" }} />
                      );
                    })}
                  </div>

                  {/* Next */}
                  {(() => {
                    const isLast = currentIdx === STEP_ORDER.length - 1;
                    const stageDone = wf!.completedSteps.includes(activeStep);
                    const canNext = !isLast && stageDone;
                    return (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
                        <button onClick={() => { if (canNext) setActiveStep(STEP_ORDER[currentIdx + 1]); }}
                          disabled={!canNext}
                          style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 9, border: "none",
                            background: canNext ? meta.color : BORDER, color: "#fff", fontSize: 12, fontWeight: 700,
                            cursor: canNext ? "pointer" : "not-allowed" }}>
                          Next <ChevronRight size={13} />
                        </button>
                        {!stageDone && !isLast && (
                          <span style={{ fontSize: 10, color: MUTED }}>Complete this stage first</span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
