"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveArtifact } from "@/lib/artifacts/resolver";
import { useArtifactStore } from "@/lib/artifacts/store";
import { useCanvasStore } from "@/lib/canvas-store";
import { useSeoWorkspaceStore } from "@/lib/seo-live-workspace-store";
import { useAgentRunsStore } from "@/lib/agent-runs-store";
import type { Artifact, ArtifactKind } from "@/lib/artifacts/types";

import { HtmlReportViewer } from "./HtmlReportViewer";
import { PdfReportViewer } from "./PdfReportViewer";
import { MarkdownDocViewer } from "./MarkdownDocViewer";
import { JsonManifestViewer } from "./JsonManifestViewer";
import { ImageViewer } from "./ImageViewer";
import { AudioViewer } from "./AudioViewer";
import { ZipBundleViewer } from "./ZipBundleViewer";
import { CanvasDocumentViewer } from "./CanvasDocumentViewer";
import { FailureView, GeneratingView, MissingArtifactView } from "./StateViews";

const VIEWERS: Record<ArtifactKind, (props: { artifact: Artifact }) => React.ReactElement> = {
  "html-report":     HtmlReportViewer,
  "pdf-report":      PdfReportViewer,
  "markdown-doc":    MarkdownDocViewer,
  "plain-text":      MarkdownDocViewer,
  "rich-text-doc":   MarkdownDocViewer,
  "json-manifest":   JsonManifestViewer,
  "image":           ImageViewer,
  "audio":           AudioViewer,
  "zip-bundle":      ZipBundleViewer,
  "csv-export":      JsonManifestViewer,
  "ics-calendar":    MarkdownDocViewer,
  "canvas-document": CanvasDocumentViewer,
};

export function ArtifactViewerRouter({ artifactId }: { artifactId: string }) {
  // Subscribe to the upstream stores so resolved artifact state stays fresh
  // when the underlying data changes (live SEO runs, canvas updates, etc.).
  useArtifactStore((s) => s.byId);
  useCanvasStore((s) => s.documents);
  useSeoWorkspaceStore((s) => s.runs);
  useAgentRunsStore((s) => s.runs);

  const [now, setNow] = useState(0);
  const artifact = useMemo(() => resolveArtifact(artifactId), [artifactId, now]);

  // Tick once a second while artifact is pending/generating so the
  // GeneratingView shows progress as the choreographer advances.
  useEffect(() => {
    if (!artifact) return;
    if (artifact.state === "ready" || artifact.state === "failed") return;
    const interval = window.setInterval(() => setNow((n) => n + 1), 1000);
    return () => window.clearInterval(interval);
  }, [artifact?.state, artifact]);

  // Telemetry stub (Part F3).
  useEffect(() => {
    if (artifact) {
      try { console.debug("artifact.viewed", { id: artifact.id, kind: artifact.artifactKind, state: artifact.state }); } catch {}
    }
  }, [artifact?.id, artifact?.state, artifact]);

  if (!artifact) return <MissingArtifactView artifactId={artifactId} />;
  if (artifact.state === "failed") return <FailureView artifact={artifact} />;
  if (artifact.state === "pending" || artifact.state === "generating") return <GeneratingView artifact={artifact} />;

  const Viewer = VIEWERS[artifact.artifactKind] ?? MarkdownDocViewer;
  return <Viewer artifact={artifact} />;
}
