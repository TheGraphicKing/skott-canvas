"use client";

import { create } from "zustand";

export type CreationType = "blog" | "landing-page" | "social" | "email" | "playbook" | "image";

export type DocStatus =
  | "draft"
  | "generating"
  | "in-review"
  | "approved"
  | "published"
  | "changes-requested"
  | "failed";

export interface PrefilledFormData {
  assetId?: string;
  creationType?: CreationType;
  keyMessage?: string;
  audience?: string;
  brandVoice?: string;
  kbDocs?: string[];
  length?: "short" | "medium" | "long";
  tone?: string;
  moreContext?: string;
  createImage?: boolean;
  imagePrompt?: string;
  autoGenerate?: boolean;
}

export interface GenerationHistoryEntry {
  id: string;
  operation: string;
  originalText: string;
  newText: string;
  agentName: string;
  timestamp: number;
}

export interface AISuggestion {
  id: string;
  text: string;
  type: "shorten" | "strengthen" | "add-proof" | "move-cta" | "general";
  applied: boolean;
}

export interface CanvasDocument {
  id: string;
  type: CreationType;
  title: string;
  content: string;
  status: DocStatus;
  createdAt: number;
  updatedAt: number;
  brandVoice: string;
  audience: string;
  kbDocs: string[];
  meta: Record<string, unknown>;
  generationHistory: GenerationHistoryEntry[];
  aiSuggestions: AISuggestion[];
  seoScore: SeoScore | null;
  // extended lifecycle fields
  assetId?: string;
  reviewers?: string[];
  reviewDeadline?: number;
  errorMessage?: string;
}

export interface SeoScore {
  score: number;
  entityCoverage: number;
  relatedImportance: number;
  wordCount: number;
  competitorAvgWordCount: number;
  lastUpdated: number;
}

export interface DiffState {
  isOpen: boolean;
  operation: string;
  originalText: string;
  newText: string;
  onAccept: ((newText: string) => void) | null;
}

export type RightPanelTab = "ai-assist" | "outline" | "seo" | "compliance" | "history";

interface CanvasStore {
  documents: CanvasDocument[];
  activeDocId: string | null;

  leftRailOpen: boolean;
  rightRailOpen: boolean;
  typeFilter: "all" | CreationType;
  searchQuery: string;
  focusMode: boolean;

  rightPanelTab: RightPanelTab;

  newDialogOpen: boolean;
  prefilledType: CreationType | null;
  prefilledScenario: PrefilledFormData | null;
  selectedAssetId: string | null;

  imageDialogOpen: boolean;

  diff: DiffState;

  selectionText: string;
  selectionRange: { start: number; end: number } | null;

  // gallery filter state
  galleryFilter: string;
  gallerySearch: string;

  // dismissed recommendation IDs
  dismissedRecommendations: string[];

  actions: {
    openNewDialog:     (type?: CreationType) => void;
    closeNewDialog:    () => void;
    openNewDialogWithScenario: (scenario: PrefilledFormData) => void;
    openImageDialog:   () => void;
    closeImageDialog:  () => void;
    toggleFocusMode:   () => void;
    setRightPanelTab:  (tab: RightPanelTab) => void;
    setPrefilledScenario: (s: PrefilledFormData | null) => void;
    setSelectedAssetId: (id: string | null) => void;
    setGalleryFilter: (f: string) => void;
    setGallerySearch: (q: string) => void;
    dismissRecommendation: (id: string) => void;

    createDocument: (doc: Omit<CanvasDocument, "id" | "createdAt" | "updatedAt" | "generationHistory" | "aiSuggestions" | "seoScore">) => string;
    setActiveDoc:   (id: string | null) => void;
    updateContent:  (id: string, content: string) => void;
    updateTitle:    (id: string, title: string) => void;
    updateStatus:   (id: string, status: DocStatus) => void;
    deleteDocument: (id: string) => void;
    duplicateDocument: (id: string) => void;

    setTypeFilter:  (f: "all" | CreationType) => void;
    setSearchQuery: (q: string) => void;
    toggleLeftRail: () => void;
    toggleRightRail: () => void;

    openDiff:  (op: string, original: string, newText: string, onAccept: (t: string) => void) => void;
    closeDiff: () => void;

    addGenerationHistoryEntry: (docId: string, entry: Omit<GenerationHistoryEntry, "id" | "timestamp">) => void;
    setAiSuggestions: (docId: string, suggestions: AISuggestion[]) => void;
    applySuggestion:  (docId: string, suggestionId: string) => void;
    setSeoScore: (docId: string, score: SeoScore) => void;

    setSelection: (text: string, range: { start: number; end: number } | null) => void;
  };
}

// Keep top-level shortcuts for backward compat with existing callers
type LegacyCanvasStore = Omit<CanvasStore, "actions"> & CanvasStore["actions"];

const SEED_DOCS: CanvasDocument[] = [
  {
    id: "doc_seed1",
    type: "blog",
    title: "AI Agents for BFSI Compliance: A 2025 Guide",
    content: `# AI Agents for BFSI Compliance: A 2025 Guide

The compliance burden on banking, financial services, and insurance firms has never been heavier. Regulatory updates arrive faster than manual workflows can absorb them, audit trails span dozens of disconnected systems, and the cost of a single compliance failure can reach eight figures.

Agentic AI changes this calculus. Unlike traditional automation, which executes fixed rules, AI agents reason about novel situations, retrieve relevant policies from memory, and take multi-step actions — all while maintaining a complete audit log.

## Why Manual Compliance is Breaking

Compliance teams at mid-to-large BFSI firms currently operate across an average of 14 separate systems. A regulation change at RBI or SEBI triggers a cascade of manual updates across policy documents, training materials, control checklists, and audit logs — each touch point a potential source of error or delay.

The Lyzr AgenticOS platform addresses this by deploying specialized compliance agents that monitor regulatory feeds, cross-reference internal policy libraries, flag discrepancies, and generate pre-filled compliance reports — all without human intervention in the detection layer.`,
    status: "draft",
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 3600000,
    brandVoice: "Lyzr Authoritative",
    audience: "Enterprise CMO",
    kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"],
    meta: { targetKeyword: "AI agents BFSI compliance", wordCount: 2100 },
    generationHistory: [],
    aiSuggestions: [
      { id: "s1", text: "The introduction could be shorter — cut to the core insight by line 3.", type: "shorten", applied: false },
      { id: "s2", text: "Add a specific compliance failure cost stat to the opening paragraph.", type: "add-proof", applied: false },
      { id: "s3", text: "Your CTA is missing — add a 'Book a demo' link at the end.", type: "move-cta", applied: false },
    ],
    seoScore: {
      score: 72,
      entityCoverage: 0.61,
      relatedImportance: 0.68,
      wordCount: 847,
      competitorAvgWordCount: 2100,
      lastUpdated: Date.now() - 3600000,
    },
  },
  {
    id: "doc_seed2",
    type: "email",
    title: "BFSI Lead Nurture — 5-Email Sequence",
    content: `Email 1: The Compliance Wake-Up Call\nSubject: Your compliance team is working 3× harder than it should be\n\nHi [First Name],\n\nIf your compliance team is still manually cross-referencing regulatory updates with internal policies, you're solving a 2025 problem with 2010 tools.\n\nLyzr's compliance agents do this automatically — and maintain a full audit trail that satisfies RBI, SEBI, and ISO 27001 requirements simultaneously.\n\nWould 20 minutes to see this in action be worth it?\n\n[Book a demo]\n\n---\n\nEmail 2: The Case Study\nSubject: How a top-10 Indian bank cut compliance review time by 67%`,
    status: "in-review",
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 7200000,
    brandVoice: "Lyzr Conversational",
    audience: "BFSI IT Decision Maker",
    kbDocs: ["BFSI Deployment Case Study"],
    meta: { emailType: "nurture", emailCount: 5, delayDays: 3 },
    generationHistory: [],
    aiSuggestions: [],
    seoScore: null,
    reviewers: ["CMO", "Compliance Lead"],
  },
  {
    id: "doc_seed3",
    type: "social",
    title: "LinkedIn: Enterprise AI Agents Carousel",
    content: `Slide 1: 5 Reasons Enterprises Choose On-Prem AI Agents\n\nSlide 2: #1 Data never leaves your perimeter\nOn-prem deployment means your proprietary training data, customer records, and IP stay on your infrastructure. No API logs, no third-party data residency risk.\n\nSlide 3: #2 Compliance-first by architecture\nRegulated industries (BFSI, healthcare, government) can't send PII to external APIs. On-prem agents satisfy data sovereignty requirements without compromise.\n\nSlide 4: #3 Predictable, budget-able cost model\nCloud API costs scale with usage in unpredictable ways. On-prem means fixed infrastructure costs — easier to justify to the CFO.\n\nSlide 5: #4 Faster iteration without vendor dependency\nInternally-hosted agents can be updated, fine-tuned, and A/B tested without waiting for a vendor's release cycle.\n\nSlide 6: #5 Auditability your board actually trusts\nEvery agent action logged on your own SIEM. Full chain of custody for every decision the agent makes.\n\nSlide 7: Ready to evaluate on-prem AI agents?\nLyzr AgenticOS — purpose-built for enterprise deployment.\nBook a proof-of-concept call →`,
    status: "approved",
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000,
    brandVoice: "Lyzr Technical",
    audience: "AI/ML Engineer",
    kbDocs: [],
    meta: { platforms: ["linkedin"], slideCount: 7 },
    generationHistory: [],
    aiSuggestions: [],
    seoScore: null,
  },
];

// Flat store with all actions at top level for backward compatibility
export const useCanvasStore = create<LegacyCanvasStore>((set, get) => {
  const actions: CanvasStore["actions"] = {
    openNewDialog: (type) => set({ newDialogOpen: true, prefilledType: type ?? null, prefilledScenario: null }),
    closeNewDialog: () => set({ newDialogOpen: false, prefilledType: null, prefilledScenario: null, selectedAssetId: null }),
    openNewDialogWithScenario: (scenario) => set({
      newDialogOpen: true,
      prefilledType: scenario.creationType ?? "blog",
      prefilledScenario: scenario,
      selectedAssetId: scenario.assetId ?? null,
    }),
    openImageDialog: () => set({ imageDialogOpen: true }),
    closeImageDialog: () => set({ imageDialogOpen: false }),
    toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
    setRightPanelTab: (tab) => set({ rightPanelTab: tab }),
    setPrefilledScenario: (s) => set({ prefilledScenario: s }),
    setSelectedAssetId: (id) => set({ selectedAssetId: id }),
    setGalleryFilter: (f) => set({ galleryFilter: f }),
    setGallerySearch: (q) => set({ gallerySearch: q }),
    dismissRecommendation: (id) => set((s) => ({ dismissedRecommendations: [...s.dismissedRecommendations, id] })),

    createDocument: (doc) => {
      const id = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = Date.now();
      const newDoc: CanvasDocument = { ...doc, id, createdAt: now, updatedAt: now, generationHistory: [], aiSuggestions: [], seoScore: null };
      set((s) => ({ documents: [newDoc, ...s.documents], activeDocId: id, newDialogOpen: false }));
      return id;
    },
    setActiveDoc: (id) => set({ activeDocId: id }),
    updateContent: (id, content) =>
      set((s) => ({ documents: s.documents.map((d) => d.id === id ? { ...d, content, updatedAt: Date.now() } : d) })),
    updateTitle: (id, title) =>
      set((s) => ({ documents: s.documents.map((d) => d.id === id ? { ...d, title, updatedAt: Date.now() } : d) })),
    updateStatus: (id, status) =>
      set((s) => ({ documents: s.documents.map((d) => d.id === id ? { ...d, status } : d) })),
    deleteDocument: (id) =>
      set((s) => ({ documents: s.documents.filter((d) => d.id !== id), activeDocId: s.activeDocId === id ? null : s.activeDocId })),
    duplicateDocument: (id) => {
      const doc = get().documents.find((d) => d.id === id);
      if (!doc) return;
      const newId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = Date.now();
      set((s) => ({
        documents: [
          { ...doc, id: newId, title: `${doc.title} (copy)`, createdAt: now, updatedAt: now, generationHistory: [], aiSuggestions: [], seoScore: null },
          ...s.documents,
        ],
      }));
    },

    setTypeFilter: (f) => set({ typeFilter: f }),
    setSearchQuery: (q) => set({ searchQuery: q }),
    toggleLeftRail: () => set((s) => ({ leftRailOpen: !s.leftRailOpen })),
    toggleRightRail: () => set((s) => ({ rightRailOpen: !s.rightRailOpen })),

    openDiff: (op, original, newText, onAccept) =>
      set({ diff: { isOpen: true, operation: op, originalText: original, newText, onAccept } }),
    closeDiff: () => set({ diff: { isOpen: false, operation: "", originalText: "", newText: "", onAccept: null } }),

    addGenerationHistoryEntry: (docId, entry) =>
      set((s) => ({
        documents: s.documents.map((d) =>
          d.id === docId ? { ...d, generationHistory: [{ ...entry, id: `gh_${Date.now()}`, timestamp: Date.now() }, ...d.generationHistory] } : d
        ),
      })),
    setAiSuggestions: (docId, suggestions) =>
      set((s) => ({ documents: s.documents.map((d) => d.id === docId ? { ...d, aiSuggestions: suggestions } : d) })),
    applySuggestion: (docId, suggestionId) =>
      set((s) => ({
        documents: s.documents.map((d) =>
          d.id === docId ? { ...d, aiSuggestions: d.aiSuggestions.map((sg) => sg.id === suggestionId ? { ...sg, applied: true } : sg) } : d
        ),
      })),
    setSeoScore: (docId, score) =>
      set((s) => ({ documents: s.documents.map((d) => d.id === docId ? { ...d, seoScore: score } : d) })),

    setSelection: (text, range) => set({ selectionText: text, selectionRange: range }),
  };

  return {
    documents: SEED_DOCS,
    activeDocId: null,
    leftRailOpen: true,
    rightRailOpen: true,
    typeFilter: "all",
    searchQuery: "",
    focusMode: false,
    rightPanelTab: "ai-assist",
    newDialogOpen: false,
    prefilledType: null,
    prefilledScenario: null,
    selectedAssetId: null,
    imageDialogOpen: false,
    diff: { isOpen: false, operation: "", originalText: "", newText: "", onAccept: null },
    selectionText: "",
    selectionRange: null,
    galleryFilter: "All",
    gallerySearch: "",
    dismissedRecommendations: [],
    actions,
    ...actions,
  };
});
