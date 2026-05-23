"use client";

import { Archive, Download as DownloadIcon, FileText } from "lucide-react";
import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  useShareAction, useDownloadAction,
  BORDER, MUTED, RAISED, TEXT,
} from "./shared";
import { toast } from "@/lib/toast-store";
import type { Artifact } from "@/lib/artifacts/types";

interface ZipFile {
  name: string;
  sizeBytes: number;
  kind: string;
}

export function ZipBundleViewer({ artifact }: { artifact: Artifact }) {
  const files = (artifact.meta.fileList as ZipFile[] | undefined) ?? [];
  const totalBytes = artifact.meta.sizeBytes as number | undefined;

  const download = useDownloadAction(artifact, "Download .zip");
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
              <li style={{ fontSize: 11, color: TEXT }}>Files: <span style={{ fontFamily: "monospace", color: MUTED }}>{files.length}</span></li>
              {typeof totalBytes === "number" && (
                <li style={{ fontSize: 11, color: TEXT }}>
                  Size: <span style={{ fontFamily: "monospace", color: MUTED }}>{formatBytes(totalBytes)}</span>
                </li>
              )}
            </ul>
          </SideRailBlock>
          <SideRailBlock title="Related artifacts">
            <RelatedArtifactsList ids={related} />
          </SideRailBlock>
        </>
      }
    >
      <div style={{ padding: 24, maxWidth: 920, margin: "0 auto" }}>
        <div style={{
          padding: 18, borderRadius: 10, border: `1px solid ${BORDER}`, background: RAISED,
          display: "flex", alignItems: "center", gap: 12, marginBottom: 16,
        }}>
          <Archive size={26} style={{ color: MUTED, flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13, color: TEXT, fontWeight: 700 }}>{artifact.title}</p>
            <p style={{ margin: "3px 0 0", fontSize: 11, color: MUTED }}>
              {files.length} file{files.length === 1 ? "" : "s"}
              {typeof totalBytes === "number" && ` · ${formatBytes(totalBytes)}`}
            </p>
          </div>
        </div>

        {files.length === 0 ? (
          <p style={{ fontSize: 12, color: MUTED, padding: "16px 0", textAlign: "center" }}>
            File listing isn&rsquo;t available on this bundle&rsquo;s metadata yet. Use Download to grab the zip directly.
          </p>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            {files.map((file, i) => (
              <li key={i} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 7,
                background: RAISED, border: `1px solid ${BORDER}`,
              }}>
                <FileText size={14} style={{ color: MUTED, flexShrink: 0 }} />
                <span style={{ flex: 1, minWidth: 0, fontSize: 12, color: TEXT, fontFamily: "monospace", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {file.name}
                </span>
                <span style={{ fontSize: 10, color: MUTED, fontFamily: "monospace", flexShrink: 0 }}>
                  {file.kind}
                </span>
                <span style={{ fontSize: 10, color: MUTED, fontFamily: "monospace", flexShrink: 0 }}>
                  {formatBytes(file.sizeBytes)}
                </span>
                <button
                  onClick={() => toast(`Per-file download will be implemented once the bundle is regenerated as a real zip.`, { type: "info" })}
                  style={{
                    display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 4,
                    border: `1px solid ${BORDER}`, background: "transparent", color: MUTED,
                    cursor: "pointer", fontSize: 10, fontWeight: 700,
                  }}
                >
                  <DownloadIcon size={9} /> Get
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ViewerShell>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
