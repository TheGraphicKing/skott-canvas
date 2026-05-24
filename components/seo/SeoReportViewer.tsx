"use client";

import { forwardRef } from "react";
import type { RecipeReport, ReportSeverity } from "@/lib/seo-choreographer-script";

// ─── Visual tokens ────────────────────────────────────────────────────────────
// Matching the rest of the Skott app (warm cream theme). Everything is inline
// so the report renders correctly inside html2canvas and as a standalone HTML
// download.

const PAGE_BG  = "#faf7f2";
const CARD     = "#ffffff";
const BORDER   = "hsl(30,15%,87%)";
const SOFT_BG  = "hsl(36,30%,97%)";
const TEXT     = "#3a1f0e";
const MUTED    = "hsl(25,20%,42%)";
const PRIMARY  = "hsl(25,62%,25%)";
const AMBER    = "#d97706";
const GREEN    = "hsl(142,55%,32%)";

const SEVERITY: Record<ReportSeverity, { color: string; label: string }> = {
  critical: { color: "#dc2626", label: "Critical" },
  high:     { color: "#ea580c", label: "High" },
  medium:   { color: "#d97706", label: "Medium" },
  low:      { color: "#2563eb", label: "Low" },
  info:     { color: "#64748b", label: "Info" },
};

// ─── Public component ────────────────────────────────────────────────────────
export const SeoReportViewer = forwardRef<HTMLDivElement, { report: RecipeReport }>(
  function SeoReportViewer({ report }, ref) {
    const r = report;
    const scoreDelta = r.scoreSummary.after - r.scoreSummary.before;
    const scoreDeltaPct = r.scoreSummary.before > 0
      ? ((scoreDelta / r.scoreSummary.before) * 100).toFixed(1)
      : "0";
    const beatsCompetitor = r.scoreSummary.after >= r.scoreSummary.competitorAvg;

    return (
      <div
        ref={ref}
        className="skott-seo-report"
        style={{
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: TEXT, background: PAGE_BG,
          padding: "32px 40px",
          width: "100%",
          boxSizing: "border-box",
          lineHeight: 1.6,
        }}
      >
        {/* ─── Header ──────────────────────────────────────────────────────── */}
        <header style={{
          background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
          padding: "24px 28px", marginBottom: 24,
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <p style={{
                margin: 0, fontSize: 10, color: AMBER, fontWeight: 800,
                letterSpacing: "0.08em", textTransform: "uppercase",
              }}>
                {r.meta.recipeName}
              </p>
              <h1 style={{
                margin: "6px 0 4px", fontSize: 22, fontWeight: 700, color: TEXT,
                lineHeight: 1.25,
              }}>
                {r.title}
              </h1>
              <p style={{ margin: 0, fontSize: 13, color: MUTED }}>{r.subtitle}</p>
              <p style={{ margin: "8px 0 0", fontSize: 11, color: MUTED, fontFamily: "ui-monospace, monospace" }}>
                {r.meta.targetUrl} · generated {formatDate(r.generatedAt)}
              </p>
            </div>

            <div style={{
              flexShrink: 0, padding: "12px 16px", borderRadius: 8,
              background: beatsCompetitor ? `${GREEN}12` : `${AMBER}12`,
              border: `1px solid ${beatsCompetitor ? `${GREEN}40` : `${AMBER}40`}`,
              minWidth: 220, textAlign: "center",
            }}>
              <p style={{ margin: 0, fontSize: 9, color: beatsCompetitor ? GREEN : AMBER, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Score movement
              </p>
              <p style={{ margin: "6px 0 0", fontSize: 20, fontWeight: 800, fontFamily: "ui-monospace, monospace", color: TEXT }}>
                {r.scoreSummary.before.toFixed(2)} → <span style={{ color: beatsCompetitor ? GREEN : AMBER }}>{r.scoreSummary.after.toFixed(2)}</span>
              </p>
              <p style={{ margin: "3px 0 0", fontSize: 11, fontFamily: "ui-monospace, monospace", color: beatsCompetitor ? GREEN : AMBER, fontWeight: 700 }}>
                {scoreDelta >= 0 ? "+" : ""}{scoreDelta.toFixed(2)} ({scoreDeltaPct}%)
              </p>
              <p style={{ margin: "5px 0 0", fontSize: 10, color: MUTED }}>
                {r.scoreSummary.interpretation}
              </p>
            </div>
          </div>
        </header>

        {/* ─── Executive Summary ──────────────────────────────────────────── */}
        <Section title="Executive Summary">
          <div style={{ maxWidth: 760 }}>
            {r.executiveSummary.split(/\n\n+/).map((para, i) => (
              <p key={i} style={{ margin: "0 0 12px", fontSize: 13, color: TEXT, lineHeight: 1.75 }}>
                {para}
              </p>
            ))}
          </div>
        </Section>

        {/* ─── Top Findings ────────────────────────────────────────────────── */}
        <Section title={`Top Findings (${r.topFindings.length})`}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {r.topFindings.map((f, i) => {
              const sev = SEVERITY[f.severity];
              return (
                <div key={i} style={{
                  display: "flex", gap: 12,
                  padding: "12px 14px", borderRadius: 8,
                  background: CARD, border: `1px solid ${BORDER}`,
                  borderLeft: `4px solid ${sev.color}`,
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{
                        fontSize: 9, fontWeight: 800, padding: "2px 7px", borderRadius: 3,
                        background: `${sev.color}18`, color: sev.color,
                        letterSpacing: "0.06em", textTransform: "uppercase",
                      }}>
                        {sev.label}
                      </span>
                      <h3 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: TEXT }}>
                        {f.title}
                      </h3>
                    </div>
                    <p style={{ margin: "0 0 6px", fontSize: 12, color: MUTED, lineHeight: 1.6 }}>
                      {f.description}
                    </p>
                    <p style={{ margin: 0, fontSize: 11, color: TEXT, lineHeight: 1.6 }}>
                      <strong style={{ color: PRIMARY }}>Action: </strong>{f.action}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        {/* ─── Score Movement Visualization ──────────────────────────────── */}
        <Section title="Score Movement">
          <ScoreBars
            before={r.scoreSummary.before}
            after={r.scoreSummary.after}
            competitorAvg={r.scoreSummary.competitorAvg}
            metric={r.scoreSummary.metric}
          />
        </Section>

        {/* ─── Entity Coverage (optional) ──────────────────────────────────── */}
        {r.entityCoverage && (
          <Section title="Entity Coverage">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <div>
                <h4 style={subSectionLabel}>Added ({r.entityCoverage.added.length})</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {r.entityCoverage.added.map((e, i) => (
                    <span key={i} style={{
                      padding: "3px 9px", borderRadius: 4,
                      background: `${GREEN}15`, color: GREEN,
                      fontSize: 11, fontWeight: 600,
                    }}>{e}</span>
                  ))}
                </div>
              </div>
              <div>
                <h4 style={subSectionLabel}>Considered but not added ({r.entityCoverage.skipped.length})</h4>
                {r.entityCoverage.skipped.length === 0 ? (
                  <p style={{ fontSize: 11, color: MUTED, margin: 0 }}>None — every proposed entity was inserted.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {r.entityCoverage.skipped.map((s, i) => (
                      <div key={i} style={{
                        padding: "6px 10px", borderRadius: 4,
                        background: SOFT_BG, border: `1px solid ${BORDER}`,
                      }}>
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: TEXT }}>{s.entity}</p>
                        <p style={{ margin: "2px 0 0", fontSize: 10, color: MUTED, lineHeight: 1.5 }}>{s.reason}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {r.entityCoverage.highlyRelatedWords.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <h4 style={subSectionLabel}>Highly related words incorporated</h4>
                <p style={{ fontSize: 11, color: MUTED, margin: 0, lineHeight: 1.7 }}>
                  {r.entityCoverage.highlyRelatedWords.join(" · ")}
                </p>
              </div>
            )}
          </Section>
        )}

        {/* ─── Internal Links (optional) ──────────────────────────────────── */}
        {r.internalLinks && r.internalLinks.length > 0 && (
          <Section title={`Internal Links Added (${r.internalLinks.length})`}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                <tr style={{ background: SOFT_BG }}>
                  <th style={th}>Source</th>
                  <th style={th}>→</th>
                  <th style={th}>Target</th>
                  <th style={th}>Anchor text</th>
                  <th style={th}>Reason</th>
                </tr>
              </thead>
              <tbody>
                {r.internalLinks.map((link, i) => (
                  <tr key={i} style={{ background: i % 2 === 1 ? SOFT_BG : "transparent" }}>
                    <td style={tdMono}>{link.sourceUrl}</td>
                    <td style={{ ...td, color: MUTED, textAlign: "center" }}>→</td>
                    <td style={tdMono}>{link.targetUrl}</td>
                    <td style={td}>“{link.anchorText}”</td>
                    <td style={{ ...td, color: MUTED }}>{link.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        )}

        {/* ─── Site-Wide Summary (optional) ────────────────────────────────── */}
        {r.siteWideSummary && r.siteWideSummary.length > 0 && (
          <Section title={`Per-Page Summary (${r.siteWideSummary.length} pages)`}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                <tr style={{ background: SOFT_BG }}>
                  <th style={th}>Page URL</th>
                  <th style={th}>Scans</th>
                  <th style={th}>Links added</th>
                  <th style={th}>Status</th>
                  <th style={th}>Notes</th>
                </tr>
              </thead>
              <tbody>
                {r.siteWideSummary.map((row, i) => (
                  <tr key={i} style={{ background: i % 2 === 1 ? SOFT_BG : "transparent" }}>
                    <td style={tdMono}>{row.pageUrl}</td>
                    <td style={td}>{row.scansRun}</td>
                    <td style={td}>{row.linksAdded}</td>
                    <td style={td}>{row.status}</td>
                    <td style={{ ...td, color: MUTED }}>{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        )}

        {/* ─── Edits Applied (optional) ────────────────────────────────────── */}
        {r.editsApplied && r.editsApplied.length > 0 && (
          <Section title={`Edits Applied (${r.editsApplied.length})`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {r.editsApplied.map((edit, i) => (
                <div key={i} style={{
                  padding: "12px 14px", borderRadius: 8,
                  background: CARD, border: `1px solid ${BORDER}`,
                }}>
                  <p style={{
                    margin: "0 0 10px", fontSize: 10, color: PRIMARY,
                    fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase",
                  }}>
                    {edit.location}
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 8 }}>
                    <div style={{
                      padding: "8px 10px", borderRadius: 5,
                      background: "#fef2f2", border: "1px solid #fecaca",
                    }}>
                      <p style={{ margin: 0, fontSize: 9, color: "#991b1b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Original</p>
                      <p style={{ margin: "3px 0 0", fontSize: 11, color: TEXT, lineHeight: 1.6 }}>{edit.original}</p>
                    </div>
                    <div style={{
                      padding: "8px 10px", borderRadius: 5,
                      background: "#f0fdf4", border: "1px solid #bbf7d0",
                    }}>
                      <p style={{ margin: 0, fontSize: 9, color: "#166534", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Revised</p>
                      <p style={{ margin: "3px 0 0", fontSize: 11, color: TEXT, lineHeight: 1.6 }}>{edit.revised}</p>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: 11, color: MUTED, fontStyle: "italic", lineHeight: 1.5 }}>
                    <strong style={{ color: TEXT, fontStyle: "normal" }}>Why: </strong>{edit.rationale}
                  </p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ─── Recommendations ─────────────────────────────────────────────── */}
        <Section title="Recommendations">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <RecGroup label="Critical" color="#dc2626" items={r.recommendations.critical} />
            <RecGroup label="High" color="#ea580c" items={r.recommendations.high} />
            <RecGroup label="Medium" color="#d97706" items={r.recommendations.medium} />
            <RecGroup label="Quick Wins" color={GREEN} items={r.recommendations.quickWins} />
          </div>
        </Section>

        {/* ─── 30/60/90 Day Plan ──────────────────────────────────────────── */}
        <Section title="30/60/90-Day Plan">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            {[
              { label: "30 days", body: r.thirtySixtyNinetyPlan.thirtyDays },
              { label: "60 days", body: r.thirtySixtyNinetyPlan.sixtyDays },
              { label: "90 days", body: r.thirtySixtyNinetyPlan.ninetyDays },
            ].map((block, i) => (
              <div key={i} style={{
                padding: "14px 16px", borderRadius: 8,
                background: CARD, border: `1px solid ${BORDER}`,
              }}>
                <p style={{
                  margin: "0 0 8px", fontSize: 10, color: AMBER,
                  fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase",
                }}>
                  {block.label}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: TEXT, lineHeight: 1.7 }}>{block.body}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ─── Footer ──────────────────────────────────────────────────────── */}
        <footer style={{
          marginTop: 24, paddingTop: 18, borderTop: `1px solid ${BORDER}`,
          display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 14,
          fontSize: 10, color: MUTED,
        }}>
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: TEXT, fontSize: 11 }}>Run summary</p>
            <p style={{ margin: "3px 0 0", lineHeight: 1.6 }}>
              Runtime: {Math.floor(r.meta.runDurationSeconds / 60)}m {r.meta.runDurationSeconds % 60}s ·
              Equivalent human effort: {r.meta.equivalentHumanHours.toFixed(1)}h ·
              Net efficiency: ${r.meta.netSavingsUsd.toFixed(2)}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontStyle: "italic" }}>Generated by Skott SEO Agents</p>
            <p style={{ margin: "3px 0 0", fontFamily: "ui-monospace, monospace" }}>{formatDate(r.generatedAt)}</p>
          </div>
        </footer>
      </div>
    );
  },
);

// ─── Sub-components ───────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 24 }}>
      <h2 style={{
        margin: "0 0 12px", fontSize: 16, fontWeight: 700, color: PRIMARY,
        paddingBottom: 6, borderBottom: `1px solid ${BORDER}`,
      }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ScoreBars({ before, after, competitorAvg, metric }: {
  before: number; after: number; competitorAvg: number; metric: string;
}) {
  const max = Math.max(before, after, competitorAvg, 1);
  const bars: { label: string; value: number; color: string; }[] = [
    { label: "Before", value: before, color: "#94a3b8" },
    { label: "Competitor avg", value: competitorAvg, color: AMBER },
    { label: "After", value: after, color: GREEN },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ margin: 0, fontSize: 11, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Metric: {metric}
      </p>
      {bars.map((bar, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 130, fontSize: 11, color: TEXT, fontWeight: 600, flexShrink: 0 }}>{bar.label}</span>
          <div style={{
            flex: 1, height: 18, borderRadius: 4, background: SOFT_BG,
            overflow: "hidden", position: "relative",
          }}>
            <div style={{
              width: `${Math.min(100, (bar.value / max) * 100)}%`, height: "100%",
              background: bar.color, borderRadius: 4,
              transition: "width 0.6s",
            }} />
          </div>
          <span style={{ width: 56, fontSize: 12, fontFamily: "ui-monospace, monospace", color: TEXT, fontWeight: 700, textAlign: "right" }}>
            {bar.value.toFixed(2)}
          </span>
        </div>
      ))}
    </div>
  );
}

function RecGroup({ label, color, items }: { label: string; color: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 style={{
        margin: "0 0 8px", fontSize: 10, color, fontWeight: 800,
        letterSpacing: "0.07em", textTransform: "uppercase",
      }}>
        {label} ({items.length})
      </h4>
      <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 5 }}>
        {items.map((item, i) => (
          <li key={i} style={{ fontSize: 12, color: TEXT, lineHeight: 1.6 }}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

const subSectionLabel: React.CSSProperties = {
  margin: "0 0 8px", fontSize: 10, color: MUTED, fontWeight: 800,
  letterSpacing: "0.08em", textTransform: "uppercase",
};

const th: React.CSSProperties = {
  padding: "8px 10px", textAlign: "left", fontSize: 10, fontWeight: 800,
  color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em",
  borderBottom: `1px solid ${BORDER}`,
};
const td: React.CSSProperties = {
  padding: "8px 10px", color: TEXT, lineHeight: 1.5,
  borderBottom: `1px solid ${BORDER}`,
};
const tdMono: React.CSSProperties = { ...td, fontFamily: "ui-monospace, monospace", fontSize: 10 };

function formatDate(iso: string): string {
  if (!iso || iso === "PENDING") return new Date().toLocaleString();
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

// ─── Standalone HTML serializer ──────────────────────────────────────────────
// Builds a self-contained .html file with the rendered report inside. Used by
// the Download HTML button on the report modal.
export function renderReportToStandaloneHtml(report: RecipeReport, bodyHtml: string): string {
  const safeTitle = report.title.replace(/[<>&]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c] ?? c));
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <meta name="generator" content="Skott SEO Agents" />
  <style>
    body { margin: 0; background: ${PAGE_BG}; }
    .skott-seo-report * { box-sizing: border-box; }
    .skott-seo-report table { border-collapse: collapse; }
    @media print {
      body { background: white; }
      .skott-seo-report { padding: 16px 24px !important; }
    }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}
