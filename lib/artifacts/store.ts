"use client";

import { create } from "zustand";
import type {
  Artifact, ArtifactContent, ArtifactError, ArtifactKind, ArtifactMeta, ArtifactState,
} from "./types";

// ─── Minimal in-memory artifact store ─────────────────────────────────────────
// Per Prompt #13 Part B. IndexedDB persistence is deferred to Session 1 of the
// prompt's own ordering; this session focuses on viewers + the route. New
// artifacts created at runtime live here; the resolver layer (./resolver.ts)
// also fabricates Artifact records from existing per-tab stores so viewers
// work against today's data without requiring a full producer migration.

export interface CreateArtifactInput {
  id?: string;
  workspaceId?: string;
  workflowRunId: string;
  workflowType: string;
  artifactKind: ArtifactKind;
  title: string;
  description?: string;
  meta?: ArtifactMeta;
}

interface ArtifactStore {
  byId: Record<string, Artifact>;

  create: (input: CreateArtifactInput) => string;
  updateState: (
    artifactId: string,
    patch: { state?: ArtifactState; generationProgress?: number; error?: ArtifactError },
  ) => void;
  setContent: (artifactId: string, content: ArtifactContent) => void;
  upsert: (artifact: Artifact) => void;
  get: (artifactId: string) => Artifact | null;
  listByWorkflowRun: (workflowRunId: string) => Artifact[];
}

declare global {
  // eslint-disable-next-line no-var
  var __lyzr_artifact_store__: ReturnType<typeof createStore> | undefined;
}

function newId(): string {
  return `art_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function createStore() {
  return create<ArtifactStore>((set, get) => ({
    byId: {},

    create(input) {
      const id = input.id ?? newId();
      const now = Date.now();
      const artifact: Artifact = {
        id,
        workspaceId: input.workspaceId ?? "lyzr-demo",
        workflowRunId: input.workflowRunId,
        workflowType: input.workflowType,
        artifactKind: input.artifactKind,
        title: input.title,
        description: input.description,
        state: "pending",
        createdAt: now,
        updatedAt: now,
        meta: input.meta ?? {},
      };
      set((s) => ({ byId: { ...s.byId, [id]: artifact } }));
      try { console.debug("artifact.created", { id, kind: artifact.artifactKind, title: artifact.title }); } catch {}
      return id;
    },

    updateState(artifactId, patch) {
      const existing = get().byId[artifactId];
      if (!existing) return;
      const next: Artifact = {
        ...existing,
        state: patch.state ?? existing.state,
        generationProgress: patch.generationProgress ?? existing.generationProgress,
        error: patch.error ?? existing.error,
        updatedAt: Date.now(),
      };
      set((s) => ({ byId: { ...s.byId, [artifactId]: next } }));
    },

    setContent(artifactId, content) {
      const existing = get().byId[artifactId];
      if (!existing) return;
      const next: Artifact = {
        ...existing,
        content: { ...existing.content, ...content },
        state: "ready",
        updatedAt: Date.now(),
        completedAt: existing.completedAt ?? Date.now(),
      };
      set((s) => ({ byId: { ...s.byId, [artifactId]: next } }));
    },

    upsert(artifact) {
      set((s) => ({ byId: { ...s.byId, [artifact.id]: artifact } }));
    },

    get(artifactId) {
      return get().byId[artifactId] ?? null;
    },

    listByWorkflowRun(workflowRunId) {
      return Object.values(get().byId).filter((a) => a.workflowRunId === workflowRunId);
    },
  }));
}

export const useArtifactStore =
  globalThis.__lyzr_artifact_store__ ?? createStore();

if (typeof globalThis !== "undefined") {
  globalThis.__lyzr_artifact_store__ = useArtifactStore;
}
