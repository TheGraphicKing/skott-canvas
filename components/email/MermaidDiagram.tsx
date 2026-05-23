"use client";
import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

let initialized = false;
function initMermaid() {
  if (initialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    securityLevel: "loose",
    themeVariables: {
      primaryColor: "#f5ede0",
      primaryTextColor: "#3a1f0e",
      primaryBorderColor: "#67391b",
      lineColor: "#7a5c48",
      secondaryColor: "#fff",
      tertiaryColor: "#f8f2e9",
      fontFamily: "system-ui, -apple-system, sans-serif",
    },
  });
  initialized = true;
}

export function MermaidDiagram({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initMermaid();
    let cancelled = false;
    (async () => {
      try {
        const id = `mmd-${Math.random().toString(36).slice(2, 10)}`;
        const { svg } = await mermaid.render(id, chart);
        if (cancelled) return;
        if (ref.current) ref.current.innerHTML = svg;
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to render diagram");
        if (ref.current) ref.current.innerHTML = "";
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart]);

  if (error) {
    return (
      <div
        style={{
          padding: 14,
          background: "#fef2f2",
          border: "1px solid #fecaca",
          borderRadius: 8,
          color: "#991b1b",
          fontSize: 12,
        }}
      >
        <div style={{ fontWeight: 700, marginBottom: 4 }}>Could not render diagram</div>
        <pre style={{ margin: 0, fontSize: 11, whiteSpace: "pre-wrap", color: "#7a5c48" }}>
          {chart}
        </pre>
      </div>
    );
  }
  return <div ref={ref} style={{ width: "100%", overflowX: "auto", padding: "12px 0" }} />;
}
