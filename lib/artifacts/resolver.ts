"use client";

import { useArtifactStore } from "./store";
import { buildSeoDeliverableContent } from "./seo-content-builders";
import { kindFromExt, type Artifact, type ArtifactKind } from "./types";
import { useAgentRunsStore } from "../agent-runs-store";
import { useCanvasStore } from "../canvas-store";
import { useSeoWorkspaceStore } from "../seo-live-workspace-store";
import { CHOREOGRAPHY_SCRIPTS } from "../seo-choreographer-script";

// ─── Adapter resolver ────────────────────────────────────────────────────────
// Composite artifact IDs (used until producers are migrated to write directly
// to the artifact store):
//   seo:{runId}:{deliverableId}   → SEO workflow deliverable
//   canvas:{docId}                → Canvas document
//   raw artifact ID               → in-memory artifact store
//
// Returns null if nothing resolves; the route renders MissingArtifactView.

export function resolveArtifact(artifactId: string): Artifact | null {
  // 1. Direct hit on the artifact store.
  const direct = useArtifactStore.getState().get(artifactId);
  if (direct) return direct;

  // 2. SEO deliverables (live + completed).
  if (artifactId.startsWith("seo:")) {
    return resolveSeoDeliverable(artifactId);
  }

  // 3. Canvas documents.
  if (artifactId.startsWith("canvas:")) {
    return resolveCanvasDocument(artifactId);
  }

  return null;
}

// ─── SEO deliverable adapter ──────────────────────────────────────────────────
function resolveSeoDeliverable(artifactId: string): Artifact | null {
  const parts = artifactId.split(":");
  if (parts.length < 3) return null;
  const [, runId, ...deliverableTail] = parts;
  const deliverableId = deliverableTail.join(":");

  // Live in-flight run first (so viewers reflect generating state).
  const workspaceState = useSeoWorkspaceStore.getState();
  const liveRun = workspaceState.runs[runId];
  if (liveRun) {
    const deliverable = liveRun.script.deliverables.find((d) => d.id === deliverableId);
    if (!deliverable) return null;
    const liveState = liveRun.deliverableStates[deliverableId] ?? { status: "pending", pct: 0 };
    const kind = kindFromExt(deliverable.ext);
    const content = liveState.status === "ready"
      ? buildContentForExt(buildSeoDeliverableContent(liveRun.script.scriptId, deliverable.contentFn), kind)
      : undefined;

    return {
      id: artifactId,
      workspaceId: "lyzr-demo",
      workflowRunId: runId,
      workflowType: `seo-${liveRun.script.scriptId}`,
      artifactKind: kind,
      title: deliverable.name,
      description: `${liveRun.script.recipeName} — ${liveRun.script.targetUrl}`,
      state: liveState.status === "ready" ? "ready" : liveState.status === "drafting" ? "generating" : "pending",
      generationProgress: liveState.pct,
      createdAt: new Date(liveRun.startedAtIso).getTime(),
      updatedAt: Date.now(),
      completedAt: liveState.status === "ready" ? Date.now() : undefined,
      content,
      meta: {
        sourceWorkflowScript: liveRun.script.scriptId,
        targetUrl: liveRun.script.targetUrl,
        targetKeyword: liveRun.script.targetKeyword,
        relatedArtifactIds: liveRun.script.deliverables
          .filter((d) => d.id !== deliverableId)
          .map((d) => `seo:${runId}:${d.id}`),
      },
    };
  }

  // Completed runs in the agent-runs store.
  const completedRun = useAgentRunsStore.getState().getRun(runId);
  if (completedRun && completedRun.source === "seo-workspace" && completedRun.seoScriptId) {
    const script = CHOREOGRAPHY_SCRIPTS[completedRun.seoScriptId];
    if (!script) return null;
    const deliverable = script.deliverables.find((d) => d.id === deliverableId);
    if (!deliverable) return null;
    const kind = kindFromExt(deliverable.ext);
    const content = buildContentForExt(
      buildSeoDeliverableContent(script.scriptId, deliverable.contentFn),
      kind,
    );

    return {
      id: artifactId,
      workspaceId: "lyzr-demo",
      workflowRunId: runId,
      workflowType: `seo-${script.scriptId}`,
      artifactKind: kind,
      title: deliverable.name,
      description: `${script.recipeName} — ${script.targetUrl}`,
      state: "ready",
      createdAt: Date.now() - (completedRun.durationMs ?? 0),
      updatedAt: Date.now(),
      completedAt: Date.now(),
      content,
      meta: {
        sourceWorkflowScript: script.scriptId,
        targetUrl: script.targetUrl,
        targetKeyword: script.targetKeyword,
        beforeScore: completedRun.seoBeforeScore,
        afterScore: completedRun.seoAfterScore,
        relatedArtifactIds: script.deliverables
          .filter((d) => d.id !== deliverableId)
          .map((d) => `seo:${runId}:${d.id}`),
      },
    };
  }

  return null;
}

// ─── Canvas document adapter ──────────────────────────────────────────────────
function resolveCanvasDocument(artifactId: string): Artifact | null {
  const docId = artifactId.slice("canvas:".length);
  if (!docId) return null;
  const docs = useCanvasStore.getState().documents;
  const doc = docs.find((d: { id: string }) => d.id === docId);
  if (!doc) return null;

  return {
    id: artifactId,
    workspaceId: "lyzr-demo",
    workflowRunId: doc.id,
    workflowType: `canvas-${doc.type}`,
    artifactKind: "canvas-document",
    title: doc.title || "Untitled Canvas document",
    description: `Canvas ${doc.type} · status: ${doc.status}`,
    state: doc.status === "generating" ? "generating" : doc.status === "failed" ? "failed" : "ready",
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    completedAt: doc.updatedAt,
    content: {
      markdown: doc.content,
      html: doc.content,
    },
    meta: {
      sourceDocumentId: doc.id,
      canvasType: doc.type,
      canvasStatus: doc.status,
      wordCount: doc.content?.split(/\s+/).filter(Boolean).length ?? 0,
    },
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function buildContentForExt(raw: string, kind: ArtifactKind): Artifact["content"] {
  switch (kind) {
    case "html-report":   return { html: raw };
    case "markdown-doc":  return { markdown: raw, plainText: raw };
    case "plain-text":    return { plainText: raw };
    case "json-manifest": {
      try { return { json: JSON.parse(raw), plainText: raw }; } catch { return { plainText: raw }; }
    }
    case "pdf-report":    return { plainText: raw, html: `<pre style="font-family:monospace;padding:16px">${escapeHtml(raw)}</pre>` };
    default:              return { plainText: raw };
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c] ?? c));
}
