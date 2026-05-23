"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import {
  ArrowLeft, Copy, Download, ExternalLink, FileText, Share2,
} from "lucide-react";
import {
  type Artifact, type ArtifactKind, defaultExtFor, defaultMimeFor,
} from "@/lib/artifacts/types";
import { toast } from "@/lib/toast-store";

// ─── Tokens (warm Skott theme to match the rest of the app) ──────────────────
export const PAGE_BG   = "hsl(36,33%,94%)";
export const SURFACE   = "hsl(36,30%,97%)";
export const RAISED    = "#ffffff";
export const BORDER    = "hsl(30,15%,87%)";
export const BORDER_STRONG = "hsl(30,15%,78%)";
export const MUTED     = "hsl(25,20%,50%)";
export const TEXT      = "#3a1f0e";
export const PRIMARY   = "hsl(25,62%,25%)";
export const AMBER     = "#d97706";
export const GREEN     = "hsl(142,55%,35%)";
export const RED       = "#dc2626";
export const BLUE      = "#2563eb";
export const TEAL      = "#0d9488";

// ─── Kind label ──────────────────────────────────────────────────────────────
const KIND_LABEL: Record<ArtifactKind, string> = {
  "html-report":   "HTML report",
  "pdf-report":    "PDF report",
  "markdown-doc":  "Markdown",
  "plain-text":    "Text",
  "json-manifest": "JSON manifest",
  "image":         "Image",
  "audio":         "Audio",
  "zip-bundle":    "Zip bundle",
  "csv-export":    "CSV export",
  "ics-calendar":  "Calendar",
  "rich-text-doc": "Rich-text document",
  "canvas-document": "Canvas document",
};

export function kindLabel(kind: ArtifactKind): string {
  return KIND_LABEL[kind] ?? kind;
}

// ─── Download helper ─────────────────────────────────────────────────────────
export function downloadArtifact(artifact: Artifact, asKind?: ArtifactKind): void {
  const kind = asKind ?? artifact.artifactKind;
  const c = artifact.content ?? {};
  const ext = defaultExtFor(kind);
  const mime = defaultMimeFor(kind);
  const filename = `${slugify(artifact.title)}.${ext}`;

  let payload: BlobPart | null = null;
  if (kind === "html-report"   && c.html)        payload = c.html;
  if (kind === "markdown-doc"  && c.markdown)    payload = c.markdown;
  if (kind === "plain-text"    && c.plainText)   payload = c.plainText;
  if (kind === "json-manifest" && c.json)        payload = JSON.stringify(c.json, null, 2);
  if (kind === "csv-export"    && c.csvText)     payload = c.csvText;
  if (kind === "ics-calendar"  && c.icsText)     payload = c.icsText;

  // Blob-backed kinds: dereference the stored URL.
  if (kind === "pdf-report"   && c.pdfBlobUrl)   { window.open(c.pdfBlobUrl, "_blank"); return; }
  if (kind === "image"        && c.imageBlobUrl) { window.open(c.imageBlobUrl, "_blank"); return; }
  if (kind === "audio"        && c.audioBlobUrl) { window.open(c.audioBlobUrl, "_blank"); return; }
  if (kind === "zip-bundle"   && c.zipBlobUrl)   { window.open(c.zipBlobUrl, "_blank"); return; }

  // Sensible fallbacks for blob kinds that only have text fallback content.
  if (!payload && c.plainText) payload = c.plainText;
  if (!payload && c.html) payload = c.html;
  if (!payload && c.markdown) payload = c.markdown;

  if (!payload) {
    toast(`No downloadable content yet for "${artifact.title}".`, { type: "warning" });
    return;
  }

  const blob = new Blob([payload], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);

  try { console.debug("artifact.downloaded", { id: artifact.id, kind, filename }); } catch {}
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80) || "artifact";
}

// ─── ViewerShell ─────────────────────────────────────────────────────────────
export interface ActionButton {
  label: string;
  icon?: React.ElementType;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
  title?: string;
}

export function ViewerShell({
  artifact, actions, children, sideRail,
}: {
  artifact: Artifact;
  actions: ActionButton[];
  children: React.ReactNode;
  sideRail?: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <div style={{
      display: "flex", flexDirection: "column", height: "100vh", background: PAGE_BG,
      fontFamily: "system-ui, -apple-system, sans-serif", color: TEXT,
    }}>
      {/* Top bar */}
      <div style={{
        flexShrink: 0, height: 56, display: "flex", alignItems: "center", gap: 14,
        padding: "0 20px", background: SURFACE, borderBottom: `1px solid ${BORDER}`,
      }}>
        <button
          onClick={() => router.back()}
          title="Back"
          style={{
            display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 6,
            border: `1px solid ${BORDER}`, background: RAISED, color: MUTED, cursor: "pointer",
            fontSize: 11, fontWeight: 600,
          }}
        >
          <ArrowLeft size={12} /> Back
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              fontSize: 9, fontWeight: 800, padding: "2px 7px", borderRadius: 4,
              background: `${AMBER}20`, color: AMBER, letterSpacing: "0.06em", textTransform: "uppercase",
            }}>
              {kindLabel(artifact.artifactKind)}
            </span>
            <span style={{ fontSize: 9, color: MUTED, fontFamily: "monospace" }}>
              {artifact.workflowType}
            </span>
            {artifact.completedAt && (
              <span style={{ fontSize: 9, color: MUTED }}>
                · completed {new Date(artifact.completedAt).toLocaleString()}
              </span>
            )}
          </div>
          <h1 style={{
            margin: "2px 0 0", fontSize: 14, fontWeight: 700, color: TEXT, lineHeight: 1.2,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>
            {artifact.title}
          </h1>
        </div>

        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          {actions.map((a, i) => <ActionButtonView key={i} button={a} />)}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {children}
        </div>
        {sideRail && (
          <aside style={{
            width: 280, flexShrink: 0, borderLeft: `1px solid ${BORDER}`,
            background: SURFACE, overflowY: "auto",
          }}>
            {sideRail}
          </aside>
        )}
      </div>
    </div>
  );
}

function ActionButtonView({ button }: { button: ActionButton }) {
  const Icon = button.icon;
  return (
    <button
      onClick={button.onClick}
      title={button.title}
      disabled={button.disabled}
      style={{
        display: "flex", alignItems: "center", gap: 5, padding: "6px 11px", borderRadius: 6,
        border: `1px solid ${button.primary ? AMBER : BORDER}`,
        background: button.primary ? `${AMBER}15` : RAISED,
        color: button.disabled ? MUTED : button.primary ? AMBER : TEXT,
        cursor: button.disabled ? "not-allowed" : "pointer", fontSize: 11,
        fontWeight: button.primary ? 800 : 600,
        opacity: button.disabled ? 0.55 : 1,
      }}
    >
      {Icon && <Icon size={11} />} {button.label}
    </button>
  );
}

// ─── Standard action factory helpers ─────────────────────────────────────────
export function useShareAction(artifact: Artifact): ActionButton {
  const onClick = useCallback(async () => {
    const url = `${window.location.origin}/artifact/${encodeURIComponent(artifact.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Share link copied to clipboard.", { type: "success" });
    } catch {
      toast(`Share link: ${url}`, { type: "info", duration: 12000 });
    }
  }, [artifact.id]);
  return { label: "Share", icon: Share2, onClick };
}

export function useCopyTextAction(text: string | undefined, label = "Copy"): ActionButton {
  const onClick = useCallback(async () => {
    if (!text) {
      toast("Nothing to copy yet.", { type: "warning" });
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard.", { type: "success" });
    } catch {
      toast("Could not access clipboard.", { type: "error" });
    }
  }, [text]);
  return { label, icon: Copy, onClick, disabled: !text };
}

export function useDownloadAction(artifact: Artifact, label?: string, kind?: ArtifactKind): ActionButton {
  const onClick = useCallback(() => downloadArtifact(artifact, kind), [artifact, kind]);
  return {
    label: label ?? `Download .${defaultExtFor(kind ?? artifact.artifactKind)}`,
    icon: Download,
    onClick,
  };
}

// ─── Side rail block ─────────────────────────────────────────────────────────
export function SideRailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: "14px 16px", borderBottom: `1px solid ${BORDER}` }}>
      <h3 style={{
        margin: "0 0 8px", fontSize: 9, fontWeight: 800, color: MUTED,
        textTransform: "uppercase", letterSpacing: "0.08em",
      }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

export function RelatedArtifactsList({ ids }: { ids: string[] }) {
  if (!ids || ids.length === 0) {
    return <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>No sibling artifacts.</p>;
  }
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 5 }}>
      {ids.map((id) => (
        <li key={id}>
          <Link
            href={`/artifact/${encodeURIComponent(id)}`}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", borderRadius: 5,
              background: RAISED, border: `1px solid ${BORDER}`, color: TEXT,
              fontSize: 11, textDecoration: "none",
            }}
          >
            <FileText size={11} style={{ color: MUTED, flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0, fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {id}
            </span>
            <ExternalLink size={9} style={{ color: MUTED, flexShrink: 0 }} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
