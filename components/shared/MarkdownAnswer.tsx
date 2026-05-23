"use client";

import { useRef } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download } from "lucide-react";

const PRIMARY = "hsl(25,62%,25%)";
const MUTED = "hsl(25,20%,45%)";
const BORDER = "hsl(30,15%,85%)";
const CARD = "hsl(36,30%,96%)";
const PAGE_BG = "hsl(36,33%,94%)";
const DARK_TEXT = "hsl(25,40%,18%)";

function extractText(node: unknown): string {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (typeof node === "object" && node !== null && "props" in node) {
    const props = (node as { props?: { children?: unknown } }).props;
    return extractText(props?.children);
  }
  return "";
}

function csvEscape(s: string): string {
  const t = s.trim();
  if (/[",\n]/.test(t)) return `"${t.replace(/"/g, '""')}"`;
  return t;
}

function tableToCsv(tableEl: HTMLTableElement): string {
  const rows: string[] = [];
  for (const tr of Array.from(tableEl.rows)) {
    const cells = Array.from(tr.cells).map((c) => csvEscape(c.textContent ?? ""));
    rows.push(cells.join(","));
  }
  return rows.join("\n");
}

function downloadCsv(csv: string, name: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function TableWithDownload({ children, filenamePrefix }: { children: React.ReactNode; filenamePrefix: string }) {
  const ref = useRef<HTMLTableElement | null>(null);

  function handleDownload() {
    if (!ref.current) return;
    const csv = tableToCsv(ref.current);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(csv, `${filenamePrefix}-${stamp}.csv`);
  }

  function handleCopy() {
    if (!ref.current) return;
    const csv = tableToCsv(ref.current);
    navigator.clipboard.writeText(csv).catch(() => {});
  }

  return (
    <div style={{
      margin: "12px 0",
      border: `1px solid ${BORDER}`,
      borderRadius: 10,
      overflow: "hidden",
      background: "#fff",
    }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "8px 12px",
        background: PAGE_BG,
        borderBottom: `1px solid ${BORDER}`,
      }}>
        <span style={{ fontSize: 10.5, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Table
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={handleCopy} style={{
            fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 6,
            background: "transparent", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer",
          }}>Copy CSV</button>
          <button onClick={handleDownload} style={{
            display: "flex", alignItems: "center", gap: 4,
            fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 6,
            background: PRIMARY, color: "#fff", border: "none", cursor: "pointer",
          }}>
            <Download size={11} /> CSV
          </button>
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table ref={ref} style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          {children}
        </table>
      </div>
    </div>
  );
}

export function MarkdownAnswer({ text, filenamePrefix = "answer" }: { text: string; filenamePrefix?: string }) {
  const components: Components = {
    table: ({ children }) => <TableWithDownload filenamePrefix={filenamePrefix}>{children}</TableWithDownload>,
    thead: ({ children }) => <thead>{children}</thead>,
    tbody: ({ children }) => <tbody>{children}</tbody>,
    tr: ({ children }) => <tr style={{ borderBottom: `1px solid ${BORDER}` }}>{children}</tr>,
    th: ({ children }) => (
      <th style={{
        padding: "8px 12px", textAlign: "left",
        background: `${PRIMARY}10`, color: PRIMARY,
        fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em",
        whiteSpace: "nowrap",
      }}>
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td style={{
        padding: "8px 12px", color: DARK_TEXT, fontSize: 13,
      }}>
        {children}
      </td>
    ),
    h1: ({ children }) => <h2 style={{ fontSize: 16, fontWeight: 800, color: PRIMARY, margin: "16px 0 8px", paddingBottom: 5, borderBottom: `2px solid ${PRIMARY}22` }}>{children}</h2>,
    h2: ({ children }) => <h3 style={{ fontSize: 15, fontWeight: 800, color: PRIMARY, margin: "14px 0 6px", paddingBottom: 4, borderBottom: `1px solid ${PRIMARY}22` }}>{children}</h3>,
    h3: ({ children }) => <h4 style={{ fontSize: 13.5, fontWeight: 700, color: DARK_TEXT, margin: "12px 0 6px" }}>{children}</h4>,
    p: ({ children }) => <p style={{ fontSize: 13.5, color: DARK_TEXT, lineHeight: 1.65, margin: "6px 0" }}>{children}</p>,
    ul: ({ children }) => <ul style={{ margin: "6px 0", paddingLeft: 0, listStyle: "none" }}>{children}</ul>,
    ol: ({ children }) => <ol style={{ margin: "6px 0", paddingLeft: 22 }}>{children}</ol>,
    li: ({ children, ...props }) => {
      const ordered = (props as { ordered?: boolean }).ordered;
      if (ordered) return <li style={{ fontSize: 13.5, color: DARK_TEXT, lineHeight: 1.65, marginBottom: 3 }}>{children}</li>;
      return (
        <li style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 4 }}>
          <span style={{ color: PRIMARY, fontWeight: 700, marginTop: 1, flexShrink: 0 }}>•</span>
          <span style={{ fontSize: 13.5, color: DARK_TEXT, lineHeight: 1.65 }}>{children}</span>
        </li>
      );
    },
    strong: ({ children }) => <strong style={{ color: DARK_TEXT, fontWeight: 700 }}>{children}</strong>,
    em: ({ children }) => <em style={{ color: DARK_TEXT, fontStyle: "italic" }}>{children}</em>,
    code: ({ children }) => (
      <code style={{ background: CARD, padding: "1px 6px", borderRadius: 4, fontSize: 12, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: PRIMARY }}>
        {children}
      </code>
    ),
    pre: ({ children }) => (
      <pre style={{ background: CARD, padding: 12, borderRadius: 8, overflowX: "auto", fontSize: 12, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: DARK_TEXT, margin: "8px 0" }}>
        {children}
      </pre>
    ),
    blockquote: ({ children }) => (
      <blockquote style={{ borderLeft: `3px solid ${PRIMARY}`, paddingLeft: 12, margin: "8px 0", color: MUTED, fontStyle: "italic" }}>
        {children}
      </blockquote>
    ),
    a: ({ children, href }) => (
      <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: PRIMARY, textDecoration: "underline" }}>
        {children}
      </a>
    ),
    hr: () => <hr style={{ border: "none", borderTop: `1px solid ${BORDER}`, margin: "12px 0" }} />,
  };

  void extractText;

  return (
    <div style={{ wordBreak: "break-word" }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
