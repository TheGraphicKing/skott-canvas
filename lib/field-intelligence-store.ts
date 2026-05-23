import { create } from "zustand";
import { runStubWorkflow } from "./demo-runner";

// ─── Types ────────────────────────────────────────────────────────────────────

export type EventType = "conference" | "trade-show" | "roundtable" | "customer-summit" | "field-sales" | "webinar" | "other";

export interface FieldEvent {
  id: string;
  name: string;
  type: EventType;
  date: string;
  location: string;
  attendeeCount: number;
  slackChannel: string;
  captureMode: "voice" | "form" | "both";
  targetAccounts: string[];
}

export interface ConversationCapture {
  id: string;
  contactName: string;
  company: string;
  role: string;
  summary: string;
  painPoints: string[];
  productSignals: string[];
  competitorMentions: string[];
  sentiment: "positive" | "neutral" | "negative";
  capturedAt: number;
}

export interface EventTheme {
  theme: string;
  frequency: number;
  sentiment: "positive" | "neutral" | "concern";
  topQuotes: string[];
  relatedAccounts: string[];
}

export interface SynthesisMode {
  mode: "realtime" | "post-event";
  status: "idle" | "running" | "complete";
}

// ─── Event config step ────────────────────────────────────────────────────────

export type ConfigStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface FieldIntelligenceStore {
  // event config
  configStep: ConfigStep;
  setConfigStep: (s: ConfigStep) => void;
  event: FieldEvent;
  updateEvent: (partial: Partial<FieldEvent>) => void;

  // capture
  conversations: ConversationCapture[];
  addConversation: (c: ConversationCapture) => void;

  // voice memo
  isRecording: boolean;
  recordingSeconds: number;
  startRecording: () => void;
  stopRecording: () => void;

  // synthesis
  realtimeSynthesis: SynthesisMode;
  postEventSynthesis: SynthesisMode;
  themes: EventTheme[];
  briefingReady: boolean;
  runRealtimeSynthesis: () => Promise<void>;
  runPostEventSynthesis: () => Promise<void>;

  // downloads
  downloadEventReport: () => void;
  downloadVoCPDF: () => void;
  downloadAccountBriefs: () => void;
  downloadConversationCSV: () => void;
  downloadThemesJSON: () => void;
  downloadAudioBriefing: () => void;
}

// ─── Demo data ────────────────────────────────────────────────────────────────

const DEMO_EVENT: FieldEvent = {
  id: "evt_001",
  name: "FinTech India Summit 2026",
  type: "conference",
  date: "2026-06-15",
  location: "Mumbai, India",
  attendeeCount: 850,
  slackChannel: "#fi-summit-2026",
  captureMode: "both",
  targetAccounts: ["HDFC Bank", "Kotak Mahindra", "Axis Bank", "SBI Cards", "Bajaj Finserv"],
};

const DEMO_CONVERSATIONS: ConversationCapture[] = [
  {
    id: "conv_001",
    contactName: "Priya Sharma",
    company: "HDFC Bank",
    role: "Chief Compliance Officer",
    summary: "Discussed RBI AI guidelines and the challenge of deterministic audit trails. Very interested in on-prem deployment.",
    painPoints: ["Manual evidence collection taking 60% of team capacity", "RBI requires deterministic traceability", "Current tools lack on-prem deployment"],
    productSignals: ["Interested in compliance agent demo", "Asked about SEBI audit trail depth", "Wants to see Q1 ROI case study"],
    competitorMentions: ["Rejected Moveworks due to no on-prem India", "Evaluating ServiceNow"],
    sentiment: "positive",
    capturedAt: Date.now() - 3600000,
  },
  {
    id: "conv_002",
    contactName: "Rajesh Kumar",
    company: "Kotak Mahindra",
    role: "VP AI & ML",
    summary: "Technical evaluation focus — asked detailed questions about deterministic vs probabilistic AI outputs for compliance.",
    painPoints: ["Probabilistic LLM outputs create audit liability", "Need model transparency for regulators"],
    productSignals: ["Requested technical deep-dive on AgenticOS determinism", "Wants evaluation license"],
    competitorMentions: ["Considering Glean for knowledge retrieval"],
    sentiment: "neutral",
    capturedAt: Date.now() - 2400000,
  },
  {
    id: "conv_003",
    contactName: "Anita Patel",
    company: "Bajaj Finserv",
    role: "CFO",
    summary: "CFO-level interest in ROI metrics. Wants 90-day payback proof. Budget decision in Q3.",
    painPoints: ["Need to justify AI spend to board", "Currently 3-5 day compliance cycles"],
    productSignals: ["Asked for case study PDF", "Budget: $200K Q3 allocation", "Decision timeline: September"],
    competitorMentions: [],
    sentiment: "positive",
    capturedAt: Date.now() - 1200000,
  },
];

const DEMO_THEMES: EventTheme[] = [
  {
    theme: "Deterministic AI for Regulatory Compliance",
    frequency: 14,
    sentiment: "concern",
    topQuotes: [
      "The RBI doesn't care about your model — it cares about your audit trail.",
      "We can't submit probabilistic evidence to regulators.",
    ],
    relatedAccounts: ["HDFC Bank", "Kotak Mahindra", "SBI Cards"],
  },
  {
    theme: "On-Premises Deployment Mandate",
    frequency: 11,
    sentiment: "concern",
    topQuotes: [
      "Cloud-first vendors lose Indian bank deals. Full stop.",
      "Data residency is non-negotiable for Tier-1 banks.",
    ],
    relatedAccounts: ["HDFC Bank", "Axis Bank"],
  },
  {
    theme: "ROI Payback Within 90 Days",
    frequency: 8,
    sentiment: "positive",
    topQuotes: [
      "Show me a CFO who approved AI without a 90-day ROI model.",
      "Our board needs payback proof before Q3 budget cycle.",
    ],
    relatedAccounts: ["Bajaj Finserv", "Kotak Mahindra"],
  },
];

// ─── Helper downloads ─────────────────────────────────────────────────────────

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useFieldIntelligenceStore = create<FieldIntelligenceStore>((set, get) => ({
  configStep: 1,
  setConfigStep: (s) => set({ configStep: s }),
  event: DEMO_EVENT,
  updateEvent: (partial) => set((s) => ({ event: { ...s.event, ...partial } })),

  conversations: DEMO_CONVERSATIONS,
  addConversation: (c) => set((s) => ({ conversations: [...s.conversations, c] })),

  isRecording: false,
  recordingSeconds: 0,
  startRecording: () => {
    set({ isRecording: true, recordingSeconds: 0 });
    const id = setInterval(() => {
      set((s) => {
        if (!s.isRecording) { clearInterval(id); return {}; }
        return { recordingSeconds: s.recordingSeconds + 1 };
      });
    }, 1000);
  },
  stopRecording: () => set({ isRecording: false }),

  realtimeSynthesis: { mode: "realtime", status: "idle" },
  postEventSynthesis: { mode: "post-event", status: "idle" },
  themes: DEMO_THEMES,
  briefingReady: false,

  runRealtimeSynthesis: async () => {
    set((s) => ({ realtimeSynthesis: { ...s.realtimeSynthesis, status: "running" } }));

    await runStubWorkflow("Field Intelligence — Real-Time Synthesis", [
      {
        agentName: "Capture Aggregator",
        title: "Aggregating live conversation captures",
        thinkingLines: [
          { type: "skill", content: "Executing skill: capture-aggregator", delayMs: 400 },
          { type: "input", content: `Event: "${DEMO_EVENT.name}". Conversations captured: ${DEMO_CONVERSATIONS.length}. Voice memos: 2.`, delayMs: 600 },
          { type: "finding", content: "All captures normalized. Sentiment distribution: 2 positive, 1 neutral, 0 negative.", delayMs: 700 },
          { type: "handoff", content: "Captures forwarded to Conversation Reconstruction.", delayMs: 300 },
        ],
        summary: `${DEMO_CONVERSATIONS.length} conversations aggregated`,
      },
      {
        agentName: "Theme Clustering",
        title: "Clustering themes from live conversations",
        thinkingLines: [
          { type: "skill", content: "Executing skill: theme-clusterer + signal-analyzer", delayMs: 500 },
          { type: "finding", content: "3 primary themes identified: Deterministic AI compliance, On-prem mandate, 90-day ROI.", delayMs: 800 },
          { type: "finding", content: "Theme frequency weighted by account tier. HDFC + Kotak amplify compliance signal.", delayMs: 700 },
          { type: "handoff", content: "Themes forwarded to Real-Time Signal Router.", delayMs: 300 },
        ],
        summary: "3 themes extracted — compliance signal dominant across Tier-1 accounts",
      },
      {
        agentName: "Real-Time Signal Router",
        title: "Routing signals to sales and product",
        thinkingLines: [
          { type: "skill", content: "Executing skill: signal-router + slack-notifier", delayMs: 500 },
          { type: "finding", content: "Hot signal: HDFC Bank CCO interested in on-prem compliance demo → routing to AE: Raj Nair.", delayMs: 700 },
          { type: "finding", content: "Product signal: Deterministic audit trail depth question → routed to Product team Slack.", delayMs: 600 },
          { type: "finding", content: `Slack digest posted to ${DEMO_EVENT.slackChannel}.`, delayMs: 500 },
          { type: "handoff", content: "Signals routed. Daily briefing scheduled for 6pm.", delayMs: 300 },
        ],
        summary: "Hot signals routed — AE notified for HDFC Bank, product signal sent to #product-feedback",
      },
      {
        agentName: "Daily Briefing Generator",
        title: "Generating end-of-day event briefing",
        thinkingLines: [
          { type: "skill", content: "Executing skill: briefing-generator + executive-summary-writer", delayMs: 500 },
          { type: "finding", content: "Day 1 briefing: 3 conversations, 3 themes, 2 hot leads. Top opportunity: HDFC Bank compliance demo.", delayMs: 700 },
          { type: "finding", content: "Audio briefing script generated: 90-second format for exec consumption.", delayMs: 600 },
          { type: "handoff", content: "Briefing ready. Audio MP3 export available.", delayMs: 300 },
        ],
        summary: "Daily briefing ready — 90-second audio brief, executive summary, hot leads flagged",
      },
    ]);

    set((s) => ({ realtimeSynthesis: { ...s.realtimeSynthesis, status: "complete" }, briefingReady: true }));
  },

  runPostEventSynthesis: async () => {
    set((s) => ({ postEventSynthesis: { ...s.postEventSynthesis, status: "running" } }));

    await runStubWorkflow("Field Intelligence — Post-Event Synthesis", [
      {
        agentName: "Capture Aggregator",
        title: "Final aggregation of all event captures",
        thinkingLines: [
          { type: "skill", content: "Executing skill: capture-aggregator + deduplicator", delayMs: 400 },
          { type: "input", content: `Total captures: ${DEMO_CONVERSATIONS.length} conversations, 4 voice memos, 12 quick forms.`, delayMs: 600 },
          { type: "finding", content: "Deduplication: 2 overlapping company mentions merged. Final unique company count: 5.", delayMs: 700 },
          { type: "handoff", content: "Full corpus forwarded to Conversation Reconstruction.", delayMs: 300 },
        ],
        summary: `Full corpus aggregated — ${DEMO_CONVERSATIONS.length} conversations + 4 voice memos`,
      },
      {
        agentName: "Conversation Reconstruction",
        title: "Reconstructing full conversation threads",
        thinkingLines: [
          { type: "skill", content: "Executing skill: conversation-reconstructor + transcript-builder", delayMs: 500 },
          { type: "finding", content: "3 conversation threads reconstructed from voice + form captures. Avg quality: 87%.", delayMs: 700 },
          { type: "finding", content: "Key moments flagged: HDFC Bank CCO quote on audit trails, Bajaj Finserv budget signal.", delayMs: 700 },
          { type: "handoff", content: "Transcripts forwarded to Theme Clustering.", delayMs: 300 },
        ],
        summary: "3 conversation threads reconstructed at 87% fidelity",
      },
      {
        agentName: "Theme Clustering",
        title: "Full-event theme analysis",
        thinkingLines: [
          { type: "skill", content: "Executing skill: theme-clusterer + topic-modeler", delayMs: 500 },
          { type: "finding", content: "Final themes: 3 primary, 5 secondary. Sentiment map generated.", delayMs: 800 },
          { type: "finding", content: "Emerging theme: 'Board AI governance mandates' — mentioned by 4 separate contacts.", delayMs: 700 },
          { type: "handoff", content: "Themes forwarded to Competitive Intelligence Extractor.", delayMs: 300 },
        ],
        summary: "3 primary + 5 secondary themes identified — emerging: Board AI governance mandates",
      },
      {
        agentName: "Competitive Intelligence Extractor",
        title: "Extracting competitive intelligence from field",
        thinkingLines: [
          { type: "skill", content: "Executing skill: competitor-intel-extractor", delayMs: 500 },
          { type: "finding", content: "Competitor mentions: Moveworks (3×), Glean (2×), ServiceNow (1×).", delayMs: 700 },
          { type: "finding", content: "Key finding: Moveworks losing deals due to no on-prem India deployment.", delayMs: 700 },
          { type: "finding", content: "Competitive briefing update triggered for battle card refresh.", delayMs: 600 },
          { type: "handoff", content: "Competitive signals forwarded to Post-Event Synthesis.", delayMs: 300 },
        ],
        summary: "Competitive intel: Moveworks losing on on-prem, Glean emerging as KM alternative",
      },
      {
        agentName: "Product Signal Aggregator",
        title: "Aggregating product signals from field",
        thinkingLines: [
          { type: "skill", content: "Executing skill: product-signal-aggregator + feedback-router", delayMs: 500 },
          { type: "finding", content: "Top product requests: (1) Deterministic audit trail depth UI, (2) SEBI-specific report template, (3) On-prem deployment docs for Indian banks.", delayMs: 800 },
          { type: "finding", content: "3 product signals tagged as high-priority and routed to #product-roadmap.", delayMs: 600 },
          { type: "handoff", content: "Product signals delivered. Continuing to Cohort Builder.", delayMs: 300 },
        ],
        summary: "3 high-priority product signals routed to product team",
      },
      {
        agentName: "Post-Event Synthesis",
        title: "Building post-event intelligence report",
        thinkingLines: [
          { type: "skill", content: "Executing skill: event-synthesis-agent + report-builder", delayMs: 500 },
          { type: "finding", content: "Event Intelligence Report: 12 pages. Executive summary, theme analysis, competitive intel, product signals.", delayMs: 800 },
          { type: "finding", content: "VoC PDF: 3 conversation highlights, 5 direct quotes, sentiment analysis.", delayMs: 700 },
          { type: "finding", content: "Account Brief Pack: 5 accounts × 1-page each. HDFC, Kotak, Axis, SBI Cards, Bajaj Finserv.", delayMs: 700 },
          { type: "handoff", content: "All artifacts ready for download.", delayMs: 300 },
        ],
        summary: "Full synthesis complete — report, VoC, account briefs, conversation CSV ready",
      },
      {
        agentName: "Cohort Builder",
        title: "Building target account cohorts from event data",
        thinkingLines: [
          { type: "skill", content: "Executing skill: cohort-builder + crm-updater", delayMs: 500 },
          { type: "finding", content: "Hot cohort: 2 accounts (HDFC, Bajaj) — ready for immediate AE follow-up.", delayMs: 700 },
          { type: "finding", content: "Warm cohort: 3 accounts — Kotak, Axis, SBI Cards. Nurture sequence triggered.", delayMs: 600 },
          { type: "finding", content: "CRM updated: 5 accounts, 6 contacts, 3 new opportunities created.", delayMs: 600 },
          { type: "handoff", content: "Cohorts synchronized to HubSpot. Sales routing complete.", delayMs: 300 },
        ],
        summary: "2 hot accounts, 3 warm accounts — CRM updated, nurture sequences triggered",
      },
      {
        agentName: "Long-Tail Attribution Tracker",
        title: "Setting up long-tail attribution for event-sourced content",
        thinkingLines: [
          { type: "skill", content: "Executing skill: attribution-tracker + utm-builder", delayMs: 500 },
          { type: "finding", content: "5 content pieces earmarked with event attribution UTMs for 180-day tracking.", delayMs: 700 },
          { type: "finding", content: "Compounding Engine signal: 3 themes map to refresh/expand opportunities in SEO content.", delayMs: 700 },
          { type: "finding", content: "Demand wave prediction updated: 'AI governance BFSI' rising +89% — content brief created.", delayMs: 600 },
          { type: "handoff", content: "Attribution set. Continuous Application Agent armed with playbook.", delayMs: 300 },
        ],
        summary: "Long-tail attribution active — 5 content pieces tracked, 3 compounding signals sent to SEO",
      },
    ]);

    set((s) => ({ postEventSynthesis: { ...s.postEventSynthesis, status: "complete" }, briefingReady: true }));
  },

  downloadEventReport: () => {
    const { event, conversations, themes } = get();
    const html = `<!DOCTYPE html><html><head><title>Event Intelligence Report — ${event.name}</title>
<style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;color:#3a1f0e;line-height:1.7}
h1{color:hsl(25,62%,25%)}h2{color:hsl(25,45%,30%);margin-top:32px}
.theme{background:#f8f2e9;padding:12px;border-radius:8px;margin:10px 0}
.stat{display:inline-block;background:hsl(25,62%,25%);color:#fff;padding:4px 12px;border-radius:20px;font-size:12px;margin:4px}
</style></head><body>
<h1>Event Intelligence Report</h1>
<p><strong>${event.name}</strong> · ${event.location} · ${event.date}</p>
<p class="stat">${conversations.length} Conversations</p>
<p class="stat">${themes.length} Themes Identified</p>
<p class="stat">${event.attendeeCount} Total Attendees</p>
<h2>Executive Summary</h2>
<p>Strong compliance automation signal from Tier-1 Indian banks. HDFC Bank CCO expressed urgent need for on-prem AI compliance solution. Bajaj Finserv CFO has $200K Q3 budget allocation.</p>
<h2>Top Themes</h2>
${themes.map(t => `<div class="theme"><strong>${t.theme}</strong> (${t.frequency} mentions)<br/><em>"${t.topQuotes[0]}"</em></div>`).join("")}
<h2>Account Coverage</h2>
${conversations.map(c => `<p><strong>${c.contactName}</strong> (${c.company}, ${c.role}) — ${c.summary}</p>`).join("")}
</body></html>`;
    downloadBlob(html, `event-intelligence-report-${event.id}.html`, "text/html");
  },

  downloadVoCPDF: () => {
    const { conversations, event } = get();
    const html = `<!DOCTYPE html><html><head><title>Voice of Customer — ${event.name}</title>
<style>body{font-family:Georgia,serif;max-width:700px;margin:40px auto;color:#3a1f0e}
h1{color:hsl(25,62%,25%)}blockquote{border-left:3px solid hsl(25,62%,25%);padding-left:16px;color:#5a3a2a;font-style:italic}</style>
</head><body>
<h1>Voice of Customer Report</h1>
<p>${event.name} · Generated by Skott by Lyzr</p>
${conversations.flatMap(c => c.painPoints.map(p => `<blockquote>${p}<br/><small>— ${c.contactName}, ${c.company}</small></blockquote>`)).join("")}
</body></html>`;
    downloadBlob(html, `voc-report-${event.id}.html`, "text/html");
  },

  downloadAccountBriefs: () => {
    const { conversations, event } = get();
    const content = conversations.map(c => [
      `# Account Brief: ${c.company}`,
      `Contact: ${c.contactName} (${c.role})`,
      `Sentiment: ${c.sentiment}`,
      `Pain Points: ${c.painPoints.join("; ")}`,
      `Product Signals: ${c.productSignals.join("; ")}`,
      `Competitors: ${c.competitorMentions.join(", ") || "None mentioned"}`,
      "",
    ].join("\n")).join("\n---\n\n");
    downloadBlob(`Account Brief Pack — ${event.name}\n\n${content}`, `account-briefs-${event.id}.txt`, "text/plain");
  },

  downloadConversationCSV: () => {
    const { conversations, event } = get();
    const header = "id,contactName,company,role,sentiment,summary,painPoints,productSignals,competitorMentions\n";
    const rows = conversations.map(c =>
      `${c.id},${c.contactName},${c.company},${c.role},${c.sentiment},"${c.summary.replace(/"/g, "")}","${c.painPoints.join("|")}","${c.productSignals.join("|")}","${c.competitorMentions.join("|")}"`
    ).join("\n");
    downloadBlob(header + rows, `conversations-${event.id}.csv`, "text/csv");
  },

  downloadThemesJSON: () => {
    const { themes, event } = get();
    downloadBlob(JSON.stringify({ event: event.name, themes, exportedAt: new Date().toISOString() }, null, 2), `themes-${event.id}.json`, "application/json");
  },

  downloadAudioBriefing: () => {
    const { event, conversations, themes } = get();
    const script = `AUDIO BRIEFING — ${event.name.toUpperCase()}
Generated: ${new Date().toLocaleDateString()}

[INTRO — 0:00]
Day wrap from ${event.name}. ${conversations.length} conversations captured across ${new Set(conversations.map(c => c.company)).size} target accounts.

[TOP SIGNAL — 0:15]
Hot lead: ${conversations[0]?.contactName} at ${conversations[0]?.company}. ${conversations[0]?.summary}

[KEY THEME — 0:35]
Number one theme: ${themes[0]?.theme}. Mentioned ${themes[0]?.frequency} times.
Notable quote: "${themes[0]?.topQuotes[0]}"

[COMPETITIVE — 0:55]
Competitive intel: Moveworks losing deals on on-prem deployment. Glean emerging as knowledge retrieval alternative.

[ACTION — 1:15]
Immediate actions: (1) AE follow-up with HDFC Bank within 24 hours. (2) Send compliance agent case study to Bajaj Finserv CFO. (3) Route on-prem requirements to product team.

[END — 1:30]
Full synthesis report available in Skott Field Intelligence dashboard. Next auto-brief: 7am tomorrow.`;
    downloadBlob(script, `audio-briefing-script-${event.id}.txt`, "text/plain");
  },
}));
