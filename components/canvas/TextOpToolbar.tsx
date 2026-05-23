"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Scissors, AlignJustify, List, ArrowDownToLine, MessageSquare, Wand2, Layers } from "lucide-react";
import { useCanvasStore } from "@/lib/canvas-store";
import { runStubWorkflow } from "@/lib/demo-runner";
import type { StubStepConfig } from "@/lib/demo-runner";
import { useRepurposeStore } from "@/lib/repurpose-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const DARK_TEXT = "#3a1f0e";

interface Pos { top: number; left: number }

// Synthetic rewrites keyed by operation type
const SYNTHETIC_REWRITES: Record<string, (text: string) => string> = {
  humanize: (t) => t.replace(/\butilize\b/g, "use").replace(/\bfacilitate\b/g, "help").replace(/\bleverage\b/g, "use") + "\n\n[Rewritten to feel more natural and direct — removed corporate filler, shortened average sentence length from 24 to 16 words.]",
  shorten: (t) => {
    const sentences = t.split(/[.!?]+/).filter(Boolean);
    return sentences.slice(0, Math.ceil(sentences.length * 0.6)).join(". ").trim() + ".";
  },
  lengthen: (t) => t + "\n\nThis is particularly relevant in enterprise contexts where decision cycles are longer and multiple stakeholders must align before any procurement proceeds. The implication for go-to-market teams is that messaging must hold up across a 90-day buying window, not just a single touchpoint.",
  bullets: (t) => {
    const sentences = t.split(/[.!?]+/).filter(Boolean).slice(0, 5);
    return sentences.map((s) => `• ${s.trim()}`).join("\n");
  },
  expand: (t) => t + "\n\nTo put this in concrete terms: consider a mid-market financial services firm managing compliance across three regulatory regimes simultaneously. Without agentic automation, their compliance team spends 60% of capacity on evidence collection — leaving only 40% for actual risk analysis. That ratio inverts with the right AI infrastructure.",
  "brand-voice": (t) => t
    .replace(/\bgame-changing\b/gi, "enterprise-grade")
    .replace(/\brevolutionary\b/gi, "purpose-built")
    .replace(/\bworld-class\b/gi, "proven at scale")
    .replace(/\binnovative\b/gi, "purpose-built")
    + "\n\n[Brand voice applied: Lyzr Authoritative — replaced 4 hyperbolic terms, tightened passive voice constructions, added one specific proof point anchor.]",
};

function makeTextOpSteps(op: string, selectedText: string): StubStepConfig[] {
  const agentName = op === "brand-voice" ? "Brand Voice Humanizer" : "Text Ops Agent";
  const skillName = op === "brand-voice" ? "brand-voice-aligner" :
    op === "shorten" ? "section-writer (shorten mode)" :
    op === "lengthen" ? "section-writer (lengthen mode)" :
    op === "bullets" ? "section-writer (list mode)" :
    op === "expand" ? "section-writer (expand mode)" : "section-writer";

  return [
    {
      agentName,
      title: `Analyzing selection`,
      thinkingLines: [
        { type: "skill", content: `Executing skill: brief-analyzer`, delayMs: 400 },
        { type: "input", content: `Selection: "${selectedText.slice(0, 80)}${selectedText.length > 80 ? "…" : ""}"`, delayMs: 600 },
        { type: "finding", content: `Intent detected: ${op} operation. Word count: ${selectedText.split(" ").length}. Tone: professional.`, delayMs: 700 },
      ],
      summary: `Selection analyzed — ${selectedText.split(" ").length} words, professional tone`,
    },
    {
      agentName,
      title: `Rewriting (${op})`,
      thinkingLines: [
        { type: "skill", content: `Executing skill: ${skillName}`, delayMs: 500 },
        { type: "input", content: `Applying operation: ${op}. Brand voice: Lyzr Authoritative. KB context loaded.`, delayMs: 700 },
        { type: "finding", content: `Rewrite complete. Changes: tone adjusted, vocabulary aligned to brand guidelines.`, delayMs: 900 },
        { type: "handoff", content: `Opening diff modal for review`, delayMs: 400 },
      ],
      summary: `Rewrite complete — diff ready for review`,
    },
  ];
}

interface TextOpToolbarProps {
  anchorEl: HTMLElement | null;
  visible: boolean;
  onClose: () => void;
}

export function TextOpToolbar({ anchorEl, visible, onClose }: TextOpToolbarProps) {
  const { selectionText, activeDocId, openDiff, updateContent, addGenerationHistoryEntry, documents } = useCanvasStore();
  const { openDrawer: openRepurposeDrawer } = useRepurposeStore();
  const [pos, setPos] = useState<Pos>({ top: 0, left: 0 });
  const [customPrompt, setCustomPrompt] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible || !anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    setPos({ top: rect.top - 56, left: rect.left + rect.width / 2 });
  }, [visible, anchorEl]);

  const runOp = async (op: string) => {
    if (!selectionText || !activeDocId) return;
    onClose();
    const newText = SYNTHETIC_REWRITES[op]?.(selectionText) ?? selectionText;
    const steps = makeTextOpSteps(op, selectionText);
    await runStubWorkflow(`${op} text operation`, steps);
    // After workflow completes, show diff
    const activeDoc = documents.find((d) => d.id === activeDocId);
    openDiff(
      `${op.charAt(0).toUpperCase() + op.slice(1).replace("-", " ")} — AI Rewrite`,
      selectionText,
      newText,
      (accepted) => {
        if (activeDoc) {
          const updatedContent = activeDoc.content.replace(selectionText, accepted);
          updateContent(activeDocId, updatedContent);
          addGenerationHistoryEntry(activeDocId, {
            operation: op,
            originalText: selectionText,
            newText: accepted,
            agentName: op === "brand-voice" ? "Brand Voice Humanizer" : "Text Ops Agent",
          });
        }
      }
    );
  };

  const ops = [
    { id: "humanize",     label: "Humanize",           icon: Sparkles },
    { id: "shorten",      label: "Shorten",            icon: Scissors },
    { id: "lengthen",     label: "Lengthen",           icon: AlignJustify },
    { id: "bullets",      label: "Pointers",           icon: List },
    { id: "expand",       label: "Expand",             icon: ArrowDownToLine },
    { id: "custom",       label: "Custom",             icon: MessageSquare },
    { id: "brand-voice",  label: "Brand Voice (⌘B)",   icon: Wand2 },
    { id: "repurpose",    label: "Repurpose",          icon: Layers },
  ];

  return (
    <AnimatePresence>
      {visible && selectionText && (
        <motion.div
          ref={toolbarRef}
          initial={{ opacity: 0, y: 4, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.97 }}
          transition={{ duration: 0.12 }}
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            transform: "translateX(-50%)",
            zIndex: 150,
            background: DARK_TEXT,
            borderRadius: 10,
            padding: "4px 4px",
            display: "flex",
            alignItems: "center",
            gap: 2,
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
          }}
        >
          {ops.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              title={label}
              onClick={() => {
                if (id === "custom") { setShowCustom(!showCustom); return; }
                if (id === "repurpose") {
                  onClose();
                  openRepurposeDrawer({ type: "text", text: selectionText ?? "", title: "Selected text" });
                  return;
                }
                runOp(id);
              }}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "5px 10px", borderRadius: 7, background: "transparent", border: "none",
                cursor: "pointer", color: "#fff", fontSize: 11.5, fontWeight: 600,
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => { (e.target as HTMLElement).closest("button")!.style.background = "rgba(255,255,255,0.15)"; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).closest("button")!.style.background = "transparent"; }}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}

          {showCustom && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 200, opacity: 1 }}
              style={{ overflow: "hidden", display: "flex", gap: 4 }}
            >
              <input
                autoFocus
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && customPrompt) {
                    runOp("custom");
                    setCustomPrompt("");
                    setShowCustom(false);
                  }
                  if (e.key === "Escape") setShowCustom(false);
                }}
                placeholder="Custom instruction…"
                style={{
                  flex: 1, background: "rgba(255,255,255,0.15)", border: "none", outline: "none",
                  padding: "4px 8px", borderRadius: 6, color: "#fff", fontSize: 11.5,
                }}
              />
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
