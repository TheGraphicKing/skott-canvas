"use client";

import { ExternalLink } from "lucide-react";
import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  useShareAction, useDownloadAction,
  AMBER, BORDER, MUTED, RAISED, TEXT,
} from "./shared";
import type { Artifact } from "@/lib/artifacts/types";

export function PdfReportViewer({ artifact }: { artifact: Artifact }) {
  const blobUrl = artifact.content?.pdfBlobUrl;
  const pageCount = artifact.meta.pageCount as number | undefined;
  const html = artifact.content?.html;

  const download = useDownloadAction(artifact, "Download PDF");
  const share = useShareAction(artifact);
  const openInTab = {
    label: "Open in new tab",
    icon: ExternalLink,
    onClick: () => {
      if (blobUrl) window.open(blobUrl, "_blank");
    },
    disabled: !blobUrl,
  };

  const related = (artifact.meta.relatedArtifactIds as string[] | undefined) ?? [];

  return (
    <ViewerShell
      artifact={artifact}
      actions={[download, openInTab, share]}
      sideRail={
        <>
          <SideRailBlock title="Details">
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              {typeof pageCount === "number" && (
                <li style={{ fontSize: 11, color: TEXT }}>Pages: <span style={{ fontFamily: "monospace", color: MUTED }}>{pageCount}</span></li>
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
      <div style={{ padding: 20, height: "100%" }}>
        {blobUrl ? (
          <iframe
            src={blobUrl}
            title={artifact.title}
            style={{ width: "100%", height: "calc(100vh - 96px)", border: `1px solid ${BORDER}`, borderRadius: 8, background: RAISED }}
          />
        ) : (
          <div style={{
            padding: 32, borderRadius: 10, border: `1px dashed ${BORDER}`, background: RAISED, textAlign: "center",
            maxWidth: 720, margin: "0 auto",
          }}>
            <p style={{ margin: 0, fontSize: 13, color: TEXT, fontWeight: 600 }}>
              PDF rendering pending
            </p>
            <p style={{ margin: "8px 0 14px", fontSize: 12, color: MUTED, lineHeight: 1.6 }}>
              The pdf-exporter skill isn&rsquo;t wired up yet. Until then, an HTML preview of the report is shown below. Use the
              Download button to grab the source content as a text file.
            </p>
            {html && (
              <div style={{
                marginTop: 14, padding: 18, borderRadius: 6, border: `1px solid ${BORDER}`,
                background: "#fff", textAlign: "left", maxHeight: 520, overflowY: "auto",
              }}>
                <div className="lyzr-artifact-html" dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            )}
            <div style={{ marginTop: 16, padding: "8px 12px", borderRadius: 6, background: `${AMBER}15`, color: AMBER, fontSize: 10, fontWeight: 700, display: "inline-block" }}>
              Session 3 will wire the real PDF render path
            </div>
          </div>
        )}
      </div>
    </ViewerShell>
  );
}
