import type { PrefilledFormData } from "@/lib/canvas-store";

export interface FormChip {
  id: string;
  label: string;
  preview: {
    keyMessage: string;
    audience: string;
    brandVoice: string;
    kbDocs: string[];
    length: string;
  };
  prefill: PrefilledFormData;
}

export const CHIP_SET_REGISTRY: Record<string, FormChip[]> = {
  "blog-post": [
    {
      id: "bfsi-thought-leadership",
      label: "BFSI thought leadership",
      preview: { keyMessage: "How agentic AI changes BFSI compliance from reactive to proactive...", audience: "Enterprise CMO (BFSI focus)", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study", "Lyzr Responsible AI Policy"], length: "2,100 words" },
      prefill: { keyMessage: "How agentic AI transforms BFSI compliance from reactive audits to proactive, automated workflows — with full RBI-compliant audit trails.", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study", "Lyzr Responsible AI Policy"], length: "long", tone: "Authoritative" },
    },
    {
      id: "product-launch-blog",
      label: "Product launch announcement",
      preview: { keyMessage: "AgenticOS 2.0 is here — 6 weeks to deployment, full on-prem...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Product Overview"], length: "1,200 words" },
      prefill: { keyMessage: "AgenticOS 2.0 launches today — the only enterprise AI agent platform with on-prem deployment, deterministic outputs, and a 6-week implementation guarantee.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Product Overview"], length: "medium", tone: "Thought-leadership" },
    },
    {
      id: "customer-case-study",
      label: "Customer case study deep-dive",
      preview: { keyMessage: "How a top-10 Indian bank cut compliance review time by 67%...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study"], length: "1,800 words" },
      prefill: { keyMessage: "How a top-10 Indian bank deployed Lyzr AgenticOS to cut compliance review time by 67%, eliminate manual audit trail gaps, and satisfy RBI requirements simultaneously.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study"], length: "long", tone: "Data-driven" },
    },
    {
      id: "competitive-comparison",
      label: "Competitive comparison",
      preview: { keyMessage: "Lyzr vs Moveworks: 5 reasons regulated enterprises choose on-prem...", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr vs Moveworks", "AgenticOS Deep-Dive"], length: "1,400 words" },
      prefill: { keyMessage: "Lyzr vs Moveworks for enterprise AI: why regulated industries choose on-prem agent platforms over cloud-hosted IT automation, with BFSI-specific comparison.", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr vs Moveworks", "AgenticOS Deep-Dive"], length: "medium", tone: "Data-driven" },
    },
    {
      id: "trend-analysis",
      label: "Industry trend analysis",
      preview: { keyMessage: "5 enterprise AI agent trends shaping regulated industries in 2025...", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview"], length: "2,000 words" },
      prefill: { keyMessage: "5 enterprise AI agent trends shaping BFSI, healthcare, and government in 2025: autonomous compliance, on-prem-first architecture, agent orchestration, audit-trail-as-feature, and the death of cloud-only AI.", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview"], length: "long", tone: "Thought-leadership" },
    },
  ],

  "thought-leadership-article": [
    {
      id: "cmo-ai-readiness",
      label: "CMO AI readiness assessment",
      preview: { keyMessage: "Is your marketing team ready for agentic AI? 5-point readiness framework...", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview"], length: "1,800 words" },
      prefill: { keyMessage: "A 5-point readiness framework for CMOs evaluating AI agent adoption: data infrastructure, compliance posture, team upskilling, vendor evaluation, and ROI measurement.", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview"], length: "long", tone: "Thought-leadership" },
    },
    {
      id: "future-enterprise-ai",
      label: "Future of enterprise AI agents",
      preview: { keyMessage: "Why 2025 is the year agentic AI crosses the enterprise adoption chasm...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["AgenticOS Deep-Dive"], length: "2,000 words" },
      prefill: { keyMessage: "2025 is the year agentic AI crosses the enterprise adoption chasm — why the combination of on-prem deployment, audit trails, and multi-agent orchestration finally makes AI trustworthy for regulated industries.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["AgenticOS Deep-Dive"], length: "long", tone: "Thought-leadership" },
    },
    {
      id: "rbi-ai-guidelines",
      label: "RBI AI guidelines impact",
      preview: { keyMessage: "What RBI's upcoming AI guidelines mean for Indian banks — and how to prepare...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "2,200 words" },
      prefill: { keyMessage: "What RBI's upcoming AI guidelines v2 mean for Indian banks: specific technical requirements, compliance timelines, and the infrastructure changes needed to avoid regulatory risk.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "long", tone: "Authoritative" },
    },
    {
      id: "agentic-vs-traditional",
      label: "Agentic AI vs traditional automation",
      preview: { keyMessage: "Why agentic AI makes traditional RPA and BPM obsolete for enterprise workflows...", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive"], length: "1,600 words" },
      prefill: { keyMessage: "Why agentic AI makes traditional RPA and BPM obsolete for enterprise workflows: the fundamental architectural difference, and why it matters for regulated industries.", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive"], length: "long", tone: "Educational" },
    },
    {
      id: "onprem-ai-case",
      label: "The case for on-prem AI",
      preview: { keyMessage: "The definitive argument for on-prem AI agent deployment in regulated enterprises...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Responsible AI Policy"], length: "2,000 words" },
      prefill: { keyMessage: "The definitive case for on-prem AI agent deployment: data sovereignty, compliance architecture, TCO over 3 years, and why cloud-only AI cannot serve regulated industries.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Responsible AI Policy"], length: "long", tone: "Data-driven" },
    },
  ],

  "landing-lead-capture": [
    {
      id: "whitepaper-gate",
      label: "Whitepaper download gate",
      preview: { keyMessage: "Download: RBI AI Compliance Readiness Guide 2025 — gated whitepaper...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "medium" },
      prefill: { keyMessage: "Gated landing page for 'RBI AI Compliance Readiness Guide 2025' whitepaper. Primary CTA: Download now (form gate). Social proof: 1,200+ downloads. Key value prop: 15-page guide covering all RBI AI requirements with implementation checklist.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "medium", tone: "Trust-building" },
    },
    {
      id: "demo-gate",
      label: "Demo signup with social proof",
      preview: { keyMessage: "See AgenticOS in action — 20-minute demo with your team's specific use case...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Demo signup landing page for AgenticOS. Primary CTA: Book a 20-minute personalized demo. Social proof: 'Trusted by 40+ enterprise teams across BFSI, Healthcare, and Government'. 3 logos, 1 customer quote.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short", tone: "Conversion-focused" },
    },
    {
      id: "roi-calculator",
      label: "ROI calculator lead capture",
      preview: { keyMessage: "Calculate your compliance cost savings with Lyzr AgenticOS — interactive tool...", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide"], length: "medium" },
      prefill: { keyMessage: "ROI calculator landing page: interactive tool that calculates compliance time savings, cost reduction, and risk reduction for the prospect's specific team size and use case. Gate the results with email.", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide"], length: "medium", tone: "Trust-building" },
    },
    {
      id: "event-registration",
      label: "Event registration",
      preview: { keyMessage: "Register: BFSI AI Summit 2025 — Lyzr AgenticOS keynote and live demos...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Event registration page for BFSI AI Summit 2025. Lyzr AgenticOS keynote + live compliance demo. Agenda, speakers, logistics. Form: name, email, company, role, interest area.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short", tone: "Urgency-driven" },
    },
    {
      id: "assessment-gate",
      label: "Compliance readiness assessment",
      preview: { keyMessage: "Free 5-minute AI compliance readiness assessment for BFSI teams...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy"], length: "medium" },
      prefill: { keyMessage: "Free compliance readiness assessment landing page. 5-minute questionnaire about current compliance workflows, regulatory requirements, and AI adoption stage. Personalized report delivered via email. Lead qualification built in.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy"], length: "medium", tone: "Trust-building" },
    },
  ],

  "landing-product-launch": [
    {
      id: "agenticos-launch",
      label: "AgenticOS 2.0 launch",
      preview: { keyMessage: "AgenticOS 2.0 — on-prem AI agents with 6-week deployment guarantee...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Product Overview"], length: "medium" },
      prefill: { keyMessage: "AgenticOS 2.0 product launch landing page. Hero: 'Enterprise AI agents, deployed in 6 weeks'. 6 sections: hero, problem, solution, features (3 key capabilities), social proof, CTA.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Product Overview"], length: "medium", tone: "Bold" },
    },
    {
      id: "bfsi-compliance-module",
      label: "BFSI compliance module launch",
      preview: { keyMessage: "Introducing: AgenticOS BFSI Compliance Suite — RBI-ready from day one...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "medium" },
      prefill: { keyMessage: "Product launch page for AgenticOS BFSI Compliance Suite. Positions as the only AI platform pre-configured for RBI, SEBI, and IRDAI requirements. Key features: audit trail, data sovereignty, compliance agent workflows.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "medium", tone: "Trust-building" },
    },
    {
      id: "partner-launch",
      label: "AWS partnership announcement",
      preview: { keyMessage: "Lyzr × AWS: enterprise AI agents on AWS GovCloud and private VPC...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["Lyzr Product Overview"], length: "short" },
      prefill: { keyMessage: "Launch page for Lyzr × AWS partnership. AgenticOS now available on AWS Marketplace, GovCloud-compatible. Benefits: faster procurement, existing AWS credits, shared support SLA.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: ["Lyzr Product Overview"], length: "short", tone: "Conversion-focused" },
    },
    {
      id: "free-trial-launch",
      label: "Free trial program launch",
      preview: { keyMessage: "Start free: 90-day AgenticOS pilot for qualified enterprise teams...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["Pricing & Packaging Guide"], length: "short" },
      prefill: { keyMessage: "Launch page for Lyzr's 90-day enterprise pilot program. Qualified teams get full AgenticOS access, dedicated implementation support, and a custom compliance workflow built in week 1.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["Pricing & Packaging Guide"], length: "short", tone: "Conversion-focused" },
    },
    {
      id: "pricing-revamp",
      label: "Pricing page revamp",
      preview: { keyMessage: "AgenticOS pricing — transparent, predictable, enterprise-friendly...", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide"], length: "medium" },
      prefill: { keyMessage: "Pricing page for AgenticOS. 3 tiers: Starter (POC), Professional (team deployment), Enterprise (unlimited agents + SLA). Annual vs monthly toggle. FAQs: 'What counts as an agent?', 'How does on-prem pricing work?'.", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide"], length: "medium", tone: "Trust-building" },
    },
  ],

  "linkedin-single-post": [
    {
      id: "contrarian-take",
      label: "Contrarian take on industry trend",
      preview: { keyMessage: "Hot take: cloud AI is a liability for regulated enterprises, not an asset...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Contrarian LinkedIn post: cloud AI is a liability for regulated enterprises, not an asset. Lead with the contrarian claim, support with 2-3 specific facts about data sovereignty risks, close with a question.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short", tone: "Provocative" },
    },
    {
      id: "customer-win",
      label: "Customer win celebration",
      preview: { keyMessage: "Proud to announce: [Bank name] deployed AgenticOS — compliance review time cut 67%...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["BFSI Deployment Case Study"], length: "short" },
      prefill: { keyMessage: "Customer win announcement post: a top-10 Indian bank went live with AgenticOS. Cut compliance review time by 67%, eliminated 3 manual audit trail systems, fully RBI-compliant from day 1.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["BFSI Deployment Case Study"], length: "short", tone: "Story-driven" },
    },
    {
      id: "product-feature-spotlight",
      label: "Product feature spotlight",
      preview: { keyMessage: "One feature that changed how our BFSI customers think about AI compliance...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive"], length: "short" },
      prefill: { keyMessage: "Feature spotlight: AgenticOS Compliance Audit Trail — every agent action logged, timestamped, and exportable to your SIEM. Show a 3-step breakdown of how it works. End with 'Does your current AI solution do this?'", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive"], length: "short", tone: "Educational" },
    },
    {
      id: "exec-announcement",
      label: "Executive announcement",
      preview: { keyMessage: "Thrilled to announce [executive name] joins Lyzr as [title]...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Executive hire announcement post for Lyzr. Format: announce the hire, share their background briefly, connect it to why this matters for our customers, end with a forward-looking statement.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short", tone: "Story-driven" },
    },
    {
      id: "conference-recap",
      label: "Conference recap",
      preview: { keyMessage: "Just wrapped FinTech Summit 2025 — 3 things I didn't expect to hear...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Conference recap post from FinTech Summit 2025. Format: open with unexpected insight, 3 things learned, personal observation about where enterprise AI is heading, close with a question to followers.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short", tone: "Story-driven" },
    },
  ],

  "linkedin-carousel": [
    {
      id: "onprem-reasons",
      label: "5 reasons enterprises choose on-prem AI",
      preview: { keyMessage: "5 reasons regulated enterprises choose on-prem AI over cloud...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive"], length: "medium" },
      prefill: { keyMessage: "7-slide carousel: 5 reasons regulated enterprises choose on-prem AI agents over cloud. Slide 1: hook. Slides 2-6: one reason each (data sovereignty, compliance, cost, audit trails, iteration speed). Slide 7: CTA.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive"], length: "medium", tone: "Educational" },
    },
    {
      id: "agentic-ai-explained",
      label: "Agentic AI explained in 6 slides",
      preview: { keyMessage: "What is agentic AI? A 6-slide explainer for business leaders...", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview"], length: "medium" },
      prefill: { keyMessage: "6-slide carousel explaining agentic AI for business leaders who've heard the term but don't fully understand it. No jargon. Each slide = one clear idea. Slides: What is it → Why it's different → Real examples → BFSI use case → How to evaluate → CTA.", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview"], length: "medium", tone: "Educational" },
    },
    {
      id: "rbi-compliance-checklist",
      label: "RBI AI compliance checklist",
      preview: { keyMessage: "RBI AI guidelines checklist — 8 things your bank needs before Q1 2026...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "medium" },
      prefill: { keyMessage: "8-slide carousel: RBI AI compliance checklist. Slide 1: urgency hook (RBI deadline). Slides 2-8: one checklist item each with what it means and how to assess readiness. Slide 8: 'Where does your bank stand?' + CTA.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"], length: "medium", tone: "Authoritative" },
    },
    {
      id: "ai-vendor-evaluation",
      label: "How to evaluate AI vendors",
      preview: { keyMessage: "7 questions to ask every AI vendor before you sign — slide deck...", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview", "Lyzr vs Moveworks"], length: "medium" },
      prefill: { keyMessage: "7-slide carousel: questions to ask AI vendors before signing. Framed as buyer's guide. Questions include data sovereignty, audit trails, deployment model, compliance certifications, implementation timeline, support SLA, and pricing model.", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Product Overview", "Lyzr vs Moveworks"], length: "medium", tone: "Educational" },
    },
    {
      id: "case-study-carousel",
      label: "BFSI case study story",
      preview: { keyMessage: "How a top-10 Indian bank transformed compliance in 6 weeks — case study...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study"], length: "medium" },
      prefill: { keyMessage: "6-slide story carousel: BFSI case study. Format: Slide 1 = the problem they had, Slide 2 = why the status quo was failing, Slide 3 = what they tried first, Slide 4 = how AgenticOS solved it, Slide 5 = the results (67% time reduction), Slide 6 = CTA.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study"], length: "medium", tone: "Story-driven" },
    },
  ],

  "nurture-sequence": [
    {
      id: "post-demo-nurture",
      label: "5-email post-demo nurture",
      preview: { keyMessage: "5-email post-demo sequence: reinforce value, address objections, build to proposal...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["AgenticOS Deep-Dive"], length: "short" },
      prefill: { keyMessage: "5-email post-demo nurture sequence. Email 1 (Day 0): Thank you + demo highlights. Email 2 (Day 3): case study relevant to their vertical. Email 3 (Day 7): objection handler (data security, implementation timeline). Email 4 (Day 12): ROI framework. Email 5 (Day 17): proposal meeting invite.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["AgenticOS Deep-Dive"], length: "short", tone: "Warm" },
    },
    {
      id: "cold-outbound-bfsi",
      label: "10-email cold outbound to enterprise CMO",
      preview: { keyMessage: "10-email cold outbound sequence for enterprise CMOs at Indian banks...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["BFSI Deployment Case Study"], length: "short" },
      prefill: { keyMessage: "10-email cold outbound sequence over 30 days targeting CMOs at top-50 Indian banks. Cadence: Day 0, 3, 7, 10, 14, 18, 22, 25, 28, 32. Angles: pain, case study, insight, competitor, ROI, urgency, final ask. Keep each email under 150 words.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["BFSI Deployment Case Study"], length: "short", tone: "Direct" },
    },
    {
      id: "post-webinar",
      label: "3-email post-webinar follow-up",
      preview: { keyMessage: "3-email post-webinar sequence: replay, resources, next step...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short" },
      prefill: { keyMessage: "3-email post-webinar follow-up sequence. Email 1 (Day 0): thank you + replay link + key takeaways. Email 2 (Day 2): related resources (whitepaper, case study). Email 3 (Day 5): personalized follow-up offering a 1:1 conversation.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short", tone: "Warm" },
    },
    {
      id: "reengagement-dormant",
      label: "7-email re-engagement for dormant leads",
      preview: { keyMessage: "7-email re-engagement sequence for leads dormant for 90+ days...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["AgenticOS Deep-Dive"], length: "short" },
      prefill: { keyMessage: "7-email re-engagement sequence for leads who haven't engaged in 90+ days. Angles: what's new since we last spoke, new case study, market insight, offer, breakup email. Spread over 21 days.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: ["AgenticOS Deep-Dive"], length: "short", tone: "Warm" },
    },
    {
      id: "event-invite-drip",
      label: "Event invite drip",
      preview: { keyMessage: "5-email event invite sequence: save the date through post-event...", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short" },
      prefill: { keyMessage: "5-email event invite drip for BFSI AI Summit 2025. Email 1 (6 weeks out): save the date. Email 2 (4 weeks): agenda + speakers. Email 3 (2 weeks): registration reminder. Email 4 (3 days): logistics + prep. Email 5 (day after): recording + next steps.", audience: "Enterprise CMO", brandVoice: "Lyzr Conversational", kbDocs: [], length: "short", tone: "Warm" },
    },
  ],

  "gtm-playbook": [
    {
      id: "bfsi-gtm",
      label: "BFSI vertical GTM playbook",
      preview: { keyMessage: "Full GTM playbook for Lyzr's BFSI vertical launch...", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["BFSI Deployment Case Study", "Pricing & Packaging Guide"], length: "long" },
      prefill: { keyMessage: "Complete GTM playbook for Lyzr's BFSI vertical expansion. Sections: ICP definition (top-50 Indian banks), channel strategy, outreach sequences, qualification framework, demo flow, competitive positioning, pricing guidance, success metrics.", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["BFSI Deployment Case Study", "Pricing & Packaging Guide"], length: "long", tone: "Instructional" },
    },
    {
      id: "enterprise-sales",
      label: "Enterprise sales motion playbook",
      preview: { keyMessage: "End-to-end enterprise sales playbook: discovery through close...", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview", "AgenticOS Deep-Dive"], length: "long" },
      prefill: { keyMessage: "Enterprise sales motion playbook covering the full sales cycle: discovery questions, multi-threading stakeholder maps, technical validation, security review prep, POC scoping, commercial negotiation, and close/legal checklist.", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview", "AgenticOS Deep-Dive"], length: "long", tone: "Step-by-step" },
    },
    {
      id: "product-launch",
      label: "Product launch GTM playbook",
      preview: { keyMessage: "AgenticOS 2.0 launch GTM playbook — cross-functional coordination...", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Product Overview"], length: "long" },
      prefill: { keyMessage: "Product launch GTM playbook for AgenticOS 2.0. Covers: launch date coordination, marketing asset calendar, sales enablement deliverables, PR/analyst briefing, customer communication plan, launch day activities, and 30-day post-launch review.", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["AgenticOS Deep-Dive", "Lyzr Product Overview"], length: "long", tone: "Instructional" },
    },
    {
      id: "abm-campaign",
      label: "ABM campaign playbook",
      preview: { keyMessage: "Account-based marketing playbook for Fortune 500 enterprise accounts...", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["BFSI Deployment Case Study"], length: "long" },
      prefill: { keyMessage: "ABM campaign playbook targeting 25 enterprise accounts. Sections: account selection criteria, account research framework, personalization strategy, outreach channels and cadence, content library (per account), AE + marketing coordination, measurement framework.", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["BFSI Deployment Case Study"], length: "long", tone: "Step-by-step" },
    },
    {
      id: "g2-reviews",
      label: "G2 review acquisition playbook",
      preview: { keyMessage: "Playbook to acquire 50+ G2 reviews in one quarter...", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide"], length: "long" },
      prefill: { keyMessage: "G2 review acquisition campaign playbook. Goal: 50+ verified reviews at 4.5+ stars in Q3 2025. Sections: identify advocate segments, review ask templates for CSMs and AEs, timing strategy (post-renewal, post-milestone), incentive program, escalation for non-responses, tracking dashboard.", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide"], length: "long", tone: "Step-by-step" },
    },
  ],

  "abm-one-pager": [
    {
      id: "top-indian-bank",
      label: "Top-50 Indian Bank target",
      preview: { keyMessage: "AgenticOS one-pager tailored for a top-50 Indian bank decision maker...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study", "Lyzr Responsible AI Policy"], length: "short" },
      prefill: { keyMessage: "One-pager for a top-50 Indian bank prospect. Positioning: AgenticOS for RBI AI compliance requirements. Key sections: their compliance challenge (2-3 bullets), our specific solution (4 bullets), proof (BFSI case study metrics), next step (30-min assessment call).", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study", "Lyzr Responsible AI Policy"], length: "short", tone: "Executive summary" },
    },
    {
      id: "hdfc-bank",
      label: "HDFC Bank specific one-pager",
      preview: { keyMessage: "HDFC Bank: AgenticOS for RBI compliance program — personalized brief...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study", "AgenticOS Deep-Dive", "Lyzr Responsible AI Policy"], length: "short" },
      prefill: { keyMessage: "HDFC Bank-specific ABM one-pager. Account context: HDFC has 7,000+ branches, 85M+ customers, active RBI AI compliance program. Our positioning: AgenticOS as the only platform satisfying both RBI deterministic-output requirements and HDFC's internal governance framework. Include HDFC-specific ROI estimate.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["BFSI Deployment Case Study", "AgenticOS Deep-Dive", "Lyzr Responsible AI Policy"], length: "short", tone: "Executive summary" },
    },
    {
      id: "us-regional-bank",
      label: "US Regional Bank target",
      preview: { keyMessage: "AgenticOS for US regional bank — OCC and Fed compliance positioning...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "AgenticOS Deep-Dive"], length: "short" },
      prefill: { keyMessage: "One-pager for a US regional bank ($10B-$50B AUM). Compliance focus: OCC Model Risk Management SR 11-7, Fed CCAR requirements, state-level AI regulations. Positioning: AgenticOS as the compliance-first AI platform for regulated US banking.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "AgenticOS Deep-Dive"], length: "short", tone: "Executive summary" },
    },
    {
      id: "dora-europe",
      label: "European DORA-driven prospect",
      preview: { keyMessage: "AgenticOS for DORA compliance — European bank one-pager...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy"], length: "short" },
      prefill: { keyMessage: "One-pager for a European bank facing DORA (Digital Operational Resilience Act) requirements. Positioning: AgenticOS audit trails and on-prem deployment directly address DORA's ICT risk management and third-party dependency concerns.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy"], length: "short", tone: "Executive summary" },
    },
    {
      id: "healthcare-hipaa",
      label: "Healthcare HIPAA-driven prospect",
      preview: { keyMessage: "AgenticOS for healthcare — HIPAA-compliant AI agents for clinical workflows...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "AgenticOS Deep-Dive"], length: "short" },
      prefill: { keyMessage: "One-pager for a health system CTO/CIO. Positioning: AgenticOS as HIPAA-compliant AI agent infrastructure for clinical workflow automation. Key: data never leaves the hospital perimeter, full audit trail of every agent action on PHI, on-prem deployment.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Authoritative", kbDocs: ["Lyzr Responsible AI Policy", "AgenticOS Deep-Dive"], length: "short", tone: "Executive summary" },
    },
  ],

  "battle-card": [
    {
      id: "vs-moveworks",
      label: "Lyzr vs Moveworks",
      preview: { keyMessage: "Complete competitive battle card: Lyzr vs Moveworks for enterprise AI...", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr vs Moveworks", "AgenticOS Deep-Dive"], length: "medium" },
      prefill: { keyMessage: "Battle card: Lyzr vs Moveworks. Sections: 30-second positioning, head-to-head comparison table (on-prem vs cloud, custom agents vs IT helpdesk, compliance architecture, deployment speed, pricing model), where we win, where they win, objection handling, 3 reference wins.", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr vs Moveworks", "AgenticOS Deep-Dive"], length: "medium", tone: "Technical" },
    },
    {
      id: "vs-sierra-ai",
      label: "Lyzr vs Sierra AI",
      preview: { keyMessage: "Battle card: Lyzr vs Sierra AI — enterprise vs consumer-first positioning...", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview", "AgenticOS Deep-Dive"], length: "medium" },
      prefill: { keyMessage: "Battle card: Lyzr vs Sierra AI. Key differentiation: enterprise-grade (on-prem, compliance, multi-agent orchestration) vs consumer-facing AI agents. Sierra's CX-first focus vs our regulated-industry compliance-first positioning.", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview", "AgenticOS Deep-Dive"], length: "medium", tone: "Technical" },
    },
    {
      id: "vs-cognigy",
      label: "Lyzr vs Cognigy",
      preview: { keyMessage: "Battle card: Lyzr vs Cognigy — AI agents vs conversational AI platform...", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview"], length: "medium" },
      prefill: { keyMessage: "Battle card: Lyzr vs Cognigy. Cognigy is a conversational AI/IVR platform. We are an enterprise agent orchestration platform. Key differentiation: we're not competing for call center automation — we compete for the broader enterprise agentic workflow market.", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview"], length: "medium", tone: "Technical" },
    },
    {
      id: "vs-in-house",
      label: "Lyzr vs in-house build",
      preview: { keyMessage: "Battle card: Lyzr AgenticOS vs building in-house — build vs buy analysis...", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide", "AgenticOS Deep-Dive"], length: "medium" },
      prefill: { keyMessage: "Battle card: Lyzr vs building in-house. Address the 'we'll just build it ourselves' objection. Sections: true cost of in-house build (engineering time, maintenance, compliance work), time-to-value comparison, hidden costs (security reviews, audit trail implementation), total 3-year TCO comparison.", audience: "Enterprise CMO", brandVoice: "Lyzr Technical", kbDocs: ["Pricing & Packaging Guide", "AgenticOS Deep-Dive"], length: "medium", tone: "Technical" },
    },
    {
      id: "vs-adept",
      label: "Lyzr vs Adept AI",
      preview: { keyMessage: "Battle card: Lyzr vs Adept AI — enterprise agentic AI comparison...", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview", "AgenticOS Deep-Dive"], length: "medium" },
      prefill: { keyMessage: "Battle card: Lyzr vs Adept AI. Adept focuses on action-based agents using computer vision/browser control. We focus on enterprise workflow orchestration with compliance architecture. Key win areas: regulated industries, audit trails, on-prem deployment, multi-agent coordination.", audience: "Sales Leader", brandVoice: "Lyzr Technical", kbDocs: ["Lyzr Product Overview", "AgenticOS Deep-Dive"], length: "medium", tone: "Technical" },
    },
  ],

  "hero-image": [
    {
      id: "agenticos-hero",
      label: "AgenticOS landing hero",
      preview: { keyMessage: "AI agent orchestration dashboard, isometric, brand colors, 16:9...", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Hero image for AgenticOS landing page. Isometric 3D style showing AI agent nodes orchestrating enterprise workflows. Brand warm-brown palette. Clean, modern, enterprise aesthetic. 16:9.", audience: "Enterprise CMO", brandVoice: "Lyzr Authoritative", kbDocs: [], length: "short", tone: "Professional", createImage: true, imagePrompt: "Enterprise AI agent orchestration dashboard, isometric 3D illustration, warm brown #3a1f0e + amber tones, multiple agent nodes connected by workflow paths, bank/compliance context, minimalist professional, 16:9" },
    },
    {
      id: "compliance-hero",
      label: "Compliance workflow hero",
      preview: { keyMessage: "Bank compliance workflow with AI agent audit trail visualization, 16:9...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Hero image for BFSI compliance landing page. Shows a visual metaphor of AI agents creating an audit trail in a bank compliance workflow. Professional, trustworthy, enterprise aesthetic.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: [], length: "short", tone: "Professional", createImage: true, imagePrompt: "BFSI bank compliance workflow with AI agent audit trail, professional enterprise illustration, compliance officer reviewing AI agent decision log, brand warm-brown palette, trustworthy minimalist aesthetic, 16:9" },
    },
    {
      id: "data-security-hero",
      label: "On-prem data security hero",
      preview: { keyMessage: "On-prem AI with data vault — security and sovereignty visual metaphor...", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Hero image for the on-prem AI landing page. Visual metaphor: data vault/fortress with AI agents working inside it — data never leaves the perimeter. Enterprise, trustworthy, brand palette.", audience: "BFSI IT Decision Maker", brandVoice: "Lyzr Technical", kbDocs: [], length: "short", tone: "Professional", createImage: true, imagePrompt: "On-premises AI data sovereignty fortress, digital vault with AI agent nodes inside, enterprise security visual metaphor, isometric style, brand warm brown #3a1f0e and amber, no data leaving the perimeter, 16:9" },
    },
    {
      id: "partnership-hero",
      label: "Partnership announcement hero",
      preview: { keyMessage: "Lyzr × AWS partnership hero — two logos, enterprise partnership visual...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short" },
      prefill: { keyMessage: "Partnership announcement hero image for Lyzr × AWS collaboration. Professional enterprise partnership visual. Clean, two-brand approach. 16:9 format, suitable for blog and social.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short", tone: "Professional", createImage: true, imagePrompt: "Enterprise technology partnership announcement, two company logos connected by digital infrastructure visualization, professional clean design, enterprise aesthetic, 16:9, warm neutral background" },
    },
    {
      id: "product-launch-hero",
      label: "Product launch hero",
      preview: { keyMessage: "AgenticOS 2.0 product launch announcement hero — bold, enterprise...", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short" },
      prefill: { keyMessage: "AgenticOS 2.0 product launch hero image. Bold, announcement-style visual. Shows the product version number prominently. Enterprise, professional, brand palette. Suitable for homepage and social media.", audience: "Enterprise CMO", brandVoice: "Lyzr Bold", kbDocs: [], length: "short", tone: "Professional", createImage: true, imagePrompt: "AgenticOS 2.0 product launch announcement hero, bold typographic design with version number, enterprise AI platform visual, brand warm brown and amber palette, clean professional aesthetic, 16:9" },
    },
  ],
};

// For asset types without a specific chip set, fall back to closest category
const FALLBACK_CHIPS: Record<string, string> = {
  "listicle": "blog-post",
  "how-to-guide": "blog-post",
  "comparison-page": "blog-post",
  "pillar-page": "blog-post",
  "case-study": "blog-post",
  "whitepaper-chapter": "thought-leadership-article",
  "landing-demo-signup": "landing-lead-capture",
  "pricing-page": "landing-product-launch",
  "about-page": "landing-lead-capture",
  "faq-page": "landing-lead-capture",
  "glossary-entry": "landing-lead-capture",
  "linkedin-article": "linkedin-single-post",
  "linkedin-newsletter": "linkedin-single-post",
  "x-thread": "linkedin-single-post",
  "x-single-post": "linkedin-single-post",
  "instagram-post": "linkedin-single-post",
  "instagram-carousel": "linkedin-carousel",
  "facebook-post": "linkedin-single-post",
  "youtube-description": "linkedin-single-post",
  "tiktok-script": "linkedin-single-post",
  "oneoff-email": "nurture-sequence",
  "cold-outbound": "nurture-sequence",
  "newsletter": "nurture-sequence",
  "reengagement-sequence": "nurture-sequence",
  "drip-campaign": "nurture-sequence",
  "event-invite": "nurture-sequence",
  "sales-playbook": "gtm-playbook",
  "abm-playbook": "gtm-playbook",
  "event-playbook": "gtm-playbook",
  "product-launch-playbook": "gtm-playbook",
  "crisis-response-playbook": "gtm-playbook",
  "sales-email-sequence": "nurture-sequence",
  "cold-outbound-email": "nurture-sequence",
  "sales-talk-track": "battle-card",
  "customer-reference-one-pager": "abm-one-pager",
  "google-ads-copy": "linkedin-single-post",
  "linkedin-ad-copy": "linkedin-single-post",
  "meta-ad-copy": "linkedin-single-post",
  "display-ad-copy": "linkedin-single-post",
  "youtube-ad-script": "linkedin-single-post",
  "youtube-short-script": "linkedin-single-post",
  "youtube-longform-script": "blog-post",
  "webinar-deck-outline": "gtm-playbook",
  "conference-talk-outline": "gtm-playbook",
  "podcast-guest-pitch": "linkedin-single-post",
  "podcast-solo-episode": "blog-post",
  "press-release": "landing-product-launch",
  "investor-update": "thought-leadership-article",
  "analyst-briefing": "abm-one-pager",
  "internal-announcement": "linkedin-single-post",
  "social-image": "hero-image",
  "blog-banner": "hero-image",
  "ad-creative": "hero-image",
  "carousel-slide": "hero-image",
  "email-header": "hero-image",
};

export function getChipSet(assetId: string): FormChip[] {
  return CHIP_SET_REGISTRY[assetId] ?? CHIP_SET_REGISTRY[FALLBACK_CHIPS[assetId] ?? "blog-post"] ?? [];
}
