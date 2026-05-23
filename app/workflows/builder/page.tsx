"use client";

import { useState, useCallback, useRef, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ReactFlow, ReactFlowProvider,
  useNodesState, useEdgesState, addEdge,
  Controls, MiniMap, Background,
  type Connection, type Node, type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowLeft, Play, RotateCcw, Save, Activity, Plus, ChevronRight,
} from "lucide-react";
import {
  TrendRadarNode, GlowEdge, ConfigSidebar, ExecutionPanelGeneric,
  PALETTE_SECTIONS, BUILDER_NODE_TYPES, T, STATUS_COLOR,
  templateToGraph,
} from "@/app/workflows/page";
import type { WorkflowNodeDef } from "@/app/workflows/page";

const NODE_TYPES = { trendRadar: TrendRadarNode };
const EDGE_TYPES = { glowEdge: GlowEdge };

// ─── Convert a palette item → WorkflowNodeDef → RF Node ───────────────────────
function paletteToRFNode(item: { id: string; label: string; type: string }, position: { x: number; y: number }, idx: number): Node {
  const TYPE_COLORS: Record<string, string> = {
    trigger:    "hsl(142,55%,35%)",
    agent:      "hsl(25,62%,25%)",
    action:     "#2563eb",
    condition:  "#d97706",
    delay:      "hsl(25,20%,50%)",
    monitoring: "hsl(280,45%,40%)",
  };
  const color = TYPE_COLORS[item.type] ?? "#475569";

  const def: WorkflowNodeDef = {
    id:          `node-${Date.now()}-${idx}`,
    type:        item.type as WorkflowNodeDef["type"],
    label:       item.label,
    subLabel:    item.type.charAt(0).toUpperCase() + item.type.slice(1),
    category:    item.type,
    color,
    glowColor:   color + "60",
    icon:        "Zap",
    description: `${item.label} node`,
    inputs:      [],
    outputs:     [],
    position,
  };

  return {
    id:       def.id,
    type:     "trendRadar",
    position,
    data:     { ...def, execStatus: "idle" },
  };
}

// ─── Initial starter nodes ─────────────────────────────────────────────────────
function makeStarterNodes(): Node[] {
  return [
    { id: "s1", type: "trendRadar", position: { x: 80,  y: 200 }, data: { id: "s1", label: "Signal Trigger",  subLabel: "Trigger",     category: "trigger",    color: "hsl(142,55%,35%)", glowColor: "hsl(142,55%,35%)60", icon: "Zap",       description: "Entry point", inputs: [], outputs: [], execStatus: "idle" } },
    { id: "s2", type: "trendRadar", position: { x: 320, y: 200 }, data: { id: "s2", label: "Content Agent",   subLabel: "Agent",       category: "agent",      color: "hsl(25,62%,25%)",  glowColor: "hsl(25,62%,25%)60",  icon: "Sparkles",  description: "Generates content", inputs: [], outputs: [], execStatus: "idle" } },
    { id: "s3", type: "trendRadar", position: { x: 560, y: 200 }, data: { id: "s3", label: "Publish Action",  subLabel: "Action",      category: "action",     color: "#2563eb",           glowColor: "#2563eb60",           icon: "CheckCircle",description: "Publishes output", inputs: [], outputs: [], execStatus: "idle" } },
  ];
}

function makeStarterEdges(): Edge[] {
  return [
    { id: "e1-2", source: "s1", target: "s2", type: "glowEdge", data: { color: "hsl(25,62%,25%)" } },
    { id: "e2-3", source: "s2", target: "s3", type: "glowEdge", data: { color: "#2563eb" } },
  ];
}

// ─── Builder canvas (inner — needs ReactFlowProvider wrapper) ─────────────────
function BuilderCanvas({ onBack }: { onBack: () => void }) {
  const searchParams = useSearchParams();
  const templateIdParam = searchParams?.get("template");
  const templateGraph = useMemo(() => {
    const id = templateIdParam ? Number(templateIdParam) : NaN;
    if (Number.isFinite(id)) return templateToGraph(id);
    return null;
  }, [templateIdParam]);

  const [nodes, setNodes, onNodesChange] = useNodesState(templateGraph ? (templateGraph.nodes as unknown as Node[]) : makeStarterNodes());
  const [edges, setEdges, onEdgesChange] = useEdgesState(templateGraph ? (templateGraph.edges as unknown as Edge[]) : makeStarterEdges());
  const [selectedNodeId, setSelectedNodeId]   = useState<string | null>(null);
  const [workflowStatus, setWorkflowStatus]   = useState<"idle" | "running" | "success" | "failed" | "paused">("idle");
  const [execStatuses, setExecStatuses]       = useState<Record<string, string>>({});
  const [showExecPanel, setShowExecPanel]     = useState(false);
  const [execPanelExpanded, setExecPanelExpanded] = useState(true);
  const [workflowName, setWorkflowName]       = useState(templateGraph?.name ?? "Untitled Workflow");
  const [editingName, setEditingName]         = useState(false);
  const [toast, setToast]                     = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen]         = useState(true);
  const nodeIdxRef = useRef(100);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const onConnect = useCallback((conn: Connection) => {
    const sourceNode = nodes.find(n => n.id === conn.source);
    const color = (sourceNode?.data as any)?.color ?? "#6366f1";
    setEdges(eds => addEdge({ ...conn, type: "glowEdge", data: { color } }, eds));
  }, [nodes, setEdges]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => setSelectedNodeId(null), []);

  const addNodeFromPalette = (item: { id: string; label: string; type: string }) => {
    nodeIdxRef.current += 1;
    const position = { x: 100 + Math.random() * 500, y: 80 + Math.random() * 300 };
    const newNode = paletteToRFNode(item, position, nodeIdxRef.current);
    setNodes(nds => [...nds, newNode]);
  };

  function runWorkflow() {
    if (workflowStatus === "running") return;
    setWorkflowStatus("running");
    setShowExecPanel(true);
    setExecPanelExpanded(true);
    setExecStatuses({});
    const nodeIds = nodes.map(n => n.id);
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
          setNodes(nds => nds.map(n => n.id === id ? { ...n, data: { ...n.data, execStatus: "success" } } : n));
        }, delay - 150);
        setNodes(nds => nds.map(n => n.id === id ? { ...n, data: { ...n.data, execStatus: "running" } } : n));
      }, i * delay);
    });
  }

  function resetWorkflow() {
    setWorkflowStatus("idle");
    setExecStatuses({});
    setShowExecPanel(false);
    setNodes(nds => nds.map(n => ({ ...n, data: { ...n.data, execStatus: "idle" } })));
  }

  const selectedNodeData = useMemo(() =>
    nodes.find(n => n.id === selectedNodeId)?.data as WorkflowNodeDef | undefined,
  [nodes, selectedNodeId]);

  const statusColor = STATUS_COLOR[workflowStatus] ?? STATUS_COLOR.idle;
  const accentColor = "#6366f1";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: T.bg, overflow: "hidden" }}>

      {/* ── Toolbar ── */}
      <div style={{ height: 52, flexShrink: 0, background: T.panel, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 10, zIndex: 20 }}>
        <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, background: "none", border: `1px solid ${T.border}`, color: T.textMuted, fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          <ArrowLeft size={12} /> Workflows
        </button>
        <div style={{ width: 1, height: 20, background: T.border }} />

        {/* Editable workflow name */}
        {editingName ? (
          <input
            autoFocus
            value={workflowName}
            onChange={e => setWorkflowName(e.target.value)}
            onBlur={() => setEditingName(false)}
            onKeyDown={e => e.key === "Enter" && setEditingName(false)}
            style={{ fontSize: 13, fontWeight: 700, color: T.text, background: "transparent", border: "none", borderBottom: `1px solid ${accentColor}`, outline: "none", fontFamily: "inherit", width: 200 }}
          />
        ) : (
          <span onClick={() => setEditingName(true)} style={{ fontSize: 13, fontWeight: 700, color: T.text, cursor: "text" }}>{workflowName}</span>
        )}
        <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 99, background: `${accentColor}15`, color: accentColor, fontWeight: 600 }}>{templateGraph ? `Template · ${templateGraph.category}` : "Draft"}</span>

        <div style={{ flex: 1 }} />

        {/* Status pill */}
        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8, background: `${statusColor}10`, border: `1px solid ${statusColor}22` }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor }} />
          <span style={{ fontSize: 10, fontWeight: 600, color: statusColor, textTransform: "capitalize" }}>{workflowStatus}</span>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => setPaletteOpen(v => !v)}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, border: `1px solid ${T.border}`, background: paletteOpen ? `${accentColor}10` : "none", color: paletteOpen ? accentColor : T.textMuted, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <Plus size={10} /> Nodes
          </button>
          <button onClick={() => { showToast("Workflow saved!"); }}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, border: `1px solid ${T.border}`, background: "none", color: T.textMuted, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <Save size={10} /> Save
          </button>
          <button onClick={workflowStatus === "running" ? undefined : runWorkflow} disabled={workflowStatus === "running"}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", background: workflowStatus === "running" ? `${accentColor}30` : accentColor, color: workflowStatus === "running" ? accentColor : "#fff", fontSize: 11, fontWeight: 700, fontFamily: "inherit" }}>
            <Play size={10} /> {workflowStatus === "running" ? "Running…" : "Run"}
          </button>
          <button onClick={resetWorkflow}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, border: `1px solid ${T.border}`, background: "none", color: T.textMuted, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <RotateCcw size={10} /> Reset
          </button>
          <button onClick={() => setShowExecPanel(v => !v)}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, border: `1px solid ${T.border}`, background: showExecPanel ? `${accentColor}10` : "none", color: showExecPanel ? accentColor : T.textMuted, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <Activity size={10} /> Console
          </button>
        </div>
      </div>

      {/* ── Body: palette + canvas ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>

        {/* Left palette panel */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              key="palette"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 200, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ flexShrink: 0, background: T.panel, borderRight: `1px solid ${T.border}`, overflowY: "auto", overflowX: "hidden" }}>
              <div style={{ padding: "12px 10px" }}>
                <p style={{ fontSize: 9, fontWeight: 700, color: T.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 10px 4px" }}>Node Palette</p>
                {PALETTE_SECTIONS.map(sec => (
                  <div key={sec.title} style={{ marginBottom: 14 }}>
                    <p style={{ fontSize: 8.5, fontWeight: 700, color: sec.color, letterSpacing: "0.12em", margin: "0 0 5px 4px" }}>{sec.title}</p>
                    {sec.items.map(item => {
                      const Icon = item.icon;
                      const col = BUILDER_NODE_TYPES[item.type]?.color ?? "#475569";
                      return (
                        <button key={item.id} onClick={() => addNodeFromPalette(item)}
                          style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 8px", borderRadius: 8, marginBottom: 3, background: "rgba(255,255,255,0.55)", border: `1px solid ${T.border}`, cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: col, flexShrink: 0 }} />
                          <Icon size={11} color={T.textMuted} />
                          <span style={{ fontSize: 11, color: T.text, fontWeight: 500 }}>{item.label}</span>
                          <ChevronRight size={9} color={T.textMuted} style={{ marginLeft: "auto" }} />
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* React Flow canvas */}
        <div style={{ flex: 1, position: "relative" }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            style={{ background: T.bg }}
          >
            <Background color={T.border} gap={20} size={1} />
            <Controls style={{ background: T.panel, border: `1px solid ${T.border}` }} />
            <MiniMap style={{ background: T.panel, border: `1px solid ${T.border}` }} zoomable pannable />
          </ReactFlow>

          {/* Config sidebar */}
          <AnimatePresence>
            {selectedNodeData && (
              <ConfigSidebar
                node={selectedNodeData}
                onClose={() => setSelectedNodeId(null)}
                execStatus={execStatuses[selectedNodeId!] ?? "idle"}
              />
            )}
          </AnimatePresence>

          {/* Execution panel */}
          <AnimatePresence>
            {showExecPanel && (
              <ExecutionPanelGeneric
                workflowStatus={workflowStatus}
                execStatuses={execStatuses}
                workflowNodes={nodes.map(n => n.data as unknown as WorkflowNodeDef)}
                executionLogs={[]}
                onClose={() => setShowExecPanel(false)}
                expanded={execPanelExpanded}
                onToggleExpand={() => setExecPanelExpanded(v => !v)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Toast */}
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

function WorkflowBuilderInner() {
  const router = useRouter();
  return (
    <ReactFlowProvider>
      <BuilderCanvas onBack={() => router.push("/workflows")} />
    </ReactFlowProvider>
  );
}

export default function WorkflowBuilderPage() {
  return (
    <Suspense fallback={<div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: T.textMuted, fontSize: 13 }}>Loading workflow…</div>}>
      <WorkflowBuilderInner />
    </Suspense>
  );
}
