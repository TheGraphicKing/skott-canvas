// Intelligence Pool — the structured decomposition of any source artifact.
// Produced by Workflow A's Source Decomposer Agent.
// Addressable by stable poolId. Consumed by Workflow A Re-Authoring Agent,
// Workflow B Content Inventory Builder, and Workflow C Conversation Reconstruction.

export type EvidenceType = "stat" | "case" | "quote" | "anecdote" | "framework";
export type EvidenceStrength = "primary" | "supporting" | "aside";
export type VisualConceptType = "framework" | "before-after" | "comparison-table" | "diagram";

export interface EvidenceUnit {
  id: string;
  type: EvidenceType;
  strength: EvidenceStrength;
  content: string;
  sourceLocationRef: string;
}

export interface QuotableLine {
  id: string;
  line: string;
  attribution: string;
  contextInSource: string;
}

export interface CounterArgument {
  position: string;
  sourceResponse: string;
}

export interface VisualConcept {
  id: string;
  type: VisualConceptType;
  description: string;
  suggestedRendering: string;
}

export interface NarrativeBeat {
  beatType: string;
  description: string;
  anchoringEvidenceIds: string[];
}

export interface StakeholderPOV {
  stakeholderRole: string;
  whatMattersToThem: string;
  intelligenceComponentsRelevant: string[];
}

export interface VerticalApplication {
  vertical: string;
  application: string;
  relevantEvidenceIds: string[];
}

export interface TensionPoint {
  tension: string;
  sourceTreatment: string;
  exploitationPotential: string;
}

export interface DerivedOutput {
  outputId: string;
  formatId: string;
  audience: string;
  generatedAt: number;
  title: string;
}

export interface IntelligencePool {
  poolId: string;
  sourceArtifact: {
    type: "blog" | "podcast" | "video" | "whitepaper" | "transcript" | "url" | "text" | "audio" | "doc";
    title: string;
    originalContent: string;
    normalizedContent: string;
    extractedAt: number;
    sourceMetadata: Record<string, unknown>;
  };
  coreThesis: {
    sentence: string;
    confidence: number;
  };
  subTheses: Array<{
    sentence: string;
    supportingEvidenceIds: string[];
  }>;
  evidenceUnits: EvidenceUnit[];
  quotableLines: QuotableLine[];
  counterArguments: CounterArgument[];
  visualConcepts: VisualConcept[];
  narrativeBeats: NarrativeBeat[];
  stakeholderPOVs: StakeholderPOV[];
  verticalApplications: VerticalApplication[];
  tensionPoints: TensionPoint[];
  derivedOutputs: DerivedOutput[];
}

// ─── Demo pool for the Lyzr BFSI blog ────────────────────────────────────────

export const DEMO_BFSI_POOL: IntelligencePool = {
  poolId: "pool_lyzr_bfsi_compliance_001",
  sourceArtifact: {
    type: "blog",
    title: "AI Agents for BFSI Compliance — Lyzr AI",
    originalContent: "AI agents are transforming how BFSI firms handle compliance...",
    normalizedContent: "AI agents are transforming how BFSI firms handle compliance...",
    extractedAt: Date.now(),
    sourceMetadata: { url: "https://lyzr.ai/blog/ai-agents-bfsi-compliance", wordCount: 2100, publishedAt: "2024-11-15" },
  },
  coreThesis: {
    sentence: "AI agents replace compliance review in BFSI not by removing humans but by giving them machine-readable audit trails.",
    confidence: 0.94,
  },
  subTheses: [
    { sentence: "Traditional BFSI compliance is bottlenecked by manual evidence collection, not analysis.", supportingEvidenceIds: ["ev1", "ev2"] },
    { sentence: "Agentic AI can produce compliance-ready audit trails that satisfy RBI and SEBI requirements automatically.", supportingEvidenceIds: ["ev3", "ev4"] },
    { sentence: "On-prem deployment is non-negotiable for Tier-1 Indian banks due to data residency requirements.", supportingEvidenceIds: ["ev5"] },
    { sentence: "The ROI of AI compliance agents is measurable within 90 days via reduced evidence-collection hours.", supportingEvidenceIds: ["ev6", "ev7"] },
    { sentence: "Deterministic audit trail output is the key differentiator vs. probabilistic LLM responses.", supportingEvidenceIds: ["ev8"] },
  ],
  evidenceUnits: [
    { id: "ev1", type: "stat", strength: "primary", content: "BFSI compliance teams spend 60% of capacity on evidence collection, leaving only 40% for actual risk analysis.", sourceLocationRef: "para 2" },
    { id: "ev2", type: "stat", strength: "primary", content: "Manual compliance review takes 3-5 days per regulatory cycle; AI agents reduce this to under 4 hours.", sourceLocationRef: "para 4" },
    { id: "ev3", type: "case", strength: "primary", content: "A Top-10 Indian bank deployed Lyzr's compliance agents and reduced audit prep time by 78% in the first quarter.", sourceLocationRef: "para 7" },
    { id: "ev4", type: "stat", strength: "supporting", content: "RBI's AI guidelines require deterministic traceability — every decision must link to a source document.", sourceLocationRef: "para 9" },
    { id: "ev5", type: "anecdote", strength: "supporting", content: "A Tier-1 Indian bank rejected Moveworks specifically because it lacked on-prem deployment in India.", sourceLocationRef: "para 12" },
    { id: "ev6", type: "stat", strength: "supporting", content: "Average compliance officer time saved: 22 hours per week per agent deployed.", sourceLocationRef: "para 14" },
    { id: "ev7", type: "framework", strength: "supporting", content: "The 3-layer compliance stack: ingestion layer (evidence collection), analysis layer (risk scoring), audit layer (report generation).", sourceLocationRef: "para 16" },
    { id: "ev8", type: "quote", strength: "primary", content: "Auditability isn't a feature of AI compliance; it is THE feature.", sourceLocationRef: "para 18" },
  ],
  quotableLines: [
    { id: "ql1", line: "Auditability isn't a feature of AI compliance; it is THE feature.", attribution: "Lyzr AI", contextInSource: "Closing argument paragraph" },
    { id: "ql2", line: "The bottleneck in BFSI compliance was never analysis — it was always evidence collection.", attribution: "Lyzr AI", contextInSource: "Problem framing section" },
    { id: "ql3", line: "A compliance agent that can't run on-prem in India isn't a compliance agent for Indian banks.", attribution: "Lyzr AI", contextInSource: "On-prem section" },
    { id: "ql4", line: "60% of your compliance team's time is spent on a problem AI solved three years ago.", attribution: "Lyzr AI", contextInSource: "Opening hook" },
    { id: "ql5", line: "The RBI doesn't care about your AI model — it cares about your audit trail.", attribution: "Lyzr AI", contextInSource: "Regulatory framing" },
  ],
  counterArguments: [
    { position: "AI can't be trusted for regulatory decisions", sourceResponse: "The agent doesn't make regulatory decisions — it creates machine-readable evidence trails for human reviewers to act on faster." },
    { position: "On-prem AI is too expensive to maintain", sourceResponse: "The cost of on-prem deployment is offset within 90 days by the reduction in compliance officer hours alone." },
  ],
  visualConcepts: [
    { id: "vc1", type: "before-after", description: "Before: 5-day manual compliance cycle. After: 4-hour AI-assisted compliance cycle.", suggestedRendering: "Two-column timeline comparison in brand colors" },
    { id: "vc2", type: "framework", description: "3-layer compliance stack diagram: ingestion → analysis → audit", suggestedRendering: "Stacked architecture diagram, isometric style" },
    { id: "vc3", type: "comparison-table", description: "Lyzr vs. Moveworks on 6 dimensions: on-prem support, deterministic output, RBI compliance, Indian bank references, pricing, deployment time", suggestedRendering: "Feature comparison table with checkmarks" },
  ],
  narrativeBeats: [
    { beatType: "open-with-surprising-stat", description: "60% of compliance team time on evidence collection", anchoringEvidenceIds: ["ev1"] },
    { beatType: "name-the-problem", description: "Manual evidence collection is the bottleneck, not analysis", anchoringEvidenceIds: ["ev2"] },
    { beatType: "reveal-hidden-cause", description: "Compliance hasn't modernized because existing AI lacks deterministic audit trails", anchoringEvidenceIds: ["ev4"] },
    { beatType: "introduce-solution", description: "AI agents that produce machine-readable audit trails", anchoringEvidenceIds: ["ev3"] },
    { beatType: "demonstrate-with-case", description: "Top-10 Indian bank: 78% reduction in audit prep time", anchoringEvidenceIds: ["ev3"] },
    { beatType: "handle-objection", description: "On-prem requirement and deterministic output", anchoringEvidenceIds: ["ev5", "ev8"] },
    { beatType: "deliver-quotable-insight", description: "Auditability is THE feature", anchoringEvidenceIds: ["ev8"] },
    { beatType: "call-to-action", description: "Book a compliance demo", anchoringEvidenceIds: [] },
  ],
  stakeholderPOVs: [
    { stakeholderRole: "Chief Compliance Officer", whatMattersToThem: "RBI audit readiness, evidence traceability, liability reduction", intelligenceComponentsRelevant: ["ev4", "ev3", "ql5"] },
    { stakeholderRole: "CFO", whatMattersToThem: "Cost reduction, ROI within quarter, FTE savings", intelligenceComponentsRelevant: ["ev1", "ev2", "ev6"] },
    { stakeholderRole: "CTO / VP Engineering", whatMattersToThem: "On-prem deployment, security posture, integration complexity", intelligenceComponentsRelevant: ["ev5", "ev7"] },
    { stakeholderRole: "Head of AI/ML", whatMattersToThem: "Deterministic vs. probabilistic outputs, model transparency, audit trail depth", intelligenceComponentsRelevant: ["ev8", "ev4"] },
  ],
  verticalApplications: [
    { vertical: "BFSI (India)", application: "RBI/SEBI regulatory compliance automation with on-prem deployment", relevantEvidenceIds: ["ev3", "ev4", "ev5"] },
    { vertical: "Healthcare", application: "Clinical trial documentation and FDA audit trail automation", relevantEvidenceIds: ["ev1", "ev7"] },
    { vertical: "Insurance", application: "Policy underwriting compliance documentation across state regulations", relevantEvidenceIds: ["ev2", "ev6"] },
    { vertical: "Asset Management", application: "SEBI-mandated portfolio compliance reporting automation", relevantEvidenceIds: ["ev3", "ev4"] },
  ],
  tensionPoints: [
    { tension: "On-prem vs. cloud deployment trade-off", sourceTreatment: "Source argues on-prem is required for Indian banks but acknowledges cloud-first preference elsewhere", exploitationPotential: "Strong X thread hook: 'Why every BFSI vendor pitching cloud-first is losing Indian bank deals'" },
    { tension: "Deterministic vs. probabilistic AI outputs in regulated environments", sourceTreatment: "Source argues deterministic is required for compliance, probabilistic creates audit liability", exploitationPotential: "LinkedIn thought leadership: 'The problem with using ChatGPT for compliance'" },
  ],
  derivedOutputs: [],
};

// ─── Pool registry (in-memory, Zustand persists it) ──────────────────────────

export type PoolRegistry = Map<string, IntelligencePool>;

const _registry: PoolRegistry = new Map([
  [DEMO_BFSI_POOL.poolId, DEMO_BFSI_POOL],
]);

export function getPool(poolId: string): IntelligencePool | undefined {
  return _registry.get(poolId);
}

export function setPool(pool: IntelligencePool): void {
  _registry.set(pool.poolId, pool);
}

export function listPools(): IntelligencePool[] {
  return Array.from(_registry.values());
}

export function findPoolBySourceTitle(title: string): IntelligencePool | undefined {
  return Array.from(_registry.values()).find(
    (p) => p.sourceArtifact.title.toLowerCase().includes(title.toLowerCase())
  );
}
