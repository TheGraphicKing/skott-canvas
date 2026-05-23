"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, FileText, Globe, Share2, Mail, BookOpen, Image as ImageIcon, Sparkles,
} from "lucide-react";
import { useCanvasStore, type CreationType } from "@/lib/canvas-store";
import { runStubWorkflow } from "@/lib/demo-runner";
import type { StubStepConfig } from "@/lib/demo-runner";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";

const TYPE_CONFIG: Array<{
  id: CreationType;
  label: string;
  icon: React.ElementType;
  description: string;
}> = [
  { id: "blog",         label: "Blog Post",     icon: FileText,  description: "Long-form SEO content and thought leadership" },
  { id: "landing-page", label: "Landing Page",  icon: Globe,     description: "Conversion-optimized campaign and product pages" },
  { id: "social",       label: "Social Post",   icon: Share2,    description: "LinkedIn, X, Instagram, and Facebook content" },
  { id: "email",        label: "Email",         icon: Mail,      description: "One-off emails and full nurture sequences" },
  { id: "playbook",     label: "Playbook",      icon: BookOpen,  description: "GTM playbooks, SOPs, and enablement docs" },
  { id: "image",        label: "Image",         icon: ImageIcon, description: "AI-generated visuals and ad creatives" },
];

// Full 9-step blog workflow matching the spec
const BLOG_BFSI_WORKFLOW: StubStepConfig[] = [
  {
    agentName: "Blog Writer",
    title: "Step 1/9 — Brief Analyzer",
    thinkingLines: [
      { type: "skill", content: "Executing skill: brief-analyzer", delayMs: 400 },
      { type: "input", content: `Inputs: topic = "AI agents for BFSI compliance", audience = "BFSI CMOs", word count = 2100`, delayMs: 700 },
      { type: "finding", content: "Detected intent = thought-leadership blog. Primary CTA = book demo. Tone = authoritative, slightly technical.", delayMs: 900 },
    ],
    summary: "Brief analyzed — thought-leadership blog, authoritative tone, demo CTA",
  },
  {
    agentName: "Blog Writer",
    title: "Step 2/9 — Knowledge Base Retrieval",
    thinkingLines: [
      { type: "skill", content: "Executing skill: kb-retriever", delayMs: 400 },
      { type: "input", content: `Query: "Lyzr AI compliance BFSI"`, delayMs: 600 },
      { type: "finding", content: "Loaded 3 documents — Lyzr Responsible AI Policy, BFSI Deployment Case Study, AgenticOS Overview. 12 relevant chunks retrieved.", delayMs: 1000 },
    ],
    summary: "KB retrieval complete — 3 docs, 12 relevant chunks loaded",
  },
  {
    agentName: "Blog Writer",
    title: "Step 3/9 — SEO Keyword Research",
    thinkingLines: [
      { type: "skill", content: "Executing skill: seo-keyword-researcher", delayMs: 400 },
      { type: "input", content: `Primary keyword: "AI agents BFSI compliance"`, delayMs: 600 },
      { type: "finding", content: "Primary keyword volume = 2,400/mo, difficulty = 68. Secondary: 'agentic AI banking' (1,100/mo), 'AI compliance automation' (3,200/mo). 14 related entities identified.", delayMs: 1100 },
    ],
    summary: "SEO research done — primary 2,400/mo, 14 entities, 3 secondary keywords",
  },
  {
    agentName: "Blog Writer",
    title: "Step 4/9 — Outline Generation",
    thinkingLines: [
      { type: "skill", content: "Executing skill: outline-generator", delayMs: 400 },
      { type: "input", content: "Inputs: brief + 12 KB chunks + 14 SEO entities", delayMs: 600 },
      { type: "finding", content: "6-section outline: 1) Why BFSI compliance breaks under manual workflows, 2) What agentic AI changes, 3) Inside Lyzr AgenticOS for compliance, 4) Case study: Top-10 Indian bank, 5) Deployment realities — on-prem, audit trail, governance, 6) Getting started.", delayMs: 1200 },
    ],
    summary: "6-section outline complete — case study + deployment deep-dive included",
  },
  {
    agentName: "Blog Writer",
    title: "Step 5/9 — Section Writing (6 sections)",
    thinkingLines: [
      { type: "skill", content: "Executing skill: section-writer", delayMs: 400 },
      { type: "input", content: "Writing Section 1: Why BFSI compliance breaks under manual workflows. Target: 280 words.", delayMs: 700 },
      { type: "finding", content: "Section 1 complete: 312 words. Section 2: 287 words. Section 3: 341 words. Section 4 (case study): 398 words. Section 5: 321 words. Section 6: 184 words.", delayMs: 2200 },
      { type: "finding", content: "Full draft: 1,843 words across 6 sections. Intro + conclusion added. Draft total: 2,041 words.", delayMs: 800 },
    ],
    summary: "All 6 sections written — 2,041-word draft complete",
  },
  {
    agentName: "Blog Writer",
    title: "Step 6/9 — Brand Voice Alignment",
    thinkingLines: [
      { type: "skill", content: "Executing skill: brand-voice-aligner", delayMs: 400 },
      { type: "input", content: `Full draft + "Lyzr Authoritative" voice spec`, delayMs: 600 },
      { type: "finding", content: "Adjusted 7 sentences. Replaced 'revolutionary' with 'enterprise-grade.' Removed 2 instances of marketing hyperbole. Brand voice score: 91/100.", delayMs: 1100 },
    ],
    summary: "Brand voice applied — 7 adjustments, score 91/100",
  },
  {
    agentName: "Blog Writer",
    title: "Step 7/9 — SEO Optimization",
    thinkingLines: [
      { type: "skill", content: "Executing skill: seo-optimizer", delayMs: 400 },
      { type: "input", content: "Adding 14 missing entities naturally, inserting internal links, improving heading structure", delayMs: 700 },
      { type: "finding", content: "Added 14 missing entities naturally. Inserted 3 internal links. related_important score: 0.68 → 0.86. Entity coverage: 61% → 89%.", delayMs: 1000 },
    ],
    summary: "SEO optimized — related importance 0.68 → 0.86, entity coverage 61% → 89%",
  },
  {
    agentName: "Blog Writer",
    title: "Step 8/9 — Image Generation",
    thinkingLines: [
      { type: "skill", content: "Executing skill: image-generator", delayMs: 400 },
      { type: "input", content: "Generating 2 inline images: hero + mid-article. Brand colors applied.", delayMs: 600 },
      { type: "finding", content: "Hero image: 'Bank compliance officer reviewing AI agent audit log, warm lighting, enterprise setting.' Mid-article: 'AgenticOS dashboard showing compliance workflow.'", delayMs: 1200 },
    ],
    summary: "2 images generated — hero + mid-article, brand colors applied",
  },
  {
    agentName: "Blog Writer",
    title: "Step 9/9 — Compliance Check",
    thinkingLines: [
      { type: "skill", content: "Executing skill: compliance-checker", delayMs: 400 },
      { type: "input", content: "Scanning for: unverified claims, PII, off-brand statements, regulatory accuracy", delayMs: 600 },
      { type: "finding", content: "No PII detected. 1 flagged claim: '99.9% accuracy' — flagged for legal review. All regulatory references accurate. Approved with 1 note.", delayMs: 1000 },
      { type: "handoff", content: "Final deliverable: 2,143-word blog post, 2 images, SEO score 86/100, 1 compliance flag.", delayMs: 500 },
    ],
    summary: "Compliance check passed — 2,143 words, SEO 86/100, 1 compliance flag for legal review",
  },
];

const LANDING_PAGE_WORKFLOW: StubStepConfig[] = [
  { agentName: "Landing Page Agent", title: "Step 1/5 — Brief Analysis", thinkingLines: [{ type: "skill", content: "Executing skill: brief-analyzer", delayMs: 400 }, { type: "input", content: "Goal: demo booking. Product: AgenticOS 2.0. Audience: enterprise marketing leaders.", delayMs: 700 }, { type: "finding", content: "Intent: conversion landing page. CTA: 'Book a demo'. Value prop angle: multi-agent orchestration for marketing ops.", delayMs: 900 }], summary: "Brief analyzed — demo booking CTA, multi-agent value prop" },
  { agentName: "Landing Page Agent", title: "Step 2/5 — Hero Copy", thinkingLines: [{ type: "skill", content: "Executing skill: section-writer (hero)", delayMs: 500 }, { type: "input", content: "Hero: headline + subhead + primary CTA + trust signals", delayMs: 700 }, { type: "finding", content: "Headline: 'The AI Marketing Team That Actually Ships Work.' Subhead: 'AgenticOS 2.0 orchestrates 10 specialized agents across your entire marketing stack — from brief to published in hours, not weeks.'", delayMs: 1100 }], summary: "Hero complete — headline + subhead + CTA written" },
  { agentName: "Landing Page Agent", title: "Step 3/5 — Feature & Social Proof Blocks", thinkingLines: [{ type: "skill", content: "Executing skill: section-writer (features)", delayMs: 500 }, { type: "input", content: "3 feature blocks + social proof section with customer logos and quotes", delayMs: 800 }, { type: "finding", content: "Features: Multi-Agent Orchestration, On-Prem Deployment, Complete Audit Trail. Social proof: 3 customer quotes, logos (Infosys, HDFC, Wipro).", delayMs: 1200 }], summary: "3 feature blocks + social proof with customer logos written" },
  { agentName: "Landing Page Agent", title: "Step 4/5 — CTA + FAQ Sections", thinkingLines: [{ type: "skill", content: "Executing skill: section-writer (cta + faq)", delayMs: 500 }, { type: "input", content: "Bottom CTA: urgency-driven. FAQ: 5 questions about security, implementation, pricing.", delayMs: 700 }, { type: "finding", content: "Bottom CTA: 'See AgenticOS in 30 Minutes.' FAQ complete: 5 questions covering data security, implementation time, compliance, ROI, and support model.", delayMs: 1000 }], summary: "CTA + FAQ sections complete" },
  { agentName: "Brand QC", title: "Step 5/5 — Brand Voice & Compliance Check", thinkingLines: [{ type: "skill", content: "Executing skill: brand-voice-aligner + compliance-checker", delayMs: 400 }, { type: "input", content: "Checking landing page against Lyzr brand voice guidelines and compliance requirements", delayMs: 700 }, { type: "finding", content: "Brand score: 93/100. No compliance flags. Final page: 847 words, 6 sections, estimated conversion rate 3.2% (vs 1.8% industry avg).", delayMs: 1000 }], summary: "Brand QC passed — 93/100, estimated 3.2% conversion rate" },
];

const SOCIAL_CAROUSEL_WORKFLOW: StubStepConfig[] = [
  { agentName: "Social Post Agent", title: "Step 1/4 — Brief Analysis", thinkingLines: [{ type: "skill", content: "Executing skill: brief-analyzer", delayMs: 400 }, { type: "input", content: "Platform: LinkedIn. Format: carousel. Topic: 5 reasons enterprises choose on-prem AI. Slides: 7.", delayMs: 700 }, { type: "finding", content: "Intent: thought leadership carousel. Target audience: VPs of Engineering and IT at F500. Hook strategy: contrarian data point on Slide 1.", delayMs: 900 }], summary: "Brief analyzed — 7-slide LinkedIn carousel, contrarian hook strategy" },
  { agentName: "Social Post Agent", title: "Step 2/4 — Slide Writing (7 slides)", thinkingLines: [{ type: "skill", content: "Executing skill: section-writer (carousel mode)", delayMs: 500 }, { type: "input", content: "Writing 7 slides: Hook → 5 reasons → CTA. Max 60 words per slide. Each slide needs one clear visual concept.", delayMs: 800 }, { type: "finding", content: "Slide 1: Hook — '73% of enterprises regret their first cloud AI deployment. Here's what they wish they knew.' Slides 2-6: Data sovereignty, compliance, cost predictability, iteration speed, auditability. Slide 7: CTA.", delayMs: 1400 }], summary: "All 7 slides written — hook, 5 reasons, and CTA" },
  { agentName: "Image Agent", title: "Step 3/4 — Slide Visual Briefs", thinkingLines: [{ type: "skill", content: "Executing skill: image-prompt-improver", delayMs: 400 }, { type: "input", content: "Generating visual briefs for 7 slides optimized for 4:5 LinkedIn aspect ratio", delayMs: 700 }, { type: "finding", content: "7 image prompts generated. Style: flat vector + brand colors. Each slide has unique visual concept with consistent design language.", delayMs: 1000 }], summary: "7 image prompts generated — flat vector, brand colors, LinkedIn 4:5" },
  { agentName: "Brand QC", title: "Step 4/4 — Brand Voice Check", thinkingLines: [{ type: "skill", content: "Executing skill: brand-voice-aligner + compliance-checker", delayMs: 400 }, { type: "input", content: "Checking carousel copy against Lyzr voice: confident, specific, no hyperbole", delayMs: 600 }, { type: "finding", content: "Brand score: 96/100. Removed 1 instance of 'revolutionary'. All slides within LinkedIn character limits. Projected engagement rate: 4.2% (vs 1.8% avg).", delayMs: 1000 }], summary: "Brand QC passed — 96/100, projected 4.2% engagement" },
];

const EMAIL_NURTURE_WORKFLOW: StubStepConfig[] = [
  { agentName: "Email Agent", title: "Step 1/4 — Brief + ICP Analysis", thinkingLines: [{ type: "skill", content: "Executing skill: brief-analyzer + kb-retriever", delayMs: 400 }, { type: "input", content: "Sequence: 5 emails, 14-day window, BFSI lead. Loading ICP profile: VP Marketing at BFSI firm.", delayMs: 700 }, { type: "finding", content: "Buyer journey stage: Consideration. Key objections: data security, implementation time, ROI justification. Sequence arc: problem → proof → solution → case study → urgency.", delayMs: 1100 }], summary: "ICP analyzed — 5-email arc: problem → proof → solution → case study → urgency" },
  { agentName: "Email Agent", title: "Step 2/4 — Email 1-3 Writing", thinkingLines: [{ type: "skill", content: "Executing skill: section-writer (email mode)", delayMs: 500 }, { type: "input", content: "Email 1: Compliance wake-up call (Day 0). Email 2: What agentic AI changes (Day 3). Email 3: Case study — top-10 Indian bank (Day 7).", delayMs: 900 }, { type: "finding", content: "Email 1: 218 words, subject 'Your compliance team is working 3× harder than it should.' Email 2: 247 words. Email 3: 312 words with embedded case study stats.", delayMs: 1300 }], summary: "Emails 1-3 written — problem framing → proof → case study" },
  { agentName: "Email Agent", title: "Step 3/4 — Email 4-5 Writing", thinkingLines: [{ type: "skill", content: "Executing skill: section-writer (email mode)", delayMs: 500 }, { type: "input", content: "Email 4: Deployment realities — on-prem, security, audit trail (Day 10). Email 5: ROI calculator + demo CTA (Day 14).", delayMs: 800 }, { type: "finding", content: "Email 4: 264 words addressing security objections. Email 5: 198 words, links to ROI calculator, primary CTA: 'Book a 30-minute demo'.", delayMs: 1100 }], summary: "Emails 4-5 written — objection handling and demo CTA" },
  { agentName: "Brand QC", title: "Step 4/4 — Sequence Review", thinkingLines: [{ type: "skill", content: "Executing skill: brand-voice-aligner + compliance-checker", delayMs: 400 }, { type: "input", content: "Checking 5-email sequence: narrative continuity, brand voice, compliance, subject line diversity", delayMs: 700 }, { type: "finding", content: "Sequence complete: avg 248 words/email, 1 CTA each. Subject lines: 0 duplicates. Brand score: 93/100. Projected open rate: 34% vs 21% BFSI benchmark.", delayMs: 1100 }], summary: "Sequence QC passed — 5 emails, projected 34% open rate vs 21% benchmark" },
];

const PLAYBOOK_WORKFLOW: StubStepConfig[] = [
  { agentName: "Playbook Agent", title: "Step 1/4 — Brief + KB Research", thinkingLines: [{ type: "skill", content: "Executing skill: brief-analyzer + kb-retriever", delayMs: 400 }, { type: "input", content: "Objective: G2 review acquisition campaign. Loading KB: G2 best practices, customer success playbooks, ICP profiles.", delayMs: 700 }, { type: "finding", content: "Goal: increase G2 reviews 3× in 60 days. Target reviewers: existing customers at companies with >200 employees. Key leverage: milestone moments (post-launch, post-QBR).", delayMs: 1000 }], summary: "Research complete — G2 milestone-moment strategy identified" },
  { agentName: "Playbook Agent", title: "Step 2/4 — Playbook Outline", thinkingLines: [{ type: "skill", content: "Executing skill: outline-generator", delayMs: 400 }, { type: "input", content: "Generating structured playbook: Objective, Audience, Channels, Execution Sequence, Success Metrics", delayMs: 700 }, { type: "finding", content: "6-section playbook outlined: Objective → Audience segmentation → Channel mix (email + in-app + CSM outreach) → 8-week execution sequence → Success metrics → Checklist.", delayMs: 1000 }], summary: "6-section outline complete — 8-week execution sequence" },
  { agentName: "Playbook Agent", title: "Step 3/4 — Playbook Writing", thinkingLines: [{ type: "skill", content: "Executing skill: section-writer", delayMs: 500 }, { type: "input", content: "Writing all 6 sections with step-by-step instructions, templates, and decision trees", delayMs: 900 }, { type: "finding", content: "Playbook complete: 2,847 words, 3 email templates, 1 decision tree (when to escalate to CSM), 1 milestone-moment map, 1 final checklist (22 items).", delayMs: 1400 }], summary: "Playbook written — 2,847 words, 3 templates, 22-item checklist" },
  { agentName: "Brand QC", title: "Step 4/4 — Final QC", thinkingLines: [{ type: "skill", content: "Executing skill: brand-voice-aligner + compliance-checker", delayMs: 400 }, { type: "input", content: "Reviewing playbook for brand voice, accuracy of instructions, and completeness", delayMs: 700 }, { type: "finding", content: "Brand score: 89/100. All instructions are specific and actionable. No vague language. Compliance: no claims that require legal review. Ready for distribution.", delayMs: 1000 }], summary: "QC passed — 89/100, all instructions actionable, ready for distribution" },
];

const IMAGE_HERO_WORKFLOW: StubStepConfig[] = [
  { agentName: "Prompt Improver", title: "Step 1/3 — Prompt Improvement", thinkingLines: [{ type: "skill", content: "Executing skill: image-prompt-improver", delayMs: 400 }, { type: "input", content: "Input: 'Hero for AgenticOS landing, 16:9, brand colors'", delayMs: 600 }, { type: "finding", content: "Improved: 'Wide-angle panoramic view of futuristic enterprise AI dashboard, warm brown (#3a1f0e) and cream (#f5ede0) color palette, multiple agent workflow nodes connected by flowing lines, professional corporate setting, photorealistic render, 16:9 aspect ratio, cinematic depth of field'", delayMs: 1200 }], summary: "Prompt improved — composition, lighting, brand colors all specified" },
  { agentName: "Image Agent", title: "Step 2/3 — Image Generation", thinkingLines: [{ type: "skill", content: "Executing skill: image-generator", delayMs: 400 }, { type: "input", content: "Sending to generation API: size=1920×1080, style=photorealistic, brand_colors=true", delayMs: 700 }, { type: "finding", content: "Image generated. Resolution: 1920×1080px. Brand color compliance: 94%. Generation time: 4.2s.", delayMs: 1800 }], summary: "Hero image generated — 1920×1080, 94% brand color compliance" },
  { agentName: "Image Agent", title: "Step 3/3 — Post-Processing", thinkingLines: [{ type: "skill", content: "Executing skill: image-postprocessor", delayMs: 400 }, { type: "input", content: "Applying: quality upscaling, brand color correction pass", delayMs: 600 }, { type: "finding", content: "Upscaled to 3840×2160. Color accuracy improved 94% → 97%. No garbled text detected. Image saved to Asset Library.", delayMs: 1000 }], summary: "Post-processing complete — 4K upscaled, 97% brand color match, saved to library" },
];

type FormState = {
  type: CreationType;
  title: string;
  // blog
  targetKeyword: string;
  wordCount: string;
  includeImages: boolean;
  // landing page
  pageGoal: string;
  productFeature: string;
  // social
  platforms: string[];
  topic: string;
  generateImage: boolean;
  // email
  emailType: "one-off" | "nurture" | "drip";
  emailCount: string;
  delayDays: string;
  // playbook
  playbookObjective: string;
  channels: string[];
  // image
  imagePrompt: string;
  imageSize: string;
  brandColors: boolean;
  // shared
  brandVoice: string;
  audience: string;
  kbDocs: string[];
};

const DEFAULT_FORM: FormState = {
  type: "blog",
  title: "",
  targetKeyword: "",
  wordCount: "1500",
  includeImages: true,
  pageGoal: "demo-booking",
  productFeature: "",
  platforms: ["linkedin"],
  topic: "",
  generateImage: true,
  emailType: "nurture",
  emailCount: "5",
  delayDays: "3",
  playbookObjective: "",
  channels: ["linkedin", "email"],
  imagePrompt: "",
  imageSize: "16:9",
  brandColors: true,
  brandVoice: "Lyzr Authoritative",
  audience: "Enterprise CMO",
  kbDocs: ["Lyzr Product Overview"],
};

const DEMO_CHIPS: Array<{
  label: string;
  form: Partial<FormState>;
  workflow: { name: string; steps: StubStepConfig[] };
  content: string;
}> = [
  {
    label: "Blog: AI Agents for BFSI Compliance",
    form: { type: "blog", title: "AI Agents for BFSI Compliance: A 2025 Guide", targetKeyword: "AI agents BFSI compliance", wordCount: "2100", brandVoice: "Lyzr Authoritative", audience: "Enterprise CMO", kbDocs: ["Lyzr Responsible AI Policy", "BFSI Deployment Case Study"] },
    workflow: { name: "Blog: AI Agents for BFSI Compliance", steps: BLOG_BFSI_WORKFLOW },
    content: `# AI Agents for BFSI Compliance: A 2025 Guide\n\nThe compliance burden on banking, financial services, and insurance firms has never been heavier. Regulatory updates arrive faster than manual workflows can absorb them, audit trails span dozens of disconnected systems, and the cost of a single compliance failure can reach eight figures.\n\nAgentic AI changes this calculus. Unlike traditional automation, which executes fixed rules, AI agents reason about novel situations, retrieve relevant policies from memory, and take multi-step actions — all while maintaining a complete audit log.`,
  },
  {
    label: "Landing Page: AgenticOS 2.0 Launch",
    form: { type: "landing-page", title: "AgenticOS 2.0 — Launch Landing Page", pageGoal: "demo-booking", productFeature: "AgenticOS 2.0 — multi-agent marketing automation", brandVoice: "Lyzr Authoritative", audience: "Enterprise CMO" },
    workflow: { name: "Landing Page: AgenticOS 2.0 Launch", steps: LANDING_PAGE_WORKFLOW },
    content: `# The AI Marketing Team That Actually Ships Work\n\n**AgenticOS 2.0 orchestrates 10 specialized agents across your entire marketing stack — from brief to published in hours, not weeks.**\n\n[Book a Demo]\n\nTrusted by Infosys, HDFC Bank, Wipro, and 200+ enterprise marketing teams.\n\n## What AgenticOS 2.0 Does Differently\n\n**Multi-Agent Orchestration** — A Campaign Strategist, Content Writer, SEO Analyst, Brand QC, and 6 more agents work in parallel, each expert in their domain, all reporting to you.\n\n**On-Prem Deployment** — Your data never leaves your infrastructure. Full compliance with data sovereignty requirements for BFSI, healthcare, and government.`,
  },
  {
    label: "LinkedIn Carousel: 5 Reasons Enterprises Choose On-Prem AI",
    form: { type: "social", title: "LinkedIn Carousel: On-Prem AI for Enterprise", platforms: ["linkedin"], topic: "5 reasons enterprises choose on-prem AI agents", brandVoice: "Lyzr Technical", audience: "AI/ML Engineer" },
    workflow: { name: "LinkedIn Carousel: On-Prem AI", steps: SOCIAL_CAROUSEL_WORKFLOW },
    content: `Slide 1: 5 Reasons Enterprises Choose On-Prem AI Agents\n\nSlide 2: #1 — Data never leaves your perimeter\nOn-prem deployment means your proprietary training data, customer records, and IP stay on your infrastructure.\n\nSlide 3: #2 — Compliance-first by architecture\nRegulated industries can't send PII to external APIs. On-prem agents satisfy data sovereignty without compromise.\n\nSlide 4: #3 — Predictable cost model\nFixed infrastructure costs vs unpredictable cloud API scaling.\n\nSlide 5: #4 — Faster iteration\nUpdate and fine-tune without vendor release cycles.\n\nSlide 6: #5 — Auditability your board trusts\nEvery agent action logged on your SIEM.\n\nSlide 7: Ready to evaluate on-prem AI agents?\nBook a proof-of-concept call →`,
  },
  {
    label: "Email Nurture: New BFSI Lead, 5 emails over 14 days",
    form: { type: "email", title: "BFSI Lead Nurture — 5-Email Sequence", emailType: "nurture", emailCount: "5", delayDays: "3", brandVoice: "Lyzr Conversational", audience: "BFSI IT Decision Maker" },
    workflow: { name: "Email Nurture: BFSI Lead, 5 Emails", steps: EMAIL_NURTURE_WORKFLOW },
    content: `Email 1 (Day 0): Your compliance team is working 3× harder than it should be\n\nHi [First Name],\n\nIf your compliance team is still manually cross-referencing regulatory updates with internal policies, you're solving a 2025 problem with 2010 tools.\n\nLyzr's compliance agents do this automatically — and maintain a full audit trail that satisfies RBI, SEBI, and ISO 27001 requirements simultaneously.\n\n[Book a 30-minute demo]\n\n---\n\nEmail 2 (Day 3): What agentic AI actually changes about compliance...\n\nEmail 3 (Day 7): How a top-10 Indian bank cut compliance review time by 67%...`,
  },
  {
    label: "Playbook: G2 Review Acquisition Campaign",
    form: { type: "playbook", title: "G2 Review Acquisition — GTM Playbook", playbookObjective: "Increase G2 reviews 3× in 60 days", channels: ["email", "in-app", "csm"], brandVoice: "Lyzr Authoritative", audience: "Enterprise CMO" },
    workflow: { name: "Playbook: G2 Review Acquisition", steps: PLAYBOOK_WORKFLOW },
    content: `# G2 Review Acquisition Campaign Playbook\n\n## Objective\nIncrease Lyzr's G2 review count 3× within 60 days by targeting existing customers at milestone moments in the customer journey.\n\n## Target Audience\n- Existing customers at companies with >200 employees\n- Users who have completed at least one agent workflow\n- Accounts that have been live for >30 days\n\n## Channel Mix\n- Email sequences (primary: 60%)\n- In-app prompts at milestone moments (30%)\n- CSM direct outreach for top accounts (10%)\n\n## Milestone Moments\nReach out within 48 hours of: First successful agent run, post-QBR, campaign performance milestone, successful integration go-live.`,
  },
  {
    label: "Image: Hero for AgenticOS landing, 16:9, brand colors",
    form: { type: "image", title: "AgenticOS Landing Page Hero", imagePrompt: "Hero image for AgenticOS landing page, enterprise AI dashboard, brand colors", imageSize: "16:9", brandColors: true },
    workflow: { name: "Image: AgenticOS Hero, 16:9", steps: IMAGE_HERO_WORKFLOW },
    content: "",
  },
];

const BRAND_VOICES = ["Lyzr Authoritative", "Lyzr Technical", "Lyzr Conversational"];
const AUDIENCES    = ["Enterprise CMO", "BFSI IT Decision Maker", "AI/ML Engineer"];
const KB_DOCS      = ["Lyzr Product Overview", "AgenticOS Deep-Dive", "Lyzr Responsible AI Policy", "BFSI Deployment Case Study", "Lyzr vs Moveworks"];

export function NewCreationDialog() {
  const { newDialogOpen, prefilledType, closeNewDialog, createDocument, setActiveDoc } = useCanvasStore();
  const [form, setForm] = useState<FormState>({ ...DEFAULT_FORM, type: prefilledType ?? "blog" });

  useEffect(() => {
    if (newDialogOpen) setForm((f) => ({ ...DEFAULT_FORM, type: prefilledType ?? f.type }));
  }, [newDialogOpen, prefilledType]);

  const update = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleCreate = async () => {
    if (!form.title.trim()) return;
    // Find matching chip workflow or use generic
    const matchingChip = DEMO_CHIPS.find((c) =>
      c.form.type === form.type && (c.form.title === form.title || c.form.topic === form.topic)
    );
    const docId = createDocument({
      type: form.type,
      title: form.title,
      content: matchingChip?.content ?? `# ${form.title}\n\nGenerating content…`,
      status: "draft",
      brandVoice: form.brandVoice,
      audience: form.audience,
      kbDocs: form.kbDocs,
      meta: {},
    });
    setActiveDoc(docId);
    if (matchingChip) {
      void runStubWorkflow(matchingChip.workflow.name, matchingChip.workflow.steps);
    }
  };

  const applyChip = (chip: typeof DEMO_CHIPS[0]) => {
    setForm((f) => ({ ...f, ...chip.form }));
  };

  if (!newDialogOpen) return null;

  const selectedType = TYPE_CONFIG.find((t) => t.id === form.type)!;

  return (
    <AnimatePresence>
      {newDialogOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeNewDialog}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200 }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            style={{
              position: "fixed", top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(700px, 94vw)", maxHeight: "90vh",
              background: CARD, borderRadius: 18, zIndex: 201,
              display: "flex", flexDirection: "column",
              boxShadow: "0 24px 64px rgba(0,0,0,0.25)",
              border: `1px solid ${BORDER}`, overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif" }}>New Creation</p>
              <button onClick={closeNewDialog} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8 }}>
                <X size={16} style={{ color: MUTED }} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
              {/* Type selector */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Content Type</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 8 }}>
                  {TYPE_CONFIG.map(({ id, label, icon: Icon, description }) => {
                    const active = form.type === id;
                    return (
                      <button
                        key={id}
                        onClick={() => update("type", id)}
                        style={{
                          padding: "10px 12px", borderRadius: 10, cursor: "pointer", textAlign: "left",
                          border: `1.5px solid ${active ? PRIMARY : BORDER}`,
                          background: active ? PRIMARY + "10" : PAGE_BG,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                          <Icon size={14} style={{ color: active ? PRIMARY : MUTED }} />
                          <span style={{ fontSize: 12, fontWeight: 700, color: active ? PRIMARY : DARK_TEXT }}>{label}</span>
                        </div>
                        <p style={{ fontSize: 10, color: MUTED, margin: 0, lineHeight: 1.4 }}>{description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Title</label>
                <input
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder={`${selectedType.label} title…`}
                  style={{ width: "100%", marginTop: 6, padding: "8px 12px", borderRadius: 9, background: PAGE_BG, border: `1px solid ${BORDER}`, color: DARK_TEXT, fontSize: 13, outline: "none", boxSizing: "border-box" }}
                />
              </div>

              {/* Type-specific fields */}
              {form.type === "blog" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                  <FormField label="Target Keyword">
                    <input value={form.targetKeyword} onChange={(e) => update("targetKeyword", e.target.value)} placeholder="e.g. AI agents BFSI" style={inputStyle} />
                  </FormField>
                  <FormField label="Target Word Count">
                    <input value={form.wordCount} onChange={(e) => update("wordCount", e.target.value)} type="number" min={300} max={5000} style={inputStyle} />
                  </FormField>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 12, color: DARK_TEXT }}>
                      <input type="checkbox" checked={form.includeImages} onChange={(e) => update("includeImages", e.target.checked)} style={{ accentColor: PRIMARY }} />
                      Include AI-generated images (recommended)
                    </label>
                  </div>
                </div>
              )}

              {form.type === "landing-page" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                  <FormField label="Page Goal">
                    <select value={form.pageGoal} onChange={(e) => update("pageGoal", e.target.value)} style={selectStyle}>
                      <option value="demo-booking">Book a Demo</option>
                      <option value="lead-capture">Lead Capture</option>
                      <option value="signup">Free Signup</option>
                      <option value="content-download">Content Download</option>
                    </select>
                  </FormField>
                  <FormField label="Product / Feature">
                    <input value={form.productFeature} onChange={(e) => update("productFeature", e.target.value)} placeholder="e.g. AgenticOS 2.0" style={inputStyle} />
                  </FormField>
                </div>
              )}

              {form.type === "social" && (
                <div style={{ marginBottom: 14 }}>
                  <FormField label="Topic">
                    <input value={form.topic} onChange={(e) => update("topic", e.target.value)} placeholder="e.g. 5 reasons enterprises choose on-prem AI" style={inputStyle} />
                  </FormField>
                  <div style={{ marginTop: 10 }}>
                    <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Platforms</label>
                    <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                      {["linkedin", "twitter", "instagram", "facebook"].map((p) => (
                        <label key={p} style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontSize: 12, color: DARK_TEXT }}>
                          <input
                            type="checkbox"
                            checked={form.platforms.includes(p)}
                            onChange={(e) => update("platforms", e.target.checked ? [...form.platforms, p] : form.platforms.filter((x) => x !== p))}
                            style={{ accentColor: PRIMARY }}
                          />
                          {p.charAt(0).toUpperCase() + p.slice(1)}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 12, color: DARK_TEXT }}>
                      <input type="checkbox" checked={form.generateImage} onChange={(e) => update("generateImage", e.target.checked)} style={{ accentColor: PRIMARY }} />
                      Generate accompanying image
                    </label>
                  </div>
                </div>
              )}

              {form.type === "email" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
                  <FormField label="Email Type">
                    <select value={form.emailType} onChange={(e) => update("emailType", e.target.value as FormState["emailType"])} style={selectStyle}>
                      <option value="one-off">One-off email</option>
                      <option value="nurture">Nurture sequence</option>
                      <option value="drip">Sequential drip</option>
                    </select>
                  </FormField>
                  {form.emailType !== "one-off" && (
                    <>
                      <FormField label="Number of Emails">
                        <input value={form.emailCount} onChange={(e) => update("emailCount", e.target.value)} type="number" min={2} max={12} style={inputStyle} />
                      </FormField>
                      <FormField label="Days Between Emails">
                        <input value={form.delayDays} onChange={(e) => update("delayDays", e.target.value)} type="number" min={1} max={14} style={inputStyle} />
                      </FormField>
                    </>
                  )}
                </div>
              )}

              {form.type === "playbook" && (
                <div style={{ marginBottom: 14 }}>
                  <FormField label="Playbook Objective">
                    <input value={form.playbookObjective} onChange={(e) => update("playbookObjective", e.target.value)} placeholder="e.g. Launch a new BFSI integration" style={inputStyle} />
                  </FormField>
                </div>
              )}

              {form.type === "image" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Image Prompt</label>
                    <textarea value={form.imagePrompt} onChange={(e) => update("imagePrompt", e.target.value)} placeholder="Describe the image you want…" rows={2} style={{ ...inputStyle, resize: "none", height: "auto", width: "100%" }} />
                  </div>
                  <FormField label="Size">
                    <select value={form.imageSize} onChange={(e) => update("imageSize", e.target.value)} style={selectStyle}>
                      {[["1:1", "1:1 Square (1024×1024)"], ["16:9", "16:9 Hero (1920×1080)"], ["9:16", "9:16 Story (1080×1920)"], ["4:5", "4:5 LinkedIn (1080×1350)"], ["3:2", "3:2 Blog Hero (1500×1000)"]].map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                  </FormField>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 12, color: DARK_TEXT }}>
                      <input type="checkbox" checked={form.brandColors} onChange={(e) => update("brandColors", e.target.checked)} style={{ accentColor: PRIMARY }} />
                      Apply brand colors
                    </label>
                  </div>
                </div>
              )}

              {/* Shared fields: brand voice, audience, KB */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                <FormField label="Brand Voice">
                  <select value={form.brandVoice} onChange={(e) => update("brandVoice", e.target.value)} style={selectStyle}>
                    {BRAND_VOICES.map((v) => <option key={v}>{v}</option>)}
                  </select>
                </FormField>
                <FormField label="Audience">
                  <select value={form.audience} onChange={(e) => update("audience", e.target.value)} style={selectStyle}>
                    {AUDIENCES.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </FormField>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Knowledge Base Documents</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {KB_DOCS.map((kb) => (
                    <label key={kb} style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={form.kbDocs.includes(kb)}
                        onChange={(e) => update("kbDocs", e.target.checked ? [...form.kbDocs, kb] : form.kbDocs.filter((k) => k !== kb))}
                        style={{ accentColor: PRIMARY }}
                      />
                      <span style={{ fontSize: 11.5, color: DARK_TEXT, background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 6, padding: "2px 8px" }}>{kb}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Demo Scenarios chips */}
              <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  <Sparkles size={13} style={{ color: PRIMARY }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Demo Scenarios</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {DEMO_CHIPS.map((chip) => (
                    <motion.button
                      key={chip.label}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => applyChip(chip)}
                      style={{
                        padding: "6px 14px", borderRadius: 999, fontSize: 11.5, fontWeight: 600,
                        border: `1px solid ${BORDER}`, background: CARD, color: PRIMARY, cursor: "pointer",
                        display: "flex", alignItems: "center", gap: 5,
                      }}
                    >
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: PRIMARY, display: "inline-block" }} />
                      {chip.label}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding: "14px 20px", borderTop: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={closeNewDialog} style={{ padding: "8px 20px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!form.title.trim()}
                style={{
                  padding: "8px 24px", borderRadius: 8, border: "none",
                  background: form.title.trim() ? PRIMARY : MUTED,
                  color: "#fff", fontSize: 13, fontWeight: 600,
                  cursor: form.title.trim() ? "pointer" : "default",
                  display: "flex", alignItems: "center", gap: 6,
                }}
              >
                <Sparkles size={13} /> Create
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "7px 10px", borderRadius: 8,
  background: PAGE_BG, border: `1px solid ${BORDER}`,
  color: DARK_TEXT, fontSize: 12.5, outline: "none", boxSizing: "border-box",
};

const selectStyle: React.CSSProperties = {
  width: "100%", padding: "7px 10px", borderRadius: 8,
  background: PAGE_BG, border: `1px solid ${BORDER}`,
  color: DARK_TEXT, fontSize: 12.5, outline: "none",
};

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ fontSize: 10.5, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
      <div style={{ marginTop: 5 }}>{children}</div>
    </div>
  );
}
