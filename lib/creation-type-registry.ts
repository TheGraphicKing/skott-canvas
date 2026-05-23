import type { CreationType } from "@/lib/canvas-store";

export interface CreationTypeDefinition {
  id: CreationType;
  label: string;
  shortLabel: string;
  description: string;
  defaultBrandVoice: string;
  defaultAudience: string;
  defaultLength: "short" | "medium" | "long";
  toneOptions: string[];
  keyMessagePlaceholder: string;
  contextPlaceholder: string;
}

export const creationTypeRegistry: Record<CreationType, CreationTypeDefinition> = {
  blog: {
    id: "blog",
    label: "Blog Post",
    shortLabel: "Blog",
    description: "Long-form SEO content and thought leadership",
    defaultBrandVoice: "Lyzr Authoritative",
    defaultAudience: "Enterprise CMO",
    defaultLength: "long",
    toneOptions: ["Authoritative", "Educational", "Thought-leadership", "Data-driven", "Conversational"],
    keyMessagePlaceholder: "What's the core argument or insight? (e.g. 'AI agents reduce compliance overhead by 67%')",
    contextPlaceholder: "Target keyword, competitors to reference, case studies, sections to avoid…",
  },
  "landing-page": {
    id: "landing-page",
    label: "Landing Page",
    shortLabel: "Landing",
    description: "Conversion-optimized campaign and product pages",
    defaultBrandVoice: "Lyzr Authoritative",
    defaultAudience: "Enterprise CMO",
    defaultLength: "medium",
    toneOptions: ["Conversion-focused", "Bold", "Trust-building", "Urgency-driven", "Minimalist"],
    keyMessagePlaceholder: "What's the primary conversion goal and value prop? (e.g. 'Book a demo for BFSI compliance')",
    contextPlaceholder: "Campaign name, target persona, key differentiators, CTAs, existing headline variants…",
  },
  social: {
    id: "social",
    label: "Social Post",
    shortLabel: "Social",
    description: "LinkedIn, X, Instagram, and Facebook content",
    defaultBrandVoice: "Lyzr Conversational",
    defaultAudience: "AI/ML Engineer",
    defaultLength: "short",
    toneOptions: ["Engaging", "Provocative", "Educational", "Story-driven", "Listicle"],
    keyMessagePlaceholder: "What's the hook or core message? (e.g. '5 reasons on-prem AI beats cloud')",
    contextPlaceholder: "Platform(s), hashtags, mention accounts, CTA, image description if needed…",
  },
  email: {
    id: "email",
    label: "Email",
    shortLabel: "Email",
    description: "One-off emails and full nurture sequences",
    defaultBrandVoice: "Lyzr Conversational",
    defaultAudience: "BFSI IT Decision Maker",
    defaultLength: "short",
    toneOptions: ["Warm", "Direct", "Value-led", "FOMO", "Follow-up"],
    keyMessagePlaceholder: "What's the email's purpose and desired action? (e.g. 'Re-engage cold leads with a case study')",
    contextPlaceholder: "Sequence position, prior email context, personalization tokens…",
  },
  playbook: {
    id: "playbook",
    label: "Playbook",
    shortLabel: "Playbook",
    description: "GTM playbooks, SOPs, and enablement docs",
    defaultBrandVoice: "Lyzr Technical",
    defaultAudience: "Enterprise CMO",
    defaultLength: "long",
    toneOptions: ["Instructional", "Step-by-step", "Executive summary", "Technical", "Checklist"],
    keyMessagePlaceholder: "What process or strategy does this playbook cover? (e.g. 'BFSI enterprise sales motion')",
    contextPlaceholder: "Target team, personas involved, tools referenced, success metrics…",
  },
  image: {
    id: "image",
    label: "Image",
    shortLabel: "Image",
    description: "AI-generated visuals and ad creatives",
    defaultBrandVoice: "Lyzr Authoritative",
    defaultAudience: "Enterprise CMO",
    defaultLength: "short",
    toneOptions: ["Professional", "Futuristic", "Minimalist", "Bold", "Data-viz"],
    keyMessagePlaceholder: "What should this image convey? (e.g. 'AI agents in a BFSI compliance workflow')",
    contextPlaceholder: "Dimensions, style reference, brand colors, text overlay, file format…",
  },
};

export const CREATION_TYPE_GROUPS: Array<{ label: string; types: CreationType[] }> = [
  { label: "Blog & Long-form", types: ["blog"] },
  { label: "Landing & Web",    types: ["landing-page"] },
  { label: "Social",           types: ["social"] },
  { label: "Email",            types: ["email"] },
  { label: "Playbooks",        types: ["playbook"] },
  { label: "Images",           types: ["image"] },
];

export const BRAND_VOICES = [
  "Lyzr Authoritative",
  "Lyzr Technical",
  "Lyzr Conversational",
  "Lyzr Empathetic",
  "Lyzr Bold",
];

export const AUDIENCES = [
  "Enterprise CMO",
  "BFSI IT Decision Maker",
  "AI/ML Engineer",
  "Startup Founder",
  "Product Manager",
  "Sales Leader",
];

export const KB_DOCS = [
  "Lyzr Product Overview",
  "AgenticOS Deep-Dive",
  "Lyzr Responsible AI Policy",
  "BFSI Deployment Case Study",
  "Lyzr vs Moveworks",
  "Pricing & Packaging Guide",
];
