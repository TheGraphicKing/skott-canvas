"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useNurtureStore, NURTURE_STEPS, NurtureStepKey } from "@/lib/nurture-store";
import { useCampaignStore } from "@/lib/campaign-store";
import { useEventStore, EVENT_WORKFLOW_STEPS, EventWorkflowStep, EventWorkflow } from "@/lib/event-store";

// ─── Design tokens ─────────────────────────────────────────────────────────────
const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const DARK      = "#3a1f0e";

// ─── Nurture Workflow Bar ──────────────────────────────────────────────────────
export function NurtureProgressBar({
  currentStep,
  workflowId,
}: {
  currentStep: NurtureStepKey;
  workflowId?: string | null; // when passed, overrides the active workflow lookup
}) {
  const { workflows, activeWorkflowId, loadFromDB, hydrated } = useNurtureStore();

  useEffect(() => {
    if (!hydrated) loadFromDB();
  }, [hydrated, loadFromDB]);

  const resolvedId = workflowId ?? activeWorkflowId;
  const workflow =
    workflows.find(w => w.id === resolvedId) ??
    workflows[0] ??
    null;

  if (!workflow) return null;

  const currentIdx = NURTURE_STEPS.findIndex(s => s.key === currentStep);
  const nextStep = NURTURE_STEPS[currentIdx + 1] ?? null;

  return (
    <div style={{
      background: CARD,
      border: `1px solid ${BORDER}`,
      borderRadius: 14,
      padding: "12px 20px",
      display: "flex",
      alignItems: "center",
      gap: 16,
      marginBottom: 24,
      flexWrap: "wrap",
    }}>
      {/* Workflow name chip */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: workflow.status === "active" ? GREEN : PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK }}>{workflow.segment.name}</span>
        <span style={{ fontSize: 10, color: MUTED }}>·</span>
        <span style={{ fontSize: 10, color: MUTED }}>{workflow.completedSteps.length}/{NURTURE_STEPS.length} steps done</span>
      </div>

      <ChevronRight size={12} style={{ color: MUTED, flexShrink: 0 }} />

      {/* Step breadcrumbs */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, flexWrap: "wrap" }}>
        {NURTURE_STEPS.map((step, i) => {
          const done = workflow.completedSteps.includes(step.key);
          const isCurrent = step.key === currentStep;
          return (
            <span key={step.key} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {i > 0 && <ChevronRight size={10} style={{ color: MUTED }} />}
              <Link href={step.href} style={{
                padding: "4px 10px",
                borderRadius: 20,
                fontSize: 11,
                fontWeight: isCurrent ? 700 : 600,
                textDecoration: "none",
                transition: "all 0.15s",
                background: done ? `${GREEN}15` : isCurrent ? `${PRIMARY}12` : PAGE_BG,
                color: done ? GREEN : isCurrent ? PRIMARY : MUTED,
                border: `1px solid ${done ? `${GREEN}30` : isCurrent ? `${PRIMARY}25` : BORDER}`,
                cursor: "pointer",
              }}>
                {done ? "✓ " : isCurrent ? "● " : ""}{step.label}
              </Link>
            </span>
          );
        })}
      </div>

      {/* Next step CTA */}
      {nextStep && (
        <Link href={nextStep.href} style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "8px 16px",
          borderRadius: 10,
          background: PRIMARY,
          color: "#fff",
          fontSize: 12,
          fontWeight: 700,
          textDecoration: "none",
          flexShrink: 0,
          boxShadow: `0 3px 10px ${PRIMARY}35`,
          whiteSpace: "nowrap",
        }}>
          Next: {nextStep.label} <ArrowRight size={12} />
        </Link>
      )}
      {!nextStep && workflow.completedSteps.length === NURTURE_STEPS.length && (
        <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, padding: "8px 14px", borderRadius: 10, background: `${GREEN}12`, border: `1px solid ${GREEN}30`, flexShrink: 0 }}>
          ✓ Workflow Complete
        </span>
      )}
    </div>
  );
}

// ─── Campaign Workflow Bar ─────────────────────────────────────────────────────
const CAMPAIGN_STEPS: { key: string; label: string; href: string }[] = [
  { key: "brief",      label: "Campaign Brief",  href: "/campaign-planning" },
  { key: "content",    label: "Content",         href: "/content-studio"    },
  { key: "creatives",  label: "Creatives",       href: "/creative-hub"      },
  { key: "email",      label: "Email & CRM",     href: "/email-crm"         },
  { key: "social",     label: "Social",          href: "/social"            },
  { key: "paid-media", label: "Paid Media",      href: "/paid-media"        },
];

export function CampaignProgressBar({ currentStep }: { currentStep: string }) {
  const { campaigns, activeCampaignId, loadFromDB, hydrated } = useCampaignStore();

  useEffect(() => {
    if (!hydrated) loadFromDB();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const campaign =
    campaigns.find((c: { id: string }) => c.id === activeCampaignId) ??
    campaigns[0] ??
    null;

  if (!campaign) return null;

  const currentIdx = CAMPAIGN_STEPS.findIndex(s => s.key === currentStep);
  const nextStep = CAMPAIGN_STEPS[currentIdx + 1] ?? null;

  return (
    <div style={{
      background: CARD,
      border: `1px solid ${BORDER}`,
      borderRadius: 14,
      padding: "12px 20px",
      display: "flex",
      alignItems: "center",
      gap: 16,
      marginBottom: 24,
      flexWrap: "wrap",
    }}>
      {/* Campaign name chip */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: campaign.status === "active" || campaign.status === "launched" ? GREEN : PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK }}>{campaign.brief.name}</span>
        <span style={{ fontSize: 10, color: MUTED }}>·</span>
        <span style={{ fontSize: 10, color: MUTED }}>{campaign.completedSteps.length}/{CAMPAIGN_STEPS.length} steps done</span>
      </div>

      <ChevronRight size={12} style={{ color: MUTED, flexShrink: 0 }} />

      {/* Step breadcrumbs */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, flexWrap: "wrap" }}>
        {CAMPAIGN_STEPS.map((step, i) => {
          const done = campaign.completedSteps.includes(step.key as never);
          const isCurrent = step.key === currentStep;
          return (
            <span key={step.key} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {i > 0 && <ChevronRight size={10} style={{ color: MUTED }} />}
              <Link href={step.href} style={{
                padding: "4px 10px",
                borderRadius: 20,
                fontSize: 11,
                fontWeight: isCurrent ? 700 : 600,
                textDecoration: "none",
                transition: "all 0.15s",
                background: done ? `${GREEN}15` : isCurrent ? `${PRIMARY}12` : PAGE_BG,
                color: done ? GREEN : isCurrent ? PRIMARY : MUTED,
                border: `1px solid ${done ? `${GREEN}30` : isCurrent ? `${PRIMARY}25` : BORDER}`,
              }}>
                {done ? "✓ " : isCurrent ? "● " : ""}{step.label}
              </Link>
            </span>
          );
        })}
      </div>

      {/* Next step CTA */}
      {nextStep && (
        <Link href={nextStep.href} style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "8px 16px",
          borderRadius: 10,
          background: PRIMARY,
          color: "#fff",
          fontSize: 12,
          fontWeight: 700,
          textDecoration: "none",
          flexShrink: 0,
          boxShadow: `0 3px 10px ${PRIMARY}35`,
          whiteSpace: "nowrap",
        }}>
          Next: {nextStep.label} <ArrowRight size={12} />
        </Link>
      )}
      {!nextStep && campaign.completedSteps.length === CAMPAIGN_STEPS.length && (
        <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, padding: "8px 14px", borderRadius: 10, background: `${GREEN}12`, border: `1px solid ${GREEN}30`, flexShrink: 0 }}>
          ✓ Campaign Complete
        </span>
      )}
    </div>
  );
}

// ─── Event Workflow Bar ────────────────────────────────────────────────────────
// EventWorkflow imported above for type reference
void (null as unknown as EventWorkflow);

export function EventProgressBar({
  currentStep,
  eventId,
}: {
  currentStep: EventWorkflowStep;
  eventId?: string | null;
}) {
  const { workflows, activeWorkflowId } = useEventStore();

  // Only render if eventId is explicitly provided OR activeWorkflowId is set
  const resolvedId = eventId !== undefined ? eventId : activeWorkflowId;
  if (!resolvedId) return null;

  const workflow = workflows.find(w => w.id === resolvedId) ?? null;
  if (!workflow) return null;

  const currentIdx = EVENT_WORKFLOW_STEPS.findIndex(s => s.key === currentStep);
  const nextStep = EVENT_WORKFLOW_STEPS[currentIdx + 1] ?? null;

  return (
    <div style={{
      background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14,
      padding: "12px 20px", display: "flex", alignItems: "center", gap: 16,
      marginBottom: 24, flexWrap: "wrap",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: workflow.status === "active" ? GREEN : PRIMARY }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: DARK }}>{workflow.name}</span>
        <span style={{ fontSize: 10, color: MUTED }}>·</span>
        <span style={{ fontSize: 10, color: MUTED }}>{workflow.completedSteps.length}/{EVENT_WORKFLOW_STEPS.length} steps done</span>
      </div>
      <ChevronRight size={12} style={{ color: MUTED, flexShrink: 0 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, flexWrap: "wrap" }}>
        {EVENT_WORKFLOW_STEPS.map((step, i) => {
          const done = workflow.completedSteps.includes(step.key);
          const isCurrent = step.key === currentStep;
          return (
            <span key={step.key} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {i > 0 && <ChevronRight size={10} style={{ color: MUTED }} />}
              <Link href={step.href} style={{
                padding: "4px 10px", borderRadius: 20, fontSize: 11,
                fontWeight: isCurrent ? 700 : 600, textDecoration: "none",
                background: done ? `${GREEN}15` : isCurrent ? `${PRIMARY}12` : PAGE_BG,
                color: done ? GREEN : isCurrent ? PRIMARY : MUTED,
                border: `1px solid ${done ? `${GREEN}30` : isCurrent ? `${PRIMARY}25` : BORDER}`,
              }}>
                {done ? "✓ " : isCurrent ? "● " : ""}{step.label}
              </Link>
            </span>
          );
        })}
      </div>
      {nextStep && (
        <Link href={nextStep.href} style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "8px 16px", borderRadius: 10, background: PRIMARY,
          color: "#fff", fontSize: 12, fontWeight: 700, textDecoration: "none",
          flexShrink: 0, boxShadow: `0 3px 10px ${PRIMARY}35`, whiteSpace: "nowrap",
        }}>
          Next: {nextStep.label} <ArrowRight size={12} />
        </Link>
      )}
      {!nextStep && workflow.completedSteps.length === EVENT_WORKFLOW_STEPS.length && (
        <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, padding: "8px 14px", borderRadius: 10, background: `${GREEN}12`, border: `1px solid ${GREEN}30`, flexShrink: 0 }}>
          ✓ Workflow Complete
        </span>
      )}
    </div>
  );
}
