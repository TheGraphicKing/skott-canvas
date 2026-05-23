"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, FileQuestion, Loader2, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  AMBER, BORDER, MUTED, RAISED, RED, TEXT, GREEN, PAGE_BG,
} from "./shared";
import type { Artifact } from "@/lib/artifacts/types";

// ─── GeneratingView (Part C9) ─────────────────────────────────────────────────
export function GeneratingView({ artifact }: { artifact: Artifact }) {
  const progress = typeof artifact.generationProgress === "number" ? artifact.generationProgress : null;
  const related = (artifact.meta.relatedArtifactIds as string[] | undefined) ?? [];

  return (
    <ViewerShell
      artifact={artifact}
      actions={[]}
      sideRail={
        <>
          <SideRailBlock title="Related artifacts">
            <RelatedArtifactsList ids={related} />
          </SideRailBlock>
        </>
      }
    >
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        minHeight: "calc(100vh - 120px)", padding: 32, gap: 16,
      }}>
        <div style={{
          width: "min(540px, 100%)", padding: 28, borderRadius: 12, border: `1px solid ${BORDER}`,
          background: RAISED, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
            <Loader2 size={28} style={{ color: AMBER }} />
          </motion.div>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: AMBER, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {artifact.state === "pending" ? "Queued" : "Generating"}
          </p>
          <h2 style={{ margin: 0, fontSize: 16, color: TEXT, textAlign: "center" }}>
            {artifact.title}
          </h2>
          {artifact.description && (
            <p style={{ margin: 0, fontSize: 12, color: MUTED, textAlign: "center", lineHeight: 1.6 }}>
              {artifact.description}
            </p>
          )}
          {progress !== null && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 5 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: MUTED }}>
                <span>Progress</span>
                <span style={{ fontFamily: "monospace" }}>{progress}%</span>
              </div>
              <div style={{ height: 5, background: BORDER, borderRadius: 3, overflow: "hidden" }}>
                <motion.div
                  animate={{ width: `${progress}%` }} transition={{ duration: 0.6 }}
                  style={{ height: "100%", background: AMBER }}
                />
              </div>
            </div>
          )}
          <p style={{ margin: 0, fontSize: 11, color: MUTED, textAlign: "center", lineHeight: 1.6 }}>
            This view auto-refreshes. As soon as the artifact is ready, you&rsquo;ll be taken to the viewer.
          </p>
          <Link
            href={`/agent-runs`}
            style={{
              padding: "6px 12px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "transparent",
              color: TEXT, textDecoration: "none", fontSize: 11, fontWeight: 700,
            }}
          >
            View execution log →
          </Link>
        </div>

        {related.length > 0 && (
          <div style={{
            width: "min(540px, 100%)", padding: 18, borderRadius: 12, border: `1px solid ${BORDER}`, background: RAISED,
          }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 10, fontWeight: 800, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              What else is being produced
            </h3>
            <RelatedArtifactsList ids={related} />
          </div>
        )}
      </div>
    </ViewerShell>
  );
}

// ─── FailureView (Part C10) ───────────────────────────────────────────────────
export function FailureView({ artifact }: { artifact: Artifact }) {
  const error = artifact.error;
  const related = (artifact.meta.relatedArtifactIds as string[] | undefined) ?? [];

  return (
    <ViewerShell
      artifact={artifact}
      actions={[]}
      sideRail={
        <>
          <SideRailBlock title="Related artifacts">
            <RelatedArtifactsList ids={related} />
          </SideRailBlock>
        </>
      }
    >
      <div style={{ padding: 28, maxWidth: 760, margin: "0 auto" }}>
        <div style={{
          padding: 22, borderRadius: 12, border: `1px solid ${RED}40`, background: `${RED}08`,
          display: "flex", flexDirection: "column", gap: 12,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <AlertTriangle size={22} style={{ color: RED, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 10, fontWeight: 800, color: RED, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Generation failed{error?.code ? ` · ${error.code}` : ""}
              </p>
              <h2 style={{ margin: "3px 0 0", fontSize: 15, color: TEXT }}>{artifact.title}</h2>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: 13, color: TEXT, lineHeight: 1.7 }}>
            {error?.message ?? "An unknown error occurred while producing this artifact."}
          </p>

          {error?.stage && (
            <p style={{ margin: 0, fontSize: 11, color: MUTED, fontFamily: "monospace" }}>
              Failed during: {error.stage}
            </p>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {error?.canRetry && (
              <button style={{
                display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 6,
                border: "none", background: AMBER, color: "#fff",
                cursor: "pointer", fontSize: 11, fontWeight: 800,
              }}>
                <RefreshCw size={11} /> Retry
              </button>
            )}
            <Link
              href={`/agent-runs`}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 6,
                border: `1px solid ${BORDER}`, background: RAISED, color: TEXT,
                textDecoration: "none", fontSize: 11, fontWeight: 700,
              }}
            >
              View execution log →
            </Link>
          </div>
        </div>

        {error?.debugInfo && (
          <details style={{ marginTop: 14 }}>
            <summary style={{ fontSize: 10, fontWeight: 700, color: MUTED, cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.07em" }}>
              Technical details
            </summary>
            <pre style={{
              marginTop: 10, padding: 14, borderRadius: 8, background: "#1e1308", color: "#f1d9b3",
              fontSize: 11, lineHeight: 1.6, fontFamily: "ui-monospace, monospace",
              whiteSpace: "pre-wrap", wordBreak: "break-word", overflowX: "auto",
            }}>
              {JSON.stringify(error.debugInfo, null, 2)}
            </pre>
          </details>
        )}
      </div>
    </ViewerShell>
  );
}

// ─── MissingArtifactView (Part C11) ───────────────────────────────────────────
export function MissingArtifactView({ artifactId }: { artifactId: string }) {
  const router = useRouter();

  return (
    <div style={{
      minHeight: "100vh", background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "center",
      padding: 32, fontFamily: "system-ui, -apple-system, sans-serif",
    }}>
      <div style={{
        width: "min(560px, 100%)", padding: 28, borderRadius: 12, border: `1px solid ${BORDER}`,
        background: RAISED, display: "flex", flexDirection: "column", gap: 14,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <FileQuestion size={26} style={{ color: MUTED }} />
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 800, color: MUTED, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Artifact not found
            </p>
            <h2 style={{ margin: "3px 0 0", fontSize: 16, color: TEXT }}>This artifact isn&rsquo;t available</h2>
          </div>
        </div>

        <p style={{ fontSize: 12, color: TEXT, margin: 0, lineHeight: 1.7 }}>
          ID <span style={{ fontFamily: "monospace", color: MUTED }}>{artifactId}</span> doesn&rsquo;t resolve to a known artifact.
          Common causes: the workflow was aborted before completion, the artifact was deleted, or the link is from a different
          workspace.
        </p>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            onClick={() => router.push("/agent-runs")}
            style={{
              display: "flex", alignItems: "center", gap: 5, padding: "7px 13px", borderRadius: 6,
              border: `1px solid ${BORDER}`, background: GREEN, color: "#fff",
              cursor: "pointer", fontSize: 11, fontWeight: 800,
            }}
          >
            Open Agent Runs →
          </button>
          <button
            onClick={() => router.push("/")}
            style={{
              display: "flex", alignItems: "center", gap: 5, padding: "7px 13px", borderRadius: 6,
              border: `1px solid ${BORDER}`, background: RAISED, color: TEXT,
              cursor: "pointer", fontSize: 11, fontWeight: 700,
            }}
          >
            <ArrowLeft size={11} /> Back to dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
