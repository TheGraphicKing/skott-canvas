"use client";

import { useState } from "react";
import { Code, FileText } from "lucide-react";
import {
  ViewerShell, SideRailBlock, RelatedArtifactsList,
  useShareAction, useCopyTextAction, useDownloadAction,
  BORDER, MUTED, RAISED, TEXT,
} from "./shared";
import type { Artifact } from "@/lib/artifacts/types";

export function MarkdownDocViewer({ artifact }: { artifact: Artifact }) {
  const md = artifact.content?.markdown ?? artifact.content?.plainText ?? "";
  const [mode, setMode] = useState<"rendered" | "raw">("rendered");

  const wordCount = (artifact.meta.wordCount as number | undefined)
    ?? md.split(/\s+/).filter(Boolean).length;

  const copy = useCopyTextAction(md, "Copy");
  const download = useDownloadAction(artifact, "Download .md");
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
              <li style={{ fontSize: 11, color: TEXT }}>Word count: <span style={{ fontFamily: "monospace", color: MUTED }}>{wordCount.toLocaleString()}</span></li>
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
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "24px 28px" }}>
        <div style={{
          display: "inline-flex", gap: 4, padding: 3, borderRadius: 6,
          background: RAISED, border: `1px solid ${BORDER}`, marginBottom: 14,
        }}>
          {(["rendered", "raw"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 4,
                border: "none", background: mode === m ? "rgba(217,119,6,0.15)" : "transparent",
                color: mode === m ? "#d97706" : MUTED,
                cursor: "pointer", fontSize: 10, fontWeight: 700,
                textTransform: "uppercase", letterSpacing: "0.06em",
              }}
            >
              {m === "rendered" ? <FileText size={10} /> : <Code size={10} />}
              {m}
            </button>
          ))}
        </div>

        {mode === "rendered" ? (
          <div className="lyzr-artifact-prose" style={{ background: RAISED, padding: 28, borderRadius: 8, border: `1px solid ${BORDER}`, lineHeight: 1.7 }}>
            {renderMarkdownLite(md).map((block, i) => block.render(i))}
          </div>
        ) : (
          <pre style={{
            margin: 0, padding: 18, borderRadius: 8, background: "#1e1308", color: "#f1d9b3",
            fontSize: 12, lineHeight: 1.6, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            whiteSpace: "pre-wrap", wordBreak: "break-word", overflowX: "auto",
          }}>
            {md || "(empty)"}
          </pre>
        )}
      </div>
    </ViewerShell>
  );
}

// ─── Minimal markdown renderer ────────────────────────────────────────────────
// Lightweight inline-only formatter: headers (#, ##, ###), bullet lists, bold,
// italic, inline code, and paragraph wraps. Good enough for exec summaries and
// Slack digests. Real markdown libraries can drop in later if needed.

type Block = { render: (key: number) => React.ReactElement };

function renderMarkdownLite(md: string): Block[] {
  const lines = md.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: string[] | null = null;

  const flushPara = () => {
    if (para.length === 0) return;
    const text = para.join(" ").trim();
    para = [];
    if (!text) return;
    blocks.push({ render: (key) => <p key={key} style={{ margin: "0 0 12px" }}>{renderInline(text)}</p> });
  };
  const flushList = () => {
    if (!list || list.length === 0) { list = null; return; }
    const items = list;
    list = null;
    blocks.push({
      render: (key) => (
        <ul key={key} style={{ margin: "0 0 12px", paddingLeft: 22 }}>
          {items.map((item, i) => <li key={i} style={{ marginBottom: 4 }}>{renderInline(item)}</li>)}
        </ul>
      ),
    });
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) { flushPara(); flushList(); continue; }
    const headerMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headerMatch) {
      flushPara(); flushList();
      const level = headerMatch[1].length;
      const text = headerMatch[2];
      blocks.push({
        render: (key) => {
          const style = { margin: "16px 0 8px", fontSize: level === 1 ? 22 : level === 2 ? 17 : 14 };
          if (level === 1) return <h1 key={key} style={style}>{renderInline(text)}</h1>;
          if (level === 2) return <h2 key={key} style={style}>{renderInline(text)}</h2>;
          return <h3 key={key} style={style}>{renderInline(text)}</h3>;
        },
      });
      continue;
    }
    const bulletMatch = line.match(/^\s*[-*+]\s+(.+)$/);
    if (bulletMatch) {
      flushPara();
      if (!list) list = [];
      list.push(bulletMatch[1]);
      continue;
    }
    flushList();
    para.push(line);
  }
  flushPara(); flushList();
  return blocks;
}

function renderInline(text: string): React.ReactNode {
  // Order matters: bold > italic > code.
  const out: (string | React.ReactElement)[] = [];
  let i = 0;
  const remaining = text;
  const patterns: { regex: RegExp; render: (m: string) => React.ReactElement }[] = [
    { regex: /\*\*(.+?)\*\*/, render: (m) => <strong style={{ fontWeight: 700 }}>{m}</strong> },
    { regex: /__(.+?)__/, render: (m) => <strong style={{ fontWeight: 700 }}>{m}</strong> },
    { regex: /\*(.+?)\*/, render: (m) => <em>{m}</em> },
    { regex: /_(.+?)_/, render: (m) => <em>{m}</em> },
    { regex: /`(.+?)`/, render: (m) => <code style={{ background: "rgba(0,0,0,0.06)", padding: "1px 5px", borderRadius: 3, fontSize: "0.95em" }}>{m}</code> },
  ];
  let cursor = 0;
  let buf = remaining;
  while (cursor < buf.length && i < 200) {
    i++;
    let earliest: { idx: number; pattern: typeof patterns[number]; match: RegExpExecArray } | null = null;
    for (const p of patterns) {
      const r = new RegExp(p.regex.source);
      const m = r.exec(buf.slice(cursor));
      if (m && (!earliest || m.index < earliest.idx)) {
        earliest = { idx: m.index, pattern: p, match: m };
      }
    }
    if (!earliest) {
      out.push(buf.slice(cursor));
      break;
    }
    const absIdx = cursor + earliest.idx;
    if (absIdx > cursor) out.push(buf.slice(cursor, absIdx));
    out.push(earliest.pattern.render(earliest.match[1]));
    cursor = absIdx + earliest.match[0].length;
  }
  return out;
}
