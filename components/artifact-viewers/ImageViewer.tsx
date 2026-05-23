"use client";

import { useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  useShareAction, useDownloadAction,
  BORDER, MUTED, RAISED, TEXT,
} from "./shared";
import type { Artifact } from "@/lib/artifacts/types";

const ZOOMS = [1, 2, 4] as const;
type Zoom = (typeof ZOOMS)[number];

const CHECKERED = "repeating-conic-gradient(#e9dec9 0% 25%, #f3e9d6 0% 50%) 50% / 16px 16px";

export function ImageViewer({ artifact }: { artifact: Artifact }) {
  const src = artifact.content?.imageBlobUrl;
  const dimensions = artifact.meta.dimensions as { w: number; h: number } | undefined;
  const prompt = artifact.meta.prompt as string | undefined;

  const [zoom, setZoom] = useState<Zoom | "fit">("fit");

  const download = useDownloadAction(artifact, "Download image");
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
              {dimensions && (
                <li style={{ fontSize: 11, color: TEXT }}>
                  Dimensions: <span style={{ fontFamily: "monospace", color: MUTED }}>{dimensions.w}×{dimensions.h}</span>
                </li>
              )}
              {artifact.completedAt && (
                <li style={{ fontSize: 11, color: TEXT }}>Completed: <span style={{ fontFamily: "monospace", color: MUTED }}>{new Date(artifact.completedAt).toLocaleString()}</span></li>
              )}
            </ul>
          </SideRailBlock>
          {prompt && (
            <SideRailBlock title="Prompt">
              <p style={{ fontSize: 11, color: TEXT, margin: 0, lineHeight: 1.6 }}>{prompt}</p>
            </SideRailBlock>
          )}
          <SideRailBlock title="Related artifacts">
            <RelatedArtifactsList ids={related} />
          </SideRailBlock>
        </>
      }
    >
      <div style={{
        padding: 24, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      }}>
        <div style={{ display: "flex", gap: 4, padding: 3, borderRadius: 6, background: RAISED, border: `1px solid ${BORDER}` }}>
          <ZoomChip current={zoom} value="fit" label="Fit" onClick={() => setZoom("fit")} icon={<Minimize2 size={9} />} />
          {ZOOMS.map((z) => (
            <ZoomChip key={z} current={zoom} value={z} label={`${z}×`} onClick={() => setZoom(z)} icon={<Maximize2 size={9} />} />
          ))}
        </div>

        <div style={{
          flex: 1, width: "100%", borderRadius: 10, border: `1px solid ${BORDER}`, background: CHECKERED,
          overflow: "auto", display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
        }}>
          {src ? (
            <img
              src={src}
              alt={artifact.title}
              style={{
                maxWidth: zoom === "fit" ? "100%" : `${zoom * 100}%`,
                maxHeight: zoom === "fit" ? "100%" : undefined,
                imageRendering: zoom !== "fit" && zoom >= 2 ? "pixelated" : "auto",
                display: "block",
              }}
            />
          ) : (
            <p style={{ fontSize: 13, color: MUTED }}>No image content stored on this artifact.</p>
          )}
        </div>
      </div>
    </ViewerShell>
  );
}

function ZoomChip({
  current, value, label, onClick, icon,
}: {
  current: Zoom | "fit";
  value: Zoom | "fit";
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  const active = current === value;
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 4,
        border: "none", background: active ? "rgba(217,119,6,0.18)" : "transparent",
        color: active ? "#d97706" : MUTED, cursor: "pointer", fontSize: 10, fontWeight: 700,
      }}
    >
      {icon} {label}
    </button>
  );
}
