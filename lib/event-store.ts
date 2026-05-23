import { create } from "zustand";
import { persist } from "zustand/middleware";

export type EventWorkflowStep = "events" | "content" | "creative" | "email" | "leads" | "sales";

export const EVENT_WORKFLOW_STEPS: { key: EventWorkflowStep; label: string; href: string }[] = [
  { key: "events",   label: "Event Plan",      href: "/events"           },
  { key: "content",  label: "Content Studio",  href: "/content-studio"   },
  { key: "creative", label: "Creative Hub",    href: "/creative-hub"     },
  { key: "email",    label: "Email & CRM",     href: "/email-crm"        },
  { key: "leads",    label: "Lead Ops",        href: "/lead-ops"         },
  { key: "sales",    label: "Sales Handoff",   href: "/sales-enablement" },
];

export interface AIPlan {
  optimalDateTime: string;
  optimalDateReason: string;
  channels: { name: string; reach: string; tactic: string }[];
  contentChecklist: { item: string; priority: string; owner: string }[];
  speakerBrief: string;
  promotionTimeline: { week: string; action: string; channel: string }[];
  registrationPrediction: { expectedRate: number; reasoning: string };
  budget: { breakdown: { category: string; amount: number; pct: number }[]; total: number };
  risks: { risk: string; mitigation: string }[];
  agentInsight: string;
}

export interface EventPromotionContent {
  landingPage: {
    headline: string; subheadline: string; heroCopy: string;
    whyAttend: string[]; speakerHighlight: string; ctaText: string;
    registrationUrgency: string; faqItems: { question: string; answer: string }[];
  };
  emailSequence: { type: string; sendTiming: string; subject: string; preheader: string; body: string; cta: string }[];
  socialSeries: { platform: string; type: string; copy: string; hashtags: string[]; cta?: string; thread?: string[] }[];
  speakerScripts: { format: string; duration: string; script: string }[];
  creativeRequests: { asset: string; dimensions: string; copy: string; priority: string }[];
  agentInsight: string;
}

export interface EventCreativeAsset {
  html: string;
  width: number;
  height: number;
  label: string;
}

export interface EventCreatives {
  landingPage: { html: string; label: string };
  creativeBrief: {
    visualTone: string;
    colorPalette: { name: string; hex: string; usage: string }[];
    moodKeywords: string[];
    typography: { heading: string; body: string; accent: string };
    imageryStyle: string;
    doList: string[];
    dontList: string[];
  };
  eventBanner: EventCreativeAsset;
  socialGraphics: {
    linkedin: EventCreativeAsset;
    twitter: EventCreativeAsset;
    instagramSquare: EventCreativeAsset;
    instagramStory: EventCreativeAsset;
    facebook: EventCreativeAsset;
  };
  emailHeader: EventCreativeAsset & { subject: string; preheader: string };
  speakerSlide: EventCreativeAsset;
}

export interface EventWorkflow {
  id: string;
  name: string;
  type: string;
  date: string;
  budget: string;
  audience: string;
  attendees: string;
  status: "planning" | "confirmed" | "active" | "done";
  createdAt: string;
  updatedAt: string;
  completedSteps: EventWorkflowStep[];
  currentStep: EventWorkflowStep;
  launchStatus?: "draft" | "scheduled" | "live";
  launchTime?: string;
  scheduledFor?: string;
  aiPlan?: AIPlan;
  promotionContent?: EventPromotionContent;
  eventCreatives?: EventCreatives;
}

async function syncEventWorkflow(id: string, update: Partial<EventWorkflow>) {
  try {
    await fetch(`/api/event-workflows/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    });
  } catch (e) {
    console.error("Failed to sync event workflow:", e);
  }
}

interface EventStore {
  workflows: EventWorkflow[];
  activeWorkflowId: string | null;
  modalWorkflowId: string | null;
  hydrated: boolean;
  loadFromDB: () => Promise<void>;
  addWorkflow: (data: Omit<EventWorkflow, "id" | "createdAt" | "updatedAt" | "completedSteps" | "currentStep">) => Promise<string>;
  updateAIPlan: (id: string, plan: AIPlan) => void;
  updatePromotionContent: (id: string, content: EventPromotionContent) => void;
  saveEventCreatives: (id: string, creatives: EventCreatives) => void;
  completeStep: (id: string, step: EventWorkflowStep) => void;
  setActiveWorkflow: (id: string) => void;
  setLaunch: (id: string, status: "draft" | "scheduled" | "live", scheduledFor?: string) => void;
  openModal: (id: string) => void;
  openNewEventModal: () => void;
  closeModal: () => void;
}

export const useEventStore = create<EventStore>()(
  persist(
    (set, get) => ({
      workflows: [],
      activeWorkflowId: null,
      modalWorkflowId: null,
      hydrated: false,

      loadFromDB: async () => {
        try {
          const res = await fetch("/api/event-workflows");
          if (!res.ok) return;
          const data: EventWorkflow[] = await res.json();
          set({ workflows: data, hydrated: true });
        } catch (e) {
          console.error("loadFromDB (events) failed:", e);
          set({ hydrated: true });
        }
      },

      addWorkflow: async (data) => {
        const id = `event-${Date.now()}`;
        const now = new Date().toISOString();
        const wf: EventWorkflow = {
          ...data,
          id,
          createdAt: now,
          updatedAt: now,
          completedSteps: ["events"],
          currentStep: "content",
        };
        set(s => ({ workflows: [wf, ...s.workflows], activeWorkflowId: id }));
        try {
          await fetch("/api/event-workflows", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(wf),
          });
        } catch (e) {
          console.error("Failed to persist event workflow:", e);
        }
        return id;
      },

      updatePromotionContent: (id, content) => {
        set(s => ({
          workflows: s.workflows.map(w =>
            w.id === id ? { ...w, promotionContent: content, updatedAt: new Date().toISOString() } : w
          ),
        }));
        syncEventWorkflow(id, { promotionContent: content });
      },

      saveEventCreatives: (id, creatives) => {
        set(s => ({
          workflows: s.workflows.map(w =>
            w.id === id ? { ...w, eventCreatives: creatives, updatedAt: new Date().toISOString() } : w
          ),
        }));
        syncEventWorkflow(id, { eventCreatives: creatives });
      },

      updateAIPlan: (id, plan) => {
        set(s => ({
          workflows: s.workflows.map(w =>
            w.id === id ? { ...w, aiPlan: plan, updatedAt: new Date().toISOString() } : w
          ),
        }));
        syncEventWorkflow(id, { aiPlan: plan });
      },

      completeStep: (id, step) => {
        const stepOrder: EventWorkflowStep[] = ["events","content","creative","email","leads","sales"];
        const idx = stepOrder.indexOf(step);
        const nextStep = stepOrder[idx + 1] ?? "sales";
        set(s => ({
          workflows: s.workflows.map(w => {
            if (w.id !== id) return w;
            const completedSteps = w.completedSteps.includes(step) ? w.completedSteps : [...w.completedSteps, step];
            return { ...w, completedSteps, currentStep: nextStep, updatedAt: new Date().toISOString() };
          }),
        }));
        const updated = get().workflows.find(w => w.id === id);
        if (updated) syncEventWorkflow(id, { completedSteps: updated.completedSteps, currentStep: updated.currentStep });
      },

      setActiveWorkflow: (id) => set({ activeWorkflowId: id }),
      setLaunch: (id, status, scheduledFor) => {
        const now = new Date().toISOString();
        set(s => ({
          workflows: s.workflows.map(w => w.id !== id ? w : {
            ...w,
            launchStatus: status,
            launchTime: now,
            scheduledFor: scheduledFor ?? w.scheduledFor,
            status: status === "live" ? "active" as const : w.status,
            updatedAt: now,
          }),
        }));
        const updated = get().workflows.find(w => w.id === id);
        if (updated) syncEventWorkflow(id, { launchStatus: status, launchTime: now, scheduledFor, status: updated.status });
      },
      openModal: (id) => set({ modalWorkflowId: id, activeWorkflowId: id }),
      openNewEventModal: () => set({ modalWorkflowId: "__new__" }),
      closeModal: () => set({ modalWorkflowId: null }),
    }),
    {
      name: "lyzr-event-store",
      partialize: (s) => ({ workflows: s.workflows, activeWorkflowId: s.activeWorkflowId }),
      onRehydrateStorage: () => (state) => { if (state) state.hydrated = true; },
    }
  )
);
