import { create } from "zustand";

export type Platform =
  | "g2" | "capterra" | "linkedin" | "twitter" | "reddit"
  | "booking" | "trustpilot" | "glassdoor" | "producthunt";
export type Sentiment = "positive" | "neutral" | "negative" | "crisis";
export type AlertSeverity = "low" | "medium" | "high" | "critical";

export interface MonitoredBrand {
  id: string;
  name: string;
  domain: string;
  platforms: Platform[];
  crisisWords: string[];
  alertThresholds: { negativeSpike: number; sentimentDrop: number };
}

export interface BrandMention {
  id: string;
  brandId: string;
  platform: Platform;
  content: string;
  sentiment: Sentiment;
  isCrisis: boolean;
  crisisWord?: string;
  timestamp: string;
  author: string;
  url?: string;
  responded: boolean;
  rating?: number;
  draftResponse?: string;
}

export interface BrandAlert {
  id: string;
  brandId: string;
  severity: AlertSeverity;
  headline: string;
  detail: string;
  platform: Platform;
  timestamp: string;
  isNew: boolean;
  resolved: boolean;
  responseContent?: string;
  mentionId?: string;
}

const h = (hrs: number) =>
  new Date(Date.now() - hrs * 3_600_000).toISOString();

export const DEFAULT_BRAND: MonitoredBrand = {
  id: "lyzr-ai",
  name: "Lyzr AI",
  domain: "lyzr.ai",
  platforms: ["g2", "capterra", "linkedin", "twitter", "reddit"],
  crisisWords: ["refund", "scam", "fraud", "lawsuit", "breach", "cockroach"],
  alertThresholds: { negativeSpike: 20, sentimentDrop: 10 },
};

export const SEED_MENTIONS: BrandMention[] = [
  {
    id: "m1", brandId: "lyzr-ai", platform: "g2", sentiment: "positive",
    isCrisis: false, timestamp: h(2.1), author: "Alex M.",
    content: "Best agentic AI platform we've used. Saves 12h/week on campaign management. The multi-agent orchestration is genuinely impressive.",
    responded: true, rating: 5,
  },
  {
    id: "m2", brandId: "lyzr-ai", platform: "g2", sentiment: "crisis",
    isCrisis: true, crisisWord: "refund",
    timestamp: h(1.2), author: "TechOps_Joel",
    content: "Lyzr AI onboarding took 3 weeks longer than promised. Support was slow. Demanded a refund for the first month. Not what was sold to us.",
    responded: false, rating: 2,
  },
  {
    id: "m3", brandId: "lyzr-ai", platform: "g2", sentiment: "positive",
    isCrisis: false, timestamp: h(5.8), author: "Sarah K.",
    content: "Excellent ROI tracking and campaign attribution. Our BFSI team loves it.",
    responded: true, rating: 5,
  },
  {
    id: "m4", brandId: "lyzr-ai", platform: "capterra", sentiment: "neutral",
    isCrisis: false, timestamp: h(8.4), author: "Maria P.",
    content: "Steep learning curve but powerful once configured. Would appreciate more video tutorials.",
    responded: false, rating: 4,
  },
  {
    id: "m5", brandId: "lyzr-ai", platform: "linkedin", sentiment: "positive",
    isCrisis: false, timestamp: h(0.5), author: "James Liu",
    content: "Just deployed Lyzr AI for our enterprise marketing ops. 40% reduction in manual content tasks in week 1. Impressed.",
    responded: false,
  },
  {
    id: "m6", brandId: "lyzr-ai", platform: "linkedin", sentiment: "negative",
    isCrisis: false, timestamp: h(3.7), author: "enterprise_cmo_hub",
    content: "Anyone else finding Lyzr's API documentation outdated? Spent 2 days on an integration that should have taken 2 hours.",
    responded: false,
  },
  {
    id: "m7", brandId: "lyzr-ai", platform: "twitter", sentiment: "positive",
    isCrisis: false, timestamp: h(1.8), author: "@AIPractitioner",
    content: "Hot take: @lyzr_ai is the most underrated AI platform in enterprise marketing. The gap between it and everything else is growing.",
    responded: false,
  },
  {
    id: "m8", brandId: "lyzr-ai", platform: "twitter", sentiment: "neutral",
    isCrisis: false, timestamp: h(4.2), author: "@MarTechWeekly",
    content: "Comparing @lyzr_ai vs Jasper vs Writer for enterprise content ops. Full comparison thread coming Friday.",
    responded: false,
  },
  {
    id: "m9", brandId: "lyzr-ai", platform: "reddit", sentiment: "positive",
    isCrisis: false, timestamp: h(6.5), author: "u/EnterpriseAI_2026",
    content: "Switched from Writer.com to Lyzr AI last quarter. The multi-agent workflows are in a different league. Worth the price jump.",
    responded: false,
  },
  {
    id: "m10", brandId: "lyzr-ai", platform: "capterra", sentiment: "negative",
    isCrisis: false, timestamp: h(12.3), author: "CTO_NorthernFinance",
    content: "Lyzr AI has great features but the onboarding process is too slow. 3 weeks to go live is unacceptable in 2026.",
    responded: false, rating: 2,
  },
];

export const SEED_ALERTS: BrandAlert[] = [
  {
    id: "a1", brandId: "lyzr-ai", severity: "critical",
    headline: "Crisis word 'refund' detected in 2-star G2 review",
    detail: "User TechOps_Joel posted a 2-star review mentioning 'refund' and slow support. Review has 47 helpfulness votes — high visibility. Immediate response recommended within 2 hours.",
    platform: "g2", timestamp: h(1.2), isNew: true, resolved: false, mentionId: "m2",
  },
  {
    id: "a2", brandId: "lyzr-ai", severity: "high",
    headline: "Negative sentiment spike — onboarding theme forming",
    detail: "3 reviews in the last 48h mention slow onboarding on Capterra. Cluster forming. Response window: 72h before algorithm surfaces cluster to prospective buyers.",
    platform: "capterra", timestamp: h(8.4), isNew: true, resolved: false,
  },
  {
    id: "a3", brandId: "lyzr-ai", severity: "medium",
    headline: "API documentation complaints trending on LinkedIn",
    detail: "Multiple posts mentioning outdated API docs. Developer sentiment declining. Consider pinned update post + docs announcement.",
    platform: "linkedin", timestamp: h(3.7), isNew: false, resolved: false,
  },
];

export function generateCrisisMentions(): BrandMention[] {
  const now = new Date().toISOString();
  return [
    {
      id: `cm_${Date.now()}_1`, brandId: "lyzr-ai", platform: "g2",
      sentiment: "crisis", isCrisis: true, crisisWord: "refund",
      timestamp: now, author: "DisgruntledCMO_2026",
      content: "Lyzr AI promised 48h onboarding. We went live 3 weeks late. Missed our campaign window. Already requested a refund. Buyer beware.",
      responded: false, rating: 1,
    },
  ];
}

export function generateResortCrisisMention(): BrandMention {
  return {
    id: `rm_${Date.now()}`, brandId: "beach-resort", platform: "booking",
    sentiment: "crisis", isCrisis: true, crisisWord: "cockroach",
    timestamp: new Date().toISOString(), author: "TravellerMike92",
    content: "Beach Paradise Resort — found a cockroach in the bathroom on night 2. Room service ignored our call for 4 hours. Demanded a refund at checkout. Will never return.",
    responded: false, rating: 1,
  };
}

interface BrandReputationStore {
  brands: MonitoredBrand[];
  mentions: BrandMention[];
  alerts: BrandAlert[];
  lastCheckAt: string;
  isMonitoring: boolean;
  slackToast: { message: string; severity: AlertSeverity } | null;
  openAlertId: string | null;
  addCrisisWordModalOpen: boolean;
  addMentions: (m: BrandMention[]) => void;
  addAlert: (a: BrandAlert) => void;
  resolveAlert: (id: string) => void;
  setDraftResponse: (mentionId: string, content: string) => void;
  markResponseSent: (mentionId: string) => void;
  setOpenAlertId: (id: string | null) => void;
  addCrisisWord: (word: string) => void;
  removeCrisisWord: (word: string) => void;
  setAddCrisisWordModalOpen: (open: boolean) => void;
  setIsMonitoring: (v: boolean) => void;
  markCheckComplete: () => void;
  showSlackToast: (message: string, severity: AlertSeverity) => void;
  dismissSlackToast: () => void;
}

export const useBrandReputationStore = create<BrandReputationStore>((set) => ({
  brands: [DEFAULT_BRAND],
  mentions: SEED_MENTIONS,
  alerts: SEED_ALERTS,
  lastCheckAt: h(0.2),
  isMonitoring: true,
  slackToast: null,
  openAlertId: null,
  addCrisisWordModalOpen: false,

  addMentions: (m) => set((s) => ({ mentions: [...m, ...s.mentions] })),
  addAlert: (a) => set((s) => ({ alerts: [a, ...s.alerts] })),
  resolveAlert: (id) =>
    set((s) => ({ alerts: s.alerts.map((a) => a.id === id ? { ...a, resolved: true, isNew: false } : a) })),
  setDraftResponse: (mentionId, content) =>
    set((s) => ({ mentions: s.mentions.map((m) => m.id === mentionId ? { ...m, draftResponse: content } : m) })),
  markResponseSent: (mentionId) =>
    set((s) => ({ mentions: s.mentions.map((m) => m.id === mentionId ? { ...m, responded: true } : m) })),
  setOpenAlertId: (id) => set({ openAlertId: id }),
  addCrisisWord: (word) =>
    set((s) => ({
      brands: s.brands.map((b) =>
        b.id === "lyzr-ai" ? { ...b, crisisWords: [...b.crisisWords, word.toLowerCase().trim()] } : b
      ),
    })),
  removeCrisisWord: (word) =>
    set((s) => ({
      brands: s.brands.map((b) =>
        b.id === "lyzr-ai" ? { ...b, crisisWords: b.crisisWords.filter((w) => w !== word) } : b
      ),
    })),
  setAddCrisisWordModalOpen: (open) => set({ addCrisisWordModalOpen: open }),
  setIsMonitoring: (v) => set({ isMonitoring: v }),
  markCheckComplete: () => set({ lastCheckAt: new Date().toISOString() }),
  showSlackToast: (message, severity) => set({ slackToast: { message, severity } }),
  dismissSlackToast: () => set({ slackToast: null }),
}));
