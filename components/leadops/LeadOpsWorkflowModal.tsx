"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Check, ChevronRight, Users, Mail, Target, Handshake,
  BarChart3, Loader2, Plus, GripVertical, RefreshCcw,
} from "lucide-react";
import {
  useNurtureStore,
  NurtureWorkflow,
  NurtureStepKey,
  SegmentCondition,
  NURTURE_STEPS,
} from "@/lib/nurture-store";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const DARK_TEXT = "#3a1f0e";
const SIDEBAR_BG = "#3a1f0e";
const BLUE      = "#2563eb";
const AMBER     = "#d97706";
const RED       = "#dc2626";

// ─── Stage Config ─────────────────────────────────────────────────────────────
const STAGES: { key: NurtureStepKey; label: string; Icon: React.ElementType; color: string }[] = [
  { key: "segment", label: "Segment",      Icon: Users,     color: PRIMARY },
  { key: "nurture", label: "Nurture",      Icon: Mail,      color: BLUE    },
  { key: "abm",     label: "ABM",          Icon: Target,    color: "#7c3aed" },
  { key: "sales",   label: "Sales Handoff",Icon: Handshake, color: GREEN   },
  { key: "monitor", label: "Monitor",      Icon: BarChart3, color: AMBER   },
];

const STEP_IDX: Record<NurtureStepKey, number> = {
  segment: 0, nurture: 1, abm: 2, sales: 3, monitor: 4,
};

// ─── Leads data (mirrors lead-ops/page.tsx) ───────────────────────────────────
const LEADS = [
  { id: "l1", name: "James Whitfield",  company: "Citibank",    source: "LinkedIn", industry: "BFSI",    score: 88, lastActivity: 2,  status: "HOT",  attended: true  },
  { id: "l2", name: "Priya Mehta",      company: "HDFC Bank",   source: "Event",    industry: "BFSI",    score: 64, lastActivity: 5,  status: "WARM", attended: true  },
  { id: "l3", name: "Carlos Restrepo",  company: "Santander",   source: "Event",    industry: "BFSI",    score: 31, lastActivity: 12, status: "COOL", attended: false },
  { id: "l4", name: "Sarah Chen",       company: "Deutsche",    source: "Webinar",  industry: "Finance", score: 92, lastActivity: 1,  status: "HOT",  attended: true  },
  { id: "l5", name: "Rahul Mehta",      company: "FinScale",    source: "LinkedIn", industry: "BFSI",    score: 71, lastActivity: 3,  status: "WARM", attended: true  },
  { id: "l6", name: "Tom Wu",           company: "VentureXYZ",  source: "Inbound",  industry: "VC",      score: 45, lastActivity: 8,  status: "WARM", attended: false },
  { id: "l7", name: "Ana Lima",         company: "RevOps Co",   source: "Event",    industry: "SaaS",    score: 55, lastActivity: 10, status: "WARM", attended: true  },
  { id: "l8", name: "Mark Davies",      company: "SalesCorp",   source: "LinkedIn", industry: "Sales",   score: 78, lastActivity: 4,  status: "WARM", attended: true  },
  { id: "l9", name: "Emily Rodriguez",  company: "TechBank",    source: "Event",    industry: "BFSI",    score: 22, lastActivity: 15, status: "COOL", attended: false },
  { id: "l10",name: "David Park",       company: "InsureTech",  source: "LinkedIn", industry: "BFSI",    score: 85, lastActivity: 2,  status: "HOT",  attended: true  },
];

type ConditionField = "Score" | "Source" | "Industry" | "Last Activity" | "Status" | "Attended";
type ConditionOp = ">" | "<" | "=" | "!=" | "contains";

const FIELD_OPTIONS: ConditionField[] = ["Score", "Source", "Industry", "Last Activity", "Status", "Attended"];
const OPS_FOR_FIELD: Record<ConditionField, ConditionOp[]> = {
  Score: [">", "<", "="], "Last Activity": [">", "<"],
  Source: ["=", "!=", "contains"], Industry: ["=", "!=", "contains"],
  Status: ["=", "!="], Attended: ["="],
};
const VALUES_FOR_FIELD: Record<ConditionField, string[]> = {
  Score: [], "Last Activity": [],
  Source: ["LinkedIn", "Event", "Webinar", "Inbound", "Outbound"],
  Industry: ["BFSI", "Finance", "SaaS", "VC", "Sales", "Tech"],
  Status: ["HOT", "WARM", "COOL"],
  Attended: ["true", "false"],
};
const DEFAULT_VALUES: Record<ConditionField, string> = {
  Score: "80", "Last Activity": "7", Source: "LinkedIn",
  Industry: "BFSI", Status: "HOT", Attended: "true",
};

function makeId() { return Math.random().toString(36).slice(2, 8); }

function matchesConditions(lead: typeof LEADS[0], conditions: SegmentCondition[], logic: "AND" | "OR"): boolean {
  if (conditions.length === 0) return true;
  const check = (c: SegmentCondition) => {
    const val = c.value.toLowerCase();
    switch (c.field) {
      case "Score": { const n = Number(c.value); return c.op === ">" ? lead.score > n : c.op === "<" ? lead.score < n : lead.score === n; }
      case "Last Activity": { const n = Number(c.value); return c.op === ">" ? lead.lastActivity > n : c.op === "<" ? lead.lastActivity < n : lead.lastActivity === n; }
      case "Source": return c.op === "=" ? lead.source.toLowerCase() === val : c.op === "!=" ? lead.source.toLowerCase() !== val : lead.source.toLowerCase().includes(val);
      case "Industry": return c.op === "=" ? lead.industry.toLowerCase() === val : c.op === "!=" ? lead.industry.toLowerCase() !== val : lead.industry.toLowerCase().includes(val);
      case "Status": return c.op === "=" ? lead.status.toLowerCase() === val : lead.status.toLowerCase() !== val;
      case "Attended": return lead.attended === (c.value === "true");
      default: return true;
    }
  };
  return logic === "AND" ? conditions.every(check) : conditions.some(check);
}

// ─── Nurture templates ────────────────────────────────────────────────────────
const NURTURE_TEMPLATES = [
  { id: "t1", name: "MQL Nurture Sequence",    emails: 5, description: "Warm leads from MQL to SQL over 3 weeks" },
  { id: "t2", name: "Product Announcement",    emails: 3, description: "Drive awareness and demo bookings"       },
  { id: "t3", name: "Case Study Spotlight",    emails: 4, description: "Social proof → conversion push"         },
  { id: "t4", name: "Webinar Invite Series",   emails: 3, description: "Pre and post webinar nurture"           },
  { id: "t5", name: "Re-engagement Campaign",  emails: 4, description: "Win back inactive leads"                },
];

const ABM_TEMPLATES = [
  { id: "a1", name: "Enterprise BFSI Sequence", accounts: 12, touchpoints: 8, description: "Multi-touch for BFSI enterprise accounts" },
  { id: "a2", name: "SaaS Growth Sequence",     accounts: 8,  touchpoints: 6, description: "Product-led growth for SaaS prospects"    },
  { id: "a3", name: "Event Follow-up ABM",      accounts: 15, touchpoints: 5, description: "Post-event account acceleration"          },
];

const SALES_REPS = ["Sarah Chen", "James Whitfield", "Emily Watson", "Priya Sharma"];

// ─── Shared sub-components ────────────────────────────────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>{children}</div>;
}

function Spinner() {
  return (
    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} style={{ display: "inline-flex" }}>
      <Loader2 size={16} color={PRIMARY} />
    </motion.div>
  );
}

// ─── Stage 1: Segment ─────────────────────────────────────────────────────────
function SegmentStage({
  segmentName, setSegmentName, conditions, setConditions, logic, setLogic,
  matchingLeads, resumeData,
}: {
  segmentName: string; setSegmentName: (v: string) => void;
  conditions: SegmentCondition[]; setConditions: (c: SegmentCondition[]) => void;
  logic: "AND" | "OR"; setLogic: (l: "AND" | "OR") => void;
  matchingLeads: typeof LEADS;
  resumeData?: SegmentCondition[];
}) {
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const selectStyle: React.CSSProperties = {
    padding: "6px 10px", borderRadius: 8, border: `1.5px solid ${BORDER}`,
    background: CARD, fontSize: 12, color: DARK_TEXT, outline: "none", cursor: "pointer",
  };

  function addCondition() {
    setConditions([...conditions, { id: makeId(), field: "Score", op: ">", value: "80" }]);
  }
  function removeCondition(id: string) { setConditions(conditions.filter(c => c.id !== id)); }
  function updateCondition(id: string, patch: Partial<SegmentCondition>) {
    setConditions(conditions.map(c => {
      if (c.id !== id) return c;
      const u = { ...c, ...patch };
      if (patch.field) { u.op = OPS_FOR_FIELD[patch.field as ConditionField][0]; u.value = DEFAULT_VALUES[patch.field as ConditionField]; }
      return u;
    }));
  }
  function handleDrop(toIdx: number) {
    if (draggingIdx === null || draggingIdx === toIdx) return;
    const r = [...conditions]; const [m] = r.splice(draggingIdx, 1); r.splice(toIdx, 0, m);
    setConditions(r); setDraggingIdx(null); setDragOverIdx(null);
  }

  return (
    <div>
      {/* Segment name + logic */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16 }}>
        <input value={segmentName} onChange={e => setSegmentName(e.target.value)} placeholder="Segment name…"
          style={{ flex: 1, padding: "9px 12px", borderRadius: 9, border: `1.5px solid ${BORDER}`, background: CARD, fontSize: 13, fontWeight: 600, color: DARK_TEXT, outline: "none" }} />
        <div style={{ display: "flex", gap: 2, background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: 3 }}>
          {(["AND", "OR"] as const).map(l => (
            <button key={l} onClick={() => setLogic(l)} style={{ padding: "5px 14px", borderRadius: 6, fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer", background: logic === l ? PRIMARY : "transparent", color: logic === l ? "#fff" : MUTED, transition: "all 0.15s" }}>{l}</button>
          ))}
        </div>
      </div>
      <p style={{ fontSize: 11, color: MUTED, margin: "0 0 12px" }}>{logic === "AND" ? "Lead must match ALL conditions" : "Lead must match ANY condition"}</p>

      {/* Conditions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
        {conditions.map((cond, idx) => {
          const ops = OPS_FOR_FIELD[cond.field as ConditionField] ?? ["="];
          const valueOpts = VALUES_FOR_FIELD[cond.field as ConditionField] ?? [];
          return (
            <div key={cond.id}>
              {idx > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0" }}>
                  <div style={{ flex: 1, height: 1, background: BORDER }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: logic === "AND" ? PRIMARY : AMBER, padding: "2px 8px", borderRadius: 20, border: `1px solid ${logic === "AND" ? PRIMARY : AMBER}20` }}>{logic}</span>
                  <div style={{ flex: 1, height: 1, background: BORDER }} />
                </div>
              )}
              <motion.div
                draggable onDragStart={() => setDraggingIdx(idx)} onDragOver={e => { e.preventDefault(); setDragOverIdx(idx); }}
                onDragLeave={() => setDragOverIdx(null)} onDrop={() => handleDrop(idx)} onDragEnd={() => { setDraggingIdx(null); setDragOverIdx(null); }}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: CARD, borderRadius: 10, border: `1.5px solid ${dragOverIdx === idx ? PRIMARY : BORDER}`, cursor: "grab", opacity: draggingIdx === idx ? 0.5 : 1 }}
              >
                <GripVertical size={13} style={{ color: MUTED, flexShrink: 0 }} />
                <select value={cond.field} onChange={e => updateCondition(cond.id, { field: e.target.value })} style={selectStyle}>
                  {FIELD_OPTIONS.map(f => <option key={f}>{f}</option>)}
                </select>
                <select value={cond.op} onChange={e => updateCondition(cond.id, { op: e.target.value })} style={{ ...selectStyle, minWidth: 50 }}>
                  {ops.map(o => <option key={o}>{o}</option>)}
                </select>
                {valueOpts.length > 0
                  ? <select value={cond.value} onChange={e => updateCondition(cond.id, { value: e.target.value })} style={{ ...selectStyle, flex: 1 }}>{valueOpts.map(v => <option key={v}>{v}</option>)}</select>
                  : <input value={cond.value} onChange={e => updateCondition(cond.id, { value: e.target.value })} style={{ ...selectStyle, flex: 1, cursor: "text" }} type="number" placeholder="value" />
                }
                <button onClick={() => removeCondition(cond.id)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 2 }}><X size={13} /></button>
              </motion.div>
            </div>
          );
        })}
      </div>
      <button onClick={addCondition} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9, border: `1.5px dashed ${BORDER}`, background: "transparent", color: MUTED, fontSize: 12, fontWeight: 600, cursor: "pointer", width: "100%", justifyContent: "center", marginBottom: 20 }}>
        <Plus size={12} /> Add Condition
      </button>

      {/* Live matched leads */}
      <div style={{ background: `${PRIMARY}06`, borderRadius: 10, border: `1px solid ${PRIMARY}20`, padding: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: GREEN, boxShadow: `0 0 0 3px ${GREEN}30` }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>
            <strong style={{ color: PRIMARY, fontSize: 16 }}>{matchingLeads.length}</strong> / {LEADS.length} leads match
          </span>
          <div style={{ flex: 1, height: 5, background: BORDER, borderRadius: 99, overflow: "hidden", marginLeft: 4 }}>
            <motion.div style={{ height: "100%", background: matchingLeads.length > 0 ? GREEN : BORDER, borderRadius: 99 }} animate={{ width: `${(matchingLeads.length / LEADS.length) * 100}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {matchingLeads.slice(0, 5).map(l => (
            <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 10px", background: CARD, borderRadius: 8, border: `1px solid ${BORDER}` }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{l.name[0]}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{l.name}</div>
                <div style={{ fontSize: 11, color: MUTED }}>{l.company} · {l.industry}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: l.status === "HOT" ? "#fee2e2" : l.status === "WARM" ? "#fef3c7" : "#dbeafe", color: l.status === "HOT" ? RED : l.status === "WARM" ? AMBER : BLUE }}>{l.status}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: l.score >= 80 ? RED : l.score >= 60 ? AMBER : BLUE }}>{l.score}</span>
            </div>
          ))}
          {matchingLeads.length > 5 && <div style={{ fontSize: 11, color: MUTED, textAlign: "center", padding: "4px 0" }}>+{matchingLeads.length - 5} more leads</div>}
        </div>
      </div>
    </div>
  );
}

// ─── Stage 2: Nurture ─────────────────────────────────────────────────────────
function NurtureStage({
  selectedTemplate, setSelectedTemplate, enrolledCount,
  sequenceEmails, setSequenceEmails,
}: {
  selectedTemplate: string; setSelectedTemplate: (id: string) => void;
  enrolledCount: number; sequenceEmails: number; setSequenceEmails: (n: number) => void;
}) {
  const tpl = NURTURE_TEMPLATES.find(t => t.id === selectedTemplate);

  return (
    <div>
      <Label>Choose Nurture Template</Label>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
        {NURTURE_TEMPLATES.map(t => {
          const active = t.id === selectedTemplate;
          return (
            <button key={t.id} onClick={() => { setSelectedTemplate(t.id); setSequenceEmails(t.emails); }}
              style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 12, border: `2px solid ${active ? PRIMARY : BORDER}`, background: active ? `${PRIMARY}08` : CARD, cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: active ? PRIMARY : BORDER, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Mail size={16} color={active ? "#fff" : MUTED} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: active ? PRIMARY : DARK_TEXT }}>{t.name}</div>
                <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{t.description} · {t.emails} emails</div>
              </div>
              {active && <Check size={16} color={PRIMARY} style={{ flexShrink: 0 }} />}
            </button>
          );
        })}
      </div>

      {tpl && (
        <div style={{ padding: 16, background: `${BLUE}08`, borderRadius: 12, border: `1px solid ${BLUE}25`, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 8 }}>{tpl.name}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
            {[
              { label: "Emails", value: String(sequenceEmails) },
              { label: "Enrolled", value: String(enrolledCount) },
              { label: "Status", value: "Ready to activate" },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: CARD, borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>{value}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>Email count:</label>
            <input type="number" min={1} max={10} value={sequenceEmails} onChange={e => setSequenceEmails(Number(e.target.value))}
              style={{ width: 60, padding: "5px 8px", borderRadius: 7, border: `1px solid ${BORDER}`, fontSize: 13, fontWeight: 600, color: DARK_TEXT, outline: "none", background: CARD }} />
          </div>
        </div>
      )}

      {/* Email timeline preview */}
      {tpl && (
        <div>
          <Label>Sequence Timeline</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {Array.from({ length: sequenceEmails }).map((_, i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 14px", background: CARD, borderRadius: 9, border: `1px solid ${BORDER}` }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>
                    {i === 0 ? "Welcome & Intro" : i === sequenceEmails - 1 ? "Conversion Push + CTA" : i % 2 === 0 ? "Value Content" : "Social Proof / Case Study"}
                  </div>
                  <div style={{ fontSize: 11, color: MUTED }}>Day {i === 0 ? 0 : i * 3}</div>
                </div>
                <Mail size={13} color={MUTED} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stage 3: ABM ─────────────────────────────────────────────────────────────
function ABMStage({
  selectedABM, setSelectedABM, targetAccounts, setTargetAccounts,
}: {
  selectedABM: string; setSelectedABM: (id: string) => void;
  targetAccounts: string[]; setTargetAccounts: (a: string[]) => void;
}) {
  const tpl = ABM_TEMPLATES.find(t => t.id === selectedABM);
  const allCompanies = LEADS.map(l => l.company);

  function toggleAccount(company: string) {
    setTargetAccounts(targetAccounts.includes(company) ? targetAccounts.filter(a => a !== company) : [...targetAccounts, company]);
  }

  return (
    <div>
      <Label>Choose ABM Sequence</Label>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
        {ABM_TEMPLATES.map(t => {
          const active = t.id === selectedABM;
          return (
            <button key={t.id} onClick={() => setSelectedABM(t.id)}
              style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 12, border: `2px solid ${active ? "#7c3aed" : BORDER}`, background: active ? "#7c3aed10" : CARD, cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: active ? "#7c3aed" : BORDER, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Target size={16} color={active ? "#fff" : MUTED} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: active ? "#7c3aed" : DARK_TEXT }}>{t.name}</div>
                <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{t.description} · {t.touchpoints} touchpoints</div>
              </div>
              {active && <Check size={16} color="#7c3aed" style={{ flexShrink: 0 }} />}
            </button>
          );
        })}
      </div>

      <Label>Target Accounts ({targetAccounts.length} selected)</Label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        {allCompanies.map(company => {
          const selected = targetAccounts.includes(company);
          return (
            <button key={company} onClick={() => toggleAccount(company)}
              style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, border: `1.5px solid ${selected ? "#7c3aed" : BORDER}`, background: selected ? "#7c3aed15" : "transparent", color: selected ? "#7c3aed" : MUTED, cursor: "pointer", transition: "all 0.15s" }}>
              {selected && "✓ "}{company}
            </button>
          );
        })}
      </div>

      {tpl && targetAccounts.length > 0 && (
        <div style={{ padding: 16, background: "#7c3aed08", borderRadius: 12, border: "1px solid #7c3aed25" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {[
              { label: "Sequence",    value: tpl.name       },
              { label: "Accounts",    value: String(targetAccounts.length) },
              { label: "Touchpoints", value: String(tpl.touchpoints) },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: CARD, borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, wordBreak: "break-word" }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stage 4: Sales Handoff ───────────────────────────────────────────────────
function SalesStage({
  assignedTo, setAssignedTo, notes, setNotes,
  handoffDate, setHandoffDate, hotLeads,
}: {
  assignedTo: string; setAssignedTo: (v: string) => void;
  notes: string; setNotes: (v: string) => void;
  handoffDate: string; setHandoffDate: (v: string) => void;
  hotLeads: typeof LEADS;
}) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div>
          <Label>Assign to Rep</Label>
          <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)}
            style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 13, color: DARK_TEXT, outline: "none" }}>
            <option value="">Select rep…</option>
            {SALES_REPS.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <Label>Handoff Date</Label>
          <input type="date" value={handoffDate} onChange={e => setHandoffDate(e.target.value)}
            style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 13, color: DARK_TEXT, outline: "none", boxSizing: "border-box" }} />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Label>Handoff Notes</Label>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Context for the sales rep — key talking points, objections, triggers…"
          style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 13, color: DARK_TEXT, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
      </div>

      <Label>Hot Leads for Handoff ({hotLeads.length})</Label>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {hotLeads.map(l => (
          <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: CARD, borderRadius: 10, border: `1px solid ${BORDER}` }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", color: RED, fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{l.name[0]}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{l.name}</div>
              <div style={{ fontSize: 11, color: MUTED }}>{l.company} · Score: {l.score}</div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 99, background: "#fee2e2", color: RED }}>HOT</span>
          </div>
        ))}
        {hotLeads.length === 0 && <div style={{ fontSize: 13, color: MUTED, textAlign: "center", padding: 20 }}>No HOT leads in this segment yet.</div>}
      </div>
    </div>
  );
}

// ─── Stage 5: Monitor ─────────────────────────────────────────────────────────
function MonitorStage({
  enrolledCount, sequenceName, assignedTo, accountCount,
}: {
  enrolledCount: number; sequenceName: string; assignedTo: string; accountCount: number;
}) {
  const metrics = [
    { label: "Enrolled",      value: String(enrolledCount),  unit: "leads",  color: BLUE  },
    { label: "Open Rate",     value: "—",                    unit: "est 28%",color: PRIMARY },
    { label: "Click Rate",    value: "—",                    unit: "est 6%", color: GREEN   },
    { label: "MQLs Expected", value: String(Math.round(enrolledCount * 0.18)), unit: "leads", color: AMBER },
    { label: "ABM Accounts",  value: String(accountCount),   unit: "targeted",color: "#7c3aed" },
    { label: "Hot Leads",     value: String(Math.round(enrolledCount * 0.3)), unit: "to sales", color: RED },
  ];

  return (
    <div>
      {/* Summary */}
      <div style={{ padding: 16, background: `${GREEN}10`, borderRadius: 12, border: `1px solid ${GREEN}30`, marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, marginBottom: 4 }}>Workflow Ready to Activate</div>
        <div style={{ fontSize: 12, color: MUTED }}>All steps configured. Monitoring will begin once activated.</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 10 }}>
          {NURTURE_STEPS.filter(s => s.key !== "monitor").map(s => (
            <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Check size={13} color={GREEN} />
              <span style={{ fontSize: 12, color: DARK_TEXT }}>{s.icon} {s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* KPI grid */}
      <Label>Projected Metrics</Label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
        {metrics.map(m => (
          <div key={m.label} style={{ background: CARD, borderRadius: 10, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", marginBottom: 4 }}>{m.label}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: m.color }}>{m.value}</div>
            <div style={{ fontSize: 11, color: MUTED }}>{m.unit}</div>
          </div>
        ))}
      </div>

      {/* Config summary */}
      <Label>Configuration Summary</Label>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { label: "Nurture Sequence", value: sequenceName || "—" },
          { label: "Assigned Rep",     value: assignedTo   || "Not assigned" },
          { label: "ABM Accounts",     value: `${accountCount} accounts targeted` },
          { label: "Monitoring",       value: "Command Centre (auto-tracked)" },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 14px", background: CARD, borderRadius: 9, border: `1px solid ${BORDER}` }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: MUTED }}>{label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────
export default function LeadOpsWorkflowModal({
  onClose, resumeWorkflow,
}: {
  onClose: () => void;
  resumeWorkflow?: NurtureWorkflow;
}) {
  const { createWorkflow, updateNurtureSequence, updateABMSequence, updateSalesHandoff, updateMonitor, completeStep } = useNurtureStore();

  // Determine start stage
  const initialIdx = resumeWorkflow ? Math.min(STEP_IDX[resumeWorkflow.currentStep] ?? 0, STAGES.length - 1) : 0;
  const initialCompleted = resumeWorkflow
    ? new Set(resumeWorkflow.completedSteps.map(k => STEP_IDX[k]).filter(i => i !== undefined) as number[])
    : new Set<number>();

  const [stageIdx, setStageIdx] = useState(initialIdx);
  const [completedStages, setCompletedStages] = useState<Set<number>>(initialCompleted);
  const [workflowId, setWorkflowId] = useState<string | null>(resumeWorkflow?.id ?? null);
  const [activating, setActivating] = useState(false);
  const [activated, setActivated] = useState(false);

  // ── Stage 1: Segment state ─────────────────────────────────────────────────
  const [segmentName, setSegmentName] = useState(resumeWorkflow?.segment.name ?? "BFSI Hot Leads");
  const [conditions, setConditions] = useState<SegmentCondition[]>(
    resumeWorkflow?.segment.conditions ?? [
      { id: makeId(), field: "Score",         op: ">", value: "80" },
      { id: makeId(), field: "Industry",      op: "=", value: "BFSI" },
      { id: makeId(), field: "Last Activity", op: "<", value: "7" },
    ]
  );
  const [logic, setLogic] = useState<"AND" | "OR">(resumeWorkflow?.segment.logic ?? "AND");

  const matchingLeads = useMemo(() =>
    LEADS.filter(l => matchesConditions(l, conditions, logic)), [conditions, logic]);
  const hotLeads = useMemo(() => matchingLeads.filter(l => l.status === "HOT"), [matchingLeads]);

  // ── Stage 2: Nurture state ─────────────────────────────────────────────────
  const [selectedTemplate, setSelectedTemplate] = useState(resumeWorkflow?.nurtureSequence?.templateId ?? "t1");
  const [sequenceEmails, setSequenceEmails] = useState(resumeWorkflow?.nurtureSequence?.enrolledCount ? 5 : 5);

  // ── Stage 3: ABM state ─────────────────────────────────────────────────────
  const [selectedABM, setSelectedABM] = useState(resumeWorkflow?.abmSequence?.templateId ?? "a1");
  const [targetAccounts, setTargetAccounts] = useState<string[]>(
    resumeWorkflow?.abmSequence?.accountIds ?? matchingLeads.map(l => l.company).slice(0, 5)
  );

  // ── Stage 4: Sales Handoff state ───────────────────────────────────────────
  const [assignedTo, setAssignedTo] = useState(resumeWorkflow?.salesHandoff?.assignedTo ?? "");
  const [notes, setNotes] = useState(resumeWorkflow?.salesHandoff?.notes ?? "");
  const [handoffDate, setHandoffDate] = useState(resumeWorkflow?.salesHandoff?.handoffDate ?? "");

  // ── Navigation ─────────────────────────────────────────────────────────────
  function canAdvance(): boolean {
    if (stageIdx === 0) return segmentName.trim().length > 0 && matchingLeads.length > 0;
    if (stageIdx === 1) return !!selectedTemplate;
    if (stageIdx === 2) return !!selectedABM && targetAccounts.length > 0;
    if (stageIdx === 3) return true;
    return true;
  }

  const advance = useCallback(async () => {
    if (stageIdx === 0) {
      // Create or update segment
      if (!workflowId) {
        const id = createWorkflow({ name: segmentName.trim(), conditions, logic, matchingCount: matchingLeads.length, savedAt: new Date().toISOString() });
        setWorkflowId(id);
        setCompletedStages(new Set([0]));
        setStageIdx(1);
      } else {
        completeStep(workflowId, "segment");
        setCompletedStages(prev => new Set([...prev, 0]));
        setStageIdx(1);
      }
    } else if (stageIdx === 1 && workflowId) {
      const tpl = NURTURE_TEMPLATES.find(t => t.id === selectedTemplate);
      updateNurtureSequence(workflowId, {
        templateId: selectedTemplate,
        templateName: tpl?.name ?? selectedTemplate,
        enrolledCount: matchingLeads.length,
        status: "active",
        createdAt: new Date().toISOString(),
      });
      completeStep(workflowId, "nurture");
      setCompletedStages(prev => new Set([...prev, 1]));
      setStageIdx(2);
    } else if (stageIdx === 2 && workflowId) {
      const tpl = ABM_TEMPLATES.find(t => t.id === selectedABM);
      updateABMSequence(workflowId, {
        templateId: selectedABM,
        templateName: tpl?.name ?? selectedABM,
        accountIds: targetAccounts,
        accountCount: targetAccounts.length,
        createdAt: new Date().toISOString(),
      });
      completeStep(workflowId, "abm");
      setCompletedStages(prev => new Set([...prev, 2]));
      setStageIdx(3);
    } else if (stageIdx === 3 && workflowId) {
      updateSalesHandoff(workflowId, {
        assignedTo,
        hotLeadsCount: hotLeads.length,
        notes,
        handoffDate,
      });
      completeStep(workflowId, "sales");
      setCompletedStages(prev => new Set([...prev, 3]));
      setStageIdx(4);
    }
  }, [stageIdx, workflowId, segmentName, conditions, logic, matchingLeads, selectedTemplate, selectedABM, targetAccounts, assignedTo, notes, handoffDate, hotLeads.length, createWorkflow, updateNurtureSequence, updateABMSequence, updateSalesHandoff, completeStep]);

  async function handleActivate() {
    if (!workflowId) return;
    setActivating(true);
    await new Promise(r => setTimeout(r, 1200));
    updateMonitor(workflowId, { startedAt: new Date().toISOString(), openRate: 0, clickRate: 0, conversions: 0, mqls: 0 });
    completeStep(workflowId, "monitor");
    setCompletedStages(prev => new Set([...prev, 4]));
    setActivating(false);
    setActivated(true);
    setTimeout(onClose, 2200);
  }

  const currentStage = STAGES[stageIdx];
  const isLastStage = stageIdx === STAGES.length - 1;
  const tplName = NURTURE_TEMPLATES.find(t => t.id === selectedTemplate)?.name ?? "";

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, display: "flex", fontFamily: "DM Sans, sans-serif" }}>
      {/* Backdrop */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" }} />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
        style={{ position: "relative", margin: "auto", display: "flex", width: "min(96vw, 1050px)", height: "min(96vh, 760px)", background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.35)" }}
      >
        {/* Sidebar */}
        <div style={{ width: 220, background: SIDEBAR_BG, display: "flex", flexDirection: "column", padding: "28px 0", flexShrink: 0 }}>
          <div style={{ padding: "0 20px 22px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>Lead Ops Workflow</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>Stage {stageIdx + 1} of {STAGES.length}</div>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "14px 0" }}>
            {STAGES.map((stage, i) => {
              const isDone = completedStages.has(i);
              const isActive = i === stageIdx;
              const StageIcon = stage.Icon;
              return (
                <button key={stage.key}
                  onClick={() => isDone && !isActive ? setStageIdx(i) : undefined}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", background: isActive ? "rgba(255,255,255,0.12)" : "transparent", border: "none", borderLeft: isActive ? "3px solid #fff" : "3px solid transparent", cursor: isDone && !isActive ? "pointer" : "default", transition: "all 0.15s" }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: isDone ? stage.color : isActive ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)", border: isActive ? "2px solid rgba(255,255,255,0.4)" : "none" }}>
                    {isDone ? <Check size={13} color="#fff" /> : <StageIcon size={13} color={isActive ? "#fff" : "rgba(255,255,255,0.4)"} />}
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive ? "#fff" : isDone ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.4)" }}>{stage.label}</div>
                    {isDone && <div style={{ fontSize: 10, color: stage.color }}>Done ✓</div>}
                    {isActive && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Active</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          {/* Header */}
          <div style={{ padding: "18px 24px", borderBottom: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: DARK_TEXT }}>{currentStage.label}</div>
              <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{NURTURE_STEPS.find(s => s.key === currentStage.key)?.sub ?? ""}</div>
            </div>
            <button onClick={onClose} style={{ background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 8, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <X size={15} color={MUTED} />
            </button>
          </div>

          {/* Body */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
            <AnimatePresence mode="wait">
              <motion.div key={stageIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }}>
                {stageIdx === 0 && (
                  <SegmentStage segmentName={segmentName} setSegmentName={setSegmentName} conditions={conditions} setConditions={setConditions} logic={logic} setLogic={setLogic} matchingLeads={matchingLeads} />
                )}
                {stageIdx === 1 && (
                  <NurtureStage selectedTemplate={selectedTemplate} setSelectedTemplate={setSelectedTemplate} enrolledCount={matchingLeads.length} sequenceEmails={sequenceEmails} setSequenceEmails={setSequenceEmails} />
                )}
                {stageIdx === 2 && (
                  <ABMStage selectedABM={selectedABM} setSelectedABM={setSelectedABM} targetAccounts={targetAccounts} setTargetAccounts={setTargetAccounts} />
                )}
                {stageIdx === 3 && (
                  <SalesStage assignedTo={assignedTo} setAssignedTo={setAssignedTo} notes={notes} setNotes={setNotes} handoffDate={handoffDate} setHandoffDate={setHandoffDate} hotLeads={hotLeads} />
                )}
                {stageIdx === 4 && (
                  <MonitorStage enrolledCount={matchingLeads.length} sequenceName={tplName} assignedTo={assignedTo} accountCount={targetAccounts.length} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div style={{ padding: "14px 24px", borderTop: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, background: CARD }}>
            <button onClick={() => stageIdx > 0 && setStageIdx(stageIdx - 1)} disabled={stageIdx === 0}
              style={{ padding: "9px 18px", borderRadius: 9, border: `1.5px solid ${BORDER}`, background: "transparent", fontSize: 13, fontWeight: 600, color: stageIdx === 0 ? BORDER : MUTED, cursor: stageIdx === 0 ? "not-allowed" : "pointer" }}>
              ← Back
            </button>

            {!isLastStage ? (
              <motion.button onClick={advance} disabled={!canAdvance()} whileHover={canAdvance() ? { scale: 1.03 } : {}} whileTap={canAdvance() ? { scale: 0.97 } : {}}
                style={{ padding: "9px 22px", borderRadius: 9, border: "none", background: canAdvance() ? currentStage.color : BORDER, color: "#fff", fontSize: 13, fontWeight: 700, cursor: canAdvance() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: 6 }}>
                {stageIdx === 0 ? (workflowId ? "Update Segment" : "Create Segment & Continue") : `Save & Continue`} <ChevronRight size={14} />
              </motion.button>
            ) : (
              activated ? (
                <span style={{ fontSize: 13, fontWeight: 700, color: GREEN, padding: "9px 18px", borderRadius: 9, background: `${GREEN}12`, border: `1px solid ${GREEN}30` }}>
                  ✓ Workflow Activated!
                </span>
              ) : (
                <motion.button onClick={handleActivate} disabled={activating} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  style={{ padding: "9px 22px", borderRadius: 9, border: "none", background: GREEN, color: "#fff", fontSize: 13, fontWeight: 700, cursor: activating ? "wait" : "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                  {activating ? <><Spinner /> Activating…</> : <><BarChart3 size={15} /> Activate Workflow</>}
                </motion.button>
              )
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
