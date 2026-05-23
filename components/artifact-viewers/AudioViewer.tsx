"use client";

import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  useShareAction, useDownloadAction,
  BORDER, MUTED, RAISED, TEXT,
} from "./shared";
import type { Artifact } from "@/lib/artifacts/types";

export function AudioViewer({ artifact }: { artifact: Artifact }) {
  const src = artifact.content?.audioBlobUrl;
  const duration = artifact.meta.duration as number | undefined;
  const transcript = artifact.meta.transcript as string | undefined;

  const download = useDownloadAction(artifact, "Download MP3");
  const share = useShareAction(artifact);

  const related = (artifact.meta.relatedArtifactIds as string[] | undefined) ?? [];

  return (
    <ViewerShell
      artifact={artifact}
      actions={[download, share]}
      sideRail={
        <>
          <SideRailBlock title="Details">
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              {typeof duration === "number" && (
                <li style={{ fontSize: 11, color: TEXT }}>
                  Duration: <span style={{ fontFamily: "monospace", color: MUTED }}>{fmtDuration(duration)}</span>
                </li>
              )}
              {artifact.completedAt && (
                <li style={{ fontSize: 11, color: TEXT }}>Completed: <span style={{ fontFamily: "monospace", color: MUTED }}>{new Date(artifact.completedAt).toLocaleString()}</span></li>
              )}
            </ul>
          </SideRailBlock>
          <SideRailBlock title="Related artifacts">
            <RelatedArtifactsList ids={related} />
          </SideRailBlock>
        </>
      }
    >
      <div style={{ padding: 28, maxWidth: 720, margin: "0 auto" }}>
        <div style={{
          padding: 22, borderRadius: 10, border: `1px solid ${BORDER}`, background: RAISED,
        }}>
          {src ? (
            <audio src={src} controls style={{ width: "100%" }} />
          ) : (
            <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>No audio content stored on this artifact.</p>
          )}
        </div>

        {transcript && (
          <div style={{
            marginTop: 18, padding: 18, borderRadius: 10, border: `1px solid ${BORDER}`, background: RAISED,
          }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 800, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Transcript
            </h3>
            <p style={{ fontSize: 13, color: TEXT, lineHeight: 1.7, margin: 0 }}>{transcript}</p>
          </div>
        )}
      </div>
    </ViewerShell>
  );
}

function fmtDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
