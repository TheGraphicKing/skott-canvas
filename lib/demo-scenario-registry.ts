import type { PrefilledFormData } from "@/lib/canvas-store";

export interface DemoScenario {
  id: string;
  label: string;
  iconName: string;
  tooltipPreview: string;
  prefill: PrefilledFormData;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "bfsi-compliance-blog",
    label: "Blog: AI Agents for BFSI Compliance",
    iconName: "FileText",
    tooltipPreview: "Pre-fills: BFSI CMO audience · Lyzr Authoritative voice · 2,100 words · 10-step pipeline",
    prefill: {
      assetId: "blog-post",
      creationType: "blog",
      keyMessage: "How agentic AI transforms BFSI compliance — automating manual workflows, maintaining RBI-compliant audit trails, and cutting review time by 67% at top-10 Indian banks.",
      audience: "Enterprise CMO",
      brandVoice: "Lyzr Authoritative",
      kbDocs: ["BFSI Deployment Case Study", "Lyzr Responsible AI Policy"],
      length: "long",
      tone: "Authoritative",
      moreContext: "Target keyword: AI agents BFSI compliance. Reference upcoming RBI AI guidelines v2. Include AgenticOS case study with top-10 Indian bank. CTA: book deployment-readiness assessment.",
      autoGenerate: true,
    },
  },
  {
    id: "agenticos-launch-landing",
    label: "Landing: AgenticOS 2.0 Launch",
    iconName: "Rocket",
    tooltipPreview: "Pre-fills: Enterprise CMO audience · Lyzr Bold voice · 6-section landing page · demo-booking CTA",
    prefill: {
      assetId: "landing-product-launch",
      creationType: "landing-page",
      keyMessage: "AgenticOS 2.0 — the only enterprise AI agent platform with on-prem deployment, deterministic audit trails, and a 6-week implementation guarantee. Built for regulated industries.",
      audience: "Enterprise CMO",
      brandVoice: "Lyzr Bold",
      kbDocs: ["AgenticOS Deep-Dive", "Lyzr Product Overview"],
      length: "medium",
      tone: "Conversion-focused",
      moreContext: "6 sections: Hero, Problem, Solution, Feature highlights, Customer proof (BFSI case study), CTA (book demo). Primary CTA: Book a demo. Secondary CTA: Download data sheet.",
      autoGenerate: true,
    },
  },
  {
    id: "linkedin-carousel-onprem",
    label: "LinkedIn Carousel: 5 Reasons Enterprises Choose On-Prem AI",
    iconName: "GalleryHorizontal",
    tooltipPreview: "Pre-fills: BFSI IT Decision Maker · 7-slide carousel · image generation enabled",
    prefill: {
      assetId: "linkedin-carousel",
      creationType: "social",
      keyMessage: "5 reasons enterprises in regulated industries choose on-prem AI agents over cloud: data sovereignty, compliance architecture, cost predictability, audit trails, and iteration speed.",
      audience: "BFSI IT Decision Maker",
      brandVoice: "Lyzr Technical",
      kbDocs: ["AgenticOS Deep-Dive"],
      length: "medium",
      tone: "Educational",
      moreContext: "7 slides total. Slide 1: Hook. Slides 2-6: One reason each with concrete evidence. Slide 7: CTA to book a POC call. Include Lyzr AgenticOS logo on each slide.",
      createImage: true,
      autoGenerate: true,
    },
  },
  {
    id: "bfsi-email-nurture",
    label: "Email Nurture: New BFSI Lead, 5 emails over 14 days",
    iconName: "Mails",
    tooltipPreview: "Pre-fills: BFSI IT Decision Maker · 5-email sequence · Lyzr Conversational voice · 3-day cadence",
    prefill: {
      assetId: "nurture-sequence",
      creationType: "email",
      keyMessage: "5-email nurture sequence for new BFSI leads: Email 1 = compliance pain hook, Email 2 = BFSI case study, Email 3 = ROI calculator offer, Email 4 = objection handling (on-prem vs cloud), Email 5 = demo CTA with urgency.",
      audience: "BFSI IT Decision Maker",
      brandVoice: "Lyzr Conversational",
      kbDocs: ["BFSI Deployment Case Study"],
      length: "short",
      tone: "Warm",
      moreContext: "5 emails, 3 days apart (Day 0, 3, 6, 9, 14). Each email has subject line, preview text, and body. Keep each email under 200 words. Personalization tokens: [First Name], [Company].",
      autoGenerate: true,
    },
  },
  {
    id: "g2-review-playbook",
    label: "Playbook: G2 Review Acquisition Campaign",
    iconName: "BookCheck",
    tooltipPreview: "Pre-fills: Sales Leader audience · GTM playbook · comprehensive campaign with metrics",
    prefill: {
      assetId: "gtm-playbook",
      creationType: "playbook",
      keyMessage: "Comprehensive GTM playbook for acquiring 50+ G2 reviews in Q3: identify advocates, craft the ask, timing strategy, incentive structure, and follow-up sequence to get verified reviews within 7 days.",
      audience: "Sales Leader",
      brandVoice: "Lyzr Technical",
      kbDocs: ["Pricing & Packaging Guide"],
      length: "long",
      tone: "Step-by-step",
      moreContext: "Sections: (1) Target customer segments most likely to leave reviews, (2) Review ask templates for CSMs and AEs, (3) Timing: post-renewal and post-milestone, (4) Incentive: branded swag or donation to charity, (5) Escalation for no-response. Success metric: 50+ reviews at 4.5+ stars by Aug 2025.",
      autoGenerate: true,
    },
  },
  {
    id: "hdfc-abm-onepager",
    label: "ABM One-Pager: HDFC Bank — Compliance Use Case",
    iconName: "FileUser",
    tooltipPreview: "Pre-fills: HDFC firmographic data · RBI compliance positioning · BFSI IT Decision Maker",
    prefill: {
      assetId: "abm-one-pager",
      creationType: "playbook",
      keyMessage: "HDFC Bank-specific one-pager positioning Lyzr AgenticOS for their RBI AI compliance program: how the platform satisfies deterministic-output requirements, data sovereignty needs, and HDFC's existing IT governance framework.",
      audience: "BFSI IT Decision Maker",
      brandVoice: "Lyzr Authoritative",
      kbDocs: ["BFSI Deployment Case Study", "AgenticOS Deep-Dive", "Lyzr Responsible AI Policy"],
      length: "short",
      tone: "Executive summary",
      moreContext: "Account: HDFC Bank. Decision maker: CTO/CIO + Chief Compliance Officer. Pain: RBI mandating AI audit trails by Q1 2026. Our answer: AgenticOS on-prem with full SIEM integration. Format: 1 page, 4 sections max. Include 3 specific RBI requirement references.",
      autoGenerate: true,
    },
  },
  {
    id: "lyzr-vs-moveworks-battlecard",
    label: "Battle Card: Lyzr vs Moveworks for Enterprise IT",
    iconName: "Swords",
    tooltipPreview: "Pre-fills: Sales Leader · Moveworks latest positioning · on-prem vs cloud differentiation",
    prefill: {
      assetId: "battle-card",
      creationType: "playbook",
      keyMessage: "Lyzr vs Moveworks competitive battle card: on-prem vs cloud-only, BFSI compliance readiness, deployment speed, TCO comparison, and objection-handling for their 'we already have Moveworks' response.",
      audience: "Sales Leader",
      brandVoice: "Lyzr Technical",
      kbDocs: ["Lyzr vs Moveworks", "AgenticOS Deep-Dive"],
      length: "medium",
      tone: "Technical",
      moreContext: "Sections: (1) 30-second positioning vs Moveworks, (2) Head-to-head comparison table, (3) Where we win (regulated industries, on-prem, custom agents), (4) Where they win (IT helpdesk, Slack UX), (5) Objection handling: 'We already use Moveworks', 'Cloud is fine for us', (6) Proof points: 3 BFSI wins.",
      autoGenerate: true,
    },
  },
  {
    id: "agenticos-hero-image",
    label: "Image: Hero for AgenticOS Landing, 16:9, brand colors",
    iconName: "Image",
    tooltipPreview: "Pre-fills: isometric style · brand colors enabled · 16:9 · Enterprise AI agent orchestration concept",
    prefill: {
      assetId: "hero-image",
      creationType: "image",
      keyMessage: "Hero image for the AgenticOS 2.0 landing page — enterprise AI agent orchestrating compliance workflows in a modern bank, showing a clean dashboard with agent task nodes, isometric architectural style, brand warm-brown palette.",
      audience: "Enterprise CMO",
      brandVoice: "Lyzr Authoritative",
      kbDocs: [],
      length: "short",
      tone: "Professional",
      createImage: true,
      imagePrompt: "Enterprise AI agent compliance dashboard, isometric 3D style, warm brown #3a1f0e and amber tones, modern bank setting, clean minimal UI elements, professional enterprise aesthetic, 16:9 format",
      autoGenerate: true,
    },
  },
];

export function getScenario(id: string): DemoScenario | undefined {
  return DEMO_SCENARIOS.find((s) => s.id === id);
}
