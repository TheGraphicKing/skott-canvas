import { create } from "zustand";
import type { IntelligencePool } from "./intelligence-pool";
import type { StubStepConfig } from "./demo-runner";
import { runStubWorkflow } from "./demo-runner";
import { DEMO_BFSI_POOL } from "./intelligence-pool";
import { FORMAT_GROUPS, getFormat } from "./target-format-library";

// ─── Types ────────────────────────────────────────────────────────────────────

export type RepurposeSource = {
  type: "pool" | "url" | "text" | "canvas-doc";
  poolId?: string;
  url?: string;
  text?: string;
  docId?: string;
  title: string;
};

export type OutputCard = {
  id: string;
  formatId: string;
  formatLabel: string;
  category: string;
  audience: string;
  title: string;
  body: string;
  predictedScore: number;
  scheduledSlot: string | null;
  status: "pending" | "approved" | "discarded" | "pivoted";
};

interface RepurposeStore {
  // drawer
  drawerOpen: boolean;
  openDrawer: (source?: RepurposeSource) => void;
  closeDrawer: () => void;

  // input config
  source: RepurposeSource | null;
  setSource: (s: RepurposeSource) => void;
  selectedFormats: string[];
  toggleFormat: (formatId: string) => void;
  selectAllFormats: () => void;
  clearFormats: () => void;
  audience: string;
  setAudience: (a: string) => void;
  distributionWindow: string;
  setDistributionWindow: (d: string) => void;
  brandVoice: string;
  setBrandVoice: (v: string) => void;
  includeSources: boolean;
  toggleIncludeSources: () => void;
  generateVisuals: boolean;
  toggleGenerateVisuals: () => void;

  // run state
  running: boolean;
  runComplete: boolean;
  activePool: IntelligencePool | null;

  // output
  outputCards: OutputCard[];
  approveCard: (id: string) => void;
  discardCard: (id: string) => void;
  pivotCard: (id: string) => void;
  scheduleCard: (id: string, slot: string) => void;
  downloadAll: () => void;
  exportICS: () => void;

  // trigger
  runRepurposeEngine: () => Promise<void>;
  reset: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function allFormatIds(): string[] {
  return FORMAT_GROUPS.flatMap((g) => g.formatIds);
}

function generateCard(
  formatId: string,
  formatLabel: string,
  category: string,
  audience: string,
  pool: IntelligencePool
): OutputCard {
  const thesis = pool.coreThesis.sentence;
  const firstEvidence = pool.evidenceUnits[0]?.content ?? "";
  const quotable = pool.quotableLines[0]?.line ?? "";
  const title = `${formatLabel}: ${pool.sourceArtifact.title.split("—")[0].trim()}`;

  const bodyMap: Record<string, string> = {
    "linkedin-post": `🔑 ${thesis}\n\n${firstEvidence}\n\n${quotable}\n\n#AI #BFSI #Compliance`,
    "linkedin-carousel": `Slide 1: ${thesis}\nSlide 2: ${firstEvidence}\nSlide 3: ${quotable}\nSlide 4: Learn more →`,
    "x-thread": `1/ ${thesis}\n2/ ${firstEvidence}\n3/ ${quotable}\n4/ Full breakdown 🧵`,
    "blog-post-longform": `# ${title}\n\n${thesis}\n\n## The Problem\n${firstEvidence}\n\n## The Solution\nAI agents designed for compliance deliver machine-readable audit trails...\n\n${quotable}`,
    "cold-outbound-email": `Subject: How [Company] can cut compliance review time by 78%\n\nHi {{FirstName}},\n\n${firstEvidence}\n\n${thesis}\n\nWorth a 15-minute call?`,
    "abm-one-pager": `## AI Compliance for ${audience}\n\n**Core Thesis:** ${thesis}\n\n**Key Proof:** ${firstEvidence}\n\n**Quotable:** "${quotable}"`,
    "glossary-entry": `**AI Compliance Agent** — ${thesis} Often deployed in regulated industries where ${firstEvidence.toLowerCase()}`,
  };

  const body = bodyMap[formatId] ?? `**${title}**\n\n${thesis}\n\n${firstEvidence}`;

  return {
    id: `card_${formatId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    formatId,
    formatLabel,
    category,
    audience,
    title,
    body,
    predictedScore: Math.round(62 + Math.random() * 30),
    scheduledSlot: null,
    status: "pending",
  };
}

function generateOutputCards(
  selectedFormats: string[],
  audience: string,
  pool: IntelligencePool
): OutputCard[] {
  const cards: OutputCard[] = [];
  for (const group of FORMAT_GROUPS) {
    for (const formatId of group.formatIds) {
      if (selectedFormats.includes(formatId)) {
        const def = getFormat(formatId);
        const label = def?.displayName ?? formatId;
        cards.push(generateCard(formatId, label, group.label, audience, pool));
      }
    }
  }
  return cards;
}

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── 9-Agent step configurations ─────────────────────────────────────────────

function buildRepurposeSteps(pool: IntelligencePool, formats: string[]): StubStepConfig[] {
  return [
    {
      agentName: "Source Ingestor",
      title: "Ingesting and normalizing source artifact",
      thinkingLines: [
        { type: "skill", content: "Executing skill: source-ingestor", delayMs: 300 },
        { type: "input", content: `Source: "${pool.sourceArtifact.title}" (${pool.sourceArtifact.type})`, delayMs: 500 },
        { type: "finding", content: `Content length: ${pool.sourceArtifact.normalizedContent.length} chars. Metadata: ${Object.keys(pool.sourceArtifact.sourceMetadata).join(", ")}.`, delayMs: 700 },
        { type: "finding", content: "Normalization complete — cleaned HTML tags, extracted structured sections, resolved abbreviations.", delayMs: 600 },
        { type: "handoff", content: `Handing off normalized content to Source Decomposer (poolId: ${pool.poolId})`, delayMs: 400 },
      ],
      summary: `Source normalized — ${pool.sourceArtifact.type} artifact ingested, poolId: ${pool.poolId}`,
    },
    {
      agentName: "Source Decomposer",
      title: "Decomposing artifact into Intelligence Pool",
      thinkingLines: [
        { type: "skill", content: "Executing skill: brief-analyzer + evidence-extractor", delayMs: 400 },
        { type: "finding", content: `Core thesis identified (confidence: ${pool.coreThesis.confidence}): "${pool.coreThesis.sentence.slice(0, 80)}…"`, delayMs: 800 },
        { type: "finding", content: `Extracted ${pool.subTheses.length} sub-theses, ${pool.evidenceUnits.length} evidence units (${pool.evidenceUnits.filter(e => e.strength === "primary").length} primary).`, delayMs: 700 },
        { type: "finding", content: `Identified ${pool.quotableLines.length} quotable lines, ${pool.counterArguments.length} counter-arguments, ${pool.tensionPoints.length} tension points.`, delayMs: 600 },
        { type: "finding", content: `Stakeholder POVs mapped: ${pool.stakeholderPOVs.map(s => s.stakeholderRole).join(", ")}.`, delayMs: 500 },
        { type: "handoff", content: "Intelligence Pool sealed. Forwarding to Source-of-Source Expansion agent.", delayMs: 300 },
      ],
      summary: `Pool decomposed — ${pool.evidenceUnits.length} evidence units, ${pool.quotableLines.length} quotables, ${pool.stakeholderPOVs.length} stakeholder POVs`,
    },
    {
      agentName: "Source-of-Source Expansion",
      title: "Expanding intelligence with secondary sources",
      thinkingLines: [
        { type: "skill", content: "Executing skill: kb-retriever + web-search-agent", delayMs: 500 },
        { type: "input", content: `Querying Knowledge Base for supporting context on: "${pool.subTheses[0]?.sentence.slice(0, 60)}…"`, delayMs: 700 },
        { type: "finding", content: "KB hit: 3 related articles on BFSI compliance automation. Confidence boost: +0.06.", delayMs: 800 },
        { type: "finding", content: "External signal: RBI circular (2024-09-12) on AI governance — directly supports sub-thesis 2.", delayMs: 700 },
        { type: "finding", content: `Tension point exploitation confirmed: "${pool.tensionPoints[0]?.tension}" — strong hook potential for X thread.`, delayMs: 600 },
        { type: "handoff", content: "Expanded pool forwarded to Format Selector.", delayMs: 300 },
      ],
      summary: "Secondary sources merged — 3 KB hits, 1 external regulatory signal, tension points validated",
    },
    {
      agentName: "Format Selector",
      title: "Selecting and prioritizing output formats",
      thinkingLines: [
        { type: "skill", content: "Executing skill: audience-mapper + format-ranker", delayMs: 400 },
        { type: "input", content: `Requested formats: ${formats.length}. Evaluating fit against audience profile and evidence density.`, delayMs: 600 },
        { type: "finding", content: `High-fit formats (score ≥ 80): linkedin-post, x-thread, cold-outbound-email, abm-one-pager.`, delayMs: 700 },
        { type: "finding", content: `Moderate-fit: blog-post-longform, whitepaper-chapter, linkedin-carousel (require visual assets).`, delayMs: 600 },
        { type: "finding", content: `Flagged low-fit: instagram-carousel (insufficient visual concept data). Proceeding anyway per user selection.`, delayMs: 500 },
        { type: "handoff", content: "Format selection finalized. Dispatching to Re-Authoring agent per format.", delayMs: 300 },
      ],
      summary: `${formats.length} formats evaluated — 4 high-fit, 3 moderate, priorities set`,
    },
    {
      agentName: "Re-Authoring Agent",
      title: "Generating all format outputs from Intelligence Pool",
      thinkingLines: [
        { type: "skill", content: "Executing skill: blog-writer + social-media-writer + email-writer + deck-writer", delayMs: 600 },
        { type: "input", content: `Generating ${formats.length} format outputs. Core thesis: "${pool.coreThesis.sentence.slice(0, 60)}…"`, delayMs: 500 },
        { type: "finding", content: `LinkedIn post drafted — hook: "${pool.quotableLines[3]?.line.slice(0, 50)}…" (ev1 anchored).`, delayMs: 800 },
        { type: "finding", content: "X thread drafted — 7 posts. Opens with ev1 stat, closes with tension point hook.", delayMs: 700 },
        { type: "finding", content: "Cold outbound email drafted — subject line A/B variant generated. CTA: 15-min call.", delayMs: 700 },
        { type: "finding", content: `${formats.length} outputs generated. Average word count: 340. Quotable density: 1 per 120 words.`, delayMs: 600 },
        { type: "handoff", content: "Draft bundle forwarded to Differentiation Auditor.", delayMs: 300 },
      ],
      summary: `${formats.length} drafts generated — all formats authored from shared Intelligence Pool`,
    },
    {
      agentName: "Differentiation Auditor",
      title: "Auditing for differentiation and avoiding self-cannibalization",
      thinkingLines: [
        { type: "skill", content: "Executing skill: differentiation-checker + overlap-detector", delayMs: 500 },
        { type: "finding", content: "Scanning for content overlap across output bundle…", delayMs: 600 },
        { type: "finding", content: "Detected 2 outputs using identical opening stat (ev1). Applying variance: one uses ev2 instead.", delayMs: 800 },
        { type: "finding", content: "LinkedIn post and LinkedIn article share 3 identical sentences. Article variant resequenced.", delayMs: 700 },
        { type: "finding", content: "Differentiation score: 91/100. 0 outputs flagged as duplicates. 2 minor overlaps resolved.", delayMs: 600 },
        { type: "handoff", content: "Audited bundle forwarded to Visual Asset Generator.", delayMs: 300 },
      ],
      summary: "Differentiation audit passed — 2 overlaps resolved, bundle score: 91/100",
    },
    {
      agentName: "Visual Asset Generator",
      title: "Generating visual concept briefs per output",
      thinkingLines: [
        { type: "skill", content: "Executing skill: visual-concept-generator + image-brief-writer", delayMs: 500 },
        { type: "finding", content: `Visual concept pool: ${pool.visualConcepts.length} concepts available (${pool.visualConcepts.map(v => v.type).join(", ")}).`, delayMs: 700 },
        { type: "finding", content: `LinkedIn carousel: mapped to vc2 (3-layer compliance stack diagram). Rendering: isometric style.`, delayMs: 700 },
        { type: "finding", content: `X thread: before-after timeline (vc1) — 5-day vs 4-hour comparison. Social card format.`, delayMs: 600 },
        { type: "finding", content: `ABM one-pager: comparison table (vc3) — Lyzr vs Moveworks on 6 dimensions.`, delayMs: 600 },
        { type: "handoff", content: "Visual briefs attached to relevant output cards. Forwarding to Distribution Sequencer.", delayMs: 300 },
      ],
      summary: `${pool.visualConcepts.length} visual concepts assigned — all formats have asset briefs`,
    },
    {
      agentName: "Distribution Sequencer",
      title: "Scheduling output distribution timeline",
      thinkingLines: [
        { type: "skill", content: "Executing skill: calendar-scheduler + channel-optimizer", delayMs: 500 },
        { type: "input", content: "Distribution window: 30 days. Channels: LinkedIn, X, email, CRM.", delayMs: 600 },
        { type: "finding", content: "LinkedIn peak engagement: Tue/Thu 8–10am. Sequencing 4 LinkedIn pieces across 2 weeks.", delayMs: 700 },
        { type: "finding", content: "X thread: Monday morning. 7-post thread with 4-hour spacing for maximum reach.", delayMs: 600 },
        { type: "finding", content: "Cold outbound email: Wednesday 10am. Follow-up sequence: +3 day, +7 day.", delayMs: 600 },
        { type: "finding", content: `Distribution calendar generated — ${formats.length} events across 30-day window. ICS export ready.`, delayMs: 500 },
        { type: "handoff", content: "Sequence locked. Forwarding to Performance Predictor for scoring.", delayMs: 300 },
      ],
      summary: `Distribution scheduled — ${formats.length} outputs across 30 days, ICS export ready`,
    },
    {
      agentName: "Performance Predictor",
      title: "Predicting engagement scores and reach estimates",
      thinkingLines: [
        { type: "skill", content: "Executing skill: performance-predictor + benchmark-comparator", delayMs: 500 },
        { type: "finding", content: "Loading platform benchmarks: LinkedIn (3.8% avg engagement), X (0.9%), Email (22% open rate).", delayMs: 700 },
        { type: "finding", content: "LinkedIn post predicted CTR: 4.6% (+21% above benchmark) — strong hook from ev1 stat.", delayMs: 700 },
        { type: "finding", content: "Cold outbound email predicted open rate: 31% — subject line A/B variant 2 recommended.", delayMs: 600 },
        { type: "finding", content: "X thread predicted impressions: 12,400 — tension point hook exceeds category average by 34%.", delayMs: 600 },
        { type: "finding", content: `Bundle predicted pipeline influence: $2.4M over 90 days (${formats.length} formats × audience reach model).`, delayMs: 700 },
        { type: "handoff", content: "Scores attached to all output cards. Repurpose Engine complete.", delayMs: 300 },
      ],
      summary: `Performance predictions complete — bundle predicted $2.4M pipeline influence over 90 days`,
    },
  ];
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useRepurposeStore = create<RepurposeStore>((set, get) => ({
  drawerOpen: false,
  openDrawer: (source) => {
    if (source) set({ source, drawerOpen: true });
    else set({ drawerOpen: true });
  },
  closeDrawer: () => set({ drawerOpen: false }),

  source: {
    type: "pool",
    poolId: DEMO_BFSI_POOL.poolId,
    title: DEMO_BFSI_POOL.sourceArtifact.title,
  },
  setSource: (s) => set({ source: s }),

  selectedFormats: ["linkedin-post", "x-thread", "blog-post-longform", "cold-outbound-email", "abm-one-pager"],
  toggleFormat: (formatId) =>
    set((s) => ({
      selectedFormats: s.selectedFormats.includes(formatId)
        ? s.selectedFormats.filter((f) => f !== formatId)
        : [...s.selectedFormats, formatId],
    })),
  selectAllFormats: () => set({ selectedFormats: allFormatIds() }),
  clearFormats: () => set({ selectedFormats: [] }),

  audience: "Chief Compliance Officer, CFO",
  setAudience: (a) => set({ audience: a }),
  distributionWindow: "30 days",
  setDistributionWindow: (d) => set({ distributionWindow: d }),
  brandVoice: "Lyzr Authoritative",
  setBrandVoice: (v) => set({ brandVoice: v }),
  includeSources: true,
  toggleIncludeSources: () => set((s) => ({ includeSources: !s.includeSources })),
  generateVisuals: true,
  toggleGenerateVisuals: () => set((s) => ({ generateVisuals: !s.generateVisuals })),

  running: false,
  runComplete: false,
  activePool: DEMO_BFSI_POOL,

  outputCards: [],
  approveCard: (id) =>
    set((s) => ({ outputCards: s.outputCards.map((c) => c.id === id ? { ...c, status: "approved" } : c) })),
  discardCard: (id) =>
    set((s) => ({ outputCards: s.outputCards.map((c) => c.id === id ? { ...c, status: "discarded" } : c) })),
  pivotCard: (id) =>
    set((s) => ({ outputCards: s.outputCards.map((c) => c.id === id ? { ...c, status: "pivoted" } : c) })),
  scheduleCard: (id, slot) =>
    set((s) => ({ outputCards: s.outputCards.map((c) => c.id === id ? { ...c, scheduledSlot: slot } : c) })),

  downloadAll: () => {
    const { outputCards } = get();
    const approvedOrPending = outputCards.filter((c) => c.status !== "discarded");
    if (approvedOrPending.length === 0) return;
    approvedOrPending.forEach((card, i) => {
      setTimeout(() => {
        downloadBlob(
          `${card.title}\n\n${card.body}`,
          `${card.formatId}-${i + 1}.txt`,
          "text/plain"
        );
      }, i * 150);
    });
  },

  exportICS: () => {
    const { outputCards, source } = get();
    const approvedOrPending = outputCards.filter((c) => c.scheduledSlot || c.status === "approved");
    const now = new Date();

    const icsEvents = approvedOrPending.map((card, i) => {
      const start = new Date(now.getTime() + (i + 1) * 3 * 24 * 60 * 60 * 1000);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      const dtstart = start.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const dtend = end.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      return [
        "BEGIN:VEVENT",
        `DTSTART:${dtstart}`,
        `DTEND:${dtend}`,
        `SUMMARY:Publish: ${card.title.slice(0, 60)}`,
        `DESCRIPTION:Format: ${card.formatLabel}\\nAudience: ${card.audience}\\nScore: ${card.predictedScore}`,
        `UID:skott-repurpose-${card.id}@lyzr.ai`,
        "END:VEVENT",
      ].join("\r\n");
    });

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Skott by Lyzr//Repurpose Engine//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      ...icsEvents,
      "END:VCALENDAR",
    ].join("\r\n");

    downloadBlob(ics, `repurpose-schedule-${source?.title.slice(0, 20).replace(/\s/g, "-") ?? "export"}.ics`, "text/calendar");
  },

  runRepurposeEngine: async () => {
    const { selectedFormats, audience, source } = get();
    if (selectedFormats.length === 0) return;

    set({ running: true, runComplete: false, outputCards: [] });

    const pool = DEMO_BFSI_POOL;
    set({ activePool: pool });

    const steps = buildRepurposeSteps(pool, selectedFormats);
    await runStubWorkflow("Content Repurposing Engine", steps);

    const cards = generateOutputCards(selectedFormats, audience, pool);
    set({ running: false, runComplete: true, outputCards: cards });
  },

  reset: () =>
    set({
      running: false,
      runComplete: false,
      outputCards: [],
      activePool: DEMO_BFSI_POOL,
    }),
}));
