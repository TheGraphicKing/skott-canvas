import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CampaignObjective =
  | "Lead Generation"
  | "Brand Awareness"
  | "Product Launch"
  | "Event Promotion"
  | "Vertical Expansion"
  | "Customer Retention";

export type CampaignStatus =
  | "draft"
  | "planning"
  | "active"
  | "paused"
  | "complete"
  | "launched";

export interface CampaignBrief {
  name: string;
  objective: CampaignObjective | "";
  targetAudience: string;
  launchDate: string;
  budget: string;
  owner: string;
  keyMessage: string;
  attachments: string[]; // file names
}

export interface CampaignContent {
  // Populated by Content Studio step
  blogDrafts: number;
  emailSequenceLength: number;
  socialPostCount: number;
  landingPageReady: boolean;
  approvedAt?: string;
}

export interface CampaignCreatives {
  // Populated by Creative Hub step
  bannerReady: boolean;
  socialGraphicsCount: number;
  emailHeaderReady: boolean;
  designTicketIds: string[];
  approvedAt?: string;
}

export interface CampaignEmail {
  // Populated by Email & CRM Hub step
  sequenceId: string;
  segmentSize: number;
  fromName: string;
  fromEmail: string;
  scheduleDate: string;
  approvedAt?: string;
}

export interface CampaignSocial {
  // Populated by Social step
  platforms: string[];
  scheduledPosts: number;
  boostBudget: number;
  approvedAt?: string;
}

export interface CampaignPaidMedia {
  // Populated by Paid Media step
  platforms: string[];
  dailyBudget: number;
  targetCPC: number;
  adGroups: number;
  approvedAt?: string;
}

// Cached output from the Content Agent — stored so re-selecting a campaign
// doesn't re-trigger the API call.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type GeneratedCampaignContent = Record<string, any>;

export type GeneratedCampaignSocial = {
  twitter: Record<string, unknown>;
  linkedin: Record<string, unknown>;
  email: Record<string, unknown>;
  youtube: Record<string, unknown>;
  instagram: Record<string, unknown>;
};

export type GeneratedCampaignCreatives = {
  creativeBrief: {
    visualTone: string;
    colorPalette: { name: string; hex: string; usage: string }[];
    typography: { heading: string; body: string; accent: string };
    imageryStyle: string;
    doList: string[];
    dontList: string[];
    moodKeywords: string[];
  };
  banners: {
    leaderboard: { html: string; width: number; height: number; label: string };
    square: { html: string; width: number; height: number; label: string };
    story: { html: string; width: number; height: number; label: string };
    rectangle: { html: string; width: number; height: number; label: string };
  };
  emailHeader: { html: string; subject: string; preheader: string };
  socialGraphics: {
    linkedin: { spec: string; copyOverlay: string; dimensions: string };
    instagram: { spec: string; copyOverlay: string; dimensions: string };
    twitter: { spec: string; copyOverlay: string; dimensions: string };
  };
};

export interface ActiveCampaign {
  id: string;
  status: CampaignStatus;
  progress: number; // 0–100
  createdAt: string;

  // Step data — each page fills its own slice
  brief: CampaignBrief;
  content?: Partial<CampaignContent>;
  creatives?: Partial<CampaignCreatives>;
  email?: Partial<CampaignEmail>;
  social?: Partial<CampaignSocial>;
  paidMedia?: Partial<CampaignPaidMedia>;

  // Cached agent-generated content (Content Studio)
  generatedContent?: GeneratedCampaignContent;

  // Cached agent-generated creatives (Creative Hub)
  generatedCreatives?: GeneratedCampaignCreatives;

  // Cached agent-generated social content (Social tab)
  generatedSocialContent?: GeneratedCampaignSocial;

  // Workflow tracking
  completedSteps: Array<
    "brief" | "content" | "creatives" | "email" | "social" | "paid-media" | "launched"
  >;
  currentStep: "brief" | "content" | "creatives" | "email" | "social" | "paid-media" | "launched";

  // Launch state
  launchStatus?: "draft" | "scheduled" | "live";
  launchTime?: string;     // ISO — when "Post Now" was clicked or when scheduled post was confirmed
  scheduledFor?: string;   // ISO — the user-selected future datetime for a scheduled post
}

// ─── MongoDB sync helpers ─────────────────────────────────────────────────────

async function persistCampaign(campaign: ActiveCampaign) {
  try {
    await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(campaign),
    });
  } catch (e) {
    console.error("Failed to persist campaign:", e);
  }
}

async function syncCampaign(id: string, update: Partial<ActiveCampaign>) {
  try {
    await fetch(`/api/campaigns/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    });
  } catch (e) {
    console.error("Failed to sync campaign:", e);
  }
}

// ─── Store ────────────────────────────────────────────────────────────────────

interface CampaignStore {
  campaigns: ActiveCampaign[];
  activeCampaignId: string | null;
  hydrated: boolean;

  // Actions
  createCampaign: (brief: CampaignBrief) => string;
  loadFromDB: () => Promise<void>;
  updateBrief: (id: string, brief: Partial<CampaignBrief>) => void;
  updateContent: (id: string, data: Partial<CampaignContent>) => void;
  updateCreatives: (id: string, data: Partial<CampaignCreatives>) => void;
  updateEmail: (id: string, data: Partial<CampaignEmail>) => void;
  updateSocial: (id: string, data: Partial<CampaignSocial>) => void;
  updatePaidMedia: (id: string, data: Partial<CampaignPaidMedia>) => void;
  saveGeneratedContent: (id: string, data: GeneratedCampaignContent) => void;
  saveGeneratedCreatives: (id: string, data: GeneratedCampaignCreatives) => void;
  saveGeneratedSocialContent: (id: string, data: GeneratedCampaignSocial) => void;
  completeStep: (
    id: string,
    step: ActiveCampaign["currentStep"]
  ) => void;
  launchCampaign: (id: string) => void;
  setLaunch: (id: string, status: "draft" | "scheduled" | "live", scheduledFor?: string) => void;
  setActiveCampaign: (id: string | null) => void;
  getActiveCampaign: () => ActiveCampaign | null;
}

const STEP_ORDER: ActiveCampaign["currentStep"][] = [
  "brief",
  "content",
  "creatives",
  "email",
  "social",
  "paid-media",
  "launched",
];

const STEP_PROGRESS: Record<string, number> = {
  brief: 14,
  content: 28,
  creatives: 42,
  email: 57,
  social: 71,
  "paid-media": 85,
  launched: 100,
};

export const useCampaignStore = create<CampaignStore>()(
  persist(
    (set, get) => ({
      campaigns: [],
      activeCampaignId: null,
      hydrated: false,

      loadFromDB: async () => {
        try {
          const res = await fetch("/api/campaigns");
          if (!res.ok) return;
          const data: ActiveCampaign[] = await res.json();
          set({ campaigns: data, hydrated: true });
        } catch (e) {
          console.error("loadFromDB failed:", e);
          set({ hydrated: true });
        }
      },

      createCampaign: (brief) => {
        const id = `camp-${Date.now()}`;
        const campaign: ActiveCampaign = {
          id,
          status: "draft",
          progress: STEP_PROGRESS["brief"],
          createdAt: new Date().toISOString(),
          brief,
          completedSteps: [],
          currentStep: "brief",
        };
        set((s) => ({
          campaigns: [campaign, ...s.campaigns],
          activeCampaignId: id,
        }));
        persistCampaign(campaign);
        return id;
      },

      updateBrief: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, brief: { ...c.brief, ...data } } : c
          ),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, { brief: updated.brief });
      },

      updateContent: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, content: { ...c.content, ...data } } : c
          ),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, { content: updated.content });
      },

      updateCreatives: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, creatives: { ...c.creatives, ...data } } : c
          ),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, { creatives: updated.creatives });
      },

      updateEmail: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, email: { ...c.email, ...data } } : c
          ),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, { email: updated.email });
      },

      updateSocial: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, social: { ...c.social, ...data } } : c
          ),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, { social: updated.social });
      },

      updatePaidMedia: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, paidMedia: { ...c.paidMedia, ...data } } : c
          ),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, { paidMedia: updated.paidMedia });
      },

      saveGeneratedContent: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, generatedContent: data } : c
          ),
        }));
        syncCampaign(id, { generatedContent: data });
      },

      saveGeneratedCreatives: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, generatedCreatives: data } : c
          ),
        }));
        syncCampaign(id, { generatedCreatives: data });
      },

      saveGeneratedSocialContent: (id, data) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === id ? { ...c, generatedSocialContent: data } : c
          ),
        }));
        syncCampaign(id, { generatedSocialContent: data });
      },

      completeStep: (id, step) => {
        const idx = STEP_ORDER.indexOf(step);
        const nextStep = STEP_ORDER[idx + 1] ?? "launched";
        set((s) => ({
          campaigns: s.campaigns.map((c) => {
            if (c.id !== id) return c;
            const completedSteps = c.completedSteps.includes(step)
              ? c.completedSteps
              : [...c.completedSteps, step];
            return {
              ...c,
              completedSteps,
              currentStep: nextStep,
              progress: STEP_PROGRESS[nextStep] ?? 100,
              status: nextStep === "launched" ? "active" : "planning",
            };
          }),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, { completedSteps: updated.completedSteps, currentStep: updated.currentStep, progress: updated.progress, status: updated.status });
      },

      launchCampaign: (id) => {
        set((s) => ({
          campaigns: s.campaigns.map((c) => {
            if (c.id !== id) return c;
            const completedSteps = c.completedSteps.includes("launched")
              ? c.completedSteps
              : ([...c.completedSteps, "launched"] as ActiveCampaign["completedSteps"]);
            return { ...c, completedSteps, currentStep: "launched" as const, progress: 100, status: "launched" as const };
          }),
        }));
        const updated = get().campaigns.find((c) => c.id === id);
        if (updated) syncCampaign(id, {
          completedSteps: updated.completedSteps,
          currentStep: "launched",
          progress: 100,
          status: "launched",
        });
      },

      setLaunch: (id, status, scheduledFor) => {
        const now = new Date().toISOString();
        set(s => ({
          campaigns: s.campaigns.map(c => c.id !== id ? c : {
            ...c,
            launchStatus: status,
            launchTime: now,
            scheduledFor: scheduledFor ?? c.scheduledFor,
            status: status === "live" ? "launched" as const : c.status,
          }),
        }));
        const updated = get().campaigns.find(c => c.id === id);
        if (updated) syncCampaign(id, { launchStatus: status, launchTime: now, scheduledFor, status: updated.status });
      },

      setActiveCampaign: (id) => set({ activeCampaignId: id }),

      getActiveCampaign: () => {
        const { campaigns, activeCampaignId } = get();
        return campaigns.find((c) => c.id === activeCampaignId) ?? null;
      },
    }),
    { name: "lyzr-campaign-store" }
  )
);
