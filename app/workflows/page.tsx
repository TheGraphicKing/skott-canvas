"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { WORKFLOWS_CHIPS } from "@/lib/demo-chips";
import { motion, AnimatePresence } from "framer-motion";
import {
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  Handle,
  Position,
  type Edge,
  type Node,
  type NodeProps,
  getBezierPath,
  type EdgeProps,
  BaseEdge,
  EdgeLabelRenderer,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Play, RotateCcw, Plus, ArrowLeft, Zap, Timer, Layers,
  GitBranch, Activity, Shield, Database, Sparkles,
  CheckCircle, Calendar, BarChart3, Globe, X,
  ChevronRight, ChevronDown, Clock, AlertTriangle, CheckCircle2,
  Loader2, Settings, Key, Terminal, Workflow, TrendingUp,
  Cpu, Filter, Search, RefreshCw, Dot, Users, Eye, FileText, DollarSign,
  Mail, Share2, Bell, Save, LayoutTemplate, MonitorPlay, History, Send,
} from "lucide-react";
import { useRepurposeStore } from "@/lib/repurpose-store";
import { RepurposeInputDrawer } from "@/components/repurpose/RepurposeInputDrawer";
import { RepurposeOutputBundle } from "@/components/repurpose/RepurposeOutputBundle";
import { useContentCompoundingStore } from "@/lib/content-compounding-store";
import {
  SAVED_WORKFLOWS,
  TREND_RADAR_NODES,
  TREND_RADAR_EDGES,
  MOCK_EXECUTION_LOGS,
  SAMPLE_TREND_PAYLOAD,
  SEO_CONTENT_FACTORY_NODES,
  SEO_CONTENT_FACTORY_EDGES,
  SEO_MOCK_EXECUTION_LOGS,
  LEAD_NURTURE_NODES,
  LEAD_NURTURE_EDGES,
  LEAD_NURTURE_MOCK_LOGS,
  CONTENT_ATOMIZATION_NODES,
  CONTENT_ATOMIZATION_EDGES,
  CONTENT_ATOMIZATION_MOCK_LOGS,
  PAID_MEDIA_RESCUE_NODES,
  PAID_MEDIA_RESCUE_EDGES,
  PAID_MEDIA_RESCUE_MOCK_LOGS,
  WEBSITE_CONVERSION_NODES,
  WEBSITE_CONVERSION_EDGES,
  WEBSITE_CONVERSION_MOCK_LOGS,
  EVENT_PLANNING_NODES,
  EVENT_PLANNING_EDGES,
  EVENT_PLANNING_MOCK_LOGS,
  CREATIVE_PIPELINE_NODES,
  CREATIVE_PIPELINE_EDGES,
  CREATIVE_PIPELINE_MOCK_LOGS,
  BRAND_REPUTATION_NODES,
  BRAND_REPUTATION_EDGES,
  BRAND_REPUTATION_MOCK_LOGS,
  SALES_ENABLEMENT_NODES,
  SALES_ENABLEMENT_EDGES,
  SALES_ENABLEMENT_MOCK_LOGS,
  BUDGET_INTELLIGENCE_NODES,
  BUDGET_INTELLIGENCE_EDGES,
  BUDGET_INTELLIGENCE_MOCK_LOGS,
  type WorkflowNodeDef,
  type NodeInput,
} from "@/data/trend-radar-workflow";

// ─── App theme tokens (warm beige — matches globals.css) ──────
const T = {
  bg:          "hsl(36,33%,94%)",
  panel:       "hsl(36,30%,97%)",
  card:        "hsl(36,30%,98%)",
  border:      "hsl(30,15%,85%)",
  borderBright:"hsl(30,15%,78%)",
  text:        "hsl(25,40%,18%)",
  textMuted:   "hsl(25,20%,45%)",
  textDim:     "hsl(25,20%,35%)",
  primary:     "hsl(25,62%,25%)",
};

// ─── Icon map ─────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ComponentType<{ size?: number; color?: string; className?: string }>> = {
  Globe, Timer, Layers, GitBranch, Activity, Shield, Database,
  MessageSquare: Settings, Sparkles, CheckCircle, Calendar, BarChart3,
  Zap, Filter, Cpu, TrendingUp, Search, Users, Eye, FileText,
  AlertTriangle,
};

// ─── Status colors ─────────────────────────────────────────────
const STATUS_COLOR: Record<string, string> = {
  idle:    "#475569",
  running: "#f59e0b",
  success: "#22c55e",
  failed:  "#ef4444",
  paused:  "#8b5cf6",
  pending: "#334155",
  warning: "#f59e0b",
};

// ─── Glow animated edge ───────────────────────────────────────
function GlowEdge({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data, selected, markerEnd,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  const color = (data as Record<string, unknown>)?.color as string ?? "#6366f1";
  const label = (data as Record<string, unknown>)?.label as string ?? "";

  return (
    <>
      <path d={edgePath} fill="none" strokeWidth={8} stroke={color} strokeOpacity={0.1} strokeLinecap="round" />
      <BaseEdge id={id} path={edgePath} markerEnd={markerEnd}
        style={{ stroke: color, strokeWidth: selected ? 2.5 : 2, strokeOpacity: 0.85, filter: `drop-shadow(0 0 3px ${color}40)` }}
      />
      <circle r={3} fill={color} filter={`drop-shadow(0 0 5px ${color})`}>
        <animateMotion dur="2.2s" repeatCount="indefinite" path={edgePath} />
      </circle>
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%,-50%) translate(${labelX}px,${labelY}px)`,
              fontSize: 9, fontWeight: 700, color,
              background: T.panel, padding: "2px 7px", borderRadius: 99,
              border: `1px solid ${color}40`, letterSpacing: "0.04em",
              pointerEvents: "none",
            }}
            className="nodrag nopan"
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

// ─── Trend Radar node component ───────────────────────────────
function TrendRadarNode({ data, selected }: NodeProps) {
  const d = data as unknown as WorkflowNodeDef & { execStatus?: string };
  const Icon = ICON_MAP[d.icon] ?? Zap;
  const execStatus = d.execStatus ?? "idle";
  const statusColor = STATUS_COLOR[execStatus] ?? STATUS_COLOR.idle;
  const isRunning = execStatus === "running";

  return (
    <div style={{
      minWidth: 200, maxWidth: 222,
      background: T.card,
      border: `1.5px solid ${selected ? d.color : T.border}`,
      borderRadius: 14,
      padding: "12px 14px 10px",
      boxShadow: selected
        ? `0 0 0 2px ${d.color}30, 0 8px 24px rgba(0,0,0,0.12), 0 0 16px ${d.color}18`
        : "0 2px 12px rgba(0,0,0,0.08)",
      cursor: "pointer",
      position: "relative",
      transition: "box-shadow 0.2s, border-color 0.2s",
    }}>
      {/* Category badge */}
      <div style={{
        position: "absolute", top: -10, left: 12,
        fontSize: 8, fontWeight: 800, letterSpacing: "0.1em",
        color: d.color, background: T.panel,
        padding: "2px 8px", borderRadius: 99,
        border: `1px solid ${d.color}40`,
      }}>
        {d.category}
      </div>

      {/* Status indicator */}
      <div style={{
        position: "absolute", top: 10, right: 10,
        width: 7, height: 7, borderRadius: "50%",
        background: statusColor, boxShadow: `0 0 7px ${statusColor}`,
      }}>
        {isRunning && (
          <div style={{
            position: "absolute", inset: -3,
            border: `1.5px solid ${statusColor}`,
            borderRadius: "50%",
            animation: "nodePing 1.2s ease-out infinite",
          }} />
        )}
      </div>

      {/* Icon + label */}
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 8 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 9,
          background: `${d.color}18`, border: `1px solid ${d.color}30`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Icon size={14} color={d.color} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: T.text, lineHeight: 1.3 }}>{d.label}</div>
          <div style={{ fontSize: 9.5, color: T.textMuted, lineHeight: 1.3, marginTop: 1 }}>{d.subLabel}</div>
        </div>
      </div>

      {/* Output chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {(d.outputs ?? []).slice(0, 3).map((out: string) => (
          <span key={out} style={{
            fontSize: 8, color: d.color, background: `${d.color}15`,
            padding: "2px 6px", borderRadius: 4, fontWeight: 600,
          }}>
            {out.replace(/_/g, " ")}
          </span>
        ))}
        {(d.outputs ?? []).length > 3 && (
          <span style={{ fontSize: 8, color: T.textMuted }}> +{(d.outputs ?? []).length - 3}</span>
        )}
      </div>

      <Handle type="target" position={Position.Left}
        style={{ width: 10, height: 10, background: "#fff", border: `2px solid ${d.color}`, left: -5 }}
      />
      <Handle type="source" position={Position.Right}
        style={{ width: 10, height: 10, background: d.color, border: `2px solid #fff`, right: -5, boxShadow: `0 0 6px ${d.color}60` }}
      />
    </div>
  );
}

const NODE_TYPES = { trendNode: TrendRadarNode };
const EDGE_TYPES = { glowEdge: GlowEdge };

function buildRFNodes(defs: WorkflowNodeDef[], execStatuses: Record<string, string> = {}): Node[] {
  return defs.map(def => ({
    id: def.id,
    type: "trendNode",
    position: def.position,
    data: { ...def, execStatus: execStatuses[def.id] ?? "idle" },
    draggable: true,
    selectable: true,
  }));
}

function buildRFEdges(edgeDefs: typeof TREND_RADAR_EDGES, nodeColors: Record<string, string>): Edge[] {
  return edgeDefs.map(e => ({
    id: e.id,
    source: e.source,
    target: e.target,
    type: "glowEdge",
    data: { label: e.label, color: nodeColors[e.source] ?? "#6366f1", animated: true },
  }));
}

function ConfigSidebar({ node, onClose, execStatus }: { node: WorkflowNodeDef; onClose: () => void; execStatus: string }) {
  const [activeTab, setActiveTab] = useState<"inputs" | "outputs" | "logs">("inputs");
  const Icon = ICON_MAP[node.icon] ?? Zap;
  const statusColor = STATUS_COLOR[execStatus] ?? STATUS_COLOR.idle;
  const execLog = MOCK_EXECUTION_LOGS.find(l => l.node === node.label);
  const [inputValues, setInputValues] = useState<Record<string, unknown>>(() => {
    const v: Record<string, unknown> = {};
    node.inputs.forEach(i => { v[i.key] = i.defaultValue ?? ""; });
    return v;
  });

  const inputBase: React.CSSProperties = {
    width: "100%", padding: "7px 10px",
    background: "#fff", border: `1px solid ${T.border}`,
    borderRadius: 7, fontSize: 11, color: T.text,
    outline: "none", fontFamily: "inherit",
    boxSizing: "border-box",
  };

  function renderInput(inp: NodeInput) {
    const val = inputValues[inp.key];

    if (inp.type === "toggle") {
      const boolVal = Boolean(val);
      return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 11, color: T.textDim }}>{inp.label}</div>
            {inp.description && <div style={{ fontSize: 9, color: T.textMuted, marginTop: 1 }}>{inp.description}</div>}
          </div>
          <button onClick={() => setInputValues(p => ({ ...p, [inp.key]: !boolVal }))}
            style={{ width: 36, height: 20, borderRadius: 10, background: boolVal ? node.color : T.border, border: "none", cursor: "pointer", position: "relative", flexShrink: 0, transition: "background 0.2s" }}>
            <div style={{ position: "absolute", top: 2, left: boolVal ? 18 : 2, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
          </button>
        </div>
      );
    }

    const label = (
      <label style={{ fontSize: 10, color: T.textMuted, display: "block", marginBottom: 4 }}>
        {inp.label}{inp.required && <span style={{ color: "#ef4444", marginLeft: 3 }}>*</span>}
      </label>
    );

    if (inp.type === "select") return (
      <div>{label}
        <select value={String(val)} onChange={e => setInputValues(p => ({ ...p, [inp.key]: e.target.value }))} style={{ ...inputBase, cursor: "pointer" }}>
          {inp.options?.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );

    if (inp.type === "textarea" || inp.type === "list") return (
      <div>{label}
        <textarea value={Array.isArray(val) ? (val as string[]).join("\n") : String(val)} onChange={e => setInputValues(p => ({ ...p, [inp.key]: e.target.value }))}
          rows={3} placeholder={inp.placeholder} style={{ ...inputBase, resize: "vertical" }} />
      </div>
    );

    if (inp.type === "credential") return (
      <div>{label}
        <div style={{ position: "relative" }}>
          <Key size={10} color={T.textMuted} style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)" }} />
          <input type="password" placeholder="••••••••••" style={{ ...inputBase, paddingLeft: 26 }} />
        </div>
      </div>
    );

    if (inp.type === "cron") return (
      <div>{label}
        <input value={String(val)} onChange={e => setInputValues(p => ({ ...p, [inp.key]: e.target.value }))}
          style={{ ...inputBase, fontFamily: "monospace" }} placeholder="0 */4 * * *" />
        <div style={{ fontSize: 9, color: T.textMuted, marginTop: 3 }}>Cron expression</div>
      </div>
    );

    if (inp.type === "number") return (
      <div>{label}
        <input type="number" value={Number(val)} onChange={e => setInputValues(p => ({ ...p, [inp.key]: e.target.value }))} style={inputBase} />
      </div>
    );

    return (
      <div>{label}
        <input value={String(val)} onChange={e => setInputValues(p => ({ ...p, [inp.key]: e.target.value }))}
          placeholder={inp.placeholder} style={inputBase} />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ x: 360, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      exit={{ x: 360, opacity: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 38 }}
      style={{
        position: "absolute", top: 0, right: 0, bottom: 0,
        width: 340, background: T.panel, borderLeft: `1px solid ${T.border}`,
        display: "flex", flexDirection: "column", zIndex: 10,
      }}
    >
      {/* Header */}
      <div style={{ padding: "14px 16px 12px", borderBottom: `1px solid ${T.border}`, background: T.card }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: `${node.color}15`, border: `1px solid ${node.color}25`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={15} color={node.color} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{node.label}</div>
              <div style={{ fontSize: 10, color: T.textMuted }}>{node.category}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: T.textMuted, padding: 4 }}><X size={14} /></button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 8, background: `${statusColor}10`, border: `1px solid ${statusColor}25`, marginBottom: 10 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor, flexShrink: 0 }} />
          <span style={{ fontSize: 10, fontWeight: 600, color: statusColor, textTransform: "capitalize", flex: 1 }}>
            {execStatus === "idle" ? "Not yet run" : execStatus}
          </span>
          {execLog && <span style={{ fontSize: 9, color: T.textMuted }}>{execLog.time}</span>}
        </div>

        <p style={{ fontSize: 10.5, color: T.textDim, lineHeight: 1.6, margin: 0 }}>{node.description}</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${T.border}`, background: T.card }}>
        {(["inputs", "outputs", "logs"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            flex: 1, padding: "9px 0", fontSize: 11, fontWeight: 600,
            color: activeTab === tab ? node.color : T.textMuted,
            background: "none", border: "none", cursor: "pointer",
            borderBottom: `2px solid ${activeTab === tab ? node.color : "transparent"}`,
            textTransform: "capitalize", transition: "color 0.15s",
          }}>
            {tab === "inputs" ? `Inputs (${node.inputs.length})` : tab}
          </button>
        ))}
      </div>

      {/* Tab body */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px" }}>
        {activeTab === "inputs" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {node.inputs.map(inp => (
              <div key={inp.key}>
                {renderInput(inp)}
                {inp.description && inp.type !== "toggle" && (
                  <div style={{ fontSize: 9, color: T.textMuted, marginTop: 3, lineHeight: 1.5 }}>{inp.description}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === "outputs" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 10, color: T.textMuted, marginBottom: 4 }}>Outputs passed to the next node:</div>
            {node.outputs.map(out => (
              <div key={out} style={{ padding: "8px 12px", background: "hsl(36,30%,95%)", borderRadius: 8, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: node.color, flexShrink: 0 }} />
                <code style={{ fontSize: 11, color: node.color, fontFamily: "monospace" }}>{out}</code>
              </div>
            ))}
            {node.id === "trend-sources" && (
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 10, color: T.textMuted, fontWeight: 600, marginBottom: 6 }}>Sample payload</div>
                <pre style={{ fontSize: 9, color: T.textMuted, background: "hsl(36,30%,95%)", border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", overflowX: "auto", lineHeight: 1.6, fontFamily: "monospace", margin: 0 }}>
                  {JSON.stringify(SAMPLE_TREND_PAYLOAD, null, 2).slice(0, 500) + "\n..."}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === "logs" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {execLog ? (
              <>
                <div style={{ padding: "10px 12px", background: `${STATUS_COLOR[execLog.status] ?? T.border}10`, border: `1px solid ${STATUS_COLOR[execLog.status] ?? T.border}25`, borderRadius: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    {execLog.status === "success" && <CheckCircle2 size={11} color="#22c55e" />}
                    {execLog.status === "warning" && <AlertTriangle size={11} color="#f59e0b" />}
                    {execLog.status === "running" && <Loader2 size={11} color="#f59e0b" className="animate-spin" />}
                    <span style={{ fontSize: 10, fontWeight: 600, color: STATUS_COLOR[execLog.status] ?? T.textMuted, textTransform: "capitalize" }}>{execLog.status}</span>
                    <span style={{ fontSize: 9, color: T.textMuted, marginLeft: "auto" }}>{execLog.time}</span>
                  </div>
                  <div style={{ fontSize: 10.5, color: T.textDim, lineHeight: 1.5 }}>{execLog.message}</div>
                </div>
                <div style={{ padding: "10px 12px", background: "hsl(36,30%,95%)", border: `1px solid ${T.border}`, borderRadius: 8, fontFamily: "monospace", fontSize: 9.5, color: T.textMuted, lineHeight: 1.8 }}>
                  <div style={{ color: "#22c55e" }}>[{execLog.time}] ✓ Node initialized</div>
                  <div>[{execLog.time}] → Processing {node.inputs.length} parameters</div>
                  <div style={{ color: STATUS_COLOR[execLog.status] ?? T.textMuted }}>
                    [{execLog.time}] {execLog.status === "success" ? "✓" : "⚠"} {execLog.message}
                  </div>
                  <div>[{execLog.time}] → Output: {node.outputs.slice(0, 2).join(", ")}</div>
                </div>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 0", color: T.textMuted }}>
                <Terminal size={24} style={{ margin: "0 auto 8px", opacity: 0.3 }} />
                <div style={{ fontSize: 12 }}>No logs yet</div>
                <div style={{ fontSize: 10, marginTop: 4, opacity: 0.6 }}>Run the workflow to see execution logs</div>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ padding: "12px 16px", borderTop: `1px solid ${T.border}`, display: "flex", gap: 8 }}>
        <button style={{ flex: 1, padding: "8px", background: `${node.color}15`, border: `1px solid ${node.color}28`, borderRadius: 8, fontSize: 11, fontWeight: 600, color: node.color, cursor: "pointer" }}>
          Save Config
        </button>
        <button style={{ width: 36, background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.textMuted }}>
          <RefreshCw size={12} />
        </button>
      </div>
    </motion.div>
  );
}


const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";
const DARK_TEXT = "#3a1f0e";
const PURPLE    = "hsl(280,45%,40%)";

const BUILDER_NODE_TYPES: Record<string, { color: string; label: string }> = {
  trigger:    { color: GREEN,   label: "Trigger"   },
  agent:      { color: PRIMARY, label: "Agent"     },
  action:     { color: BLUE,    label: "Action"    },
  condition:  { color: AMBER,   label: "Logic"     },
  delay:      { color: MUTED,   label: "Logic"     },
  monitoring: { color: PURPLE,  label: "Monitor"   },
};

const PALETTE_SECTIONS = [
  { title: "TRIGGERS", color: GREEN, items: [
    { id: "signal-trigger",   label: "Signal Trigger",   type: "trigger",    icon: Zap        },
    { id: "schedule-trigger", label: "Schedule Trigger", type: "trigger",    icon: Clock      },
    { id: "webhook-trigger",  label: "Webhook Trigger",  type: "trigger",    icon: Globe      },
  ]},
  { title: "AGENTS", color: PRIMARY, items: [
    { id: "content-agent",    label: "Content Agent",    type: "agent",      icon: FileText   },
    { id: "seo-agent",        label: "SEO Agent",        type: "agent",      icon: Activity   },
    { id: "email-agent",      label: "Email Agent",      type: "agent",      icon: Mail       },
    { id: "social-agent",     label: "Social Agent",     type: "agent",      icon: Share2     },
    { id: "budget-agent",     label: "Budget Agent",     type: "agent",      icon: DollarSign },
  ]},
  { title: "ACTIONS", color: BLUE, items: [
    { id: "publish-action",   label: "Publish Action",   type: "action",     icon: CheckCircle },
    { id: "crm-update",       label: "CRM Update",       type: "action",     icon: Database   },
    { id: "slack-notify",     label: "Slack Notify",     type: "action",     icon: Bell       },
    { id: "email-send",       label: "Send Email",       type: "action",     icon: Mail       },
  ]},
  { title: "LOGIC", color: AMBER, items: [
    { id: "if-condition",     label: "If / Else",        type: "condition",  icon: GitBranch  },
    { id: "delay-node",       label: "Delay",            type: "delay",      icon: Timer      },
    { id: "merge-node",       label: "Merge",            type: "condition",  icon: Layers     },
  ]},
  { title: "MONITORING", color: PURPLE, items: [
    { id: "compliance-check", label: "Compliance",       type: "monitoring", icon: Shield     },
    { id: "analytics-node",   label: "Analytics",        type: "monitoring", icon: BarChart3  },
  ]},
];

interface FlowNode {
  id: string; label: string; type: string;
  x: number; y: number; connected: string[];
}

const STARTER_NODES: FlowNode[] = [
  { id: "n1", label: "Signal Trigger", type: "trigger", x: 60,  y: 160, connected: ["n2"] },
  { id: "n2", label: "Content Agent",  type: "agent",   x: 260, y: 160, connected: ["n3"] },
  { id: "n3", label: "SEO Agent",      type: "agent",   x: 460, y: 160, connected: ["n4"] },
  { id: "n4", label: "Publish Action", type: "action",  x: 660, y: 160, connected: []     },
];

export const TEMPLATES = [
  { id: 1, name: "Blog-to-Social Syndication",  category: "Content",  trigger: "New Blog Post",      steps: ["SEO Agent", "Social Agent", "Publish to 4 channels"] },
  { id: 2, name: "Lead Scoring Automation",      category: "Lead Gen", trigger: "Form Fill",          steps: ["CRM Update", "Score Agent", "Slack Alert"] },
  { id: 3, name: "Weekly Performance Report",   category: "Analytics",trigger: "Schedule (Mon 9AM)", steps: ["Data Agent", "Report Agent", "Email Board"] },
  { id: 4, name: "Competitive Intel Monitor",   category: "Analytics",trigger: "Signal Trigger",     steps: ["Intel Agent", "Slack Alert", "Archive"] },
  { id: 5, name: "Email Nurture Sequence",       category: "Email",    trigger: "Lead Created",       steps: ["Segment Agent", "Email Agent (5-step)", "Log"] },
  { id: 6, name: "Social Listening & Response", category: "Social",   trigger: "Mention Detected",   steps: ["Sentiment Agent", "Reply Agent", "Log"] },
  { id: 7, name: "Content Performance Review",  category: "Content",  trigger: "Schedule (Weekly)",  steps: ["Analytics Agent", "Content Agent", "Recommendation Report"] },
  { id: 8, name: "Budget Reallocation Alert",   category: "Analytics",trigger: "Budget Threshold",   steps: ["Finance Alert", "Threshold Check", "CMO Approval"] },
];

const CAT_COLORS: Record<string, string> = {
  Content: BLUE, "Lead Gen": GREEN, Analytics: AMBER, Email: PRIMARY, Social: PURPLE,
};

const ACTIVE_INIT = [
  { id: 1, name: "Blog Syndication Agent", status: "Active",    lastRun: "2 min ago",    runsToday: 12,  rate: 98.3 },
  { id: 2, name: "Lead Scoring Pipeline",  status: "Active",    lastRun: "8 min ago",    runsToday: 47,  rate: 99.1 },
  { id: 3, name: "Weekly Board Report",    status: "Scheduled", lastRun: "Tomorrow 9AM", runsToday: 0,   rate: 100  },
  { id: 4, name: "Competitive Monitor",    status: "Active",    lastRun: "34 sec ago",   runsToday: 203, rate: 97.6 },
  { id: 5, name: "Email Nurture Flow",     status: "Paused",    lastRun: "2 hours ago",  runsToday: 0,   rate: 95.2 },
];

const EXEC = [
  { id: 1,  wf: "Blog Syndication Agent", time: "14:32:10", dur: "8s",  ok: true  },
  { id: 2,  wf: "Lead Scoring Pipeline",  time: "14:28:44", dur: "12s", ok: true  },
  { id: 3,  wf: "Competitive Monitor",    time: "14:25:01", dur: "5s",  ok: true  },
  { id: 4,  wf: "Blog Syndication Agent", time: "14:20:15", dur: "9s",  ok: true  },
  { id: 5,  wf: "Lead Scoring Pipeline",  time: "14:17:33", dur: "N/A", ok: false, error: "CRM timeout" },
  { id: 6,  wf: "Email Nurture Flow",     time: "12:00:01", dur: "21s", ok: true  },
  { id: 7,  wf: "Competitive Monitor",    time: "11:55:10", dur: "6s",  ok: true  },
  { id: 8,  wf: "Blog Syndication Agent", time: "11:50:44", dur: "7s",  ok: true  },
  { id: 9,  wf: "Lead Scoring Pipeline",  time: "11:45:22", dur: "13s", ok: true  },
  { id: 10, wf: "Weekly Board Report",    time: "09:00:00", dur: "44s", ok: true  },
];

const LOGS: Record<number, string[]> = {
  5: [
    "14:17:33  [INFO]   Workflow started: Lead Scoring Pipeline",
    "14:17:34  [INFO]   Trigger received: Form submission #4821",
    "14:17:36  [WARN]   CRM connection attempt 1/3 failed (timeout)",
    "14:17:45  [ERROR]  CRM connection failed after 3 retries — workflow aborted",
  ],
};
const DEFAULT_LOGS = [
  "Workflow started successfully",
  "Trigger fired — processing input",
  "Agent completed task in under 10s",
  "Output published — workflow complete",
];


function BuilderTab({ showToast }: { showToast: (m: string) => void }) {
  const [nodes, setNodes] = useState<FlowNode[]>(STARTER_NODES);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [runPct, setRunPct] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addNode = (item: { id: string; label: string; type: string }) => {
    const newNode: FlowNode = {
      id: `n${Date.now()}`, label: item.label, type: item.type,
      x: 60 + Math.random() * 400, y: 80 + Math.random() * 200, connected: [],
    };
    setNodes(p => [...p, newNode]);
  };

  const handleRun = () => {
    setRunning(true); setRunPct(0);
    intervalRef.current = setInterval(() => {
      setRunPct(p => {
        if (p >= 100) { clearInterval(intervalRef.current!); setRunning(false); showToast("Workflow executed successfully!"); return 0; }
        return p + 5;
      });
    }, 80);
  };

  return (
    <div className="flex gap-4" style={{ height: "calc(100vh - 200px)" }}>
      <div className="w-52 shrink-0 overflow-y-auto rounded-xl flex flex-col gap-3 p-3"
        style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        {PALETTE_SECTIONS.map(sec => (
          <div key={sec.title}>
            <p className="text-[9px] font-bold tracking-widest mb-1.5 px-1" style={{ color: sec.color }}>{sec.title}</p>
            {sec.items.map(item => {
              const Icon = item.icon;
              return (
                <button key={item.id} onClick={() => addNode(item)}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg mb-1 text-left"
                  style={{ background: "rgba(255,255,255,0.5)", border: `1px solid ${BORDER}` }}>
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: BUILDER_NODE_TYPES[item.type].color }} />
                  <Icon size={12} style={{ color: MUTED }} />
                  <span className="text-xs" style={{ color: DARK_TEXT }}>{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: MUTED }}>Untitled Workflow</span>
            <span className="text-[10px] px-2 py-0.5 rounded" style={{ background: `${PRIMARY}15`, color: PRIMARY }}>Draft</span>
          </div>
          <div className="flex items-center gap-2">
            {running && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: `${GREEN}15` }}>
                <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: BORDER }}>
                  <div className="h-full rounded-full" style={{ width: `${runPct}%`, background: GREEN }} />
                </div>
                <span className="text-xs font-medium" style={{ color: GREEN }}>{runPct}%</span>
              </div>
            )}
            <button onClick={() => showToast("Workflow saved!")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ background: "rgba(255,255,255,0.6)", border: `1px solid ${BORDER}`, color: DARK_TEXT }}>
              <Save size={13} /> Save
            </button>
            <button onClick={handleRun} disabled={running}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ background: running ? BORDER : GREEN, color: "#fff", border: "none", opacity: running ? 0.7 : 1 }}>
              <Play size={13} /> {running ? "Running…" : "Run"}
            </button>
          </div>
        </div>
        <div className="flex-1 relative rounded-xl overflow-hidden"
          style={{ background: "repeating-linear-gradient(0deg,transparent,transparent 23px,rgba(103,63,27,0.04) 24px),repeating-linear-gradient(90deg,transparent,transparent 23px,rgba(103,63,27,0.04) 24px)", border: `1px solid ${BORDER}` }}>
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {nodes.map(n => n.connected.map(tid => {
              const target = nodes.find(x => x.id === tid);
              if (!target) return null;
              const x1 = n.x + 100, y1 = n.y + 20, x2 = target.x, y2 = target.y + 20;
              return <path key={`${n.id}-${tid}`} d={`M ${x1} ${y1} C ${x1+60} ${y1}, ${x2-60} ${y2}, ${x2} ${y2}`} fill="none" stroke={BORDER} strokeWidth={2} />;
            }))}
          </svg>
          {nodes.map(node => {
            const cfg = BUILDER_NODE_TYPES[node.type];
            const isSel = selectedNode === node.id;
            return (
              <motion.div key={node.id} drag dragMomentum={false}
                onDragEnd={(_, info) => setNodes(p => p.map(n => n.id === node.id ? { ...n, x: Math.max(0, n.x + info.offset.x), y: Math.max(0, n.y + info.offset.y) } : n))}
                onClick={() => setSelectedNode(isSel ? null : node.id)}
                className="absolute cursor-grab active:cursor-grabbing select-none"
                style={{ left: node.x, top: node.y }}
                initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 shadow-sm"
                  style={{ background: isSel ? cfg.color : CARD, color: isSel ? "#fff" : DARK_TEXT, border: `2px solid ${isSel ? cfg.color : BORDER}`, minWidth: 100 }}>
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: isSel ? "rgba(255,255,255,0.7)" : cfg.color }} />
                  {node.label}
                </div>
              </motion.div>
            );
          })}
          <button onClick={() => { setNodes(STARTER_NODES); setSelectedNode(null); }}
            className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs"
            style={{ background: "rgba(255,255,255,0.8)", border: `1px solid ${BORDER}`, color: MUTED }}>
            <RotateCcw size={11} /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Bottom execution panel (generic) ─────────────────────────
function ExecutionPanelGeneric({ workflowStatus, execStatuses, workflowNodes, executionLogs, onClose, expanded, onToggleExpand }: {
  workflowStatus: string; execStatuses: Record<string, string>;
  workflowNodes: WorkflowNodeDef[];
  executionLogs: typeof MOCK_EXECUTION_LOGS;
  onClose: () => void; expanded: boolean; onToggleExpand: () => void;
}) {
  const statusColor = STATUS_COLOR[workflowStatus] ?? STATUS_COLOR.idle;
  const completedCount = Object.values(execStatuses).filter(s => s === "success").length;
  const failedCount    = Object.values(execStatuses).filter(s => s === "failed").length;
  const runningNode    = workflowNodes.find(n => execStatuses[n.id] === "running");

  return (
    <motion.div
      initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 340, damping: 36 }}
      style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        background: T.panel, borderTop: `1px solid ${T.border}`,
        zIndex: 9, height: expanded ? 280 : 44,
        transition: "height 0.3s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <div onClick={onToggleExpand} style={{ height: 44, display: "flex", alignItems: "center", padding: "0 16px", gap: 10, cursor: "pointer", borderBottom: expanded ? `1px solid ${T.border}` : "none" }}>
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: statusColor, boxShadow: `0 0 6px ${statusColor}` }} />
        <span style={{ fontSize: 11, fontWeight: 700, color: T.text, flex: 1 }}>
          Execution Console
          <span style={{ fontWeight: 400, color: T.textMuted, marginLeft: 8 }}>
            {workflowStatus === "running" && runningNode ? `Running: ${runningNode.label}` :
             workflowStatus === "success" ? `Completed — ${completedCount} nodes ✓` :
             workflowStatus === "failed"  ? `Failed — ${failedCount} errors` : "Ready"}
          </span>
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          {completedCount > 0 && <span style={{ fontSize: 9, fontWeight: 700, color: "#22c55e", background: "#22c55e15", padding: "2px 8px", borderRadius: 99 }}>{completedCount} DONE</span>}
          {failedCount > 0    && <span style={{ fontSize: 9, fontWeight: 700, color: "#ef4444", background: "#ef444415", padding: "2px 8px", borderRadius: 99 }}>{failedCount} FAILED</span>}
          {workflowStatus === "running" && <span style={{ fontSize: 9, fontWeight: 700, color: "#f59e0b", background: "#f59e0b15", padding: "2px 8px", borderRadius: 99, display: "flex", alignItems: "center", gap: 4 }}><Loader2 size={8} className="rf-spin" /> RUNNING</span>}
        </div>
        <button onClick={e => { e.stopPropagation(); onClose(); }} style={{ background: "none", border: "none", cursor: "pointer", color: T.textMuted }}><X size={12} /></button>
        <ChevronDown size={12} color={T.textMuted} style={{ transform: expanded ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.3s" }} />
      </div>

      {expanded && (
        <div style={{ height: 236, overflowY: "auto", padding: "8px 16px", display: "flex", flexDirection: "column", gap: 0 }}>
          {executionLogs.map((log, i) => {
            const nodeId = workflowNodes.find(n => n.label === log.node)?.id ?? "";
            const st = execStatuses[nodeId] ?? "pending";
            const c  = STATUS_COLOR[st] ?? STATUS_COLOR.pending;
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                style={{ display: "flex", alignItems: "flex-start", gap: 8, fontFamily: "monospace", fontSize: 10.5, padding: "5px 0", borderBottom: i < MOCK_EXECUTION_LOGS.length - 1 ? `1px solid ${T.border}30` : "none" }}>
                <span style={{ color: T.textMuted, flexShrink: 0, width: 56 }}>{log.time}</span>
                {st === "success" && <CheckCircle2 size={10} color="#22c55e" style={{ flexShrink: 0, marginTop: 1 }} />}
                {st === "warning" && <AlertTriangle size={10} color="#f59e0b" style={{ flexShrink: 0, marginTop: 1 }} />}
                {st === "running" && <Loader2 size={10} color="#f59e0b" className="rf-spin" style={{ flexShrink: 0, marginTop: 1 }} />}
                {(st === "pending" || st === "idle") && <Dot size={10} color={T.textMuted} style={{ flexShrink: 0, marginTop: 1 }} />}
                <span style={{ color: c, fontWeight: 600, flexShrink: 0, minWidth: 54, fontSize: 9, textTransform: "uppercase", marginTop: 1 }}>[{st}]</span>
                <span style={{ color: T.textDim, flex: 1 }}>
                  <span style={{ color: T.text, fontWeight: 600 }}>{log.node}: </span>{log.message}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

// ─── Lookup table: workflow id → nodes/edges/logs/meta ────────
const WORKFLOW_REGISTRY: Record<string, {
  nodes: WorkflowNodeDef[];
  edges: typeof TREND_RADAR_EDGES;
  logs: typeof MOCK_EXECUTION_LOGS;
  accentColor: string;
  iconEl: React.ReactNode;
  subtitle: string;
}> = {
  "trend-radar": {
    nodes:       TREND_RADAR_NODES,
    edges:       TREND_RADAR_EDGES,
    logs:        MOCK_EXECUTION_LOGS,
    accentColor: "#6366f1",
    iconEl:      <TrendingUp size={13} color="#6366f1" />,
    subtitle:    "12 nodes · Social Intelligence",
  },
  "seo-content-factory": {
    nodes:       SEO_CONTENT_FACTORY_NODES,
    edges:       SEO_CONTENT_FACTORY_EDGES,
    logs:        SEO_MOCK_EXECUTION_LOGS,
    accentColor: "#10b981",
    iconEl:      <Search size={13} color="#10b981" />,
    subtitle:    "11 nodes · SEO · Content",
  },
  "lead-nurture": {
    nodes:       LEAD_NURTURE_NODES,
    edges:       LEAD_NURTURE_EDGES,
    logs:        LEAD_NURTURE_MOCK_LOGS,
    accentColor: "#6366f1",
    iconEl:      <Users size={13} color="#6366f1" />,
    subtitle:    "12 nodes · Lead Ops · Email · CRM",
  },
  "content-atomization": {
    nodes:       CONTENT_ATOMIZATION_NODES,
    edges:       CONTENT_ATOMIZATION_EDGES,
    logs:        CONTENT_ATOMIZATION_MOCK_LOGS,
    accentColor: "#f97316",
    iconEl:      <FileText size={13} color="#f97316" />,
    subtitle:    "12 nodes · Content Ops · Social · Email",
  },
  "paid-media-rescue": {
    nodes:       PAID_MEDIA_RESCUE_NODES,
    edges:       PAID_MEDIA_RESCUE_EDGES,
    logs:        PAID_MEDIA_RESCUE_MOCK_LOGS,
    accentColor: "#ef4444",
    iconEl:      <AlertTriangle size={13} color="#ef4444" />,
    subtitle:    "12 nodes · Paid Media · Performance",
  },
  "website-conversion": {
    nodes:       WEBSITE_CONVERSION_NODES,
    edges:       WEBSITE_CONVERSION_EDGES,
    logs:        WEBSITE_CONVERSION_MOCK_LOGS,
    accentColor: "#0ea5e9",
    iconEl:      <Globe size={13} color="#0ea5e9" />,
    subtitle:    "12 nodes · Website Ops · SEO · Analytics",
  },
  "event-planning": {
    nodes:       EVENT_PLANNING_NODES,
    edges:       EVENT_PLANNING_EDGES,
    logs:        EVENT_PLANNING_MOCK_LOGS,
    accentColor: "#8b5cf6",
    iconEl:      <Calendar size={13} color="#8b5cf6" />,
    subtitle:    "12 nodes · Events · Content · Email · CRM",
  },
  "creative-pipeline": {
    nodes:       CREATIVE_PIPELINE_NODES,
    edges:       CREATIVE_PIPELINE_EDGES,
    logs:        CREATIVE_PIPELINE_MOCK_LOGS,
    accentColor: "#ec4899",
    iconEl:      <Sparkles size={13} color="#ec4899" />,
    subtitle:    "12 nodes · Creative Ops · Design · Campaigns",
  },
  "brand-reputation": {
    nodes:       BRAND_REPUTATION_NODES,
    edges:       BRAND_REPUTATION_EDGES,
    logs:        BRAND_REPUTATION_MOCK_LOGS,
    accentColor: "#ef4444",
    iconEl:      <Activity size={13} color="#ef4444" />,
    subtitle:    "12 nodes · Brand · PR · Crisis · Compliance",
  },
  "sales-enablement-builder": {
    nodes:       SALES_ENABLEMENT_NODES,
    edges:       SALES_ENABLEMENT_EDGES,
    logs:        SALES_ENABLEMENT_MOCK_LOGS,
    accentColor: "#0ea5e9",
    iconEl:      <TrendingUp size={13} color="#0ea5e9" />,
    subtitle:    "11 nodes · Sales Enablement · CRM · Content · Analytics",
  },
  "budget-intelligence": {
    nodes:       BUDGET_INTELLIGENCE_NODES,
    edges:       BUDGET_INTELLIGENCE_EDGES,
    logs:        BUDGET_INTELLIGENCE_MOCK_LOGS,
    accentColor: "#10b981",
    iconEl:      <DollarSign size={13} color="#10b981" />,
    subtitle:    "11 nodes · Finance · Budget · Paid Media · Analytics",
  },
};

// ─── Generic workflow builder canvas ─────────────────────────
function WorkflowCanvas({ workflowId, workflowName, onBack }: { workflowId: string; workflowName: string; onBack: () => void }) {
  const registry = WORKFLOW_REGISTRY[workflowId] ?? WORKFLOW_REGISTRY["trend-radar"];
  const { nodes: wfNodes, edges: wfEdges, logs: wfLogs, accentColor, iconEl, subtitle } = registry;

  const nodeColorMap = useMemo(() => {
    const m: Record<string, string> = {};
    wfNodes.forEach(n => { m[n.id] = n.color; });
    return m;
  }, [wfNodes]);

  const [workflowStatus, setWorkflowStatus] = useState<"idle" | "running" | "success" | "failed" | "paused">("idle");
  const [execStatuses, setExecStatuses] = useState<Record<string, string>>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showExecPanel, setShowExecPanel] = useState(false);
  const [execPanelExpanded, setExecPanelExpanded] = useState(true);

  const [nodes, setNodes, onNodesChange] = useNodesState(buildRFNodes(wfNodes));
  const [edges, , onEdgesChange] = useEdgesState(buildRFEdges(wfEdges, nodeColorMap));

  useEffect(() => {
    setNodes(nds => nds.map(n => ({ ...n, data: { ...n.data, execStatus: execStatuses[n.id] ?? "idle" } })));
  }, [execStatuses, setNodes]);

  const selectedNode = wfNodes.find(n => n.id === selectedNodeId) ?? null;

  function runWorkflow() {
    if (workflowStatus === "running") return;
    setWorkflowStatus("running");
    setShowExecPanel(true);
    setExecPanelExpanded(true);
    setExecStatuses({});

    const nodeIds = wfNodes.map(n => n.id);
    const delay = 900;

    nodeIds.forEach((id, i) => {
      setTimeout(() => {
        setExecStatuses(prev => ({ ...prev, [id]: "running" }));
        setTimeout(() => {
          setExecStatuses(prev => {
            const next = { ...prev, [id]: "success" };
            if (i === nodeIds.length - 1) setWorkflowStatus("success");
            return next;
          });
        }, delay - 150);
      }, i * delay);
    });
  }

  function resetWorkflow() {
    setWorkflowStatus("idle");
    setExecStatuses({});
    setShowExecPanel(false);
  }

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => setSelectedNodeId(null), []);

  const statusColor = STATUS_COLOR[workflowStatus];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 64px)", background: T.bg, position: "relative", overflow: "hidden" }}>

      {/* Toolbar */}
      <div style={{ height: 52, flexShrink: 0, background: T.panel, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 10, zIndex: 20 }}>
        <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, background: "none", border: `1px solid ${T.border}`, color: T.textMuted, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
          <ArrowLeft size={12} /> Workflows
        </button>
        <div style={{ width: 1, height: 20, background: T.border }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: `${accentColor}18`, border: `1px solid ${accentColor}28`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {iconEl}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{workflowName}</div>
            <div style={{ fontSize: 9.5, color: T.textMuted }}>{subtitle}</div>
          </div>
        </div>
        <div style={{ flex: 1 }} />

        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8, background: `${statusColor}10`, border: `1px solid ${statusColor}22` }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor }} />
          <span style={{ fontSize: 10, fontWeight: 600, color: statusColor, textTransform: "capitalize" }}>{workflowStatus}</span>
          </div>

        {/* Run / Stop / Reset buttons */}
        <div style={{ display: "flex", gap: 6 }}>
          <button
            onClick={workflowStatus === "running" ? undefined : runWorkflow}
            disabled={workflowStatus === "running"}
            style={{
              display: "flex", alignItems: "center", gap: 5,
              padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer",
              background: workflowStatus === "running" ? `${accentColor}30` : accentColor,
              color: workflowStatus === "running" ? accentColor : "#fff",
              fontSize: 11, fontWeight: 700, transition: "all 0.2s",
            }}
          >
            <Play size={10} /> {workflowStatus === "running" ? "Running…" : "Run"}
          </button>
          <button
            onClick={resetWorkflow}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, border: `1px solid ${T.border}`, background: "none", color: T.textMuted, fontSize: 11, cursor: "pointer" }}
          >
            <RotateCcw size={10} /> Reset
          </button>
          <button
            onClick={() => setShowExecPanel(v => !v)}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, border: `1px solid ${T.border}`, background: showExecPanel ? `${accentColor}10` : "none", color: showExecPanel ? accentColor : T.textMuted, fontSize: 11, cursor: "pointer" }}
          >
            <Activity size={10} /> Console
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, position: "relative" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={{ trendRadar: TrendRadarNode }}
          edgeTypes={{ glowEdge: GlowEdge }}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          style={{ background: T.bg }}
        >
          <Background color={T.border} gap={20} size={1} />
          <Controls style={{ background: T.panel, border: `1px solid ${T.border}` }} />
          <MiniMap style={{ background: T.panel, border: `1px solid ${T.border}` }} zoomable pannable />
        </ReactFlow>

        {/* Config sidebar */}
        <AnimatePresence>
          {selectedNode && (
            <ConfigSidebar
              node={selectedNode}
              onClose={() => setSelectedNodeId(null)}
              execStatus={execStatuses[selectedNode.id] ?? "idle"}
            />
          )}
        </AnimatePresence>

        {/* Execution panel */}
        <AnimatePresence>
          {showExecPanel && (
            <ExecutionPanelGeneric
              workflowStatus={workflowStatus}
              execStatuses={execStatuses}
              workflowNodes={wfNodes}
              executionLogs={wfLogs}
              onClose={() => setShowExecPanel(false)}
              expanded={execPanelExpanded}
              onToggleExpand={() => setExecPanelExpanded(v => !v)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TemplatesTab({ showToast }: { showToast: (m: string) => void }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const cats = ["All", "Content", "Lead Gen", "Analytics", "Social", "Email"];
  const filtered = TEMPLATES.filter(t => (cat === "All" || t.category === cat) && (!search || t.name.toLowerCase().includes(search.toLowerCase())));
  void showToast;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: MUTED }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search templates…"
            className="pl-9 pr-3 py-2 rounded-lg text-sm outline-none w-56"
            style={{ background: CARD, border: `1px solid ${BORDER}`, color: DARK_TEXT }} />
        </div>
        <div className="flex items-center gap-1.5">
          {cats.map(c => (
            <button key={c} onClick={() => setCat(c)} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: cat === c ? PRIMARY : CARD, color: cat === c ? "#fff" : DARK_TEXT, border: `1px solid ${cat === c ? PRIMARY : BORDER}` }}>{c}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {filtered.map(t => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-xl overflow-hidden" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <div className="h-1" style={{ background: CAT_COLORS[t.category] || PRIMARY }} />
            <div className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold leading-snug" style={{ color: DARK_TEXT }}>{t.name}</h3>
                <span className="shrink-0 text-[10px] px-2 py-0.5 rounded font-medium"
                  style={{ background: `${CAT_COLORS[t.category] || PRIMARY}18`, color: CAT_COLORS[t.category] || PRIMARY }}>{t.category}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-md" style={{ background: `${GREEN}12`, border: `1px solid ${GREEN}30` }}>
                <Zap size={10} style={{ color: GREEN }} />
                <span className="text-xs" style={{ color: DARK_TEXT }}>{t.trigger}</span>
              </div>
              <div className="flex flex-col gap-1">
                {t.steps.map((s, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0"
                      style={{ background: PRIMARY, color: "#fff" }}>{i + 1}</span>
                    <span className="text-xs" style={{ color: DARK_TEXT }}>{s}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => router.push(`/workflows/builder?template=${t.id}`)}
                className="w-full py-2 rounded-lg text-xs font-semibold"
                style={{ background: PRIMARY, color: "#fff", border: "none", cursor: "pointer" }}>
                View workflow
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ActiveWorkflowsTab({ showToast }: { showToast: (m: string) => void }) {
  const [workflows, setWorkflows] = useState(ACTIVE_INIT);
  const toggle = (id: number) => {
    setWorkflows(p => p.map(w => {
      if (w.id !== id) return w;
      const next = w.status === "Active" ? "Paused" : "Active";
      showToast(`${w.name} ${next === "Active" ? "resumed" : "paused"}`);
      return { ...w, status: next };
    }));
  };
  const dotColor = (s: string) => s === "Active" ? GREEN : s === "Paused" ? AMBER : BLUE;
  const rateColor = (r: number) => r >= 98 ? GREEN : r >= 95 ? AMBER : RED;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold" style={{ color: DARK_TEXT }}>Active Workflows</h2>
        <button onClick={() => showToast("Opening workflow builder…")}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
          style={{ background: PRIMARY, color: "#fff", border: "none" }}>
          <Plus size={13} /> New Workflow
        </button>
      </div>
      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${BORDER}` }}>
        <table className="w-full text-sm">
          <thead><tr style={{ background: CARD, borderBottom: `1px solid ${BORDER}` }}>
            {["Workflow Name", "Status", "Last Run", "Runs Today", "Success Rate", "Actions"].map(h => (
              <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {workflows.map((w, i) => (
              <tr key={w.id} style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.5)" : CARD, borderBottom: `1px solid ${BORDER}` }}>
                <td className="px-4 py-3 font-medium" style={{ color: DARK_TEXT }}>{w.name}</td>
                <td className="px-4 py-3"><div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: dotColor(w.status) }} />
                  <span className="text-xs" style={{ color: DARK_TEXT }}>{w.status}</span>
                </div></td>
                <td className="px-4 py-3 text-xs" style={{ color: MUTED }}>{w.lastRun}</td>
                <td className="px-4 py-3 text-xs font-medium" style={{ color: DARK_TEXT }}>{w.runsToday}</td>
                <td className="px-4 py-3"><span className="text-xs font-semibold" style={{ color: rateColor(w.rate) }}>{w.rate}%</span></td>
                <td className="px-4 py-3"><div className="flex items-center gap-1.5">
                  {w.status !== "Scheduled" && (
                    <button onClick={() => toggle(w.id)} className="px-2.5 py-1 rounded text-xs font-medium"
                      style={{ background: w.status === "Active" ? `${AMBER}15` : `${GREEN}15`, color: w.status === "Active" ? AMBER : GREEN, border: `1px solid ${w.status === "Active" ? AMBER : GREEN}35` }}>
                      {w.status === "Active" ? "Pause" : "Resume"}
                    </button>
                  )}
                  <button onClick={() => showToast(`Editing ${w.name}…`)} className="px-2.5 py-1 rounded text-xs font-medium"
                    style={{ background: `${BLUE}15`, color: BLUE, border: `1px solid ${BLUE}30` }}>Edit</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExecutionHistoryTab() {
  const [logModal, setLogModal] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-3">
        {[{ label: "Total Runs", value: "847", color: BLUE }, { label: "Success Rate", value: "98.4%", color: GREEN }, { label: "Avg Duration", value: "13s", color: PRIMARY }, { label: "Failed Today", value: "1", color: RED }].map(s => (
          <div key={s.label} className="rounded-xl p-4 text-center" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs mt-0.5" style={{ color: MUTED }}>{s.label}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <h3 className="text-sm font-semibold mb-4" style={{ color: DARK_TEXT }}>Recent Executions</h3>
        <div className="flex flex-col">
          {EXEC.map((e, i) => (
            <div key={e.id} className="flex items-start gap-3 relative">
              {i < EXEC.length - 1 && <div className="absolute left-[6px] top-4 w-0.5" style={{ height: "calc(100% - 4px)", background: BORDER }} />}
              <div className="w-3.5 h-3.5 rounded-full shrink-0 mt-0.5 z-10" style={{ background: e.ok ? GREEN : RED }} />
              <div className="flex-1 flex items-center justify-between pb-4">
                <div>
                  <p className="text-sm font-medium" style={{ color: DARK_TEXT }}>{e.wf}{!e.ok && <span className="ml-2 text-xs font-normal" style={{ color: RED }}>— Failed ({e.error})</span>}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: MUTED }}>{e.time} · {e.dur}</p>
                </div>
                <button onClick={() => setLogModal(e.id)} className="flex items-center gap-1 px-2.5 py-1 rounded text-xs"
                  style={{ background: `${BLUE}12`, color: BLUE, border: `1px solid ${BLUE}25` }}>
                  <Eye size={11} /> View Logs
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {logModal !== null && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.45)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLogModal(null)}>
            <motion.div className="rounded-xl p-5 w-[500px] max-w-[90vw]" style={{ background: "#1a1a1a", border: "1px solid #333" }}
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white">Execution Logs</h3>
                <button onClick={() => setLogModal(null)}><X size={16} color="#888" /></button>
              </div>
              <div className="flex flex-col gap-2">
                {(LOGS[logModal] || DEFAULT_LOGS).map((line, i) => (
                  <p key={i} className="text-xs font-mono" style={{ color: line.includes("ERROR") ? RED : line.includes("WARN") ? AMBER : "#a0a0a0" }}>{line}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


// ─── Workflow list card ────────────────────────────────────────
function QuickRunModal({ wf, onClose }: { wf: typeof SAVED_WORKFLOWS[0]; onClose: () => void }) {
  const [topic, setTopic] = useState("");
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const DEMO_STEPS = [
    "Initializing agent…",
    "Loading knowledge base…",
    `Analyzing: "${wf.name}"…`,
    "Running step 1/4: Research",
    "Running step 2/4: Drafting",
    "Running step 3/4: Compliance check",
    "Running step 4/4: Finalizing output",
    "✓ Workflow complete. Output ready.",
  ];

  const handleRun = () => {
    setRunning(true);
    setLog([]);
    let i = 0;
    const id = setInterval(() => {
      setLog((l) => [...l, DEMO_STEPS[i]]);
      i++;
      if (i >= DEMO_STEPS.length) clearInterval(id);
    }, 600);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: T.card, borderRadius: 16, width: "100%", maxWidth: 520, boxShadow: "0 24px 64px rgba(0,0,0,0.3)", overflow: "hidden" }}
      >
        <div style={{ padding: "18px 24px", borderBottom: `1px solid ${T.border}`, background: T.bg, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{wf.name}</div>
            <div style={{ fontSize: 11, color: T.textMuted }}>{wf.category} · Quick Run</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: T.textMuted }}><X size={16} /></button>
        </div>
        <div style={{ padding: 24 }}>
          {!running ? (
            <>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                Topic / Target URL
              </label>
              <input
                autoFocus
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={`e.g. "${wf.description.slice(0, 40)}…"`}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${T.border}`, fontSize: 13, color: T.text, outline: "none", background: T.panel, fontFamily: "inherit", boxSizing: "border-box", marginBottom: 20 }}
              />
              <button
                onClick={handleRun}
                disabled={!topic.trim()}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 0", borderRadius: 10, border: "none", background: T.primary, color: "#fff", fontSize: 13, fontWeight: 700, cursor: topic.trim() ? "pointer" : "not-allowed", opacity: topic.trim() ? 1 : 0.5 }}
              >
                <Play size={13} /> Run Workflow
              </button>
            </>
          ) : (
            <>
              <div style={{ fontFamily: "monospace", fontSize: 11, background: "#0f1117", color: "#e2e8f0", borderRadius: 10, padding: 16, minHeight: 180, lineHeight: 1.8 }}>
                {log.map((line, i) => (
                  <div key={i} style={{ color: line.startsWith("✓") ? "#4ade80" : "#e2e8f0" }}>{line}</div>
                ))}
                {log.length < DEMO_STEPS.length && (
                  <span style={{ display: "inline-block", animation: "blink 1s step-end infinite", color: "#94a3b8" }}>▋</span>
                )}
              </div>
              {log[log.length - 1]?.startsWith("✓") && (
                <button
                  onClick={onClose}
                  style={{ marginTop: 16, width: "100%", padding: "8px 0", borderRadius: 8, border: "none", background: `${T.primary}15`, color: T.primary, fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                >
                  Done — View in Canvas
                </button>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function WorkflowCard({ wf, onClick }: { wf: typeof SAVED_WORKFLOWS[0]; onClick: () => void }) {
  const [quickRun, setQuickRun] = useState(false);
  const statusColor = wf.status === "active" ? "#22c55e" : wf.status === "paused" ? "#f59e0b" : "#475569";
  const lastRunStr = wf.lastRun
    ? new Date(wf.lastRun).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
    : "Never run";

  return (
    <>
      <motion.div
        whileHover={{ y: -2, boxShadow: `0 8px 36px rgba(0,0,0,0.5), 0 0 0 1px ${wf.color}28` }}
        transition={{ duration: 0.15 }}
        onClick={onClick}
        style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "18px 20px", cursor: "pointer", position: "relative", overflow: "hidden" }}
      >
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${wf.color}, ${wf.color}40, transparent)` }} />

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: `${wf.color}12`, border: `1px solid ${wf.color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Workflow size={16} color={wf.color} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{wf.name}</div>
              <div style={{ fontSize: 10, color: T.textMuted, marginTop: 1 }}>{wf.category}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 99, background: `${statusColor}10`, border: `1px solid ${statusColor}22` }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: statusColor }} />
            <span style={{ fontSize: 9, fontWeight: 700, color: statusColor, textTransform: "capitalize", letterSpacing: "0.04em" }}>{wf.status}</span>
          </div>
        </div>

        <p style={{ fontSize: 11, color: T.textMuted, lineHeight: 1.6, margin: "0 0 14px" }}>{wf.description}</p>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Cpu size={10} color={T.textMuted} />
            <span style={{ fontSize: 10, color: T.textMuted }}>{wf.nodesCount} nodes</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={10} color={T.textMuted} />
            <span style={{ fontSize: 10, color: T.textMuted }}>{lastRunStr}</span>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
            <button
              onClick={(e) => { e.stopPropagation(); setQuickRun(true); }}
              style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 8, border: "none", background: T.primary, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
            >
              <Play size={10} /> Run
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: wf.color, fontSize: 10, fontWeight: 600 }}>
              Open <ChevronRight size={11} />
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {quickRun && <QuickRunModal wf={wf} onClose={() => setQuickRun(false)} />}
      </AnimatePresence>
    </>
  );
}

// ─── Workflows list view ───────────────────────────────────────
const AGENT_CONFIGS = [
  { id: "brand-monitor",    name: "Brand Monitor Agent",    status: "active",   model: "claude-opus-4-7",    skills: ["kb-retriever","sentiment-classifier","crisis-responder"], maxSteps: 12, temperature: 0.3 },
  { id: "seo-agent",        name: "SEO Optimization Agent", status: "active",   model: "claude-sonnet-4-6",  skills: ["seo-keyword-researcher","html-report-generator","pdf-exporter"], maxSteps: 8, temperature: 0.2 },
  { id: "content-writer",   name: "Content Writer Agent",   status: "active",   model: "claude-opus-4-7",    skills: ["blog-writer","email-writer","social-media-writer","brief-analyzer"], maxSteps: 10, temperature: 0.7 },
  { id: "competitor-intel", name: "Competitor Intel Agent", status: "active",   model: "claude-sonnet-4-6",  skills: ["competitor-analyzer","kb-retriever"], maxSteps: 6, temperature: 0.4 },
  { id: "lead-scorer",      name: "Lead Scorer Agent",      status: "paused",   model: "claude-haiku-4-5",   skills: ["sentiment-classifier"], maxSteps: 4, temperature: 0.1 },
  { id: "crisis-agent",     name: "Crisis Response Agent",  status: "active",   model: "claude-opus-4-7",    skills: ["crisis-responder","brand-voice-checker","sentiment-classifier"], maxSteps: 15, temperature: 0.5 },
];

function AgentConfigView() {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const agent = AGENT_CONFIGS.find(a => a.id === selectedAgent);

  return (
    <div style={{ display: "grid", gridTemplateColumns: selectedAgent ? "280px 1fr" : "1fr", gap: 16, marginTop: 16 }}>
      <div>
        {AGENT_CONFIGS.map(a => (
          <motion.div
            key={a.id}
            onClick={() => setSelectedAgent(a.id === selectedAgent ? null : a.id)}
            style={{
              padding: "12px 14px", borderRadius: 10, marginBottom: 8, cursor: "pointer",
              background: selectedAgent === a.id ? `${T.primary}12` : T.card,
              border: `1px solid ${selectedAgent === a.id ? `${T.primary}40` : T.border}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: a.status === "active" ? "#22c55e" : "#94a3b8", flexShrink: 0 }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: T.text, flex: 1 }}>{a.name}</span>
              <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: a.status === "active" ? "#22c55e18" : "#94a3b818", color: a.status === "active" ? "#16a34a" : "#64748b" }}>
                {a.status.toUpperCase()}
              </span>
            </div>
            <div style={{ fontSize: 10, color: T.textMuted, marginTop: 4, paddingLeft: 16 }}>
              {a.skills.length} skills · {a.model}
            </div>
          </motion.div>
        ))}
      </div>

      {agent && (
        <motion.div
          key={agent.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: 20 }}
        >
          <h3 style={{ fontSize: 14, fontWeight: 700, color: T.text, margin: "0 0 16px" }}>{agent.name} — Configuration</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            {[
              { label: "Model",         value: agent.model },
              { label: "Max Steps",     value: String(agent.maxSteps) },
              { label: "Temperature",   value: String(agent.temperature) },
              { label: "Status",        value: agent.status },
            ].map(row => (
              <div key={row.label} style={{ padding: "8px 12px", borderRadius: 8, background: T.bg, border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 9, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{row.label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{row.value}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Skills</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {agent.skills.map(s => (
                <span key={s} style={{ padding: "3px 9px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: `${T.primary}12`, color: T.primary, fontFamily: "monospace" }}>
                  skill:{s}
                </span>
              ))}
            </div>
          </div>
          <button style={{ padding: "8px 18px", borderRadius: 8, border: "none", background: T.primary, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
            Edit Configuration
          </button>
        </motion.div>
      )}
    </div>
  );
}

function WorkflowsListView({ onOpenWorkflow, onCreateWorkflow }: { onOpenWorkflow: (id: string) => void; onCreateWorkflow: () => void }) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"catalog" | "configure">("catalog");
  const filtered = SAVED_WORKFLOWS.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.category.toLowerCase().includes(search.toLowerCase())
  );
  const { openDrawer: openRepurposeDrawer } = useRepurposeStore();
  const { runCompoundingEngine } = useContentCompoundingStore();

  return (
    <div style={{ height: "100vh", overflowY: "auto", background: T.bg, padding: "28px 32px" }}>
      <div style={{ marginBottom: 28 }}>
        <PageHeader
          icon={<Workflow size={20} />}
          title="Workflows"
          description={`AI-orchestrated marketing pipelines · ${SAVED_WORKFLOWS.length} total`}
          chips={WORKFLOWS_CHIPS}
          primaryCta={{
            label: "New Workflow",
            icon: <Plus size={14} />,
            onClick: onCreateWorkflow,
          }}
        />

        {/* Catalog / Configure toggle */}
        <div style={{ display: "inline-flex", gap: 2, padding: 3, borderRadius: 10, background: T.card, border: `1px solid ${T.border}`, marginBottom: 20 }}>
          {(["catalog", "configure"] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: "6px 18px", borderRadius: 8, fontSize: 12, fontWeight: 700,
                border: "none", cursor: "pointer",
                background: view === v ? T.primary : "none",
                color: view === v ? "#fff" : T.textMuted,
              }}
            >
              {v === "catalog" ? "Catalog" : "Configure Agents"}
            </button>
          ))}
        </div>

        {view === "configure" && <AgentConfigView />}
      </div>

      {view === "catalog" && <>

        {/* Stats */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
          {[
            { label: "Total Workflows", value: SAVED_WORKFLOWS.length, color: "#6366f1" },
            { label: "Active", value: SAVED_WORKFLOWS.filter(w => w.status === "active").length, color: "#22c55e" },
            { label: "Drafts", value: SAVED_WORKFLOWS.filter(w => w.status === "draft").length, color: "#475569" },
            { label: "Total Nodes", value: SAVED_WORKFLOWS.reduce((s, w) => s + w.nodesCount, 0), color: "#f59e0b" },
          ].map(stat => (
            <div key={stat.label} style={{ flex: 1, padding: "14px 16px", background: T.card, border: `1px solid ${T.border}`, borderRadius: 10 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 10, color: T.textMuted, marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: "relative", maxWidth: 320 }}>
          <Search size={12} color={T.textMuted} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search workflows..." style={{ width: "100%", padding: "8px 12px 8px 30px", background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, fontSize: 12, color: T.text, outline: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
        </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
        {filtered.map(wf => (
          <WorkflowCard
            key={wf.id}
            wf={wf}
            onClick={() => {
              if (wf.id === "content-repurposing-engine") { openRepurposeDrawer(); return; }
              if (wf.id === "content-compounding-engine") { runCompoundingEngine(); return; }
              onOpenWorkflow(wf.id);
            }}
          />
        ))}
        <motion.div whileHover={{ y: -2 }} onClick={onCreateWorkflow} style={{ background: "transparent", border: `1.5px dashed ${T.borderBright}`, borderRadius: 14, padding: "18px 20px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 160, gap: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: T.card, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Plus size={18} color={T.textMuted} />
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: T.textMuted }}>Create New Workflow</div>
          <div style={{ fontSize: 10, color: T.textMuted, opacity: 0.6, textAlign: "center" }}>Start from a template or build from scratch</div>
        </motion.div>
      </div>

      {/* Repurpose Engine output bundle (appears below the grid after a run) */}
      <RepurposeOutputBundle />
      <RepurposeInputDrawer />
      </>}
    </div>
  );
}

// ─── Main page: list → canvas router ──────────────────────────
export default function WorkflowsPage() {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast]   = useState<string | null>(null);
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const openWf = (id: string) => setOpenId(id);
  const closeWf = () => setOpenId(null);
  const goBuilder = () => router.push("/workflows/builder");

  return (
    <div style={{ height: "100vh", overflow: "hidden", background: T.bg }}>
      <AnimatePresence mode="wait">
        {!openId ? (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: "100%" }}>
            <WorkflowsListView onOpenWorkflow={openWf} onCreateWorkflow={goBuilder} />
          </motion.div>
        ) : (
          <motion.div key={openId} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.2 }} style={{ height: "100%" }}>
            <WorkflowCanvas
              workflowId={openId}
              workflowName={SAVED_WORKFLOWS.find(w => w.id === openId)?.name ?? "Workflow"}
              onBack={closeWf}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div style={{ position: "fixed", bottom: 24, right: 24, padding: "10px 18px", borderRadius: 10, background: "#6366f1", color: "#fff", fontSize: 13, fontWeight: 600, zIndex: 9999, boxShadow: "0 4px 20px #6366f140" }}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export { TrendRadarNode, GlowEdge, buildRFNodes, buildRFEdges, ConfigSidebar, ExecutionPanelGeneric, PALETTE_SECTIONS, BUILDER_NODE_TYPES, T, STATUS_COLOR };
export type { WorkflowNodeDef };

// ─── Helper: turn a TEMPLATES entry into RF nodes + edges ─────────────────────
// Produces the same JSON shape the builder uses to render a graph, so the
// predefined template view and the builder share one canvas implementation.
export function templateToGraph(tplId: number) {
  const tpl = TEMPLATES.find(t => t.id === tplId);
  if (!tpl) return null;

  // Uniform brand styling — every template node uses the same TrendRadarNode
  // appearance the builder shows for the brown "agent" node. No per-type
  // colors so the predefined workflow looks identical to how the builder
  // renders its canvas.
  const BRAND      = "hsl(25,62%,25%)";
  const BRAND_GLOW = "hsl(25,62%,25%)60";

  const stepDefs = [
    { label: tpl.trigger, subLabel: "Trigger" },
    ...tpl.steps.map(s => ({ label: s, subLabel: "Step" })),
  ];

  const SPACING_X = 240;
  const Y = 200;
  const nodes = stepDefs.map((s, i) => {
    const id = `tpl${tplId}-n${i}`;
    return {
      id,
      type: "trendRadar",
      position: { x: 60 + i * SPACING_X, y: Y },
      data: {
        id,
        label: s.label,
        subLabel: s.subLabel,
        category: "agent",
        color: BRAND,
        glowColor: BRAND_GLOW,
        icon: "Sparkles",
        description: s.label,
        inputs: i === 0 ? [] : ["in"],
        outputs: i === stepDefs.length - 1 ? [] : ["out"],
        execStatus: "idle",
      },
    };
  });

  const edges = nodes.slice(0, -1).map((n, i) => ({
    id: `tpl${tplId}-e${i}`,
    source: n.id,
    target: nodes[i + 1].id,
    type: "glowEdge",
    data: { color: BRAND },
  }));

  return { name: tpl.name, category: tpl.category, nodes, edges };
}
