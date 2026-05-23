"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, ChevronRight, Sparkles, X, FileText, Globe, Share2,
  Mail, BookOpen, Image as ImageIcon, Maximize2, Wand2, HelpCircle,
  ChevronLeft,
} from "lucide-react";
import { useCanvasStore, type CreationType } from "@/lib/canvas-store";
import {
  creationTypeRegistry, BRAND_VOICES, AUDIENCES, KB_DOCS,
  type CreationTypeDefinition,
} from "@/lib/creation-type-registry";
import { runStubWorkflow } from "@/lib/demo-runner";
import type { StubStepConfig } from "@/lib/demo-runner";
import { getChipSet, type FormChip } from "@/lib/chip-set-registry";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";

const TYPE_ICONS: Record<CreationType, React.ElementType> = {
  blog: FileText,
  "landing-page": Globe,
  social: Share2,
  email: Mail,
  playbook: BookOpen,
  image: ImageIcon,
};

const ALL_TYPES: CreationType[] = ["blog", "landing-page", "social", "email", "playbook", "image"];

type AccordionSection = "app-settings" | "key-message" | "additional-content" | "preferred-length" | "add-more-context" | "create-image";

const SECTION_LABELS: Record<AccordionSection, string> = {
  "app-settings":        "App Settings",
  "key-message":         "Key Message",
  "additional-content":  "Additional Content",
  "preferred-length":    "Preferred Length",
  "add-more-context":    "Add More Context",
  "create-image":        "Create an Image",
};

const SECTION_TIPS: Record<AccordionSection, string> = {
  "app-settings": "These settings tell every downstream agent how to think about your asset. The brand voice shapes how the writer rewrites sentences. The KB documents ground all claims in your actual product.",
  "key-message": "The single most important field. Every section of your asset will reinforce this message. If this is vague, your asset will feel like AI-generated filler. If this is sharp, your asset will land.",
  "additional-content": "For blogs: the outline shapes the argument arc. For social: hashtags and CTAs determine reach and conversion. For email sequences: the step structure determines whether the recipient stays through email 5.",
  "preferred-length": "Different audiences read at different depths. CMOs scan; engineers read deeply. Length should match the audience's expected reading commitment, not your team's content KPIs.",
  "add-more-context": "Optional fields that sharpen specific generations. Don't fill these unless they add specificity — empty is better than vague.",
  "create-image": "Visuals are the difference between a piece that gets shared and a piece that gets scrolled past. Brand-aligned imagery makes the piece feel native to your other content.",
};

function buildGenerateWorkflow(type: CreationType, keyMessage: string): StubStepConfig[] {
  const base: StubStepConfig[] = [
    {
      agentName: "Brief Analyzer",
      title: "Step 1 — Brief Analyzer",
      thinkingLines: [
        { type: "skill", content: "Executing skill: brief-analyzer", delayMs: 300 },
        { type: "input", content: `Type: ${creationTypeRegistry[type].label} · Message: "${keyMessage.slice(0, 80)}…"`, delayMs: 600 },
        { type: "finding", content: "Brief parsed. Intent, tone, and audience confirmed.", delayMs: 900 },
      ],
      summary: `Brief analyzed for ${creationTypeRegistry[type].label}`,
    },
    {
      agentName: "KB Retrieval Agent",
      title: "Step 2 — Knowledge Base Retrieval",
      thinkingLines: [
        { type: "skill", content: "Executing skill: kb-retriever", delayMs: 300 },
        { type: "finding", content: "3 relevant documents found · 11 chunks loaded.", delayMs: 800 },
      ],
      summary: "KB retrieval complete — 3 docs, 11 chunks",
    },
    {
      agentName: "SEO Keyword Researcher",
      title: "Step 3 — SEO Keyword Research",
      thinkingLines: [
        { type: "skill", content: "Executing skill: keyword-research", delayMs: 300 },
        { type: "finding", content: "Primary keyword volume: 2,400/mo · Difficulty: 68 · 14 related entities identified.", delayMs: 900 },
      ],
      summary: "SEO research complete — 14 entities to incorporate",
    },
    {
      agentName: "Outline Generator",
      title: "Step 4 — Outline Generator",
      thinkingLines: [
        { type: "skill", content: "Executing skill: outline-generator", delayMs: 300 },
        { type: "finding", content: "6-section outline generated. Argument arc planned.", delayMs: 1000 },
      ],
      summary: "Outline ready — 6 sections",
    },
    {
      agentName: "Section Writer",
      title: "Step 5 — Section Writer (all sections)",
      thinkingLines: [
        { type: "skill", content: `Executing skill: ${type}-writer`, delayMs: 400 },
        { type: "finding", content: "Sections 1-6 drafted. Content streaming to document.", delayMs: 1500 },
      ],
      summary: "First draft complete — all sections written",
    },
    {
      agentName: "Brand Voice Aligner",
      title: "Step 6 — Brand Voice Aligner",
      thinkingLines: [
        { type: "skill", content: "Executing skill: brand-voice-checker", delayMs: 300 },
        { type: "finding", content: "Adjusted 14 sentences. Removed 6 AI clichés. Tightened 4 hedged phrasings.", delayMs: 900 },
      ],
      summary: "Voice aligned — 14 sentences improved",
    },
    {
      agentName: "Compliance Checker",
      title: "Step 7 — Compliance Check",
      thinkingLines: [
        { type: "skill", content: "Executing skill: brand-qc", delayMs: 300 },
        { type: "finding", content: "No PII detected. 1 claim flagged for verification. Compliance: CONDITIONAL PASS.", delayMs: 800 },
      ],
      summary: "QC passed with 1 note — 1 claim needs verification",
    },
    {
      agentName: "Quality Pass Agent",
      title: "Step 8 — Final Quality Pass",
      thinkingLines: [
        { type: "skill", content: "Executing skill: quality-checker", delayMs: 300 },
        { type: "finding", content: "Transitions smoothed. CTAs confirmed. All checks passed.", delayMs: 700 },
      ],
      summary: "Quality pass complete — document ready",
    },
  ];
  return base;
}

interface AccordionItemProps {
  id: AccordionSection;
  openSection: AccordionSection | null;
  onToggle: (id: AccordionSection) => void;
  children: React.ReactNode;
}

function AccordionItem({ id, openSection, onToggle, children }: AccordionItemProps) {
  const isOpen = openSection === id;
  const [showTip, setShowTip] = useState(false);

  return (
    <div style={{ borderBottom: `1px solid ${BORDER}` }}>
      <button
        onClick={() => onToggle(id)}
        style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "11px 16px", background: "none", border: "none", cursor: "pointer",
          fontSize: 12, fontWeight: 700, color: isOpen ? PRIMARY : DARK_TEXT, textAlign: "left",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {SECTION_LABELS[id]}
          <div style={{ position: "relative" }}>
            <HelpCircle
              size={12}
              style={{ color: MUTED, cursor: "help" }}
              onMouseEnter={() => setShowTip(true)}
              onMouseLeave={() => setShowTip(false)}
            />
            <AnimatePresence>
              {showTip && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  style={{
                    position: "absolute", bottom: "calc(100% + 6px)", left: 0, zIndex: 100,
                    background: "#1a0e06", color: "#f5d9a8", padding: "10px 12px",
                    borderRadius: 9, fontSize: 11, width: 260, lineHeight: 1.55,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.25)", pointerEvents: "none",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {SECTION_TIPS[id]}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <ChevronDown
          size={13}
          style={{ color: MUTED, transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 16px 14px" }}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Chip hover popover ───────────────────────────────────────────────────────
function ChipPopover({ chip }: { chip: FormChip }) {
  return (
    <div style={{
      position: "absolute", bottom: "calc(100% + 6px)", left: 0, zIndex: 100,
      background: "#1a0e06", color: "#f5d9a8", padding: "12px 14px",
      borderRadius: 10, fontSize: 11, width: 260, lineHeight: 1.6,
      boxShadow: "0 8px 24px rgba(0,0,0,0.25)", pointerEvents: "none",
    }}>
      <p style={{ margin: "0 0 8px", fontWeight: 700, color: "#fff", fontSize: 12 }}>{chip.label}</p>
      <p style={{ margin: "0 0 4px", opacity: 0.7, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Will fill:</p>
      <ul style={{ margin: "0 0 0 14px", padding: 0 }}>
        <li style={{ margin: "2px 0" }}>Key Message: &quot;{chip.preview.keyMessage}&quot;</li>
        <li style={{ margin: "2px 0" }}>Audience: {chip.preview.audience}</li>
        <li style={{ margin: "2px 0" }}>Brand Voice: {chip.preview.brandVoice}</li>
        {chip.preview.kbDocs.length > 0 && <li style={{ margin: "2px 0" }}>KB: {chip.preview.kbDocs.slice(0, 2).join(", ")}</li>}
        <li style={{ margin: "2px 0" }}>Length: {chip.preview.length}</li>
      </ul>
      <p style={{ margin: "8px 0 0", opacity: 0.6, fontSize: 10 }}>[Click chip to apply — won&apos;t auto-generate]</p>
    </div>
  );
}

// ─── Enhance Preview ──────────────────────────────────────────────────────────
function EnhancePreview({ original, enhanced, onAccept, onReject, onRegenerate }: {
  original: string;
  enhanced: string;
  onAccept: () => void;
  onReject: () => void;
  onRegenerate: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      style={{ marginTop: 8, border: `1px solid ${BORDER}`, borderRadius: 8, overflow: "hidden" }}
    >
      <div style={{ padding: "8px 10px", background: `${MUTED}15`, borderBottom: `1px solid ${BORDER}` }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>Original</p>
        <p style={{ fontSize: 11, color: MUTED, margin: "4px 0 0", lineHeight: 1.5, textDecoration: "line-through" }}>{original}</p>
      </div>
      <div style={{ padding: "8px 10px", background: `${GREEN}08` }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: GREEN, textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>Enhanced</p>
        <p style={{ fontSize: 11, color: DARK_TEXT, margin: "4px 0 0", lineHeight: 1.55 }}>{enhanced}</p>
      </div>
      <div style={{ display: "flex", gap: 6, padding: "8px 10px", borderTop: `1px solid ${BORDER}`, background: PAGE_BG }}>
        <button
          onClick={onAccept}
          style={{ flex: 1, padding: "6px 0", borderRadius: 6, border: "none", background: GREEN, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
        >
          Accept
        </button>
        <button
          onClick={onRegenerate}
          style={{ padding: "6px 12px", borderRadius: 6, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
        >
          Regenerate
        </button>
        <button
          onClick={onReject}
          style={{ padding: "6px 12px", borderRadius: 6, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
        >
          Keep original
        </button>
      </div>
    </motion.div>
  );
}

// ─── Enhanced key messages (simulated) ────────────────────────────────────────
function enhanceKeyMessage(raw: string, type: CreationType, audience: string): string {
  if (!raw.trim()) {
    return `Thought leadership ${creationTypeRegistry[type].label.toLowerCase()} targeting ${audience}. Anchor the piece on the gap between current manual workflows and what agentic AI enables. Position Lyzr AgenticOS as the auditable, on-prem-capable solution that satisfies both regulatory requirements and internal governance committees. Ground in the BFSI Deployment Case Study from the KB, address the 'why not Moveworks' objection, and close with a soft CTA toward a deployment-readiness assessment.`;
  }
  return `${raw.trim()} — Expanded brief for ${audience}: anchor on the operational pain in regulated industries, introduce the agentic-with-audit-trail framing, reference the Top-10 Indian Bank case study from the KB, address the key competitive objection in a contained paragraph, and close with a concrete CTA. Voice: ${creationTypeRegistry[type].defaultBrandVoice}. Primary CTA: book a deployment-readiness assessment.`;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function CreationFormPanel() {
  const { prefilledType, prefilledScenario, selectedAssetId, closeNewDialog, createDocument, openImageDialog } = useCanvasStore();

  const activeType = prefilledType ?? "blog";
  const def: CreationTypeDefinition = creationTypeRegistry[activeType];

  const [openSection, setOpenSection] = useState<AccordionSection | null>("app-settings");
  const [selectedType, setSelectedType] = useState<CreationType>(activeType);
  const [brandVoice, setBrandVoice] = useState(def.defaultBrandVoice);
  const [audience, setAudience] = useState(def.defaultAudience);
  const [selectedTone, setSelectedTone] = useState(def.toneOptions[0]);
  const [keyMessage, setKeyMessage] = useState("");
  const [selectedKB, setSelectedKB] = useState<string[]>([]);
  const [length, setLength] = useState<"short" | "medium" | "long">(def.defaultLength);
  const [moreContext, setMoreContext] = useState("");
  const [createImage, setCreateImage] = useState(false);
  const [imagePrompt, setImagePrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Enhance state
  const [enhancing, setEnhancing] = useState(false);
  const [enhancedMessage, setEnhancedMessage] = useState<string | null>(null);

  // Chip hover state
  const [hoveredChip, setHoveredChip] = useState<string | null>(null);

  const autoGenerateRef = useRef(false);

  const currentDef = creationTypeRegistry[selectedType];
  const chipSet = getChipSet(selectedAssetId ?? selectedType);

  // Apply prefilled scenario
  useEffect(() => {
    if (!prefilledScenario) return;
    if (prefilledScenario.creationType) setSelectedType(prefilledScenario.creationType);
    if (prefilledScenario.keyMessage) setKeyMessage(prefilledScenario.keyMessage);
    if (prefilledScenario.audience) setAudience(prefilledScenario.audience);
    if (prefilledScenario.brandVoice) setBrandVoice(prefilledScenario.brandVoice);
    if (prefilledScenario.kbDocs) setSelectedKB(prefilledScenario.kbDocs);
    if (prefilledScenario.length) setLength(prefilledScenario.length);
    if (prefilledScenario.tone) setSelectedTone(prefilledScenario.tone);
    if (prefilledScenario.moreContext) setMoreContext(prefilledScenario.moreContext);
    if (prefilledScenario.createImage) setCreateImage(prefilledScenario.createImage);
    if (prefilledScenario.imagePrompt) setImagePrompt(prefilledScenario.imagePrompt);
    if (prefilledScenario.autoGenerate) {
      autoGenerateRef.current = true;
    }
  }, [prefilledScenario]);

  // Auto-generate after prefill
  useEffect(() => {
    if (!autoGenerateRef.current) return;
    if (!prefilledScenario?.keyMessage) return;
    autoGenerateRef.current = false;
    const timer = setTimeout(() => {
      void handleGenerate();
    }, 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefilledScenario]);

  const applyChip = (chip: FormChip) => {
    if (chip.prefill.creationType) setSelectedType(chip.prefill.creationType);
    if (chip.prefill.keyMessage) setKeyMessage(chip.prefill.keyMessage);
    if (chip.prefill.audience) setAudience(chip.prefill.audience);
    if (chip.prefill.brandVoice) setBrandVoice(chip.prefill.brandVoice);
    if (chip.prefill.kbDocs) setSelectedKB(chip.prefill.kbDocs);
    if (chip.prefill.length) setLength(chip.prefill.length);
    if (chip.prefill.tone) setSelectedTone(chip.prefill.tone);
    setOpenSection("key-message");
  };

  const toggleKB = (doc: string) =>
    setSelectedKB((prev) => prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc]);

  const toggleSection = (id: AccordionSection) =>
    setOpenSection((prev) => prev === id ? null : id);

  const handleEnhance = () => {
    setEnhancing(true);
    setTimeout(() => {
      setEnhancedMessage(enhanceKeyMessage(keyMessage, selectedType, audience));
      setEnhancing(false);
    }, 1200);
  };

  const handleGenerate = useCallback(async () => {
    if (selectedType === "image") {
      openImageDialog();
      closeNewDialog();
      return;
    }
    setGenerating(true);
    const workflow = buildGenerateWorkflow(selectedType, keyMessage || currentDef.keyMessagePlaceholder);
    await runStubWorkflow(`${currentDef.label} Generation Pipeline`, workflow);

    const title = keyMessage.trim()
      ? keyMessage.trim().slice(0, 60) + (keyMessage.length > 60 ? "…" : "")
      : `New ${currentDef.label} — ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

    createDocument({
      type: selectedType,
      title,
      content: `# ${title}\n\n[AI-generated content will appear here. The agent has completed drafting — click anywhere in this area to begin editing.]\n\nKey message: ${keyMessage || "(none specified)"}\n\nBrand voice: ${brandVoice} · Audience: ${audience} · Length: ${length}`,
      status: "draft",
      brandVoice,
      audience,
      kbDocs: selectedKB,
      meta: {
        tone: selectedTone,
        length,
        moreContext,
        createImage,
        imagePrompt,
        workflowComplete: true,
      },
    });
    setGenerating(false);
    closeNewDialog();
  }, [selectedType, keyMessage, brandVoice, audience, selectedTone, selectedKB, length, moreContext, createImage, imagePrompt, currentDef, createDocument, closeNewDialog, openImageDialog]);

  if (collapsed) {
    return (
      <div
        style={{ width: 12, flexShrink: 0, background: CARD, borderRight: `1px solid ${BORDER}`, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 12, cursor: "pointer" }}
        onClick={() => setCollapsed(false)}
        title="Expand creation form"
      >
        <ChevronRight size={12} style={{ color: MUTED }} />
      </div>
    );
  }

  return (
    <div style={{ width: 380, flexShrink: 0, background: CARD, borderRight: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "11px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 8, background: PAGE_BG }}>
        <Sparkles size={13} style={{ color: PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, flex: 1 }}>New Creation</span>
        <button onClick={() => setCollapsed(true)} style={{ background: "none", border: "none", cursor: "pointer", padding: 3, borderRadius: 4 }} title="Collapse">
          <Maximize2 size={12} style={{ color: MUTED }} />
        </button>
        <button onClick={closeNewDialog} style={{ background: "none", border: "none", cursor: "pointer", padding: 3, borderRadius: 4 }}>
          <X size={13} style={{ color: MUTED }} />
        </button>
      </div>

      {/* Sample scenario chips */}
      {chipSet.length > 0 && (
        <div style={{ padding: "10px 16px 0", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 6px" }}>Try a scenario</p>
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 10, scrollbarWidth: "none" }}>
            {chipSet.map((chip) => (
              <div key={chip.id} style={{ position: "relative", flexShrink: 0 }}>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => applyChip(chip)}
                  onMouseEnter={() => setHoveredChip(chip.id)}
                  onMouseLeave={() => setHoveredChip(null)}
                  style={{
                    padding: "5px 11px", borderRadius: 999, fontSize: 11, fontWeight: 600,
                    border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY,
                    cursor: "pointer", whiteSpace: "nowrap",
                  }}
                >
                  {chip.label}
                </motion.button>
                <AnimatePresence>
                  {hoveredChip === chip.id && (
                    <motion.div key="pop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ChipPopover chip={chip} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Accordion */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* App Settings */}
        <AccordionItem id="app-settings" openSection={openSection} onToggle={toggleSection}>
          <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 8px" }}>Asset Type</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
            {ALL_TYPES.map((t) => {
              const Icon = TYPE_ICONS[t];
              const active = selectedType === t;
              return (
                <button key={t} onClick={() => setSelectedType(t)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 999, border: `1px solid ${active ? PRIMARY : BORDER}`, background: active ? PRIMARY : PAGE_BG, color: active ? "#fff" : MUTED, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                  <Icon size={10} /> {creationTypeRegistry[t].shortLabel}
                </button>
              );
            })}
          </div>

          <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>Brand Voice</label>
          <select value={brandVoice} onChange={(e) => setBrandVoice(e.target.value)} style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT, background: PAGE_BG, outline: "none", marginBottom: 12 }}>
            {BRAND_VOICES.map((v) => <option key={v}>{v}</option>)}
          </select>

          <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>Audience</label>
          <select value={audience} onChange={(e) => setAudience(e.target.value)} style={{ width: "100%", padding: "7px 10px", borderRadius: 7, border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT, background: PAGE_BG, outline: "none", marginBottom: 12 }}>
            {AUDIENCES.map((a) => <option key={a}>{a}</option>)}
          </select>

          <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>Tone</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {currentDef.toneOptions.map((t) => (
              <button key={t} onClick={() => setSelectedTone(t)} style={{ padding: "4px 9px", borderRadius: 999, fontSize: 11, cursor: "pointer", border: `1px solid ${selectedTone === t ? PRIMARY : BORDER}`, background: selectedTone === t ? `${PRIMARY}15` : PAGE_BG, color: selectedTone === t ? PRIMARY : MUTED, fontWeight: selectedTone === t ? 700 : 500 }}>
                {t}
              </button>
            ))}
          </div>
        </AccordionItem>

        {/* Key Message */}
        <AccordionItem id="key-message" openSection={openSection} onToggle={toggleSection}>
          <div style={{ position: "relative" }}>
            <textarea
              value={keyMessage}
              onChange={(e) => setKeyMessage(e.target.value)}
              placeholder={currentDef.keyMessagePlaceholder}
              rows={4}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT, background: PAGE_BG, outline: "none", resize: "vertical", fontFamily: "inherit", lineHeight: 1.6, boxSizing: "border-box" }}
            />
            <button
              onClick={handleEnhance}
              disabled={enhancing}
              style={{
                position: "absolute", bottom: 8, right: 8, display: "flex", alignItems: "center", gap: 5,
                padding: "4px 10px", borderRadius: 999, border: `1px solid ${PRIMARY}40`,
                background: CARD, color: PRIMARY, fontSize: 11, fontWeight: 700,
                cursor: enhancing ? "not-allowed" : "pointer", opacity: enhancing ? 0.6 : 1,
              }}
            >
              <Wand2 size={11} /> {enhancing ? "Enhancing…" : "✦ Enhance"}
            </button>
          </div>
          <AnimatePresence>
            {enhancedMessage && (
              <EnhancePreview
                original={keyMessage}
                enhanced={enhancedMessage}
                onAccept={() => { setKeyMessage(enhancedMessage); setEnhancedMessage(null); }}
                onReject={() => setEnhancedMessage(null)}
                onRegenerate={() => {
                  setEnhancedMessage(null);
                  setTimeout(handleEnhance, 100);
                }}
              />
            )}
          </AnimatePresence>
        </AccordionItem>

        {/* Additional Content */}
        <AccordionItem id="additional-content" openSection={openSection} onToggle={toggleSection}>
          <p style={{ fontSize: 11, color: MUTED, margin: "0 0 10px", lineHeight: 1.5 }}>Select knowledge base documents to include as context.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {KB_DOCS.map((doc) => (
              <label key={doc} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "6px 8px", borderRadius: 7, border: `1px solid ${selectedKB.includes(doc) ? `${PRIMARY}40` : BORDER}`, background: selectedKB.includes(doc) ? `${PRIMARY}08` : PAGE_BG }}>
                <input type="checkbox" checked={selectedKB.includes(doc)} onChange={() => toggleKB(doc)} style={{ accentColor: PRIMARY, width: 13, height: 13 }} />
                <span style={{ fontSize: 11.5, color: selectedKB.includes(doc) ? DARK_TEXT : MUTED, fontWeight: selectedKB.includes(doc) ? 600 : 400 }}>{doc}</span>
              </label>
            ))}
          </div>
        </AccordionItem>

        {/* Preferred Length */}
        <AccordionItem id="preferred-length" openSection={openSection} onToggle={toggleSection}>
          <div style={{ display: "flex", gap: 5 }}>
            {(["short", "medium", "long"] as const).map((l) => (
              <button key={l} onClick={() => setLength(l)} style={{ flex: 1, padding: "7px 4px", borderRadius: 7, fontSize: 11.5, fontWeight: 600, border: `1px solid ${length === l ? PRIMARY : BORDER}`, background: length === l ? PRIMARY : PAGE_BG, color: length === l ? "#fff" : MUTED, cursor: "pointer", textTransform: "capitalize" }}>
                {l.charAt(0).toUpperCase() + l.slice(1)}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 10, color: MUTED, margin: "8px 0 0", lineHeight: 1.4 }}>
            {length === "short" ? "~300–600 words / 1–2 paragraphs" : length === "medium" ? "~800–1,400 words / full article" : "~1,800–3,000 words / comprehensive deep-dive"}
          </p>
        </AccordionItem>

        {/* Add More Context */}
        <AccordionItem id="add-more-context" openSection={openSection} onToggle={toggleSection}>
          <textarea
            value={moreContext}
            onChange={(e) => setMoreContext(e.target.value)}
            placeholder={currentDef.contextPlaceholder}
            rows={4}
            style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT, background: PAGE_BG, outline: "none", resize: "vertical", fontFamily: "inherit", lineHeight: 1.6, boxSizing: "border-box" }}
          />
        </AccordionItem>

        {/* Create an Image */}
        <AccordionItem id="create-image" openSection={openSection} onToggle={toggleSection}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: DARK_TEXT }}>Generate a cover image</span>
            <button
              onClick={() => setCreateImage((v) => !v)}
              style={{ width: 38, height: 20, borderRadius: 999, border: "none", cursor: "pointer", background: createImage ? GREEN : BORDER, position: "relative", transition: "background 0.2s" }}
            >
              <div style={{ position: "absolute", top: 2, left: createImage ? 18 : 2, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
            </button>
          </div>
          <AnimatePresence>
            {createImage && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <textarea
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="Describe the image (e.g. 'Futuristic AI agent dashboard in a bank')"
                  rows={3}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 12, color: DARK_TEXT, background: PAGE_BG, outline: "none", resize: "vertical", fontFamily: "inherit", lineHeight: 1.6, boxSizing: "border-box" }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </AccordionItem>
      </div>

      {/* Generate now CTA */}
      <div style={{ padding: 16, borderTop: `1px solid ${BORDER}`, background: PAGE_BG }}>
        <motion.button
          whileHover={{ opacity: 0.92 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => void handleGenerate()}
          disabled={generating}
          style={{ width: "100%", padding: "12px 0", borderRadius: 10, border: "none", background: generating ? MUTED : PRIMARY, color: "#fff", fontSize: 13, fontWeight: 700, cursor: generating ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}
        >
          <Sparkles size={14} />
          {generating ? "Generating…" : "Generate now"}
        </motion.button>
        <p style={{ fontSize: 10, color: MUTED, textAlign: "center", margin: "6px 0 0" }}>
          Powered by Lyzr AgenticOS · ~15–45 seconds
        </p>
      </div>
    </div>
  );
}
