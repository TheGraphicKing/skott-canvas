// ─── Artifact schema ──────────────────────────────────────────────────────────
// Per Prompt #13 Part B1. Every deliverable produced by any workflow conforms
// to this shape. Viewers read this shape. The route /artifact/[id] resolves
// to one of these and dispatches to the right viewer.

export type ArtifactKind =
  | "html-report"
  | "pdf-report"
  | "markdown-doc"
  | "plain-text"
  | "json-manifest"
  | "image"
  | "audio"
  | "zip-bundle"
  | "csv-export"
  | "ics-calendar"
  | "rich-text-doc"
  | "canvas-document";

export type ArtifactState = "pending" | "generating" | "ready" | "failed";

export interface ArtifactContent {
  html?: string;
  markdown?: string;
  plainText?: string;
  json?: unknown;
  pdfBlobUrl?: string;
  imageBlobUrl?: string;
  audioBlobUrl?: string;
  zipBlobUrl?: string;
  csvText?: string;
  icsText?: string;
}

export interface ArtifactError {
  code: string;
  message: string;
  stage: string;
  canRetry: boolean;
  debugInfo?: Record<string, unknown>;
}

export interface ArtifactMeta {
  sourceDocumentId?: string;
  relatedArtifactIds?: string[];
  sizeBytes?: number;
  pageCount?: number;
  wordCount?: number;
  duration?: number;
  dimensions?: { w: number; h: number };
  fileList?: { name: string; sizeBytes: number; kind: string }[];
  transcript?: string;
  prompt?: string;
  [key: string]: unknown;
}

export interface Artifact {
  id: string;
  workspaceId: string;
  workflowRunId: string;
  workflowType: string;
  artifactKind: ArtifactKind;
  title: string;
  description?: string;

  state: ArtifactState;
  generationProgress?: number;

  createdAt: number;
  updatedAt: number;
  completedAt?: number;

  content?: ArtifactContent;
  meta: ArtifactMeta;
  error?: ArtifactError;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function kindFromExt(ext: string): ArtifactKind {
  switch (ext.toLowerCase()) {
    case "html":  return "html-report";
    case "pdf":   return "pdf-report";
    case "md":    return "markdown-doc";
    case "txt":   return "plain-text";
    case "json":  return "json-manifest";
    case "png":
    case "jpg":
    case "jpeg":
    case "webp":  return "image";
    case "mp3":
    case "wav":
    case "m4a":   return "audio";
    case "zip":   return "zip-bundle";
    case "csv":   return "csv-export";
    case "ics":   return "ics-calendar";
    case "diff":  return "plain-text";
    default:      return "plain-text";
  }
}

export function defaultMimeFor(kind: ArtifactKind): string {
  switch (kind) {
    case "html-report":   return "text/html";
    case "pdf-report":    return "application/pdf";
    case "markdown-doc":  return "text/markdown";
    case "plain-text":    return "text/plain";
    case "json-manifest": return "application/json";
    case "image":         return "image/png";
    case "audio":         return "audio/mpeg";
    case "zip-bundle":    return "application/zip";
    case "csv-export":    return "text/csv";
    case "ics-calendar":  return "text/calendar";
    default:              return "text/plain";
  }
}

export function defaultExtFor(kind: ArtifactKind): string {
  switch (kind) {
    case "html-report":   return "html";
    case "pdf-report":    return "pdf";
    case "markdown-doc":  return "md";
    case "plain-text":    return "txt";
    case "json-manifest": return "json";
    case "image":         return "png";
    case "audio":         return "mp3";
    case "zip-bundle":    return "zip";
    case "csv-export":    return "csv";
    case "ics-calendar":  return "ics";
    default:              return "txt";
  }
}
