"use client";

import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SignalType =
  | "blog-post" | "product-launch" | "pricing-change" | "exec-announcement"
  | "funding" | "customer-win" | "conference-talk" | "linkedin-post"
  | "g2-review" | "press-mention";

export type ImpactLevel = "Low" | "Medium" | "High" | "Critical";
export type GapStatus = "Strong" | "Parity" | "Gap";

export interface CompetitorSignal {
  id: string;
  competitor: string;
  competitorDomain: string;
  signalType: SignalType;
  headline: string;
  summary: string;
  source: string;
  impactLevel: ImpactLevel;
  suggestedAction: string;
  timestamp: string;
  isNew?: boolean;
}

export interface GapCell {
  status: GapStatus;
  detail: string;
  recommendations?: string[];
}

export interface GapRow {
  pillar: string;
  lyzr: GapCell;
  moveworks: GapCell;
  adeptAi: GapCell;
  sierraAi: GapCell;
  cognigy: GapCell;
}

export interface RivalPost {
  id: string;
  type: "linkedin-post" | "blog-post" | "comparison-page";
  title: string;
  excerpt: string;
  content: string;
  competitor: string;
  createdAt: string;
  sentToCanvas?: boolean;
}

export interface TrackedCompetitor {
  id: string;
  name: string;
  domain: string;
  addedAt: string;
  isProfileBuilding?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();
const daysAgo  = (d: number) => hoursAgo(d * 24);

// ─── Seed signals ─────────────────────────────────────────────────────────────

export const SEED_SIGNALS: CompetitorSignal[] = [
  {
    id: "s1", competitor: "Moveworks", competitorDomain: "moveworks.com",
    signalType: "pricing-change",
    headline: "Moveworks launches 'Enterprise Plus' tier at $45/user/month",
    summary: "Moveworks added a new Enterprise Plus pricing tier for 1,000+ seat deployments. Includes dedicated SLA, on-site implementation, and SOC 2 Type II included. Coordinated campaign across CMO + 3 VPs.",
    source: "moveworks.com/pricing",
    impactLevel: "High",
    suggestedAction: "Publish transparent Lyzr enterprise pricing or 'request pricing' CTA with 24h response SLA",
    timestamp: hoursAgo(2), isNew: true,
  },
  {
    id: "s2", competitor: "Moveworks", competitorDomain: "moveworks.com",
    signalType: "blog-post",
    headline: "Moveworks: 'Why enterprise AI deployments fail at scale'",
    summary: "Thought leadership piece positioning Moveworks as the enterprise-grade choice. References 'lowest TCO' claim 3 times. Uses BFSI and healthcare verticals as case examples.",
    source: "moveworks.com/blog",
    impactLevel: "Medium",
    suggestedAction: "Draft counter-post: 'TCO isn't just licensing cost — here is the full picture'",
    timestamp: hoursAgo(5), isNew: true,
  },
  {
    id: "s3", competitor: "Moveworks", competitorDomain: "moveworks.com",
    signalType: "linkedin-post",
    headline: "Moveworks LinkedIn: Enterprise Plus campaign — 4 posts in 6 days",
    summary: "Coordinated LinkedIn push with 4 posts in the last 6 days all mentioning Enterprise Plus. CMO + 3 VPs all posted. Combined reach estimated 180K. Clear coordinated launch.",
    source: "linkedin.com/company/moveworks",
    impactLevel: "High",
    suggestedAction: "Brief Lyzr CMO on coordinated response across leadership LinkedIn accounts",
    timestamp: hoursAgo(8), isNew: true,
  },
  {
    id: "s4", competitor: "Moveworks", competitorDomain: "moveworks.com",
    signalType: "g2-review",
    headline: "New G2 review: Moveworks — 'powerful but slow to onboard' (2 stars)",
    summary: "Enterprise IT director at a 5,000-seat company rated Moveworks 2/5 for onboarding complexity. 'Took 4 months before we saw ROI.' Lyzr opportunity: time-to-value positioning.",
    source: "g2.com/products/moveworks",
    impactLevel: "Medium",
    suggestedAction: "Create 'Time-to-value guarantee' content: Lyzr deploys in 6 weeks vs industry 4-month average",
    timestamp: hoursAgo(14),
  },
  {
    id: "s5", competitor: "Moveworks", competitorDomain: "moveworks.com",
    signalType: "blog-post",
    headline: "Moveworks: 'Employee experience AI — the $4.2 trillion productivity opportunity'",
    summary: "Positions EX AI as the next wave. Contains detailed ROI calculator. Targeting HR buyers alongside IT.",
    source: "moveworks.com/blog",
    impactLevel: "Medium",
    suggestedAction: "Develop Lyzr EX angle: internal agents for HR, finance, and IT — multi-department coverage",
    timestamp: hoursAgo(22),
  },
  {
    id: "s6", competitor: "Moveworks", competitorDomain: "moveworks.com",
    signalType: "customer-win",
    headline: "Moveworks case study: 'How Salesforce automated 70% of IT tickets'",
    summary: "70% ticket deflection, $2.1M annual savings. Focuses on enterprise IT use case with specific metrics.",
    source: "moveworks.com/customers",
    impactLevel: "Medium",
    suggestedAction: "Publish comparable Lyzr BFSI case study with specific deflection metrics",
    timestamp: daysAgo(2),
  },
  {
    id: "s7", competitor: "Adept AI", competitorDomain: "adept.ai",
    signalType: "product-launch",
    headline: "Adept AI releases ACT-2 — 3× faster computer-use actions",
    summary: "Adept's ACT-2 model significantly improves speed for computer-use tasks. New enterprise API access launched. Strong benchmark performance vs prior version.",
    source: "adept.ai/blog",
    impactLevel: "High",
    suggestedAction: "Publish Lyzr agent speed benchmarks and performance comparison",
    timestamp: daysAgo(1), isNew: true,
  },
  {
    id: "s8", competitor: "Adept AI", competitorDomain: "adept.ai",
    signalType: "exec-announcement",
    headline: "Adept AI hires former Salesforce CPO as Chief Product Officer",
    summary: "Strategic hire signals Adept's move upmarket into enterprise CRM and sales automation. LinkedIn post garnered 2,400 reactions.",
    source: "linkedin.com/company/adept-ai",
    impactLevel: "Medium",
    suggestedAction: "Monitor Adept's Salesforce-adjacent positioning; prepare differentiation content for CRM-adjacent AI use cases",
    timestamp: daysAgo(3),
  },
  {
    id: "s9", competitor: "Adept AI", competitorDomain: "adept.ai",
    signalType: "pricing-change",
    headline: "Adept AI removes free tier — enterprise-only model confirmed",
    summary: "Adept quietly removed all self-serve and free tier options. Now exclusively targeting $100K+ ACV enterprise contracts. Narrows competitive overlap with Lyzr.",
    source: "adept.ai/pricing",
    impactLevel: "Low",
    suggestedAction: "No immediate action — Adept moving upmarket reduces direct competition for Lyzr mid-market",
    timestamp: daysAgo(4),
  },
  {
    id: "s10", competitor: "Adept AI", competitorDomain: "adept.ai",
    signalType: "conference-talk",
    headline: "Adept AI keynote at AWS re:Invent — 'The future of enterprise AI agents'",
    summary: "20-minute keynote slot at AWS re:Invent. Announced AWS Bedrock partnership for enterprise deployments.",
    source: "press/aws-reinvent",
    impactLevel: "Medium",
    suggestedAction: "Secure Lyzr speaking slot at next major enterprise AI conference; publish AWS and Azure deployment guides",
    timestamp: daysAgo(5),
  },
  {
    id: "s11", competitor: "Sierra AI", competitorDomain: "sierra.ai",
    signalType: "funding",
    headline: "Sierra AI raises $175M Series B — customer service AI focus",
    summary: "Sierra closed $175M Series B led by a16z. Exclusively focused on customer-facing AI agents for enterprise CX. Bret Taylor and Clay Bavor remain co-CEOs.",
    source: "techcrunch.com",
    impactLevel: "High",
    suggestedAction: "Position Lyzr as broader internal + external agent platform vs Sierra's narrow CS focus; update comparison page",
    timestamp: daysAgo(2), isNew: true,
  },
  {
    id: "s12", competitor: "Sierra AI", competitorDomain: "sierra.ai",
    signalType: "customer-win",
    headline: "Sierra AI announces WeWork and Sonos as enterprise customers",
    summary: "Public announcement of two marquee logos. Sierra now claims 40+ enterprise customers per press release.",
    source: "sierra.ai/news",
    impactLevel: "Medium",
    suggestedAction: "Accelerate Lyzr customer story program; target 3 new public case study approvals in next 60 days",
    timestamp: daysAgo(3),
  },
  {
    id: "s13", competitor: "Sierra AI", competitorDomain: "sierra.ai",
    signalType: "linkedin-post",
    headline: "Sierra AI LinkedIn: 'Healthcare CX AI — HIPAA compliance built in'",
    summary: "Targeting healthcare vertical with HIPAA compliance messaging. Direct overlap with Lyzr healthcare vertical play. High engagement: 3,200 reactions.",
    source: "linkedin.com/company/sierra-ai",
    impactLevel: "High",
    suggestedAction: "Publish Lyzr healthcare AI overview with HIPAA + PHI compliance feature matrix",
    timestamp: daysAgo(4),
  },
  {
    id: "s14", competitor: "Cognigy", competitorDomain: "cognigy.com",
    signalType: "product-launch",
    headline: "Cognigy launches 'AI Copilot for Contact Centers' — 400 enterprise customers claimed",
    summary: "New product targets contact center automation. Claims 400 enterprise customers including major European banks.",
    source: "cognigy.com/press",
    impactLevel: "Medium",
    suggestedAction: "Update Lyzr BFSI positioning to address contact center + internal operations combined use case",
    timestamp: daysAgo(6),
  },
  {
    id: "s15", competitor: "Cognigy", competitorDomain: "cognigy.com",
    signalType: "blog-post",
    headline: "Cognigy: 'On-premises AI deployment for regulated industries — the complete guide'",
    summary: "Detailed technical guide targeting BFSI and healthcare buyers who need on-prem. Directly addresses Lyzr's strongest differentiator.",
    source: "cognigy.com/blog",
    impactLevel: "High",
    suggestedAction: "Lyzr must reinforce and expand on-prem content — this is a direct attack on our strongest differentiator",
    timestamp: daysAgo(7),
  },
  {
    id: "s16", competitor: "Cognigy", competitorDomain: "cognigy.com",
    signalType: "press-mention",
    headline: "Cognigy named 'Leader' in Gartner Magic Quadrant for Enterprise Conversational AI",
    summary: "Cognigy achieved Leader status in the 2026 Gartner MQ. Moveworks also named Leader. Lyzr not yet included — analyst representation gap.",
    source: "gartner.com",
    impactLevel: "Critical",
    suggestedAction: "Initiate Gartner analyst briefing; launch Gartner Peer Insights review campaign with existing customers",
    timestamp: daysAgo(10),
  },
];

// ─── Signals generated by the Moveworks scan workflow ────────────────────────

export function generateMoveworksScanSignals(): CompetitorSignal[] {
  const ts = new Date().toISOString();
  return [
    {
      id: `s_mw_${Date.now()}_a`, competitor: "Moveworks", competitorDomain: "moveworks.com",
      signalType: "linkedin-post",
      headline: "Moveworks CMO: 'Enterprise Plus — 12 new customers in week 1'",
      summary: "Follow-up announcement from Moveworks CMO reporting 12 new Enterprise Plus customers in the first week post-launch.",
      source: "linkedin.com/company/moveworks",
      impactLevel: "High",
      suggestedAction: "Track Moveworks enterprise momentum; accelerate Lyzr enterprise case study publication",
      timestamp: ts, isNew: true,
    },
    {
      id: `s_mw_${Date.now()}_b`, competitor: "Moveworks", competitorDomain: "moveworks.com",
      signalType: "g2-review",
      headline: "New G2 batch: Moveworks scores 4.2 avg from 3 new reviews — slow onboarding flag",
      summary: "3 new G2 reviews: avg 4.2/5. One 2-star specifically cites slow onboarding (4 months). Lyzr's 6-week deployment is a direct counter-argument.",
      source: "g2.com/products/moveworks",
      impactLevel: "Medium",
      suggestedAction: "Publish Lyzr 6-week deployment guarantee; create comparison content on time-to-first-value",
      timestamp: ts, isNew: true,
    },
    {
      id: `s_mw_${Date.now()}_c`, competitor: "Moveworks", competitorDomain: "moveworks.com",
      signalType: "blog-post",
      headline: "Moveworks: 'Enterprise Plus deep-dive — what's included at $45/user'",
      summary: "Detailed breakdown of Enterprise Plus tier features. Notably absent: on-prem deployment option. Lyzr's on-prem advantage intact.",
      source: "moveworks.com/blog",
      impactLevel: "Medium",
      suggestedAction: "Create 'Lyzr vs Moveworks Enterprise Plus' feature comparison table",
      timestamp: ts, isNew: true,
    },
  ];
}

// ─── Gap Matrix ───────────────────────────────────────────────────────────────

export const GAP_MATRIX: GapRow[] = [
  {
    pillar: "Responsible AI / Governance",
    lyzr:      { status: "Strong",  detail: "Built-in AI governance module, audit logs, bias detection, DPDP + EU AI Act compliance roadmap",
                 recommendations: ["Publish Lyzr AI governance whitepaper", "Get third-party AI ethics certification"] },
    moveworks: { status: "Parity",  detail: "ISO 27001 certified, RBAC controls. No published AI governance framework beyond infosec certs" },
    adeptAi:   { status: "Gap",     detail: "Minimal governance tooling. Research-focused, limited enterprise governance documentation",
                 recommendations: ["Lyzr can win enterprise deals where AI governance is a procurement requirement"] },
    sierraAi:  { status: "Parity",  detail: "HIPAA and SOC 2 Type II. Limited AI-specific governance beyond infosec" },
    cognigy:   { status: "Strong",  detail: "Extensive enterprise governance: data residency, audit trails, regulatory compliance for EU" },
  },
  {
    pillar: "On-prem / self-hosted deployment",
    lyzr:      { status: "Strong",  detail: "Full on-prem, VPC, air-gapped deployment. Key differentiator for BFSI and government",
                 recommendations: ["Reinforce on-prem as primary BFSI differentiator in all content"] },
    moveworks: { status: "Gap",     detail: "Cloud-only. No on-prem option. Limiting for BFSI clients with strict data residency",
                 recommendations: ["Create 'Why cloud-only AI is a risk for BFSI' thought leadership", "Include on-prem in all BFSI proposals"] },
    adeptAi:   { status: "Gap",     detail: "Cloud-only SaaS. API access only. No on-prem or VPC deployment documented",
                 recommendations: ["Lyzr's on-prem is a hard differentiator vs Adept for regulated industry deals"] },
    sierraAi:  { status: "Parity",  detail: "AWS private deployment available but not default. Requires custom enterprise agreement" },
    cognigy:   { status: "Strong",  detail: "On-prem, cloud, and hybrid deployment. Well-documented for regulated industries in EMEA" },
  },
  {
    pillar: "Multi-agent orchestration",
    lyzr:      { status: "Strong",  detail: "Core product: agent-to-agent communication, parallel execution, human-in-the-loop checkpoints",
                 recommendations: ["Publish multi-agent orchestration benchmark vs single-agent competitors"] },
    moveworks: { status: "Parity",  detail: "Limited multi-agent: primarily single IT/HR assistant. Some orchestration in Creator Studio v3" },
    adeptAi:   { status: "Strong",  detail: "Strong computer-use agent orchestration. ACT-2 model excels at multi-step desktop workflows",
                 recommendations: ["Publish Lyzr vs Adept comparison on agent orchestration for enterprise ops workflows"] },
    sierraAi:  { status: "Gap",     detail: "Single-agent CX focus. No published multi-agent framework",
                 recommendations: ["Create content on why CX AI without multi-agent orchestration fails at enterprise scale"] },
    cognigy:   { status: "Parity",  detail: "Voicebot + chatbot orchestration mature. AI agent layer newer and less documented" },
  },
  {
    pillar: "Vertical depth — BFSI",
    lyzr:      { status: "Strong",  detail: "Dedicated BFSI agent templates, RBI compliance guidance, SWIFT integration, 8 published BFSI case studies",
                 recommendations: ["Target 2 more BFSI case study approvals", "Publish RBI compliance agent template"] },
    moveworks: { status: "Parity",  detail: "Some BFSI customers but no vertical-specific product. General enterprise IT automation" },
    adeptAi:   { status: "Gap",     detail: "No BFSI vertical content, templates, or case studies",
                 recommendations: ["Lyzr wins BFSI on vertical depth — publish head-to-head BFSI capability matrix"] },
    sierraAi:  { status: "Parity",  detail: "One insurance CX case study. No BFSI-specific product features" },
    cognigy:   { status: "Gap",     detail: "European banking customers but no BFSI-specific product depth beyond language support",
                 recommendations: ["Lyzr's BFSI depth vs Cognigy's breadth is a key differentiator for Indian and APAC BFSI buyers"] },
  },
  {
    pillar: "Vertical depth — Healthcare",
    lyzr:      { status: "Parity",  detail: "HIPAA compliance, 2 healthcare case studies. Healthcare vertical less mature than BFSI",
                 recommendations: ["Prioritize 2 more healthcare case studies", "Publish HIPAA + PHI compliance matrix", "Target healthcare RFPs with vertical-specific deck"] },
    moveworks: { status: "Gap",     detail: "No healthcare-specific content or case studies. IT automation focus doesn't cover clinical workflows",
                 recommendations: ["Lyzr can position against Moveworks specifically in healthcare deals"] },
    adeptAi:   { status: "Gap",     detail: "No healthcare vertical presence",
                 recommendations: ["Lyzr's healthcare HIPAA stance is a hard differentiator vs Adept"] },
    sierraAi:  { status: "Strong",  detail: "HIPAA messaging, patient support AI, strong healthcare CX case studies. Growing focus area",
                 recommendations: ["Sierra is the strongest competitor in healthcare CX — develop counter-positioning on internal healthcare ops"] },
    cognigy:   { status: "Gap",     detail: "Minimal healthcare presence outside of EMEA",
                 recommendations: ["Lyzr can win healthcare deals where Cognigy lacks vertical expertise"] },
  },
  {
    pillar: "Pricing transparency",
    lyzr:      { status: "Gap",     detail: "No public pricing. 'Contact us' only. Creates friction in self-serve and competitive comparisons",
                 recommendations: ["Publish outcome-based pricing framework", "Add 'Request enterprise pricing — 24h response' CTA", "Create ROI calculator as pricing substitute"] },
    moveworks: { status: "Strong",  detail: "Published Enterprise Plus at $45/user/month. Clear tier structure on pricing page as of May 2026" },
    adeptAi:   { status: "Gap",     detail: "No public pricing. Enterprise-only custom quotes. Even less transparent than Lyzr" },
    sierraAi:  { status: "Gap",     detail: "No public pricing. Custom enterprise quotes only" },
    cognigy:   { status: "Parity",  detail: "Starter tier published. Enterprise custom. More transparent than most peers" },
  },
  {
    pillar: "Customer logos / social proof",
    lyzr:      { status: "Parity",  detail: "47 enterprise customers, 8 public case studies. Growing but behind leaders",
                 recommendations: ["Launch customer reference program", "Target 5 new logo approvals in Q3", "Create customer advisory board for content"] },
    moveworks: { status: "Strong",  detail: "500+ enterprise customers. Salesforce, Autodesk, Hearst, LinkedIn. Extensive G2 reviews" },
    adeptAi:   { status: "Parity",  detail: "Some enterprise pilots published. No marquee logos publicly confirmed" },
    sierraAi:  { status: "Parity",  detail: "40+ customers including WeWork, Sonos. Growing logo list post-Series B" },
    cognigy:   { status: "Strong",  detail: "400+ enterprise customers: Toyota, Lufthansa, Bosch. Strong EMEA presence" },
  },
  {
    pillar: "G2 rating",
    lyzr:      { status: "Parity",  detail: "4.1/5 on G2, 34 reviews. Need volume to compete for category leader badges",
                 recommendations: ["Launch G2 review campaign with top 20 customers", "Target 60+ reviews by Q4 to qualify for Leader badge"] },
    moveworks: { status: "Strong",  detail: "4.5/5 on G2, 280+ reviews. Category Leader badge. Strong NPS and satisfaction scores" },
    adeptAi:   { status: "Gap",     detail: "Minimal G2 presence. 8 reviews, no category classification yet",
                 recommendations: ["Lyzr's G2 profile is stronger than Adept — use in competitive displacement"] },
    sierraAi:  { status: "Parity",  detail: "4.3/5, 45 reviews. Growing but newer profile" },
    cognigy:   { status: "Strong",  detail: "4.4/5, 190+ reviews. Conversational AI Leader on G2 for 3 consecutive quarters" },
  },
  {
    pillar: "Recent launches (last 90d)",
    lyzr:      { status: "Strong",  detail: "Lyzr Studio GA, 4 vertical agent packs, SDK v2.0, Canvas content platform launched",
                 recommendations: ["Increase launch cadence PR — more press releases per launch"] },
    moveworks: { status: "Strong",  detail: "Enterprise Plus tier, Creator Studio v3, analytics dashboard, AWS Bedrock integration" },
    adeptAi:   { status: "Parity",  detail: "ACT-2 model, enterprise API access. Focused but slower cadence" },
    sierraAi:  { status: "Parity",  detail: "HIPAA certification, new CX agent templates, $175M Series B announcement" },
    cognigy:   { status: "Parity",  detail: "AI Copilot for Contact Centers, GPT-4o integration in voice flows" },
  },
  {
    pillar: "Hiring velocity",
    lyzr:      { status: "Parity",  detail: "12 open roles on LinkedIn. Growing engineering and enterprise sales",
                 recommendations: ["Signal growth by publishing open roles more visibly on LinkedIn company page"] },
    moveworks: { status: "Strong",  detail: "45 open roles. Heavy enterprise AE and CSM hiring. Aggressive growth signal" },
    adeptAi:   { status: "Gap",     detail: "6 open roles. Slowed hiring — focused team model",
                 recommendations: ["Lyzr's hiring velocity exceeds Adept — use in competitive messaging as growth signal"] },
    sierraAi:  { status: "Parity",  detail: "22 open roles post-Series B. Sales and ML focus" },
    cognigy:   { status: "Parity",  detail: "18 open roles. Primarily EMEA expansion" },
  },
  {
    pillar: "Content cadence",
    lyzr:      { status: "Parity",  detail: "2–3 blog posts/week. SEO improving. LinkedIn 4–5 posts/week from company page",
                 recommendations: ["Increase to 5 blog posts/week", "Launch CMO thought leadership LinkedIn series", "Start bi-weekly webinar program"] },
    moveworks: { status: "Strong",  detail: "5+ blog posts/week. Active thought leadership from CMO and CEO. Podcast + webinar series running" },
    adeptAi:   { status: "Gap",     detail: "1 post/month average. Research-heavy, not marketing-heavy. Low share of voice",
                 recommendations: ["Lyzr has significant content SOV advantage over Adept — reinforce with more BFSI-specific content"] },
    sierraAi:  { status: "Gap",     detail: "Sporadic posting. 1–2 posts/week max. Not content-led growth",
                 recommendations: ["Lyzr's content cadence already exceeds Sierra — increase and dominate share of voice"] },
    cognigy:   { status: "Parity",  detail: "Active blog. Strong webinar program for EMEA. 3 posts/week average" },
  },
];

// ─── Seed rival posts ─────────────────────────────────────────────────────────

export const SEED_RIVAL_POSTS: RivalPost[] = [
  {
    id: "rp1", type: "linkedin-post",
    title: "Why enterprise AI pricing transparency matters",
    excerpt: "Moveworks just published a $45/seat Enterprise Plus tier. Here is why we at Lyzr take a different approach...",
    content: `Moveworks just published a $45/seat Enterprise Plus tier. That is a data point worth examining.

At Lyzr, we have chosen not to publish a per-seat enterprise price — not because we are more expensive, but because "per seat" is the wrong unit for agentic AI.

When you deploy Lyzr across BFSI operations, you are not counting seats. You are counting agent workflows that run autonomously: onboarding, compliance checks, exception handling. Pricing per seat incentivises vendors to make AI visible to humans. We believe the opposite.

Three questions we ask every enterprise prospect instead of quoting a seat price:
1. How many workflows could run without human intervention this quarter?
2. What is your current SLA on exception handling?
3. Where does manual work create compliance risk?

The answers define the value — and the price. $45/seat might look transparent. But if your deployment runs 200 autonomous workflows touching zero seats, you have just paid for something you are not using.

We will publish our pricing framework next week. Not per-seat. Per-outcome.`,
    competitor: "Moveworks",
    createdAt: hoursAgo(3),
    sentToCanvas: false,
  },
  {
    id: "rp2", type: "comparison-page",
    title: "Lyzr vs. Moveworks Enterprise Plus — a deployment-first comparison",
    excerpt: "Section draft for comparison landing page covering on-prem deployment, multi-agent orchestration, and vertical depth vs Moveworks Enterprise Plus.",
    content: `## Lyzr vs. Moveworks Enterprise Plus

**The short version**: Moveworks is an excellent IT and HR helpdesk automation tool. Lyzr is a multi-department agentic AI platform that also handles IT and HR — plus operations, finance, BFSI compliance, and custom vertical workflows.

### On-premises deployment
- **Moveworks**: Cloud-only. No on-prem or VPC option.
- **Lyzr**: Full on-prem, VPC, and air-gapped deployment. Certified for banking and regulated industries.

### Multi-agent orchestration
- **Moveworks**: Single assistant model with some creator tools.
- **Lyzr**: Native agent-to-agent communication. Parallel execution. Human-in-the-loop checkpoints built into every workflow.

### Vertical depth
- **Moveworks**: Horizontal IT/HR automation.
- **Lyzr**: Deep vertical packs for BFSI (8 case studies), Healthcare, and Manufacturing with compliance-ready templates.

### Pricing
- **Moveworks Enterprise Plus**: $45/user/month. Per-seat model.
- **Lyzr**: Outcome-based pricing. We will help you calculate ROI before we quote.`,
    competitor: "Moveworks",
    createdAt: hoursAgo(4),
    sentToCanvas: false,
  },
  {
    id: "rp3", type: "blog-post",
    title: "Sierra AI raised $175M for CX AI. Here is the gap they are not filling.",
    excerpt: "Sierra is exceptional at customer-facing AI. But enterprise AI is not only customer-facing — and that is the gap their Series B does not address.",
    content: `Sierra AI just closed $175M in Series B funding. Bret Taylor and Clay Bavor are building something exceptional — specifically for customer-facing AI agents in customer service.

That focus is a feature, not a bug. For companies whose primary AI priority is CX automation, Sierra is an excellent choice.

But here is what $175M of customer service focus does not address:

**The internal AI problem is larger.**

For every customer interaction that benefits from AI, there are 3–5 internal workflows: exception routing, compliance sign-off, data reconciliation, agent QA, escalation handling. These do not live in your support centre. They live across operations, finance, compliance, and IT.

Lyzr is built for both surfaces — the customer-facing moment and the internal infrastructure that supports it. Because the best customer experience starts with operational excellence your customer never sees.

The $175M will accelerate Sierra's excellent work in CX. But the enterprise AI opportunity extends well beyond the support queue.`,
    competitor: "Sierra AI",
    createdAt: daysAgo(2),
    sentToCanvas: false,
  },
];

// ─── Default tracked competitors ──────────────────────────────────────────────

export const DEFAULT_COMPETITORS: TrackedCompetitor[] = [
  { id: "moveworks", name: "Moveworks", domain: "moveworks.com", addedAt: daysAgo(30) },
  { id: "adept-ai",  name: "Adept AI",  domain: "adept.ai",      addedAt: daysAgo(30) },
  { id: "sierra-ai", name: "Sierra AI", domain: "sierra.ai",     addedAt: daysAgo(30) },
  { id: "cognigy",   name: "Cognigy",   domain: "cognigy.com",   addedAt: daysAgo(30) },
];

// ─── Store ────────────────────────────────────────────────────────────────────

interface CompetitorIntelStore {
  signals: CompetitorSignal[];
  gapMatrix: GapRow[];
  rivalPosts: RivalPost[];
  trackedCompetitors: TrackedCompetitor[];
  lastScanAt: string;
  scanIntervalHours: number;
  isScanning: boolean;
  activeSubTab: "activity" | "gap-analysis" | "rival-posts";
  slackAlert: { message: string } | null;
  openGapPanel: { pillar: string; competitor: string; cell: GapCell } | null;
  scheduleModalOpen: boolean;
  addCompetitorModalOpen: boolean;

  setActiveSubTab: (tab: "activity" | "gap-analysis" | "rival-posts") => void;
  setScanInterval: (hours: number) => void;
  setScheduleModalOpen: (open: boolean) => void;
  setAddCompetitorModalOpen: (open: boolean) => void;
  addCompetitor: (name: string, domain: string) => void;
  removeCompetitor: (id: string) => void;
  addSignals: (newSignals: CompetitorSignal[]) => void;
  addRivalPost: (post: RivalPost) => void;
  sendToCanvas: (postId: string) => void;
  setOpenGapPanel: (panel: { pillar: string; competitor: string; cell: GapCell } | null) => void;
  showSlackAlert: (message: string) => void;
  dismissSlackAlert: () => void;
  markScanComplete: () => void;
  setIsScanning: (scanning: boolean) => void;
}

export const useCompetitorIntelStore = create<CompetitorIntelStore>((set) => ({
  signals: SEED_SIGNALS,
  gapMatrix: GAP_MATRIX,
  rivalPosts: SEED_RIVAL_POSTS,
  trackedCompetitors: DEFAULT_COMPETITORS,
  lastScanAt: hoursAgo(0.783), // 47 minutes ago
  scanIntervalHours: 3,
  isScanning: false,
  activeSubTab: "activity",
  slackAlert: null,
  openGapPanel: null,
  scheduleModalOpen: false,
  addCompetitorModalOpen: false,

  setActiveSubTab: (tab) => set({ activeSubTab: tab }),
  setScanInterval: (hours) => set({ scanIntervalHours: hours }),
  setScheduleModalOpen: (open) => set({ scheduleModalOpen: open }),
  setAddCompetitorModalOpen: (open) => set({ addCompetitorModalOpen: open }),

  addCompetitor: (name, domain) => {
    const newComp: TrackedCompetitor = {
      id: domain.replace(/\./g, "-"),
      name, domain,
      addedAt: new Date().toISOString(),
      isProfileBuilding: true,
    };
    set((state) => ({ trackedCompetitors: [...state.trackedCompetitors, newComp] }));
    setTimeout(() => {
      set((state) => ({
        trackedCompetitors: state.trackedCompetitors.map((c) =>
          c.id === newComp.id ? { ...c, isProfileBuilding: false } : c
        ),
      }));
    }, 9000);
  },

  removeCompetitor: (id) =>
    set((state) => ({ trackedCompetitors: state.trackedCompetitors.filter((c) => c.id !== id) })),

  addSignals: (newSignals) =>
    set((state) => ({ signals: [...newSignals, ...state.signals] })),

  addRivalPost: (post) =>
    set((state) => ({ rivalPosts: [post, ...state.rivalPosts] })),

  sendToCanvas: (postId) =>
    set((state) => ({
      rivalPosts: state.rivalPosts.map((p) => p.id === postId ? { ...p, sentToCanvas: true } : p),
    })),

  setOpenGapPanel: (panel) => set({ openGapPanel: panel }),
  showSlackAlert: (message) => set({ slackAlert: { message } }),
  dismissSlackAlert: () => set({ slackAlert: null }),
  markScanComplete: () => set({ lastScanAt: new Date().toISOString(), isScanning: false }),
  setIsScanning: (scanning) => set({ isScanning: scanning }),
}));
