import type { StubStepConfig } from "./demo-runner";

export interface DemoChipConfig {
  label: string;
  workflowName: string;
  steps: StubStepConfig[];
  onClick?: () => void;
}

// ─── Shared step building helpers ────────────────────────────────────────────

function s(
  agentName: string,
  title: string,
  lines: Array<[DemoChipConfig["steps"][0]["thinkingLines"][0]["type"], string, number]>,
  summary: string
): StubStepConfig {
  return {
    agentName,
    title,
    thinkingLines: lines.map(([type, content, delayMs]) => ({ type, content, delayMs })),
    summary,
  };
}

// ─── Command Centre chips ─────────────────────────────────────────────────────

export const COMMAND_CENTRE_CHIPS: DemoChipConfig[] = [
  {
    label: "BFSI Campaign Brief",
    workflowName: "BFSI Vertical Campaign Brief",
    steps: [
      s("Analytics Intelligence Agent", "Pulling BFSI pipeline data", [
        ["skill", "Executing skill: Pipeline Data Retrieval", 600],
        ["input", "Querying Q2 BFSI segment — filtering 847 contacts, 12 target accounts", 900],
        ["finding", "Pipeline gap: $2.1M against $8.5M target. Top bottleneck: SQL → Opportunity stage at 44%", 1100],
        ["handoff", "Passing pipeline snapshot to Strategy Agent for brief generation", 700],
      ], "Pipeline gap identified: $2.1M — 3 high-priority accounts flagged"),
      s("Campaign Strategist Agent", "Generating strategic brief", [
        ["skill", "Executing skill: Brief Generation", 700],
        ["input", "Context: BFSI segment, Q2 target $8.5M, current pipeline $6.2M — gap $2.3M", 800],
        ["finding", "Recommended focus: Compliance messaging (+45 pts vs competitors), 3× ROAS on LinkedIn ABM", 1200],
        ["finding", "Suggested channels: LinkedIn (60%), Email sequences (25%), Webinars (15%)", 900],
        ["handoff", "Brief ready — routing to approval queue", 500],
      ], "Strategic brief generated — LinkedIn ABM recommended as primary lever"),
      s("Chief of Staff Agent", "Prioritizing today's actions", [
        ["skill", "Executing skill: Priority Scoring", 600],
        ["input", "Evaluating 14 open items by urgency × pipeline impact matrix", 800],
        ["finding", "Top 3: (1) Approve BFSI hero image, (2) Review email sequence #3, (3) Brief Morgan Blake on Moveworks counter-post", 1100],
      ], "Top 3 priorities surfaced — brief sent to CMO dashboard"),
    ],
  },
  {
    label: "Q2 Pipeline Forecast",
    workflowName: "Q2 Marketing Pipeline Forecast",
    steps: [
      s("Analytics Intelligence Agent", "Collecting pipeline signals", [
        ["skill", "Executing skill: Multi-Source Data Aggregation", 700],
        ["input", "Sources: Salesforce CRM, HubSpot, LinkedIn Campaign Manager, Google Ads — 6 weeks of data", 900],
        ["finding", "Current weighted pipeline: $6.2M. Velocity trend: +4.8% week-over-week", 1100],
      ], "Pipeline signals collected — $6.2M weighted, +4.8% WoW velocity"),
      s("Analytics Intelligence Agent", "Building forecast model", [
        ["skill", "Executing skill: Predictive Pipeline Modeling", 800],
        ["input", "Applying 90-day conversion rates: Lead→MQL 42%, MQL→SQL 43%, SQL→Opp 44%", 900],
        ["finding", "Q2 forecast range: $7.8M–$8.9M. Base case: $8.2M. Upside scenario requires BFSI close by June 15", 1300],
        ["handoff", "Forecast model complete — generating executive summary", 500],
      ], "Q2 forecast: $8.2M base case, $8.9M upside — BFSI campaign critical path"),
    ],
  },
  {
    label: "Budget Reallocation",
    workflowName: "Budget Reallocation Analysis",
    steps: [
      s("Analytics Intelligence Agent", "Analyzing channel ROAS", [
        ["skill", "Executing skill: Channel Performance Attribution", 700],
        ["input", "Analyzing 90-day ROAS across LinkedIn, Display, Paid Search, Email — $78K total spend", 1000],
        ["finding", "LinkedIn ROAS: 4.8×. Display ROAS: 1.4×. Gap: $15K Display underperforming by 3.4× vs LinkedIn", 1200],
      ], "Channel ROAS analysis complete — Display underperforming by 3.4×"),
      s("Campaign Strategist Agent", "Modeling reallocation scenarios", [
        ["skill", "Executing skill: Budget Optimization Modeling", 800],
        ["input", "Scenario: Reallocate $15K from Display → LinkedIn ABM. Historical ABM conversion data applied", 1000],
        ["finding", "Projected outcome: +$180K pipeline uplift, +0.8× overall portfolio ROAS, 12-day payback period", 1100],
        ["handoff", "Recommendation packaged for CMO approval", 600],
      ], "Recommendation: Move $15K to LinkedIn ABM — projected $180K pipeline uplift"),
    ],
  },
  {
    label: "Morning Priorities",
    workflowName: "AI Morning Briefing",
    steps: [
      s("Chief of Staff Agent", "Scanning overnight signals", [
        ["skill", "Executing skill: Signal Aggregation", 500],
        ["input", "Scanning: 3 campaign alerts, 4 pending approvals, 2 competitor moves, 1 budget alert", 800],
        ["finding", "BFSI campaign: 3 assets still pending 18h before launch. LinkedIn CPM spiked 22% overnight", 1000],
      ], "4 actionable signals found — BFSI launch risk flagged"),
      s("Chief of Staff Agent", "Prioritizing by impact", [
        ["skill", "Executing skill: Priority Matrix Scoring", 700],
        ["input", "Scoring 14 items: urgency (1-5) × pipeline impact ($) × owner availability", 900],
        ["finding", "Priority 1: Approve BFSI hero image (launch risk). Priority 2: Brief Morgan on Moveworks. Priority 3: Review Q2 board slides", 1100],
        ["handoff", "Daily brief ready for CMO dashboard", 400],
      ], "Top 3 priorities for today surfaced — BFSI launch risk is #1"),
    ],
  },
  {
    label: "Board Report",
    workflowName: "Board-Ready Marketing Report",
    steps: [
      s("Analytics Intelligence Agent", "Compiling KPIs", [
        ["skill", "Executing skill: Executive Metrics Compilation", 700],
        ["input", "Pulling: Pipeline contribution $6.2M, MQL volume 5,208, CAC $1,840, LTV:CAC 3.2×, brand NPS 72", 1000],
        ["finding", "Pipeline 27% behind plan. Brand metrics up: NPS +8 pts QoQ, Share of Voice +12% in BFSI vertical", 1100],
      ], "KPIs compiled — pipeline behind plan, brand metrics strong"),
      s("Campaign Strategist Agent", "Drafting executive narrative", [
        ["skill", "Executing skill: Executive Narrative Generation", 900],
        ["input", "Tone: board-level, data-forward, forward-looking. Highlight wins + mitigation plan for pipeline gap", 800],
        ["finding", "Draft narrative: 3 wins (AWS partnership, BFSI brand awareness +31%, G2 ranking #2), 1 risk (pipeline gap), 2 asks (budget reallocation, headcount approval)", 1300],
        ["handoff", "Report ready for review — 12 slides, exec summary on slide 1", 500],
      ], "Board report drafted — 12 slides, 3 wins, 1 risk, 2 asks"),
    ],
  },
  {
    label: "Regenerate Morning Brief",
    workflowName: "AI Morning Brief — Full Regeneration",
    steps: [
      s("Chief of Staff Agent", "Scanning overnight signals across all systems", [
        ["skill", "Executing skill: Signal Aggregation — All Sources", 600],
        ["input", "Sources: CRM (Salesforce), Marketing (HubSpot), Analytics (LinkedIn + Google), Brand (G2 + Capterra), Competitor (Moveworks + Adept AI), SEO (rank changes). Overnight window: 10 PM – 8 AM", 1000],
        ["finding", "28 signals captured overnight. Top 5 requiring CMO attention: (1) BFSI campaign — hero image still pending 14h before launch, (2) LinkedIn CPM spike +22% overnight, (3) Moveworks published 'vs Lyzr' comparison blog, (4) G2 crisis review — refund mention (47 votes), (5) /solutions/bfsi dropped from position 8 to 12 on 'AI agents BFSI'.", 1400],
        ["handoff", "Signals passed to prioritization engine", 400],
      ], "28 overnight signals — 5 require immediate CMO attention"),
      s("Chief of Staff Agent", "Prioritizing by impact × urgency matrix", [
        ["skill", "Executing skill: Priority Matrix Scoring", 700],
        ["input", "Scoring 28 signals: urgency (1-5) × pipeline impact ($) × reversibility. Top 3 bubbled to daily brief. Non-urgent items scheduled for this week's backlog.", 900],
        ["finding", "Top 3: (1) Approve BFSI hero image — launch risk, $180K campaign. (2) Trigger Moveworks counter-post — 48h window before narrative hardens. (3) Approve G2 crisis response — review visible to 3 enterprise pipeline accounts.", 1200],
        ["handoff", "Brief compiled, formatting for CMO dashboard", 400],
      ], "Top 3 priorities set — BFSI launch, Moveworks counter, G2 crisis response"),
      s("Chief of Staff Agent", "Assembling morning brief card", [
        ["skill", "Executing skill: Executive Brief Formatter", 600],
        ["input", "Format: headline count, top 3 actions, overnight performance snapshot (pipeline, brand health, competitor activity), 1 key risk, 1 opportunity. Target: 90-second read.", 800],
        ["finding", "Morning brief assembled: 28 signals scanned, 3 actions needed, pipeline at $6.2M (-$200K overnight due to 1 deal stage regression), brand health 68% positive (stable), 1 key risk (BFSI launch exposure), 1 opportunity (Moveworks SOV weakening — counter-content window open). Brief saved to Command Centre dashboard.", 1300],
      ], "Morning brief regenerated — 28 signals, 3 actions, 90-second read format"),
    ],
  },
];

// ─── Canvas chips ─────────────────────────────────────────────────────────────

export const CANVAS_CHIPS: DemoChipConfig[] = [
  {
    label: "AWS Partnership Blog",
    workflowName: "AWS Partnership Announcement Blog",
    steps: [
      s("Content Strategist Agent", "Researching partnership context", [
        ["skill", "Executing skill: Web Research + Brand KB Query", 700],
        ["input", "Querying Lyzr KB: AWS partnership details, key benefits, joint customer wins. Pulling AWS press announcement", 1000],
        ["finding", "Key angles: (1) Lyzr agents on AWS Bedrock, (2) joint customer Infosys, (3) 40% infra cost reduction", 1100],
      ], "Partnership context researched — 3 key angles identified"),
      s("Content Strategist Agent", "Generating blog draft", [
        ["skill", "Executing skill: Long-Form Content Generation", 800],
        ["input", "Target: 1,200 words, SEO target 'agentic AI AWS', audience: CTOs + VPs Eng at F500 companies", 900],
        ["finding", "Draft complete: Headline 'Lyzr + AWS: Enterprise AI That Actually Ships', 6 sections, 2 code examples, 1 customer quote block", 1400],
        ["handoff", "Draft ready for brand voice QC", 500],
      ], "1,200-word blog drafted — headline 'Lyzr + AWS: Enterprise AI That Actually Ships'"),
      s("Brand QC Agent", "Checking brand voice", [
        ["skill", "Executing skill: Brand Voice Validation", 600],
        ["input", "Checking against Lyzr brand guidelines: tone (expert, confident), vocabulary (no jargon), CTA strength", 800],
        ["finding", "2 tone issues fixed: removed 'game-changing', softened 'revolutionary'. Brand score: 94/100", 900],
      ], "Brand QC passed — 2 tone adjustments made, score 94/100"),
    ],
  },
  {
    label: "BFSI Email Sequence",
    workflowName: "BFSI 5-Part Drip Sequence",
    steps: [
      s("Content Strategist Agent", "Mapping buyer journey", [
        ["skill", "Executing skill: ICP Profile Query", 600],
        ["input", "Loading BFSI ICP: VP Marketing / CMO at banks & insurers, pain points: compliance, scale, ROI proof", 900],
        ["finding", "Journey map: Awareness → Consideration → Decision. Key objections: data security, implementation time, board justification", 1100],
      ], "BFSI buyer journey mapped — 3 key objections identified"),
      s("Content Strategist Agent", "Drafting 5-email sequence", [
        ["skill", "Executing skill: Email Sequence Generation", 800],
        ["input", "Email 1: Hook with compliance stat. Email 3: Case study (Infosys 40% cost reduction). Email 5: ROI calculator CTA", 1000],
        ["finding", "5 emails drafted: avg 280 words, 1 clear CTA each. Projected open rate benchmark: 34% (BFSI vertical avg: 21%)", 1300],
        ["handoff", "Sequence ready for A/B subject line testing", 500],
      ], "5-email drip sequence drafted — projected 34% open rate vs 21% benchmark"),
    ],
  },
  {
    label: "Moveworks Battle Card",
    workflowName: "Competitive Battle Card: Moveworks",
    steps: [
      s("Competitor Intelligence Agent", "Scraping Moveworks positioning", [
        ["skill", "Executing skill: Competitor Web Scrape + Analysis", 700],
        ["input", "Scraping: moveworks.com/product, G2 reviews (last 90 days), LinkedIn posts, Gartner positioning", 1000],
        ["finding", "Moveworks focuses on IT helpdesk automation. Weak spots: (1) no marketing use cases, (2) no multi-agent orchestration, (3) $40K+ ACV minimum", 1200],
      ], "Moveworks positioning scraped — 3 differentiation opportunities found"),
      s("Content Strategist Agent", "Drafting battle card", [
        ["skill", "Executing skill: Competitive Battle Card Generation", 800],
        ["input", "Format: 1-pager, sections: why Lyzr wins, handling objections, proof points, 3 killer questions to ask prospects", 900],
        ["finding", "Battle card complete: Lyzr wins on marketing-specific agents, multi-department scope, and transparent pricing", 1100],
      ], "Battle card complete — 3 killer questions and 5 win proof points included"),
    ],
  },
  {
    label: "LinkedIn ABM Copy",
    workflowName: "LinkedIn ABM Ad Copy — Fortune 500",
    steps: [
      s("Content Strategist Agent", "Loading ABM account context", [
        ["skill", "Executing skill: Account Intelligence Query", 700],
        ["input", "Loading top 10 Fortune 500 targets: company size, tech stack, recent news, decision-maker profiles", 1000],
        ["finding", "Common patterns: All use Salesforce + Marketo. 7/10 have announced 'AI transformation' initiatives in last 90 days", 1100],
      ], "Account intelligence loaded — AI transformation angle identified for 7/10 targets"),
      s("Content Strategist Agent", "Generating ad variants", [
        ["skill", "Executing skill: Paid Ad Copy Generation", 700],
        ["input", "Generating 3 variants per format: Single Image, Carousel (5 cards), Message Ad. Personalized by industry vertical", 1000],
        ["finding", "9 ad variants created. Hook test: 'Your Marketo data is smarter than your campaigns' projected CTR 2.8% vs 0.9% baseline", 1200],
        ["handoff", "Variants ready for creative team to produce visuals", 500],
      ], "9 ad variants generated — projected 3.1× CTR improvement on hook variant"),
    ],
  },
  {
    label: "Product Hunt Launch",
    workflowName: "Product Hunt Launch Day Package",
    steps: [
      s("Content Strategist Agent", "Researching top PH launches", [
        ["skill", "Executing skill: Product Hunt Pattern Analysis", 600],
        ["input", "Analyzing top 50 Product Hunt launches in AI/SaaS category — extracting copy patterns, timing, first-comment strategy", 900],
        ["finding", "Top pattern: Tagline under 60 chars, founder-first gallery image, 3 featured GIFs, launch at 12:01am PST Tuesday", 1100],
      ], "PH launch patterns analyzed — Tuesday 12:01am PST optimal timing identified"),
      s("Content Strategist Agent", "Drafting full launch package", [
        ["skill", "Executing skill: Product Launch Copy Generation", 800],
        ["input", "Tagline: 'The AI marketing team that actually ships work'. Gallery: 5 screens. First comment: founders story + 3 key wins", 1000],
        ["finding", "Package complete: Tagline, 280-char description, 5 gallery captions, first comment draft (320 words), 10 hunter outreach DMs", 1300],
      ], "Full PH launch package ready — tagline, gallery copy, and hunter outreach complete"),
    ],
  },
];

// ─── Campaigns chips ──────────────────────────────────────────────────────────

export const CAMPAIGNS_CHIPS: DemoChipConfig[] = [
  {
    label: "BFSI Vertical Launch",
    workflowName: "BFSI Vertical Campaign Launch",
    steps: [
      s("Campaign Strategist Agent", "Defining campaign strategy", [
        ["skill", "Executing skill: Campaign Strategy Generation", 700],
        ["input", "Segment: BFSI (Banking, Financial Services, Insurance). Target: VP Marketing, CMO at 500+ employee firms. Budget: $45K", 1000],
        ["finding", "Strategy: 8-week campaign, 3 phases — Awareness (LinkedIn), Consideration (Email + Webinar), Decision (ABM direct outreach)", 1200],
      ], "BFSI campaign strategy defined — 8-week, 3-phase plan"),
      s("Content Strategist Agent", "Generating campaign assets", [
        ["skill", "Executing skill: Multi-Format Asset Generation", 900],
        ["input", "Creating: Hero image brief, 3 LinkedIn ad variants, 5-email drip, webinar landing page copy, 1-page sales enablement PDF", 1100],
        ["finding", "14 assets briefed: 3 ads, 5 emails, 1 landing page, 1 webinar deck outline, 1 battle card, 3 social posts", 1300],
        ["handoff", "Assets queued for creative team", 500],
      ], "14 campaign assets briefed and queued for production"),
      s("Campaign Strategist Agent", "Setting up tracking", [
        ["skill", "Executing skill: UTM + Attribution Setup", 600],
        ["input", "Configuring UTM parameters across all 14 assets. Setting Salesforce campaign touchpoints for multi-touch attribution", 800],
        ["finding", "Tracking configured: 14 UTM chains, 4 Salesforce campaign stages, 2 custom attribution windows (7-day, 30-day)", 1000],
      ], "Full attribution tracking configured — 14 UTM chains, 4 Salesforce stages"),
    ],
  },
  {
    label: "Fintech Summit 2026",
    workflowName: "Fintech Summit 2026 Campaign",
    steps: [
      s("Events Manager Agent", "Planning event campaign", [
        ["skill", "Executing skill: Event Campaign Planning", 700],
        ["input", "Event: Fintech Summit 2026, June 18-19 San Francisco. Goal: 50 qualified meetings, 200 booth visits, 500 registrations", 1000],
        ["finding", "Pre-event (6 weeks): outbound + LinkedIn. During: live content + booth activation. Post-event (2 weeks): follow-up sequences", 1100],
      ], "Event campaign plan built — 3 phases, 50 meeting target"),
      s("Content Strategist Agent", "Creating event content kit", [
        ["skill", "Executing skill: Event Content Kit Generation", 800],
        ["input", "Generating: Booth messaging (3 headlines), pre-event LinkedIn sequence (4 posts), badge scanner follow-up email (immediate + 48h)", 1000],
        ["finding", "Content kit complete: 3 booth headlines, 4 pre-event posts, 2 follow-up emails, 1 speaker slide template", 1200],
      ], "Event content kit complete — booth, pre-event, and follow-up content ready"),
    ],
  },
  {
    label: "ABM Fortune 500",
    workflowName: "Fortune 500 ABM Campaign",
    steps: [
      s("Campaign Strategist Agent", "Building target account list", [
        ["skill", "Executing skill: Account Intelligence + Scoring", 800],
        ["input", "Filtering Fortune 500 by: uses Marketo or Salesforce Marketing Cloud, 500+ employees in marketing, announced AI initiative in last 180 days", 1100],
        ["finding", "87 accounts qualify. Top 20 scored by intent signals + company fit. #1: Infosys (#2: Wipro, #3: HCL Technologies)", 1300],
      ], "87 accounts qualified, top 20 scored by AI intent signals"),
      s("Content Strategist Agent", "Personalizing account playbooks", [
        ["skill", "Executing skill: Account Personalization Engine", 900],
        ["input", "Generating personalized 1-pager for top 5 accounts: company-specific pain points, relevant Lyzr use cases, ROI estimate", 1000],
        ["finding", "5 personalized playbooks generated. Avg relevance score: 91/100. Infosys playbook highlights: $4.2M estimated AI marketing ROI", 1300],
      ], "5 personalized account playbooks generated — avg relevance score 91/100"),
    ],
  },
  {
    label: "Partner Webinar Series",
    workflowName: "Partner Webinar Series Launch",
    steps: [
      s("Events Manager Agent", "Scoping webinar series", [
        ["skill", "Executing skill: Webinar Series Planning", 700],
        ["input", "Partners confirmed: AWS, Snowflake, Salesforce. Format: 45-min live + 15-min Q&A. Cadence: bi-weekly starting March 4", 900],
        ["finding", "Series plan: 4 webinars, themes — (1) Data + AI, (2) CRM Automation, (3) Cloud Scale, (4) ROI Measurement", 1100],
      ], "4-webinar series plan complete — bi-weekly starting March 4"),
      s("Content Strategist Agent", "Building promotion kit", [
        ["skill", "Executing skill: Webinar Promotion Kit Generation", 800],
        ["input", "Generating per webinar: email invitation, LinkedIn post, reminder sequence (3 emails), thank-you + recording email", 1000],
        ["finding", "20-piece promotion kit generated. Benchmark: co-branded webinars average 340 registrations; kit optimized for 500+", 1200],
      ], "20-piece promotion kit generated — optimized for 500+ registrations per webinar"),
    ],
  },
  {
    label: "AgenticOS 2.0 BFSI Launch — 24-step end-to-end",
    workflowName: "AgenticOS 2.0 BFSI Launch — Full 24-Step Workflow",
    steps: [
      // ── Phase 1: Strategy (1–6) ──────────────────────────────────
      s("Campaign Strategist Agent", "Step 1/24 — Market intelligence briefing", [
        ["skill", "Executing skill: market-intelligence-aggregator", 700],
        ["input", "Pulling BFSI market data: TAM $2.8B, SAM $380M, 847 target accounts, key regulatory triggers (RBI AI framework Q3 2026), top 3 competitor moves in last 30 days", 1000],
        ["finding", "Market window: Regulatory compliance wave in BFSI is peak-urgency Q3. Moveworks Enterprise Plus launch creates displacement opportunity. 42 high-intent accounts detected via intent data (6sense + Bombora).", 1300],
        ["handoff", "Market brief passed to ICP refinement", 300],
      ], "Market intelligence complete — 42 high-intent accounts, regulatory urgency window identified"),
      s("Campaign Strategist Agent", "Step 2/24 — ICP refinement", [
        ["skill", "Executing skill: icp-profile-builder", 700],
        ["input", "Refining ICP for AgenticOS 2.0 launch: primary persona VP Marketing at banks/insurers 500–5,000 employees. Secondary: CTO/CIO at same segment. Filtering: announced AI initiative in last 90 days OR active job posting for AI roles.", 1000],
        ["finding", "Refined ICP: 284 accounts qualify (from 847). Top 20 scored by intent + fit. #1 account: Infosys Financial Services (deal value est. $480K). 6 accounts already in pipeline — coordinate with AEs to avoid overlap.", 1200],
      ], "ICP refined to 284 accounts — top 20 scored, 6 pipeline accounts flagged for AE coordination"),
      s("Campaign Strategist Agent", "Step 3/24 — Competitive positioning", [
        ["skill", "Executing skill: competitive-positioning-engine", 800],
        ["input", "Mapping AgenticOS 2.0 positioning vs Moveworks Enterprise Plus, Adept AI for Finance, Salesforce Einstein. Focus: BFSI-specific differentiators, on-prem vs cloud-only, compliance features, pricing model.", 1000],
        ["finding", "Primary differentiators: (1) On-prem deployment — only Lyzr offers this vs Moveworks/Adept cloud-only, (2) BFSI-specific compliance agents (RBI, SOC 2, GDPR), (3) Outcome-based pricing vs per-seat. 3 attack vectors identified for counter-messaging.", 1300],
      ], "3 primary differentiators confirmed — on-prem, BFSI compliance agents, outcome pricing"),
      s("Campaign Strategist Agent", "Step 4/24 — Campaign architecture", [
        ["skill", "Executing skill: campaign-architecture-builder", 800],
        ["input", "Designing 8-week campaign architecture: phases, channels, content formats, touchpoint frequency, ABM tiers (Tier 1: 20 accounts, Tier 2: 60, Tier 3: 204), conversion goals per phase.", 1000],
        ["finding", "Campaign architecture: Phase 1 (weeks 1-3) Awareness — LinkedIn thought leadership + PR. Phase 2 (weeks 4-6) Consideration — email sequences + webinar. Phase 3 (weeks 7-8) Decision — ABM direct + sales enablement. Target: 120 MQLs, 45 SQLs, 12 opportunities.", 1400],
        ["handoff", "Architecture approved — passing to budget allocation", 300],
      ], "8-week architecture built — 3 phases, 120 MQL target, 12 opportunity goal"),
      s("Campaign Strategist Agent", "Step 5/24 — Budget allocation", [
        ["skill", "Executing skill: budget-optimizer", 700],
        ["input", "Total budget: $180K. Allocating across: LinkedIn (Tier 1 ABM), LinkedIn (broad), email sequences, webinar production, PR/media, content production, paid search (branded defense), events.", 900],
        ["finding", "Allocation: LinkedIn ABM Tier 1 $45K (25%), LinkedIn broad $38K (21%), content production $28K (16%), webinar $18K (10%), email $12K (7%), PR $15K (8%), paid search $14K (8%), events $10K (5%). Projected blended ROAS: 3.8×.", 1300],
      ], "Budget allocated across 8 channels — projected 3.8× blended ROAS"),
      s("Analytics Intelligence Agent", "Step 6/24 — Success metrics framework", [
        ["skill", "Executing skill: kpi-framework-builder", 700],
        ["input", "Setting campaign KPIs with weekly checkpoints, alert thresholds, and optimization triggers. KPIs: MQL volume, SQL conversion, pipeline influenced, CAC, ROAS, LinkedIn CTR, email open rate, webinar registrations.", 900],
        ["finding", "KPI framework set: Week 2 checkpoint (MQL pace), Week 4 midpoint review (ROAS + conversion), Week 6 budget reallocation trigger (if any channel below 2.5× ROAS). Full attribution configured in Salesforce. Dashboard link generated.", 1200],
      ], "KPI framework + attribution configured — 3 checkpoint triggers, Salesforce dashboard live"),
      // ── Phase 2: Production (7–14) ────────────────────────────────
      s("Content Strategist Agent", "Step 7/24 — Hero asset brief", [
        ["skill", "Executing skill: hero-asset-briefer", 800],
        ["input", "Brief for hero campaign asset: 'AgenticOS 2.0 for BFSI — The AI That Runs Compliant, At Scale'. Format: LinkedIn hero image, landing page hero, webinar background, email header. Key visual: multi-agent workflow diagram with BFSI compliance badge.", 1000],
        ["finding", "Hero brief complete. Visual direction: dark navy + amber — authority + urgency. Main headline: 'Run 40 Marketing Agents. Zero Compliance Risk.' Sub: 'Purpose-built for banks, insurers, and fintechs.' Design brief sent to creative team.", 1200],
      ], "Hero brief: 'Run 40 Marketing Agents. Zero Compliance Risk.' — sent to creative team"),
      s("Content Strategist Agent", "Step 8/24 — Email sequence (5 emails)", [
        ["skill", "Executing skill: email-sequence-generator", 900],
        ["input", "5-email drip for BFSI VPs. Email 1: Compliance stat hook. Email 2: Case study (Infosys). Email 3: Feature spotlight (on-prem + audit trail). Email 4: Webinar invite. Email 5: Demo CTA + ROI calculator.", 1100],
        ["finding", "5 emails drafted. Avg length: 260 words. Subject lines A/B tested (2 variants per email). Email 1 hook: '84% of BFSI marketing teams are running AI they can't explain to their compliance team. Here's the fix.' Projected open rate: 34% (vs 21% industry avg).", 1400],
      ], "5-email sequence drafted — 34% projected open rate, 2 subject line variants each"),
      s("Content Strategist Agent", "Step 9/24 — LinkedIn ad variants (9 variants)", [
        ["skill", "Executing skill: paid-ad-copy-generator", 800],
        ["input", "9 LinkedIn ad variants: 3 single image, 3 carousel (5 cards each), 3 message ads. Personalized by: enterprise bank, insurer, fintech. Key hooks: compliance, scale, on-prem.", 1000],
        ["finding", "9 ad variants complete. Top projected performer: Carousel — 'The 5 reasons BFSI CMOs are replacing Moveworks with Lyzr'. Predicted CTR: 3.1% (vs 0.9% baseline). Message ad hook: '47 agents. 0 compliance incidents. Here's how Infosys did it.'", 1300],
      ], "9 LinkedIn variants ready — carousel projected 3.4× CTR vs baseline"),
      s("Content Strategist Agent", "Step 10/24 — Webinar landing page", [
        ["skill", "Executing skill: landing-page-copy-generator", 800],
        ["input", "Webinar: 'AI Marketing at Scale in Regulated Industries — BFSI Edition'. Date: June 18. Format: 45-min live + 15-min Q&A. Speakers: Lyzr CMO + Infosys Head of Digital Marketing. Registration page copy + confirmation email.", 1000],
        ["finding", "Landing page complete: Headline, 4 bullet value props, speaker bios with headshots brief, social proof (2 logos), registration form (3 fields — name, email, company). Confirmation email sequence (immediate + 48h reminder + day-of). Projected 420 registrations.", 1200],
      ], "Webinar landing page live — 420 registrations projected, confirmation sequence ready"),
      s("Content Strategist Agent", "Step 11/24 — Sales enablement kit", [
        ["skill", "Executing skill: sales-enablement-generator", 800],
        ["input", "Generating 4-piece sales enablement kit: (1) 1-page BFSI solution brief, (2) ROI calculator (Excel + web), (3) Infosys case study (PDF, 4 pages), (4) objection handling cheat sheet (top 8 BFSI objections).", 1000],
        ["finding", "4-piece kit complete. ROI calculator: 3 inputs (team size, current tool spend, campaign volume) → output: estimated annual savings + pipeline uplift. Shared to sales Slack + Salesforce content library.", 1200],
      ], "4-piece sales kit: brief, ROI calculator, Infosys case study, objection handler"),
      s("Content Strategist Agent", "Step 12/24 — Battle cards", [
        ["skill", "Executing skill: battle-card-generator", 800],
        ["input", "Generating battle cards: Moveworks Enterprise Plus, Adept AI for Finance, Salesforce Einstein. Format: 1-page each, sections: why Lyzr wins, 3 killer questions, price/value comparison, handling their strongest objection.", 1000],
        ["finding", "3 battle cards complete. Strongest win vs Moveworks: on-prem + BFSI-specific agents. Vs Adept AI: multi-agent orchestration + pricing model. Vs Salesforce Einstein: independent of CRM + faster time-to-value. Shared with AEs.", 1200],
      ], "3 battle cards complete — Moveworks, Adept AI, Salesforce Einstein"),
      s("Brand QC Agent", "Step 13/24 — Brand voice review", [
        ["skill", "Executing skill: brand-voice-validator", 700],
        ["input", "Running all 30 assets through Lyzr brand guidelines: tone (expert, not arrogant), vocabulary (no buzzwords), claim verification, CTA strength, visual consistency brief.", 900],
        ["finding", "28/30 assets pass immediately. 2 revisions: Email 3 — removed 'revolutionary', LinkedIn carousel — tightened claim '100% compliance' to 'audit-ready compliance framework'. Brand score: 96/100.", 1100],
      ], "Brand QC: 28/30 pass, 2 minor revisions — score 96/100"),
      s("Campaign Strategist Agent", "Step 14/24 — Pre-launch checklist", [
        ["skill", "Executing skill: pre-launch-checklist", 700],
        ["input", "Verifying: all 30 assets approved, UTM parameters set, Salesforce stages configured, HubSpot sequences loaded, LinkedIn campaign manager ready, webinar platform confirmed, PR distribution scheduled, sales team briefed.", 1000],
        ["finding", "Pre-launch status: 30/30 assets approved. All systems configured. 1 blocker resolved: webinar platform redirect fixed. Launch authorization request sent to CMO. Expected go/no-go: T-2h.", 1200],
        ["handoff", "Phase 2 complete. All assets ready. Awaiting CMO launch authorization.", 400],
      ], "Pre-launch: 30/30 assets approved, all systems green — awaiting CMO go-ahead"),
      // ── Phase 3: Distribution (15–20) ─────────────────────────────
      s("Campaign Strategist Agent", "Step 15/24 — LinkedIn campaign activation", [
        ["skill", "Executing skill: linkedin-campaign-activator", 700],
        ["input", "Activating LinkedIn Campaign Manager: Tier 1 ABM (20 accounts, $45K), broad BFSI audience (284 accounts, $38K). Ad sets: single image, carousel, message ads. Frequency cap: 3 impressions per week per account.", 900],
        ["finding", "LinkedIn campaigns live. Tier 1 ABM: 20 accounts targeted, estimated 12-15 decision-maker impressions per account per week. Broad: 284 accounts. First 48h monitoring alert set for CTR <0.5%.", 1100],
      ], "LinkedIn live — Tier 1 ABM (20 accounts) + broad (284 accounts), CTR alert set"),
      s("Campaign Strategist Agent", "Step 16/24 — HubSpot email sequence activation", [
        ["skill", "Executing skill: email-sequence-activator", 700],
        ["input", "Loading 5-email sequence into HubSpot. Contact list: 1,247 BFSI contacts (VP+ titles, 500+ employee companies, opted-in). A/B split: 50/50 on subject line variants. Send time: Tuesday 10am recipient timezone.", 900],
        ["finding", "Email sequence arm 1 live for 623 contacts (A variant). Arm 2 live for 624 contacts (B variant). Automated: open tracking, link click attribution, unsubscribe handling, Salesforce sync. First send Tuesday 10am.", 1100],
      ], "Email sequence live — 1,247 contacts, A/B split, Tuesday 10am send"),
      s("Campaign Strategist Agent", "Step 17/24 — Webinar registration campaign", [
        ["skill", "Executing skill: webinar-promotion-activator", 700],
        ["input", "Activating webinar promotion: LinkedIn event post (organic), LinkedIn sponsored (2 ad sets), email blast to full 3,400 BFSI list, partner co-marketing (AWS + Infosys email to their lists), 3 speaker social posts.", 900],
        ["finding", "Webinar promotion live. Organic LinkedIn event: 847 attendees notified. Sponsored: 284-account audience. Partner co-marketing: AWS sending to 12K IT decision-makers, Infosys to 8K. Week 1 registration pace: 84 registrations (target: 420 in 3 weeks).", 1100],
      ], "Webinar promotion active — 84 registrations day 1, AWS + Infosys co-marketing live"),
      s("Campaign Strategist Agent", "Step 18/24 — Partner co-marketing activation", [
        ["skill", "Executing skill: partner-comarketing-activator", 700],
        ["input", "Activating formal co-marketing: AWS joint press release (scheduled May 27), Infosys joint case study distribution, Snowflake LinkedIn co-post series (3 posts, bi-weekly), partner landing page cross-links.", 900],
        ["finding", "Partner co-marketing activated. AWS press release draft approved — distributing to 340 media contacts via Cision. Infosys co-brand assets shared. Snowflake series scheduled. Cross-links live on all partner properties.", 1100],
      ], "Partner co-marketing: AWS PR scheduled, Infosys case study distributing, Snowflake series live"),
      s("Campaign Strategist Agent", "Step 19/24 — PR distribution", [
        ["skill", "Executing skill: pr-distribution-manager", 700],
        ["input", "Distributing AgenticOS 2.0 BFSI launch PR: tier 1 targets (TechCrunch, VentureBeat, Banking Technology, IBS Intelligence), wire distribution (BusinessWire), analyst briefings (Gartner, Forrester), influencer seeding (12 AI/BFSI voices).", 900],
        ["finding", "PR distribution complete. Wire live on BusinessWire (syndicated to 400+ outlets). Exclusive: Banking Technology (confirmed). Analyst briefings booked: Gartner (June 3), Forrester (June 5). 12 influencers seeded — 4 have posted within 3h.", 1100],
      ], "PR distributed — BusinessWire live, Banking Technology exclusive, 2 analyst briefings booked"),
      s("Campaign Strategist Agent", "Step 20/24 — ABM direct outreach", [
        ["skill", "Executing skill: abm-outreach-sequencer", 800],
        ["input", "Tier 1 ABM direct outreach: 20 accounts, personalized LinkedIn InMail + email from AE. Content: account-specific ROI estimate, relevant case study, 15-min discovery call CTA. Personalization: company name, known tech stack, recent news trigger.", 1000],
        ["finding", "20 Tier 1 accounts contacted. Avg personalization score: 87/100. First response: 2 accounts replied within 1h (Infosys Financial Services — positive, SBI Life Insurance — requesting ROI calculator). Pipeline impact tracking started in Salesforce.", 1200],
        ["handoff", "Phase 3 complete. All distribution channels live. Entering Phase 4: Tracking.", 400],
      ], "ABM outreach live — 20 accounts, 2 responded within 1h including Infosys Financial"),
      // ── Phase 4: Tracking (21–24) ──────────────────────────────────
      s("Analytics Intelligence Agent", "Step 21/24 — UTM and attribution audit", [
        ["skill", "Executing skill: attribution-auditor", 700],
        ["input", "Auditing all UTM parameters across 30 assets, 8 channels. Verifying Salesforce campaign touchpoints, HubSpot multi-touch attribution, LinkedIn conversion tracking pixel, Google Analytics 4 event tracking.", 900],
        ["finding", "Attribution audit complete: 30/30 assets have valid UTMs. Salesforce campaign touchpoints firing correctly. LinkedIn conversion pixel verified (0 errors). GA4 events confirmed for form fills, demo clicks, webinar registrations. 1 dead link fixed (ROI calculator CTA).", 1100],
      ], "Attribution audit: 30/30 UTMs valid, all platforms tracking, 1 dead link fixed"),
      s("Analytics Intelligence Agent", "Step 22/24 — Performance dashboard", [
        ["skill", "Executing skill: dashboard-builder", 700],
        ["input", "Building live campaign dashboard: real-time MQL volume, pipeline influenced, ROAS by channel, email metrics, LinkedIn metrics, webinar registrations, ABM account engagement scores, 7-day forecast.", 900],
        ["finding", "Dashboard live at campaigns.lyzr.ai/bfsi-launch. Sharing with: CMO, VP Marketing, AE team, CFO (ROAS view only). Automated daily summary email at 8 AM. Mobile-optimized. First 24h snapshot: 84 webinar registrations, 2 ABM replies, 0 demo bookings yet.", 1100],
      ], "Live dashboard built — shared with CMO, VP Marketing, AEs, CFO; daily 8am digest active"),
      s("Analytics Intelligence Agent", "Step 23/24 — Alert thresholds and optimization triggers", [
        ["skill", "Executing skill: alert-threshold-configurator", 700],
        ["input", "Setting automated optimization triggers: LinkedIn CTR <0.5% for 48h → pause + rotate creative. Email open rate <22% after Day 3 → switch subject line variant. ROAS <2.5× at week 2 checkpoint → budget reallocation meeting. Webinar registration pace <140 by week 1 → add paid promotion.", 900],
        ["finding", "7 alert thresholds configured. 3 auto-optimization rules active (subject line switch, creative rotation, budget flag). Slack #bfsi-campaign channel wired for real-time notifications. Weekly review meeting booked every Monday 9 AM.", 1100],
      ], "7 alert thresholds set, 3 auto-optimization rules active, weekly review booked"),
      s("Chief of Staff Agent", "Step 24/24 — Launch complete summary", [
        ["skill", "Executing skill: campaign-launch-summary", 600],
        ["input", "Assembling full launch summary for CMO and board: campaign architecture, budget deployed, distribution status, first 24h KPIs, 3-week projected milestones, team assignments.", 800],
        ["finding", "AgenticOS 2.0 BFSI Launch is LIVE. Summary: $180K deployed across 8 channels, 30 assets live, 284 accounts in reach, 20 ABM accounts directly engaged, 84 webinar registrations (day 1 of 21), 2 pipeline opportunities warming. Next major checkpoint: Week 2 (MQL pace review). Full launch summary sent to CMO, board Slack channel, and saved to campaigns dashboard.", 1400],
      ], "LAUNCH COMPLETE — 24-step workflow finished, $180K deployed, 2 pipeline opportunities warming"),
    ],
  },
  {
    label: "Competitive Displacement",
    workflowName: "Jasper AI Customer Displacement",
    steps: [
      s("Competitor Intelligence Agent", "Identifying Jasper customer signals", [
        ["skill", "Executing skill: Intent Data + Social Listening", 700],
        ["input", "Scanning LinkedIn, G2 reviews, Glassdoor job postings, Twitter/X for Jasper customer frustration signals", 1000],
        ["finding", "47 companies showing displacement signals: top themes — pricing complaints (32%), missing enterprise features (28%), support issues (22%)", 1200],
      ], "47 Jasper customers flagged with displacement signals"),
      s("Campaign Strategist Agent", "Building displacement campaign", [
        ["skill", "Executing skill: Competitive Campaign Design", 800],
        ["input", "Target: Jasper customers 500+ employees. Hook: '3 things Lyzr does that Jasper still can't'. Channel: LinkedIn + targeted display", 1000],
        ["finding", "Campaign blueprint: $22K budget, 6 weeks, projected 15 demo bookings. Migration guide as lead magnet (projected 34% conversion)", 1200],
      ], "Displacement campaign built — 15 demo projections, Jasper migration guide as lead magnet"),
    ],
  },
];

// ─── SEO chips (Eric Lancheres recipe engine) ─────────────────────────────────

export const SEO_CHIPS: DemoChipConfig[] = [
  {
    label: "Recipe #1: Recover Stuck Page — /solutions/bfsi",
    workflowName: "Recipe #1: Recover Stuck Page — /solutions/bfsi",
    steps: [
      s("DEEP SCAN AGENT", "Step 1/14 — Deep Scan", [
        ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
        ["input", "Target: https://lyzr.ai/solutions/bfsi  |  Keyword: \"AI agents BFSI\"", 400],
        ["finding", "related_important score = 0.62. 14 entities missing at importance 9–10.", 900],
        ["finding", "Word count = 1,420 vs competitor avg 2,340. TTFB = 380ms. CLS = 0.04.", 700],
        ["finding", "Google category aligned with top 3.", 400],
      ], "Deep scan: related_important = 0.62, 14 missing entities, word count 920 below avg"),
      s("PAGE READER", "Step 2/14 — Page Reader", [
        ["skill", "Fetching https://lyzr.ai/solutions/bfsi", 500],
        ["finding", "Page fetched, parsed. 6 H2s, 11 H3s, 8 images. Main content: 1,420 words.", 700],
      ], "Page fetched — 6 H2s, 11 H3s, 8 images, 1,420 words"),
      s("ENTITY GAP AGENT", "Step 3/14 — Entity Gap Analyzer", [
        ["skill", "Executing skill: entity-gap-finder", 700],
        ["finding", "Missing entities (importance 9–10): \"data governance\", \"audit trail\", \"model risk management\", \"RBI compliance\", \"explainable AI\",", 1000],
        ["finding", "  \"on-prem deployment\", \"SOC 2\", \"ISO 27001\", \"GDPR\", \"encryption at rest\", \"role-based access control\", \"human-in-the-loop\",", 900],
        ["finding", "  \"deterministic outputs\", \"regulatory sandbox\". Highly Related Words missing: 22.", 600],
      ], "Entity gap: 14 high-importance entities missing, 22 highly-related words absent"),
      s("SUB-HEADLINE AGENT", "Step 4/14 — Sub-Headline Auditor", [
        ["skill", "Executing skill: entity-analyzer on H-tags", 600],
        ["finding", "4 of 6 H2s already contain important entities. 2 H2s are vague — queued for improvement.", 800],
      ], "H2 audit: 4/6 pass, 2 vague headlines queued"),
      s("SPEED DIAGNOSTIC AGENT", "Step 5/14 — Speed Diagnostic", [
        ["skill", "Executing skill: speed-checker", 600],
        ["finding", "TTFB 380ms — slightly above competitor avg (290ms). Not critical. CLS healthy at 0.04. Flagged for engineering.", 800],
      ], "Speed: TTFB 380ms vs 290ms avg — flagged, not blocking"),
      s("INTERNAL LINKING AGENT", "Step 6/14 — Internal Link Finder", [
        ["skill", "Executing skill: internal-link-finder", 700],
        ["finding", "3 strong source pages: /blog/responsible-ai-banking, /agenticos, /case-studies/top-indian-bank.", 700],
        ["finding", "None currently link to /solutions/bfsi from main content.", 500],
      ], "3 source pages found — zero currently link to /solutions/bfsi"),
      s("INTERNAL LINKING AGENT", "Step 7/14 — Anchor Picker", [
        ["skill", "Executing skill: anchor-picker", 700],
        ["finding", "Anchor 1 = \"agentic AI for banking compliance\" from /blog/responsible-ai-banking.", 600],
        ["finding", "Anchor 2 = \"BFSI deployment patterns\" from /agenticos.", 600],
        ["finding", "Anchor 3 = \"see how a top Indian bank deployed Lyzr\" from /case-studies/top-indian-bank.", 600],
      ], "3 natural, entity-rich anchors selected"),
      s("CONTENT REFRESH AGENT", "Step 8/14 — Content Editor — Entities Pass", [
        ["skill", "Executing skill: content-editor", 800],
        ["finding", "Added 12 of 14 missing entities naturally.", 900],
        ["finding", "Skipped 2: \"regulatory sandbox\" (no natural placement), \"deterministic outputs\" (conflicts with existing claim). Logged.", 700],
      ], "Entities pass: 12/14 added, 2 skipped with logged reasons"),
      s("SUB-HEADLINE AGENT", "Step 9/14 — Content Editor — Sub-Headlines Pass", [
        ["skill", "Executing skill: content-editor", 700],
        ["finding", "Old: \"Why It Matters\" → New: \"Why BFSI Compliance Breaks Under Manual Workflows\"", 800],
        ["finding", "Old: \"How It Works\" → New: \"Inside Lyzr's Multi-Agent Compliance Engine\"", 700],
      ], "2 vague H2s replaced with entity-rich versions"),
      s("INTERNAL LINKING AGENT", "Step 10/14 — Content Editor — Internal Links Pass", [
        ["skill", "Executing skill: content-editor", 600],
        ["finding", "Inserted 3 contextual internal links from main content of the 3 source pages.", 800],
      ], "3 internal links inserted across source pages"),
      s("IMAGE ALT-TEXT AGENT", "Step 11/14 — Image Alt-Text Auditor", [
        ["skill", "Executing skill: entity-analyzer on img alt-text", 700],
        ["finding", "8 images checked. 3 had weak alt-text. Rewrote 3 with entity-rich descriptions.", 700],
        ["finding", "Example: \"diagram.png\" → \"Lyzr AgenticOS architecture showing compliance audit trail.\"", 600],
      ], "Alt-text: 3/8 rewritten with entity-rich descriptions"),
      s("RESCAN VERIFIER", "Step 12/14 — Re-scan Verifier", [
        ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer (re-scan)", 700],
        ["finding", "New related_important = 0.81 (was 0.62). Above competitor threshold 0.74.", 900],
        ["finding", "Word count = 1,790. PASS.", 500],
      ], "Re-scan PASS — related_important 0.62 → 0.81, cleared competitor threshold"),
      s("AUDIT REPORT GENERATOR", "Step 13/14 — Audit Report Generator", [
        ["skill", "Executing skill: html-report-generator", 700],
        ["finding", "HTML report with before/after scores, full diff, not-added log, 30/60/90 day plan.", 800],
      ], "HTML audit report generated — diff, not-added log, 30/60/90 plan"),
      s("COMPLIANCE CHECK", "Step 14/14 — Compliance Check", [
        ["skill", "Executing skill: compliance-checker", 500],
        ["finding", "All claims verifiable from KB. No regulatory red flags.", 700],
        ["finding", "Final deliverables: HTML audit report, PDF export, JSON manifest.", 500],
      ], "PASS — HTML report, PDF, manifest ready for download"),
    ],
  },
  {
    label: "Recipe #4: Internal Links — /agenticos",
    workflowName: "Recipe #4: Simple Internal Linking — /agenticos",
    steps: [
      s("DEEP SCAN AGENT", "Step 1/6 — Deep Scan: /agenticos", [
        ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
        ["input", "Target: https://lyzr.ai/agenticos  |  Keyword: \"agentic AI operating system\"", 400],
        ["finding", "related_important = 0.71. 6 source pages have no internal link to /agenticos.", 800],
      ], "Baseline: related_important 0.71, 6 source pages missing inbound links"),
      s("INTERNAL LINKING AGENT", "Step 2/6 — Internal Link Finder", [
        ["skill", "Executing skill: internal-link-finder", 700],
        ["finding", "8 candidate source pages. Top 3: /solutions, /blog/agentic-ai-future, /enterprise.", 800],
      ], "3 high-priority source pages from 8 candidates"),
      s("INTERNAL LINKING AGENT", "Step 3/6 — Anchor Picker", [
        ["skill", "Executing skill: anchor-picker", 700],
        ["finding", "Anchor 1: \"agentic AI operating system\" from /solutions.", 600],
        ["finding", "Anchor 2: \"how agentic AI works in practice\" from /blog/agentic-ai-future.", 600],
        ["finding", "Anchor 3: \"deploy AgenticOS at enterprise scale\" from /enterprise.", 500],
      ], "3 natural anchors selected — diversity check passed"),
      s("CONTENT REFRESH AGENT", "Step 4/6 — Content Editor — Links Pass", [
        ["skill", "Executing skill: content-editor", 600],
        ["finding", "3 links inserted. Manifest saved: agenticos_links_2026-05-23.json.", 700],
      ], "3 links inserted. Manifest saved."),
      s("RESCAN VERIFIER", "Step 5/6 — Re-scan Verifier", [
        ["skill", "Executing skill: synthetic-serp-fetcher (re-scan)", 600],
        ["finding", "related_important: 0.71 → 0.76. Above competitor avg 0.74. PASS.", 800],
      ], "Re-scan PASS — related_important 0.71 → 0.76"),
      s("AUDIT REPORT GENERATOR", "Step 6/6 — Audit Report Generator", [
        ["skill", "Executing skill: html-report-generator", 600],
        ["finding", "3 links added, 1 declined (poor anchor context on /docs). HTML + manifest ready.", 700],
      ], "Audit complete: 3 links added. HTML report + manifest ready"),
    ],
  },
  {
    label: "Recipe #6: Light Refresh — /blog/agentic-ai-future",
    workflowName: "Recipe #6: Light Content Refresh — /blog/agentic-ai-future",
    steps: [
      s("DEEP SCAN AGENT", "Step 1/5 — Deep Scan: /blog/agentic-ai-future", [
        ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
        ["input", "Target: https://lyzr.ai/blog/agentic-ai-future  |  Keyword: \"agentic AI future\"", 400],
        ["finding", "related_important = 0.68. 8 entities outdated (2024 references). 4 highly-related words missing.", 800],
      ], "Baseline: related_important 0.68, light refresh scope confirmed"),
      s("ENTITY GAP AGENT", "Step 2/5 — Entity Gap Analyzer", [
        ["skill", "Executing skill: entity-gap-finder", 700],
        ["finding", "Missing: \"Claude 4\", \"GPT-5\", \"multi-agent swarms\", \"agentic reasoning\".", 800],
        ["finding", "3 outdated stats (2024 data) — 2026 replacements sourced.", 600],
      ], "Gap: 4 new entities, 3 outdated stats"),
      s("CONTENT REFRESH AGENT", "Step 3/5 — Content Editor — Refresh Pass", [
        ["skill", "Executing skill: content-editor (light mode)", 700],
        ["finding", "3 stats updated to 2026 figures. 4 entities added naturally. H2 structure preserved.", 900],
      ], "Refresh: 3 stats updated, 4 entities added"),
      s("RESCAN VERIFIER", "Step 4/5 — Re-scan Verifier", [
        ["skill", "Executing skill: synthetic-serp-fetcher (re-scan)", 600],
        ["finding", "related_important: 0.68 → 0.77. Word count: 1,840 → 1,910. PASS.", 800],
      ], "Re-scan PASS — related_important 0.68 → 0.77"),
      s("AUDIT REPORT GENERATOR", "Step 5/5 — Audit Report Generator", [
        ["skill", "Executing skill: html-report-generator", 600],
        ["finding", "7 changes logged. HTML report + JSON manifest ready.", 600],
      ], "Refresh audit: 7 changes. HTML report + manifest ready"),
    ],
  },
  {
    label: "Recipe #10: Single Page Audit PDF — /pricing",
    workflowName: "Recipe #10: Single Page Audit PDF — /pricing",
    steps: [
      s("DEEP SCAN AGENT", "Step 1/7 — Deep Scan: /pricing", [
        ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
        ["input", "Target: https://lyzr.ai/pricing  |  Keyword: \"Lyzr AI pricing\"", 400],
        ["finding", "related_important = 0.59. 11 missing entities. Word count: 890 vs competitor avg 1,240.", 900],
        ["finding", "TTFB = 320ms. CLS = 0.03.", 500],
      ], "Baseline: related_important 0.59, 11 missing entities, 350 words short"),
      s("SUB-HEADLINE AGENT", "Step 2/7 — Sub-Headline Auditor", [
        ["skill", "Executing skill: entity-analyzer on H-tags", 600],
        ["finding", "\"Our Plans\" → \"AgenticOS Pricing for Enterprise AI Teams\".", 700],
        ["finding", "\"FAQ\" → \"Common Questions About Lyzr Pricing and Billing\".", 600],
      ], "H2 audit: 2 vague H2s improved"),
      s("ENTITY GAP AGENT", "Step 3/7 — Entity Gap Analyzer", [
        ["skill", "Executing skill: entity-gap-finder", 700],
        ["finding", "11 missing: \"annual billing\", \"SLA\", \"SSO\", \"SOC 2\", \"API access\", \"dedicated support\", \"onboarding\", \"custom integrations\", \"data residency\", \"enterprise agreement\", \"monthly billing\".", 1100],
      ], "11 high-relevance entities missing from /pricing"),
      s("SPEED DIAGNOSTIC AGENT", "Step 4/7 — Speed Diagnostic", [
        ["skill", "Executing skill: speed-checker", 500],
        ["finding", "TTFB 320ms vs 270ms avg. Marginal. CLS 0.03. No critical issues.", 700],
      ], "Speed: TTFB 320ms — marginal, logged"),
      s("INTERNAL LINKING AGENT", "Step 5/7 — Internal Link Finder", [
        ["skill", "Executing skill: internal-link-finder", 600],
        ["finding", "3 source pages identified: /enterprise, /compare, /solutions. Adding 3 contextual links.", 700],
      ], "3 missing inbound links — inserting from /enterprise, /compare, /solutions"),
      s("IMAGE ALT-TEXT AGENT", "Step 6/7 — Image Alt-Text Auditor", [
        ["skill", "Executing skill: entity-analyzer on img", 600],
        ["finding", "2 of 4 images had generic alt-text. Both rewritten with entity-rich descriptions.", 700],
      ], "Alt-text: 2/4 rewritten"),
      s("AUDIT REPORT GENERATOR", "Step 7/7 — Audit Report Generator + PDF Export", [
        ["skill", "Executing skill: html-report-generator + pdf-exporter", 700],
        ["finding", "PDF-ready audit report: 14 pages, 22 actionable items, 30/60/90 day plan.", 800],
        ["finding", "HTML report, PDF export, JSON manifest — all ready for download.", 500],
      ], "PDF audit: 14 pages, 22 items. HTML + PDF + manifest ready"),
    ],
  },
  {
    label: "Recipe #11: Diagnostic — why is /healthcare not ranking?",
    workflowName: "Recipe #11: Diagnostic — /solutions/healthcare",
    steps: [
      s("DEEP SCAN AGENT", "Step 1/6 — Deep Scan: /solutions/healthcare", [
        ["skill", "Executing skill: synthetic-serp-fetcher + entity-analyzer", 600],
        ["input", "Target: https://lyzr.ai/solutions/healthcare  |  Keyword: \"AI in healthcare\"", 400],
        ["finding", "related_important = 0.42 (CRITICAL). 18 missing entities. Word count: 1,100 vs avg 2,800.", 900],
        ["finding", "TTFB = 510ms (HIGH). CLS = 0.11 (marginal).", 700],
      ], "CRITICAL: related_important 0.42, 18 missing entities, TTFB 510ms"),
      s("ENTITY GAP AGENT", "Step 2/6 — Entity Gap Analyzer", [
        ["skill", "Executing skill: entity-gap-finder", 800],
        ["finding", "18 missing (importance 9–10): \"HIPAA compliance\", \"clinical decision support\", \"EHR integration\", \"FDA 21 CFR Part 11\",", 1000],
        ["finding", "  \"HL7 FHIR\", \"prior authorization AI\", \"revenue cycle management\", \"predictive diagnostics\"... (18 total).", 800],
      ], "18 critical healthcare entities missing — page topically thin"),
      s("CANNIBALIZATION AGENT", "Step 3/6 — Cannibalization Check", [
        ["skill", "Executing skill: cannibalization-finder", 700],
        ["finding", "ALERT: /blog/ai-for-healthcare competing with /solutions/healthcare for same intent. Cannibalization risk: HIGH.", 1000],
      ], "Cannibalization: /blog/ai-for-healthcare vs /solutions/healthcare — HIGH risk"),
      s("SPEED DIAGNOSTIC AGENT", "Step 4/6 — Speed Diagnostic", [
        ["skill", "Executing skill: speed-checker", 600],
        ["finding", "TTFB 510ms — significantly above competitor avg 270ms. CRITICAL. CLS 0.11 marginal.", 800],
      ], "CRITICAL: TTFB 510ms vs 270ms avg — direct ranking impact"),
      s("DEEP SCAN AGENT", "Step 5/6 — Competitor Authority Analysis", [
        ["skill", "Executing skill: synthetic-serp-fetcher (competitor mode)", 700],
        ["finding", "Top 3: healthtech.ai (DA 61, 3,200 words), IBM (DA 94, 2,800 words), Microsoft (DA 99, 4,100 words).", 1000],
        ["finding", "Lyzr.ai DA: 45. Content gap: 2,140 words.", 700],
      ], "Authority gap: Lyzr DA 45 vs competitors DA 61–99. 2,140 words short"),
      s("AUDIT REPORT GENERATOR", "Step 6/6 — Diagnostic Report", [
        ["skill", "Executing skill: html-report-generator", 700],
        ["finding", "4 root causes: (1) TTFB — engineering ticket required.", 600],
        ["finding", "(2) Cannibalization — consolidate or differentiate /blog/ai-for-healthcare.", 600],
        ["finding", "(3) 18 missing entities — run Recipe #7 Deep Refresh.", 600],
        ["finding", "(4) Authority gap — 6–8 month link building campaign required.", 500],
      ], "Diagnostic: 4 root causes. Engineering ticket + Recipe #7 + link building needed"),
    ],
  },
  {
    label: "Site-wide Internal Linking — pages 1–25",
    workflowName: "Site-wide Internal Linking — lyzr.ai pages 1–25",
    steps: [
      s("MANIFEST MANAGER", "Step 1/5 — Loading 25-Page Manifest", [
        ["skill", "Executing skill: manifest-manager", 600],
        ["finding", "Loading 25-page manifest. Pages 1–25 queued. Estimated opportunities: 60–90.", 700],
      ], "Manifest loaded: 25 pages queued"),
      s("INTERNAL LINKING AGENT", "Step 2/5 — Batch Internal Link Finder", [
        ["skill", "Executing skill: internal-link-finder (batch mode)", 700],
        ["finding", "78 internal link opportunities found across 22 source/target pairs.", 1000],
        ["finding", "Top targets: /solutions/bfsi (8 missing inbound), /pricing (6), /agenticos (5).", 800],
      ], "78 opportunities across 25 pages — top targets identified"),
      s("INTERNAL LINKING AGENT", "Step 3/5 — Batch Anchor Picker", [
        ["skill", "Executing skill: anchor-picker (batch mode)", 700],
        ["finding", "78 anchors selected. Diversity check passed. No keyword stuffing detected.", 700],
      ], "78 anchors selected — diversity check passed"),
      s("CONTENT REFRESH AGENT", "Step 4/5 — Batch Content Editor — Links Pass", [
        ["skill", "Executing skill: content-editor (batch mode)", 800],
        ["finding", "68 of 78 links accepted. 10 declined: poor context (7), duplicate anchor on same page (3).", 900],
        ["finding", "Manifest saved: sitewide_links_2026-05-23.json (68 changes logged).", 500],
      ], "68/78 links inserted. 10 declined with reasons. Manifest saved."),
      s("AUDIT REPORT GENERATOR", "Step 5/5 — Site-Wide Audit Report", [
        ["skill", "Executing skill: html-report-generator", 700],
        ["finding", "68 links added across 25 pages. Estimated +12% crawl equity gain.", 700],
        ["finding", "3 stuck pages projected to improve ranking within 6–8 weeks.", 600],
        ["finding", "HTML report + JSON manifest ready for download.", 400],
      ], "Site-wide audit: 68 links, +12% crawl equity. Report + manifest ready"),
    ],
  },
];

// ─── Competitor Intelligence chips ───────────────────────────────────────────
// Note: chips 1-5 get post-workflow callbacks injected by the page component.
// Chip 6 gets an onClick override that opens the Add Competitor modal.

export const COMPETITOR_CHIPS: DemoChipConfig[] = [
  {
    label: "Scan Moveworks activity (last 24h)",
    workflowName: "Moveworks Activity Scan — last 24h",
    steps: [
      s("Competitor Scraper Agent", "Step 1/8 — Fetching Moveworks public surfaces", [
        ["skill", "Executing skill: competitor-scraper", 600],
        ["input", "Targets: moveworks.com/blog, moveworks.com/pricing, moveworks LinkedIn, recent G2 reviews", 900],
        ["finding", "Pulled 12 new artifacts in last 24h. 3 blog posts, 1 pricing page update, 5 LinkedIn posts, 3 G2 reviews.", 1200],
        ["handoff", "Passing 12 artifacts to Signal Classifier", 400],
      ], "12 new artifacts pulled — 3 blog posts, 1 pricing update, 5 LinkedIn posts, 3 G2 reviews"),
      s("Signal Classifier Agent", "Step 2/8 — Classifying signal types", [
        ["skill", "Executing skill: signal-classifier", 700],
        ["input", "Classifying 12 artifacts by type and content theme", 800],
        ["finding", "3 blog posts = thought-leadership (themes: enterprise rollout, employee experience). 1 pricing change = added 'Enterprise Plus' tier at $45/user/month. 5 LinkedIn = product marketing. 3 G2 reviews = average 4.2 stars (one 2-star — slow onboarding).", 1400],
        ["handoff", "Sending classified signals to Impact Scorer", 400],
      ], "Classified — pricing tier change + thought-leadership push + mixed G2 sentiment detected"),
      s("Impact Scorer Agent", "Step 3/8 — Scoring impact on Lyzr", [
        ["skill", "Executing skill: impact-scorer", 600],
        ["input", "Scoring each signal against Lyzr ICP: enterprise BFSI/healthcare, on-prem preference, multi-agent orchestration buyers", 900],
        ["finding", "Enterprise Plus pricing tier = HIGH IMPACT (directly threatens Lyzr enterprise positioning). Employee experience theme = MEDIUM (overlap with Lyzr internal-agents play). Slow onboarding G2 = OPPORTUNITY (Lyzr can win on time-to-value).", 1500],
        ["handoff", "3 HIGH/MEDIUM signals forwarded to Theme Extractor", 400],
      ], "HIGH: pricing tier threat. MEDIUM: EX theme overlap. OPPORTUNITY: slow onboarding G2 signal"),
      s("Theme Extraction Agent", "Step 4/8 — Detecting coordinated narrative patterns", [
        ["skill", "Executing skill: theme-extractor", 700],
        ["input", "Analyzing last 30 days of Moveworks content across all channels", 900],
        ["finding", "Detected pattern — Moveworks has posted about 'Enterprise Plus' in 4 of last 6 LinkedIn posts. CMO + 3 VPs all posting. Coordinated launch campaign confirmed.", 1400],
        ["handoff", "Theme brief sent to Gap Analysis Agent", 400],
      ], "Coordinated campaign detected — Enterprise Plus in 4 of last 6 posts, 180K combined reach"),
      s("Gap Analysis Agent", "Step 5/8 — Pricing pillar gap assessment", [
        ["skill", "Executing skill: gap-matrix-builder", 800],
        ["input", "Comparing Lyzr vs Moveworks on pricing transparency pillar after new Enterprise Plus data", 900],
        ["finding", "Lyzr does not publish enterprise pricing. Moveworks now does at $45/user/month. GAP confirmed. Recommendation: publish a transparent pricing tier or a 'request enterprise pricing' CTA that responds within 24h.", 1600],
        ["handoff", "Gap brief + recommendation sent to Rival Post Generator", 400],
      ], "GAP confirmed on pricing transparency pillar — recommendation generated"),
      s("Rival Post Generator", "Step 6/8 — Drafting LinkedIn counter-post", [
        ["skill", "Executing skill: counter-narrative-writer", 900],
        ["input", "Brief: counter Moveworks Enterprise Plus with Lyzr outcome-based pricing philosophy. Voice: Lyzr Authoritative. Format: LinkedIn post, 300-400 words.", 1000],
        ["finding", "Drafted LinkedIn post for Lyzr CMO: 'Why we don't publish a $45/seat enterprise tier — and what enterprise AI pricing should actually look like.' 380 words, Lyzr Authoritative voice. Saved to Rival Posts.", 1500],
        ["handoff", "Post saved. Counter-Asset Generator initialised.", 400],
      ], "LinkedIn post drafted — 380 words, outcome-based pricing angle. Saved to Rival Posts."),
      s("Rival Post Generator", "Step 7/8 — Drafting comparison landing page section", [
        ["skill", "Executing skill: counter-narrative-writer", 800],
        ["input", "Brief: comparison page section 'Lyzr vs Moveworks Enterprise Plus'. Highlight on-prem deployment, multi-agent orchestration, vertical depth.", 1000],
        ["finding", "Drafted comparison landing page section: 'Lyzr vs. Moveworks Enterprise Plus.' Highlights on-prem deployment, multi-agent orchestration, vertical depth. Saved to Canvas as draft.", 1400],
        ["handoff", "Canvas draft created. Alert Dispatcher initialised.", 400],
      ], "Comparison page section drafted and saved to Canvas as draft"),
      s("Competitor Scheduler Agent", "Step 8/8 — Dispatching Slack alert", [
        ["skill", "Executing skill: digest-formatter", 600],
        ["input", "Composing Slack alert for #marketing-leadership channel", 700],
        ["finding", "Sent Slack alert to #marketing-leadership: 'HIGH IMPACT — Moveworks launched Enterprise Plus tier at $45/user. Draft response in Canvas. Suggested 24h turnaround.'", 1100],
        ["handoff", "Activity feed updated. Scan complete.", 400],
      ], "Slack alert dispatched to #marketing-leadership. Activity feed updated. Scan complete."),
    ],
  },
  {
    label: "Scan Adept AI launches (last 7d)",
    workflowName: "Adept AI Launch Scan — last 7d",
    steps: [
      s("Competitor Scraper Agent", "Step 1/8 — Fetching Adept AI surfaces", [
        ["skill", "Executing skill: competitor-scraper", 600],
        ["input", "Targets: adept.ai/blog, adept.ai/research, Adept LinkedIn, GitHub activity, recent press", 900],
        ["finding", "Pulled 7 new artifacts in last 7d. 2 blog posts (including ACT-2 launch), 1 pricing update (free tier removed), 3 LinkedIn posts, 1 press mention.", 1200],
        ["handoff", "7 artifacts passing to Signal Classifier", 400],
      ], "7 artifacts pulled — ACT-2 launch, free tier removal, exec hire announcement"),
      s("Signal Classifier Agent", "Step 2/8 — Classifying Adept AI signals", [
        ["skill", "Executing skill: signal-classifier", 700],
        ["input", "Classifying 7 Adept artifacts — signal types: product launch, pricing change, exec hire, conference", 800],
        ["finding", "ACT-2 = product launch (HIGH). Free tier removal = pricing change (targeting $100K+ ACV enterprise only). New CPO from Salesforce = exec announcement (signals upmarket move). AWS re:Invent keynote = conference-talk (partnership signal).", 1400],
      ], "ACT-2 product launch + enterprise-only pivot + Salesforce CPO hire classified"),
      s("Impact Scorer Agent", "Step 3/8 — Scoring Adept impact on Lyzr", [
        ["skill", "Executing skill: impact-scorer", 600],
        ["input", "Scoring against Lyzr ICP: ACT-2 speed improvements, enterprise-only pricing, Salesforce-adjacent positioning", 900],
        ["finding", "ACT-2 speed = HIGH IMPACT if Lyzr agent speed benchmarks not published. Enterprise-only pivot = LOW (Adept moving upmarket reduces direct overlap). Salesforce CPO = MEDIUM (watch CRM-adjacent positioning).", 1300],
      ], "ACT-2 speed benchmark is key risk — Lyzr must publish performance data"),
      s("Theme Extraction Agent", "Step 4/8 — Adept AI narrative themes", [
        ["skill", "Executing skill: theme-extractor", 700],
        ["input", "Clustering 7 signals to detect overarching Adept narrative shift", 800],
        ["finding", "Adept is executing a focused enterprise pivot: removing SMB access, hiring enterprise leadership, positioning ACT-2 for large-scale computer-use workflows. Not a diffuse push — deliberate upmarket move.", 1300],
      ], "Deliberate enterprise pivot detected — Adept narrowing focus, not broadening"),
      s("Gap Analysis Agent", "Step 5/8 — Multi-agent orchestration pillar check", [
        ["skill", "Executing skill: gap-matrix-builder", 800],
        ["input", "Re-evaluating Lyzr vs Adept on multi-agent orchestration after ACT-2 capabilities published", 900],
        ["finding", "Adept ACT-2 = Strong on computer-use orchestration. Lyzr = Strong on agent-to-agent communication for enterprise ops. Gap is lateral not vertical — different use cases. Lyzr maintains advantage for BFSI/ops workflows.", 1400],
      ], "No net gap change — different orchestration paradigms. Lyzr edge intact for BFSI ops."),
      s("Rival Post Generator", "Step 6/8 — Drafting Adept AI counter-content", [
        ["skill", "Executing skill: counter-narrative-writer", 800],
        ["input", "Brief: contrast Lyzr broad enterprise ops orchestration vs Adept's computer-use specialisation. Format: LinkedIn thought leadership.", 1000],
        ["finding", "Drafted LinkedIn post: 'Adept is brilliant at computer-use. Lyzr is built for the 80% of enterprise AI work that isn't computer-use.' 290 words. Saved to Rival Posts.", 1300],
      ], "Counter-post drafted: Lyzr broad ops vs Adept computer-use specialisation"),
      s("Rival Post Generator", "Step 7/8 — Performance benchmark brief", [
        ["skill", "Executing skill: counter-narrative-writer", 700],
        ["input", "Creating brief for engineering team: Lyzr agent execution speed benchmark vs ACT-2 for enterprise ops workflows", 900],
        ["finding", "Benchmark brief created. 5 test scenarios defined. ETA to publish: 14 days if engineering prioritises. Saved to decision inbox.", 1200],
      ], "Benchmark brief created for engineering — publish within 14 days to counter ACT-2 claims"),
      s("Competitor Scheduler Agent", "Step 8/8 — Summary and next scan scheduling", [
        ["skill", "Executing skill: digest-formatter", 500],
        ["input", "Compiling 7-day Adept scan summary for activity feed", 700],
        ["finding", "Scan complete. 7 signals processed. 1 HIGH (ACT-2 speed). Recommended action: publish Lyzr speed benchmark within 14 days. Next scan: in 3h.", 1000],
      ], "Adept AI 7d scan complete — 1 HIGH signal, benchmark brief created"),
    ],
  },
  {
    label: "Gap Analysis: Lyzr vs Sierra AI",
    workflowName: "Lyzr vs Sierra AI — Full Gap Analysis",
    steps: [
      s("Competitor Scraper Agent", "Step 1/5 — Fetching latest Sierra AI data", [
        ["skill", "Executing skill: competitor-scraper", 600],
        ["input", "Fetching: sierra.ai/blog, sierra.ai/customers, Sierra LinkedIn, recent press ($175M Series B, WeWork/Sonos win), G2 reviews", 900],
        ["finding", "Pulled 9 Sierra artifacts. Key: $175M Series B (a16z), 2 new enterprise logos (WeWork, Sonos), HIPAA compliance announcement, healthcare CX post (3,200 reactions).", 1300],
      ], "Sierra AI data current — $175M Series B + healthcare HIPAA push are key new signals"),
      s("Gap Analysis Agent", "Step 2/5 — Running 11-pillar comparison", [
        ["skill", "Executing skill: gap-matrix-builder", 900],
        ["input", "Comparing Lyzr vs Sierra AI across all 11 positioning pillars with fresh Sierra data", 1100],
        ["finding", "Lyzr leads: on-prem (Strong vs Parity), multi-agent orchestration (Strong vs Gap), BFSI depth (Strong vs Parity), content cadence (Parity vs Gap). Sierra leads: healthcare CX (Strong vs Parity), recent funding momentum. Tied: governance, G2, customer logos.", 1800],
        ["handoff", "Pillar results forwarded to Gap Closer Agent", 400],
      ], "11-pillar matrix complete — Lyzr leads on 4 pillars, Sierra leads on healthcare CX"),
      s("Gap Closer Agent", "Step 3/5 — Healthcare vertical gap recommendations", [
        ["skill", "Executing skill: gap-recommender", 800],
        ["input", "Sierra is Strong in healthcare CX. Lyzr is Parity. Generating recommendations to close gap.", 900],
        ["finding", "3 recommendations: (1) Publish Lyzr HIPAA + PHI compliance matrix. (2) Create healthcare ops AI case study — internal workflows, not CX. (3) Target healthcare IT leaders vs CX leaders — different buyer, different message.", 1600],
      ], "Healthcare gap: 3 recommendations generated — ops AI angle differentiates from Sierra CX play"),
      s("Rival Post Generator", "Step 4/5 — Drafting Sierra counter-narrative", [
        ["skill", "Executing skill: counter-narrative-writer", 800],
        ["input", "Brief: counter Sierra $175M CX-only AI with Lyzr full-stack internal + external operations angle. 300-400 words.", 900],
        ["finding", "Drafted blog post: 'Sierra AI raised $175M for CX AI. Here is the gap they are not filling.' 380 words. Lyzr internal ops angle. Saved to Rival Posts.", 1300],
      ], "Counter-post drafted — $175M CX gap analysis, Lyzr internal ops angle"),
      s("Weekly Digest Generator", "Step 5/5 — Adding to weekly digest", [
        ["skill", "Executing skill: digest-formatter", 600],
        ["input", "Adding Sierra gap analysis results to this week's CMO digest", 700],
        ["finding", "Gap analysis entry added to digest: Lyzr vs Sierra — 4 Lyzr wins, 1 Sierra lead (healthcare CX). Recommend healthcare ops content sprint in next 30 days.", 1100],
      ], "Gap analysis added to weekly CMO digest. Healthcare content sprint recommended."),
    ],
  },
  {
    label: "Rival Post: Moveworks claims 'lowest TCO'",
    workflowName: "Rival Post — Moveworks TCO Claim",
    steps: [
      s("Signal Classifier Agent", "Step 1/4 — Analysing TCO claim", [
        ["skill", "Executing skill: signal-classifier", 600],
        ["input", "Source: Moveworks CEO LinkedIn post — 'Lowest TCO in enterprise AI. Not a claim — a proof point.'", 800],
        ["finding", "Claim type: competitive positioning. TCO referenced in 3 of last 6 Moveworks blog posts. Coordinated narrative. Impact: HIGH (directly attacks Lyzr's value proposition in enterprise deals).", 1200],
      ], "TCO claim classified HIGH impact — coordinated 6-post narrative pattern detected"),
      s("Gap Analysis Agent", "Step 2/4 — TCO breakdown analysis", [
        ["skill", "Executing skill: gap-recommender", 700],
        ["input", "Deconstructing Moveworks TCO claim: licensing ($45/user), implementation (3rd party), support (Enterprise Plus SLA), ongoing maintenance, cloud-lock risk", 1000],
        ["finding", "Moveworks TCO claim excludes: implementation complexity (4-month average per G2), cloud-only lock-in, per-seat scaling costs at 10K+ seats. Lyzr on-prem eliminates cloud egress. Lyzr outcome-based pricing reduces seat-scaling risk.", 1500],
      ], "TCO claim has 3 exploitable gaps: onboarding cost, cloud lock-in, seat-scaling"),
      s("Rival Post Generator", "Step 3/4 — Drafting TCO counter-post", [
        ["skill", "Executing skill: counter-narrative-writer", 900],
        ["input", "Brief: counter Moveworks 'lowest TCO' claim by reframing TCO to include total deployment cost, time-to-value, and scale economics. Voice: Lyzr Authoritative. LinkedIn + blog variants.", 1100],
        ["finding", "Drafted LinkedIn post (320 words): 'When Moveworks says lowest TCO, here is what they are not counting.' Saved to Rival Posts. Also created blog outline: 5-section TCO calculator framework. Saved to Canvas.", 1500],
      ], "TCO counter-post drafted: 320-word LinkedIn + 5-section blog outline saved to Canvas"),
      s("Competitor Scheduler Agent", "Step 4/4 — Alert and publish briefing", [
        ["skill", "Executing skill: digest-formatter", 500],
        ["input", "Creating publish brief and Slack notification for CMO", 700],
        ["finding", "Slack alert sent: 'Rival post ready — Moveworks TCO counter. LinkedIn draft + blog outline in Canvas. Recommend publishing within 48h while TCO narrative is active.' Activity feed updated.", 1000],
      ], "Publish brief sent to CMO. TCO counter-post ready in Canvas. Slack alert dispatched."),
    ],
  },
  {
    label: "Competitor Roundup — generate weekly digest",
    workflowName: "Weekly Competitor Intelligence Digest",
    steps: [
      s("Competitor Scraper Agent", "Step 1/5 — Aggregating week's signals", [
        ["skill", "Executing skill: competitor-scraper", 700],
        ["input", "Pulling all signals from last 7 days across Moveworks, Adept AI, Sierra AI, Cognigy — all channels", 1000],
        ["finding", "Week's signal count: Moveworks 14 (3 HIGH), Adept AI 7 (1 HIGH), Sierra AI 9 (2 HIGH), Cognigy 6 (1 CRITICAL). Total: 36 signals, 7 require CMO attention.", 1400],
        ["handoff", "36 signals passed to Theme Extractor for weekly clustering", 400],
      ], "36 signals across 4 competitors this week. 7 require CMO attention."),
      s("Theme Extraction Agent", "Step 2/5 — Extracting weekly themes", [
        ["skill", "Executing skill: theme-extractor", 800],
        ["input", "Clustering 36 signals into cross-competitor themes", 1000],
        ["finding", "3 major themes this week: (1) Pricing wars — Moveworks Enterprise Plus, forcing transparency conversation. (2) Healthcare push — Sierra HIPAA + Cognigy EMEA healthcare expansion. (3) On-prem narrative battle — Cognigy attacking Lyzr's core differentiator.", 1600],
      ], "3 major themes: pricing wars, healthcare push, on-prem narrative battle"),
      s("Gap Analysis Agent", "Step 3/5 — Weekly gap matrix update", [
        ["skill", "Executing skill: gap-matrix-builder", 800],
        ["input", "Updating gap matrix with this week's new signals. Checking for status changes on any of the 11 pillars.", 1000],
        ["finding", "2 pillar status changes this week: (1) Pricing transparency — Lyzr gap widened (Moveworks now Strong). (2) On-prem — Cognigy reinforced their Strong status with new blog content. No Lyzr pillar degraded. 2 gaps need immediate content response.", 1600],
      ], "2 pillar changes: pricing gap widened, on-prem battle intensifying"),
      s("Weekly Digest Generator", "Step 4/5 — Assembling CMO digest", [
        ["skill", "Executing skill: digest-formatter", 900],
        ["input", "Assembling week's intelligence into CMO-ready 1-pager format", 1100],
        ["finding", "Digest assembled: 3 themes, 7 priority signals, 2 gap changes, 5 recommended actions. Format: executive summary (150 words) + signal table + action items. Ready for Monday morning distribution.", 1500],
      ], "CMO digest assembled — 3 themes, 7 priority signals, 5 recommended actions"),
      s("Competitor Scheduler Agent", "Step 5/5 — Distributing digest + scheduling next scan", [
        ["skill", "Executing skill: digest-formatter", 600],
        ["input", "Distributing digest and confirming next scheduled scan", 700],
        ["finding", "Digest sent to CMO inbox. Slack summary posted to #marketing-leadership. Next full scan scheduled for Monday 08:00. Continuous monitoring running on 3h interval.", 1200],
      ], "Digest distributed. Monday 08:00 full scan scheduled. 3h monitoring active."),
    ],
  },
  {
    label: "Track new competitor: [opens input]",
    workflowName: "New Competitor Profile Build",
    steps: [
      s("Competitor Scraper Agent", "Step 1/4 — Initial profile build", [
        ["skill", "Executing skill: competitor-scraper", 700],
        ["input", "Fetching all public surfaces: company blog, LinkedIn, pricing page, careers, G2/Capterra, recent press", 1000],
        ["finding", "Initial scrape complete. 28 artifacts collected. Blog (8 posts), LinkedIn (12 posts), pricing page, 5 careers posts, 2 G2 reviews, 1 press mention.", 1400],
      ], "Initial profile built — 28 artifacts collected across all public surfaces"),
      s("Signal Classifier Agent", "Step 2/4 — Classifying initial signals", [
        ["skill", "Executing skill: signal-classifier", 700],
        ["input", "Classifying 28 artifacts from initial profile build", 800],
        ["finding", "Positioning: enterprise focus with SMB offering. Primary themes: workflow automation, integration-first. No on-prem option found. Pricing: self-serve published. 0 BFSI/healthcare vertical content found.", 1400],
      ], "Initial signals classified — integration-first positioning, no on-prem, no vertical depth"),
      s("Gap Analysis Agent", "Step 3/4 — Initial 11-pillar assessment", [
        ["skill", "Executing skill: gap-matrix-builder", 800],
        ["input", "Running initial 11-pillar gap matrix vs Lyzr positioning", 1000],
        ["finding", "Lyzr advantages: on-prem (competitor is cloud-only), vertical BFSI and healthcare depth, multi-agent orchestration, AI governance. Competitor advantages: pricing transparency (published), G2 review volume (105 vs Lyzr's 34). 4 pillars parity.", 1600],
      ], "11-pillar profile complete — 5 Lyzr wins, 2 competitor wins, 4 parity"),
      s("Competitor Scheduler Agent", "Step 4/4 — Adding to monitoring schedule", [
        ["skill", "Executing skill: digest-formatter", 600],
        ["input", "Adding new competitor to 3h monitoring schedule and updating tracked competitors list", 700],
        ["finding", "Competitor added to monitoring. First scheduled scan in 3h. Profile saved to Competitor Intelligence database. Initial rival post brief created.", 1100],
      ], "Competitor added to 3h monitoring schedule. Profile complete. Initial brief created."),
    ],
  },
];

// ─── Brand & Reputation chips ─────────────────────────────────────────────────

export const BRAND_CHIPS: DemoChipConfig[] = [
  {
    label: "Monitor: Lyzr AI mentions across all platforms",
    workflowName: "Lyzr AI Brand Monitoring Scan",
    steps: [
      s("Brand Monitor Agent", "Step 1/5 — Scanning all platforms", [
        ["skill", "Executing skill: multi-platform-mention-scraper", 700],
        ["input", "Platforms: G2, Capterra, LinkedIn, Twitter/X, Reddit, ProductHunt, TrustPilot — scanning last 24h for 'Lyzr AI', 'Lyzr', '@lyzr_ai'", 1000],
        ["finding", "147 mentions found. Breakdown: LinkedIn 62, Twitter 44, G2 18, Reddit 12, Capterra 7, ProductHunt 4. 3 new reviews on G2.", 1400],
        ["handoff", "Mentions passed to Signal Classifier for sentiment scoring", 400],
      ], "147 mentions discovered across 6 platforms — 3 new G2 reviews flagged"),
      s("Signal Classifier Agent", "Step 2/5 — Sentiment classification", [
        ["skill", "Executing skill: brand-sentiment-classifier", 800],
        ["input", "Classifying 147 mentions: positive / neutral / negative / crisis. Crisis detection: scanning for crisis keyword list (refund, scam, fraud, breach, lawsuit)", 1000],
        ["finding", "Sentiment: 68% positive, 21% neutral, 9% negative, 2% crisis. 3 mentions contain crisis keywords: 1 G2 review ('refund'), 2 LinkedIn posts (API frustration). Crisis alert triggered.", 1500],
        ["handoff", "Crisis alerts queued for immediate CMO notification", 400],
      ], "Sentiment classified — 2 crisis keyword matches detected, alerts queued"),
      s("Brand Monitor Agent", "Step 3/5 — Theme extraction", [
        ["skill", "Executing skill: theme-extractor", 700],
        ["input", "Clustering negative and neutral mentions into themes for product and CS team routing", 900],
        ["finding", "Top themes: 'onboarding complexity' (12 mentions), 'API docs outdated' (8 mentions), 'pricing unclear' (5 mentions). Onboarding theme trending up 40% vs last 7 days.", 1300],
      ], "3 theme clusters: onboarding (12), API docs (8), pricing (5) — onboarding up 40%"),
      s("Brand Monitor Agent", "Step 4/5 — Share of voice snapshot", [
        ["skill", "Executing skill: share-of-voice-calculator", 700],
        ["input", "Comparing Lyzr AI vs Jasper vs Writer vs Moveworks in enterprise marketing AI conversation — LinkedIn + Twitter this week", 1000],
        ["finding", "Lyzr AI SOV: 28% this week (up from 22% last week). Jasper: 31% (down 3%). Writer: 18%. Moveworks: 14%. Momentum positive.", 1200],
      ], "SOV snapshot: Lyzr 28% (+6 pts week-over-week), closing gap with Jasper"),
      s("Brand Monitor Agent", "Step 5/5 — Updating feed and alerts", [
        ["skill", "Executing skill: alert-router", 600],
        ["input", "Routing: 3 crisis alerts to CMO, 12 onboarding mentions to CS team, 8 API mentions to engineering, 7 G2 reviews to brand team", 800],
        ["finding", "Feed updated with 147 new mentions. 3 alerts created (1 Critical, 1 High, 1 Medium). Slack notifications sent to #brand-alerts.", 1100],
      ], "Feed updated. 3 alerts routed. Slack notifications dispatched to #brand-alerts."),
    ],
  },
  {
    label: "Crisis Alert Demo: negative G2 review with refund mention",
    workflowName: "Crisis Alert: G2 Refund Mention Response",
    steps: [
      s("Brand Monitor Agent", "Step 1/4 — Crisis signal detected on G2", [
        ["skill", "Executing skill: crisis-detector", 700],
        ["input", "G2 review ID #g2_847291: 2-star review from TechOps_Joel. Crisis word 'refund' detected. Review visibility score: 78/100 (high — 47 helpfulness votes already). Posted 1h 12m ago.", 1000],
        ["finding", "CRITICAL alert triggered. G2 helpfulness algorithm amplifies high-voted negative reviews within 4-6h. Response window: ~3h remaining. 2 similar reviews in last 72h (onboarding theme cluster forming).", 1400],
        ["handoff", "Alert escalated to Crisis Response Agent", 400],
      ], "CRITICAL alert — G2 refund review, 47 votes, 3h response window"),
      s("Signal Classifier Agent", "Step 2/4 — Crisis severity assessment", [
        ["skill", "Executing skill: crisis-impact-scorer", 700],
        ["input", "Assessing: review platform authority (G2 = high), crisis word severity (refund = medium-high), reviewer profile (CTO-level title), review helpfulness votes (47), pipeline exposure window", 1000],
        ["finding", "Crisis severity: HIGH. Rationale: G2 heavily influences enterprise buying decisions. Review already ranked on page 1 of 'Lyzr AI reviews'. 3 enterprise deals in pipeline could be impacted. Escalate to CMO.", 1400],
      ], "Crisis severity: HIGH — G2 page-1 visibility, 3 enterprise deals at risk"),
      s("Crisis Response Agent", "Step 3/4 — Drafting G2 public response", [
        ["skill", "Executing skill: review-response-drafter", 900],
        ["input", "Tone: empathetic, solution-forward, accountable. Length: 80-100 words (G2 best practice). Must: acknowledge delay, offer direct escalation path, avoid defensive language, end with commitment to resolution.", 1100],
        ["finding", "Draft response (87 words): 'TechOps_Joel, we sincerely apologize for the onboarding delay and your experience. This falls short of our standard. Our VP of Customer Success, Sarah Chen, will reach out directly within 2 hours to understand what happened and make it right. We take onboarding timelines seriously and your feedback has been shared with our product team. We're committed to earning your trust back.' — Sentiment score: 91/100 (empathetic).", 1600],
        ["handoff", "Response draft + stakeholder brief ready for CMO review", 400],
      ], "G2 response drafted (87 words, 91/100 empathy score) — ready for CMO approval"),
      s("Brand Monitor Agent", "Step 4/4 — Alerting team and setting up monitoring", [
        ["skill", "Executing skill: alert-router", 600],
        ["input", "Routing: CMO brief, VP CS escalation, Slack crisis channel notification, G2 review monitoring (check every 30 min for next 24h)", 800],
        ["finding", "Slack alert sent to #brand-crisis: 'CRITICAL — G2 refund review by TechOps_Joel (47 votes). Draft response ready. VP CS notified. CMO approval needed within 2h.' Alert panel updated. Monitoring interval set.", 1200],
      ], "Crisis response protocol activated. Slack alert sent. 30-min monitoring cycle started."),
    ],
  },
  {
    label: "Resort Scenario: Beach Paradise Resort, crisis word cockroach",
    workflowName: "Crisis Response: Beach Paradise Resort — Booking.com",
    steps: [
      s("Brand Monitor Agent", "Step 1/7 — Crisis keyword detected on Booking.com", [
        ["skill", "Executing skill: multi-platform-mention-scraper", 700],
        ["input", "Platform: Booking.com. Brand: Beach Paradise Resort. Crisis keyword 'cockroach' detected in review by TravellerMike92. Review rating: 1/10. Review posted: 23 minutes ago. Booking.com domain authority: 98/100.", 1000],
        ["finding", "CRITICAL crisis signal. 'Cockroach' is a Category 1 hospitality crisis keyword. Booking.com algorithm surfaces low-rated reviews within 2h. Review already indexed on Google. Expected reach: 8,400 impressions within 24h if unaddressed.", 1500],
        ["handoff", "Crisis signal escalated to Signal Classifier", 400],
      ], "CRITICAL — 'cockroach' detected on Booking.com. Google-indexed. 2h amplification window."),
      s("Signal Classifier Agent", "Step 2/7 — Classifying crisis severity", [
        ["skill", "Executing skill: crisis-impact-scorer", 700],
        ["input", "Inputs: crisis keyword category (Category 1 — pest), platform authority (98), review rating (1/10), reviewerprofile (200+ reviews, trusted), time since posting (23 min), current booking season (peak summer)", 1000],
        ["finding", "Severity: CRITICAL. Context: Peak booking season, Booking.com 'Verified Guest' badge on reviewer. Risk model: -12% booking rate impact within 72h if unaddressed. $28K estimated revenue at risk. CEO and GM must be notified.", 1400],
      ], "CRITICAL severity — peak season, verified guest, $28K revenue risk in 72h"),
      s("Crisis Response Agent", "Step 3/7 — Activating crisis response protocol", [
        ["skill", "Executing skill: crisis-protocol-activator", 800],
        ["input", "Activating Level 1 Hospitality Crisis Protocol: (1) Immediate platform response within 1h, (2) GM personal outreach within 2h, (3) Pest control inspection within 24h, (4) Booking.com property relations contact, (5) Internal incident log opened.", 1000],
        ["finding", "Crisis protocol active. Timeline set: Platform response by 11:34 AM, GM call by 12:34 PM, Pest control booked for 14:00 today, Property relations ticket #BC-2847 opened, Incident log REF-2026-0523-001 created.", 1300],
      ], "Crisis protocol activated — 5-action response plan with deadlines set"),
      s("Crisis Response Agent", "Step 4/7 — Drafting Booking.com official response", [
        ["skill", "Executing skill: review-response-drafter", 900],
        ["input", "Platform: Booking.com (visible to all future guests). Tone: deeply apologetic, action-specific, transparent. Must include: acknowledgment, specific corrective action, direct contact, refund mention preemptively. Max 120 words.", 1100],
        ["finding", "Response draft (112 words): 'Dear TravellerMike, we are deeply sorry for your experience. What you encountered is completely unacceptable and does not reflect our standards. We have immediately arranged a professional pest inspection and treatment for today. Our General Manager, Marco Rossi, will personally reach out to you within 2 hours. We would like to offer you a full refund for your stay and invite you back as our complimentary guest when remediation is confirmed complete. Please reply directly to reservations@beachparadise.com. We take every guest report seriously and are grateful you brought this to our attention.' Response empathy score: 96/100.", 1600],
        ["handoff", "Response ready for GM approval before posting", 400],
      ], "Booking.com response drafted (112 words, 96/100 empathy, refund offer included)"),
      s("Brand Monitor Agent", "Step 5/7 — Notifying stakeholders", [
        ["skill", "Executing skill: alert-router", 600],
        ["input", "Routing notifications: GM Marco Rossi (WhatsApp + email), Booking.com property relations (#BC-2847), Front desk manager (immediate pest control booking), PR agency (monitoring brief), Review response queue (pending GM approval)", 900],
        ["finding", "All 5 stakeholders notified. GM confirmed receipt (3 min response time). Front desk booked pest control for 14:00. PR agency on standby. Incident log updated with notification timestamps.", 1100],
      ], "5 stakeholders notified — GM confirmed, pest control booked for 14:00"),
      s("Brand Monitor Agent", "Step 6/7 — Creating platform-specific response variants", [
        ["skill", "Executing skill: review-response-drafter", 800],
        ["input", "Generating response variants for: Booking.com (formal, 120 words), TripAdvisor (in case review is cross-posted), Google My Business (public-facing), and internal guest relations follow-up email", 1000],
        ["finding", "4 response variants generated. All include: acknowledgment + corrective action + refund offer + direct contact. Booking.com variant optimized for platform algorithm (response time reduces review prominence). Variants saved to Response Library.", 1300],
      ], "4 platform response variants generated and saved to Response Library"),
      s("Brand Monitor Agent", "Step 7/7 — Setting up resolution monitoring", [
        ["skill", "Executing skill: alert-router", 700],
        ["input", "Configuring: 30-min check on Booking.com review (votes + replies), Google index monitoring for property name, Social listening for 'Beach Paradise Resort' + 'cockroach', Resolution checkpoint at 24h and 72h.", 900],
        ["finding", "Monitoring active. Checkpoint alerts set for 24h and 72h. If review votes exceed 20 before response posted, escalate to CEO. Dashboard updated. Incident response log finalized at REF-2026-0523-001.", 1200],
      ], "Crisis resolution monitoring active. 24h and 72h checkpoints set. CEO escalation threshold: 20 votes."),
    ],
  },
  {
    label: "Draft response: 2-star G2 review on slow onboarding",
    workflowName: "G2 Response: 2-Star Slow Onboarding Review",
    steps: [
      s("Signal Classifier Agent", "Step 1/3 — Analyzing review context", [
        ["skill", "Executing skill: review-context-analyzer", 700],
        ["input", "Review: 2-star on G2, reviewer: CTO_NorthernFinance, platform: Capterra, core complaint: '3 weeks to go live is unacceptable in 2026'. Reviewer company size: mid-market (250 employees). Review votes: 12. Recency: 12 hours ago.", 1000],
        ["finding", "Review theme: onboarding duration. This is the 3rd review in 48h on this theme — cluster forming. G2 cluster detection may surface this within 72h. Priority response needed. Reviewer is CTO-level — potential advocate if handled correctly.", 1200],
      ], "Onboarding theme cluster: 3rd review in 48h — potential advocate if handled well"),
      s("Crisis Response Agent", "Step 2/3 — Drafting personalized response", [
        ["skill", "Executing skill: review-response-drafter", 900],
        ["input", "Persona: CTO at mid-market fintech. Primary frustration: deployment timeline vs expectation. Response requirements: acknowledge timeline, explain context (not excuse), roadmap mention (Self-serve onboarding in Q3), escalation path, invite back-channel conversation.", 1100],
        ["finding", "Response draft (94 words): 'Thank you for taking the time to share this. A 3-week go-live is not the experience we set out to deliver, and we understand how disruptive that is for a team with aggressive timelines. We're actively shipping a self-serve onboarding flow (Q3 2026) designed to cut setup to under 4 days. I'd like our head of implementation, Priya Nair, to personally connect with you to understand where we fell short and what we can do to make it right. Email: implementation@lyzr.ai.' Draft saved to Canvas for review.", 1600],
        ["handoff", "Draft response saved to Canvas. Alert marked as 'response ready'.", 400],
      ], "Response drafted (94 words) — Q3 self-serve roadmap mentioned, saved to Canvas"),
      s("Brand Monitor Agent", "Step 3/3 — Routing draft for approval", [
        ["skill", "Executing skill: alert-router", 600],
        ["input", "Routing draft to: brand team approval queue, head of implementation (Priya Nair) for context, alert panel updated with 'Draft Ready' status", 700],
        ["finding", "Draft routed for approval. Alert status updated: 'Draft Ready'. Expected response time: 2h (brand team SLA). Review monitoring interval: 1h for next 48h.", 1000],
      ], "Draft in approval queue. Alert status: Draft Ready. 1h monitoring active for 48h."),
    ],
  },
  {
    label: "Sentiment Report: last 7 days",
    workflowName: "Brand Sentiment Report — Last 7 Days",
    steps: [
      s("Brand Monitor Agent", "Step 1/4 — Aggregating 7-day mentions", [
        ["skill", "Executing skill: multi-platform-mention-scraper", 700],
        ["input", "Pulling all Lyzr AI mentions: G2, Capterra, LinkedIn, Twitter/X, Reddit, HackerNews — May 16–22 2026. Deduplicating cross-platform reposts.", 1000],
        ["finding", "7-day total: 892 mentions. By platform: LinkedIn 384, Twitter 241, G2 78, Reddit 64, Capterra 82, HN 43. Daily avg: 127. Peak day: Monday May 19 (218 mentions — AWS press coverage).", 1400],
      ], "892 mentions in 7 days — peak on Monday from AWS coverage (218 mentions)"),
      s("Signal Classifier Agent", "Step 2/4 — Sentiment scoring", [
        ["skill", "Executing skill: brand-sentiment-classifier", 800],
        ["input", "Classifying 892 mentions by sentiment. Comparing week-over-week: May 9–15 vs May 16–22. Segmenting by platform to identify sources of sentiment shift.", 1000],
        ["finding", "Overall: 68% positive (+3 pts WoW), 21% neutral (-1 pt), 9% negative (-1 pt), 2% crisis (stable). Most improved: LinkedIn (+5 pts positive). Most at-risk: G2 reviews (-4 pts — onboarding cluster).", 1400],
      ], "Overall sentiment +2 pts WoW — LinkedIn improved, G2 onboarding cluster the main risk"),
      s("Brand Monitor Agent", "Step 3/4 — Theme and driver analysis", [
        ["skill", "Executing skill: theme-extractor", 800],
        ["input", "Clustering positive and negative drivers. Comparing to Q1 baseline. Identifying emerging themes not present in prior 30 days.", 1000],
        ["finding", "Top positive drivers: 'multi-agent orchestration' (+34 mentions), 'AWS partnership' (+28), 'enterprise reliability' (+19). New negative theme emerging: 'pricing complexity' (11 mentions, up from 0 last week). Investigate pricing page clarity.", 1400],
      ], "New negative theme: 'pricing complexity' (11 mentions, +11 WoW) — pricing page review recommended"),
      s("Brand Monitor Agent", "Step 4/4 — Generating sentiment report", [
        ["skill", "Executing skill: report-generator", 800],
        ["input", "Assembling CMO-ready sentiment report: executive summary, platform breakdown, top positive/negative quotes, WoW trend, recommended actions (3)", 1000],
        ["finding", "Report assembled. 3 recommended actions: (1) Respond to G2 onboarding cluster within 24h, (2) Clarify pricing page (linked to new negative theme), (3) Amplify 'multi-agent orchestration' angle (top positive driver). Report saved to Canvas.", 1300],
      ], "7-day sentiment report complete — 3 recommended actions, saved to Canvas"),
    ],
  },
  {
    label: "Add crisis word to watchlist: [opens input]",
    workflowName: "Add Crisis Word to Watchlist",
    steps: [
      s("Brand Monitor Agent", "Adding crisis word to monitoring watchlist", [
        ["skill", "Executing skill: crisis-word-manager", 600],
        ["input", "Adding new crisis keyword to Lyzr AI monitoring watchlist. All future mentions containing this keyword will trigger immediate CRITICAL alert.", 800],
        ["finding", "Crisis word added to watchlist. Retroactive scan running: checking last 7 days of mentions for this keyword. Alert thresholds updated across all 6 platforms.", 1100],
      ], "Crisis word added to watchlist. Retroactive scan complete. All platforms updated."),
    ],
  },
];

// ─── Workflows chips ──────────────────────────────────────────────────────────

export const WORKFLOWS_CHIPS: DemoChipConfig[] = [
  {
    label: "Campaign Launch",
    workflowName: "Campaign Launch Sequence",
    steps: [
      s("Campaign Strategist Agent", "Initializing campaign launch workflow", [
        ["skill", "Executing skill: Campaign Launch Orchestration", 700],
        ["input", "Loading campaign: BFSI Vertical Launch. Assets: 14 pieces. Channels: LinkedIn, Email, Webinar. Timeline: 8 weeks", 1000],
        ["finding", "Pre-launch checklist: 12/14 assets approved. 2 pending: hero image + email variant B. Launch can proceed with contingency", 1100],
      ], "Campaign launch workflow initialized — 12/14 assets ready"),
      s("Content Strategist Agent", "Scheduling content calendar", [
        ["skill", "Executing skill: Content Calendar Scheduling", 700],
        ["input", "Distributing 14 assets across 8-week timeline. Optimizing: post frequency, channel mix, A/B test spacing", 900],
        ["finding", "Calendar built: 3 LinkedIn posts/week, 2 emails/week, 1 webinar on week 4. No overlap on same-day multi-channel pushes", 1100],
      ], "Content calendar scheduled — 8-week distribution across LinkedIn, email, webinar"),
      s("Campaign Strategist Agent", "Activating tracking", [
        ["skill", "Executing skill: Campaign Activation", 600],
        ["input", "Activating: LinkedIn Campaign Manager, HubSpot email sequences, UTM parameters. Setting alert thresholds: CTR <0.5%, CPM >$40", 800],
        ["finding", "All systems live. First LinkedIn post published. Email sequence arm 1 active for 1,200 contacts. Dashboard link generated", 1000],
      ], "Campaign live — LinkedIn + email activated, tracking enabled, dashboard ready"),
    ],
  },
  {
    label: "Content Pipeline",
    workflowName: "Weekly Content Production Pipeline",
    steps: [
      s("Content Strategist Agent", "Planning this week's content", [
        ["skill", "Executing skill: Weekly Content Planning", 600],
        ["input", "Checking: editorial calendar, trending topics in agentic AI, competitor content gaps, SEO keyword opportunities", 900],
        ["finding", "This week's brief: 2 LinkedIn thought leadership posts, 1 blog (SEO target: 'AI agents for marketing'), 3 short-form social posts", 1100],
      ], "Weekly content plan set — 6 pieces across formats and channels"),
      s("Content Strategist Agent", "Generating content drafts", [
        ["skill", "Executing skill: Multi-Format Content Generation", 800],
        ["input", "Generating 6 pieces in parallel: 2 LinkedIn posts (avg 220 words), 1 blog (1,100 words, SEO-optimized), 3 social posts (Twitter/X, Instagram, Facebook)", 1100],
        ["finding", "All 6 drafts complete. Blog keyword density: 1.8% (target 1.5-2%). LinkedIn posts include 3 questions to drive comments", 1300],
      ], "6 content pieces drafted and ready for brand QC review"),
      s("Brand QC Agent", "Reviewing brand voice", [
        ["skill", "Executing skill: Brand Voice Validation", 700],
        ["input", "Running all 6 pieces through Lyzr brand guidelines: tone, vocabulary, CTA strength, factual accuracy", 800],
        ["finding", "5 pieces pass immediately. 1 blog: 1 jargon term flagged ('paradigm shift') — replaced with 'new approach'. All pieces approved", 1000],
      ], "Brand QC complete — all 6 pieces approved, 1 minor tone fix applied"),
    ],
  },
  {
    label: "SEO Sprint",
    workflowName: "5-Day SEO Improvement Sprint",
    steps: [
      s("SEO Intelligence Agent", "Identifying quick wins", [
        ["skill", "Executing skill: SEO Quick Win Analysis", 700],
        ["input", "Analyzing: pages ranked 11-20 (low-hanging fruit), pages with declining impressions, pages with strong clicks but low CTR", 1000],
        ["finding", "Top 10 quick wins: 6 title tag rewrites (avg projected CTR +0.4%), 3 internal link additions, 1 structured data markup", 1100],
      ], "10 quick-win SEO opportunities identified — 6 title tags, 3 internal links, 1 schema"),
      s("Content Strategist Agent", "Executing on-page optimizations", [
        ["skill", "Executing skill: On-Page SEO Optimization", 800],
        ["input", "Rewriting 6 title tags: adding primary keyword, power words, and CTR-boosting brackets/numbers", 900],
        ["finding", "6 title tags updated: avg character count 58 (optimal 55-60). Example: 'Lyzr Features' → 'Lyzr AI Features: 23 Agents for Enterprise Marketing [2026]'", 1100],
      ], "6 title tags optimized, 3 internal links added, schema markup deployed"),
    ],
  },
  {
    label: "Event Launch",
    workflowName: "Event Marketing Orchestration",
    steps: [
      s("Events Manager Agent", "Orchestrating Fintech Summit prep", [
        ["skill", "Executing skill: Event Pre-Launch Orchestration", 700],
        ["input", "Event: Fintech Summit 2026. T-6 weeks. Activating: registration campaign, speaker promotion, partner co-marketing, booth design brief", 1000],
        ["finding", "Pre-launch plan active: 47 VIP invites sent, 3 LinkedIn pre-event posts scheduled, badge scanner CRM integration confirmed", 1100],
      ], "Fintech Summit pre-launch activated — 47 VIP invites, 3 posts scheduled"),
      s("Content Strategist Agent", "Generating event content", [
        ["skill", "Executing skill: Event Content Generation", 700],
        ["input", "Creating: 3 speaker spotlight posts, 1 'why attend' email, booth signage copy (3 variations), lead magnet (State of Agentic Marketing 2026 report)", 1000],
        ["finding", "Content kit complete: 12 pieces generated. Lead magnet report: 8 pages, gated behind badge scan, projected 120 downloads at booth", 1200],
      ], "Full event content kit generated — 12 pieces including lead magnet report"),
    ],
  },
  {
    label: "Performance Review",
    workflowName: "Monthly Marketing Performance Review",
    steps: [
      s("Analytics Intelligence Agent", "Compiling monthly metrics", [
        ["skill", "Executing skill: Monthly Metrics Aggregation", 700],
        ["input", "Pulling April metrics: CRM, HubSpot, LinkedIn, Google Ads, G2, SEMrush, Brandwatch. 47 individual data points normalized", 1000],
        ["finding", "April summary: 5,208 MQLs (+12% MoM), $6.2M pipeline (+8% MoM), CAC $1,840 (-4% MoM). LinkedIn driving 58% of MQL volume", 1200],
      ], "April metrics compiled — 5,208 MQLs, $6.2M pipeline, CAC down 4%"),
      s("Campaign Strategist Agent", "Generating review narrative", [
        ["skill", "Executing skill: Executive Performance Narrative", 800],
        ["input", "Analyzing metric trends, surfacing 3 wins + 2 risks + 3 actions for May. Format: executive-ready, data-forward", 900],
        ["finding", "Review complete: 3 wins (LinkedIn SOV #1 BFSI, CAC improvement, AWS pipeline), 2 risks (pipeline gap, Display ROAS), 3 May actions", 1100],
      ], "Monthly review generated — 3 wins, 2 risks, 3 recommended May actions"),
    ],
  },
  {
    label: "Content Repurpose Agent",
    workflowName: "Content Repurpose Agent — Canvas + Workflows",
    steps: [
      s("Content Strategist Agent", "Step 1/5 — Analyzing source content", [
        ["skill", "Executing skill: content-analyzer", 700],
        ["input", "Source: Blog post 'How AI Scales Marketing Teams' (1,240 words, published May 22). Analyzing: key themes, data points, quotable moments, visual concepts, platform-specific opportunities.", 1000],
        ["finding", "4 repurposable angles: (1) Stat hook: '40% reduction in manual tasks in week 1', (2) Framework: 3-step agent setup visual, (3) Customer story: Infosys quote, (4) Prediction: 'By 2027, 70% of B2B marketing ops will be agent-run'. Platform opportunities: LinkedIn (2), Twitter thread (1), email teaser (1), short video script (1).", 1400],
        ["handoff", "Angles passed to multi-format generator", 400],
      ], "4 repurpose angles found — stat hook, framework, customer story, prediction"),
      s("Content Strategist Agent", "Step 2/5 — Generating LinkedIn post variant", [
        ["skill", "Executing skill: social-post-generator", 800],
        ["input", "Format: LinkedIn post, 280 words max, hook with stat, 3 bullet points, end with question to drive comments. Audience: VP Marketing + CMOs at enterprise companies.", 1000],
        ["finding", "LinkedIn post (274 words): Hook — '40% of manual marketing tasks eliminated in week 1. Here's what actually happened when Infosys deployed 28 AI marketing agents.' Includes: 3 numbered learnings, 1 customer quote, 3 relevant hashtags, engagement question. Brand score: 94/100.", 1400],
      ], "LinkedIn post (274 words) drafted — stat hook, customer quote, engagement question"),
      s("Content Strategist Agent", "Step 3/5 — Generating Twitter thread", [
        ["skill", "Executing skill: thread-generator", 700],
        ["input", "Format: 7-tweet thread. Tweet 1: hook with main stat. Tweets 2-6: 1 insight each. Tweet 7: CTA. Max 280 chars per tweet, no jargon.", 900],
        ["finding", "7-tweet thread complete. Thread hook: '40% of marketing work done by AI agents. Not theory — here's what it looks like in practice at Infosys 🧵'. Thread covers: agent types, time savings, compliance controls, ROI, and how to start. Estimated reach: 8-12K impressions.", 1300],
      ], "7-tweet thread complete — estimated 8-12K impressions"),
      s("Content Strategist Agent", "Step 4/5 — Generating email teaser + video script", [
        ["skill", "Executing skill: multi-format-generator", 800],
        ["input", "Email teaser: 80 words, single CTA to read blog, personalized for BFSI segment. Short video script: 60-second explainer, hook + 3 points + CTA, presenter-ready format.", 1000],
        ["finding", "Email teaser (76 words): BFSI-personalized, open-rate-optimized subject line 'The Infosys AI marketing playbook (40% task reduction)'. Video script (62 seconds): teleprompter-ready, includes B-roll suggestions and on-screen text cues.", 1300],
      ], "Email teaser + 62-second video script complete — all formats ready"),
      s("Content Strategist Agent", "Step 5/5 — Saving all variants to Canvas", [
        ["skill", "Executing skill: canvas-writer", 600],
        ["input", "Saving 4 content pieces to Canvas as separate documents with source attribution. Tagging: repurposed from blog, campaign: AI Scaling Series.", 800],
        ["finding", "4 documents saved to Canvas: LinkedIn post, Twitter thread, email teaser, video script. All tagged with source blog ID. Ready for scheduling. Estimated total content production time saved: 4.5 hours.", 1100],
      ], "4 repurposed pieces saved to Canvas — LinkedIn, Twitter, email, video — 4.5h saved"),
    ],
  },
];
