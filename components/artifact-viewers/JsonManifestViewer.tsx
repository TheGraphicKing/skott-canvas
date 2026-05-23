"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  useShareAction, useCopyTextAction, useDownloadAction,
  BORDER, MUTED, RAISED, TEXT,
} from "./shared";
import type { Artifact } from "@/lib/artifacts/types";

export function JsonManifestViewer({ artifact }: { artifact: Artifact }) {
  const raw = useMemo(() => {
    if (typeof artifact.content?.json !== "undefined") {
      return JSON.stringify(artifact.content.json, null, 2);
    }
    return artifact.content?.plainText ?? "{}";
  }, [artifact.content]);
  const [filter, setFilter] = useState("");

  const lines = raw.split("\n");
  const filtered = filter
    ? lines.filter((l) => l.toLowerCase().includes(filter.toLowerCase()))
    : lines;

  const copy = useCopyTextAction(raw, "Copy JSON");
  const download = useDownloadAction(artifact, "Download .json");
  const share = useShareAction(artifact);

  const related = (artifact.meta.relatedArtifactIds as string[] | undefined) ?? [];

  return (
    <ViewerShell
      artifact={artifact}
      actions={[copy, download, share]}
      sideRail={
        <>
          <SideRailBlock title="Details">
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              <li style={{ fontSize: 11, color: TEXT }}>Lines: <span style={{ fontFamily: "monospace", color: MUTED }}>{lines.length}</span></li>
              <li style={{ fontSize: 11, color: TEXT }}>Bytes: <span style={{ fontFamily: "monospace", color: MUTED }}>{raw.length.toLocaleString()}</span></li>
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
      <div style={{ padding: 22, maxWidth: 1100, margin: "0 auto" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 6,
          background: RAISED, border: `1px solid ${BORDER}`, marginBottom: 12,
        }}>
          <Search size={13} style={{ color: MUTED }} />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter lines (case-insensitive)…"
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              fontSize: 12, color: TEXT,
            }}
          />
          {filter && (
            <span style={{ fontSize: 10, color: MUTED, fontFamily: "monospace" }}>
              {filtered.length} / {lines.length}
            </span>
          )}
        </div>

        <pre style={{
          margin: 0, padding: 18, borderRadius: 8, background: "#1e1308", color: "#f1d9b3",
          fontSize: 12, lineHeight: 1.6, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          whiteSpace: "pre", wordBreak: "break-word", overflowX: "auto", maxHeight: "calc(100vh - 220px)",
        }}>
          {(filter ? filtered : lines).map((line, i) => (
            <span key={i} style={{ display: "block" }}>{highlightJson(line)}</span>
          ))}
        </pre>
      </div>
    </ViewerShell>
  );
}

// Bare-bones syntax tint: keys amber, strings teal, numbers/booleans/null neutral.
function highlightJson(line: string): React.ReactNode {
  const keyMatch = line.match(/^(\s*)("[^"]+")(\s*:\s*)(.*)$/);
  if (keyMatch) {
    const [, indent, key, sep, rest] = keyMatch;
    return (
      <>
        {indent}
        <span style={{ color: "#f59e0b" }}>{key}</span>
        <span style={{ color: "#7c7368" }}>{sep}</span>
        <span style={{ color: tintValue(rest) }}>{rest}</span>
      </>
    );
  }
  return line;
}

function tintValue(v: string): string {
  const trimmed = v.trim().replace(/,$/, "");
  if (trimmed.startsWith("\"")) return "#5eead4";
  if (trimmed === "true" || trimmed === "false") return "#a78bfa";
  if (trimmed === "null") return "#9ca3af";
  if (/^-?\d/.test(trimmed)) return "#fbbf24";
  return "#f1d9b3";
}
