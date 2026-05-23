"use client";

import { useMemo, useState } from "react";
import { FileDown } from "lucide-react";
import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  useShareAction, useDownloadAction,
  AMBER, BORDER, MUTED, RAISED, TEXT,
} from "./shared";
import type { Artifact } from "@/lib/artifacts/types";
import { resolveArtifact } from "@/lib/artifacts/resolver";

export function HtmlReportViewer({ artifact }: { artifact: Artifact }) {
  const html = artifact.content?.html ?? "";
  const headings = useMemo(() => extractHeadings(html), [html]);
  const [tocVisible, setTocVisible] = useState(true);

  // Look for a sibling PDF artifact via meta.relatedArtifactIds.
  const siblingPdfId = useMemo(() => {
    const related = (artifact.meta.relatedArtifactIds ?? []) as string[];
    for (const id of related) {
      const sib = resolveArtifact(id);
      if (sib && sib.artifactKind === "pdf-report") return id;
    }
    return null;
  }, [artifact.meta.relatedArtifactIds]);

  const downloadHtml = useDownloadAction(artifact, "Download HTML");
  const share = useShareAction(artifact);

  const actions = [
    downloadHtml,
    ...(siblingPdfId
      ? [{
        label: "Download PDF",
        icon: FileDown,
        onClick: () => window.open(`/artifact/${encodeURIComponent(siblingPdfId)}`, "_blank"),
      }]
      : []),
    share,
  ];

  const related = (artifact.meta.relatedArtifactIds as string[] | undefined) ?? [];

  return (
    <ViewerShell
      artifact={artifact}
      actions={actions}
      sideRail={
        <>
          <SideRailBlock title={`Table of contents (${headings.length})`}>
            {headings.length === 0 ? (
              <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>This report has no headings.</p>
            ) : (
              <>
                <button
                  onClick={() => setTocVisible((v) => !v)}
                  style={{
                    fontSize: 10, color: AMBER, background: "transparent", border: "none",
                    cursor: "pointer", padding: 0, marginBottom: 6,
                  }}
                >
                  {tocVisible ? "Hide" : "Show"}
                </button>
                {tocVisible && (
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                    {headings.map((h) => (
                      <li key={h.id} style={{ paddingLeft: (h.level - 1) * 10 }}>
                        <a
                          href={`#${h.id}`}
                          style={{ fontSize: 11, color: TEXT, textDecoration: "none", lineHeight: 1.4, display: "block" }}
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </SideRailBlock>
          <SideRailBlock title="Related artifacts">
            <RelatedArtifactsList ids={related} />
          </SideRailBlock>
        </>
      }
    >
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "28px 32px", background: RAISED, minHeight: "100%" }}>
        <div
          className="lyzr-artifact-html"
          dangerouslySetInnerHTML={{ __html: stampHeadingIds(html, headings) }}
        />
      </div>
    </ViewerShell>
  );
}

function extractHeadings(html: string): { id: string; text: string; level: number }[] {
  const regex = /<h([1-3])[^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  const out: { id: string; text: string; level: number }[] = [];
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = regex.exec(html)) !== null) {
    const level = parseInt(match[1], 10);
    const text = match[2].replace(/<[^>]+>/g, "").trim();
    if (!text) continue;
    out.push({ id: `toc-${i++}-${slug(text)}`, text, level });
  }
  return out;
}

function stampHeadingIds(html: string, headings: { id: string; text: string; level: number }[]): string {
  if (headings.length === 0) return html;
  let i = 0;
  return html.replace(/<h([1-3])([^>]*)>([\s\S]*?)<\/h[1-3]>/gi, (full, level, attrs, body) => {
    const stripped = body.replace(/<[^>]+>/g, "").trim();
    if (!stripped) return full;
    const target = headings[i++];
    if (!target) return full;
    return `<h${level}${attrs} id="${target.id}">${body}</h${level}>`;
  });
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 40);
}
