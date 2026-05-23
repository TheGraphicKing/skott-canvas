"use client";

import { useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Sparkles, AlertCircle, CheckCircle, Loader2, Download, RefreshCw, X,
  FileText, Search, Globe, Code, Tag, Layers, Database, Trash2, Copy,
} from "lucide-react";
import { useAeoScanStore, AEO_STAGES, AeoStageId, PageKind, StageStatus } from "@/lib/aeo-scan-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";
const DARK_TEXT = "#3a1f0e";

const PAGE_ICONS: Record<PageKind, React.ElementType> = {
  homepage: Globe, docs: FileText, api: Code, pricing: Tag, integrations: Layers, blog: Search,
};
const PAGE_LABEL: Record<PageKind, string> = {
  homepage: "Homepage", docs: "Docs", api: "API", pricing: "Pricing", integrations: "Integrations", blog: "Blog",
};

function ScoreRing({ value, display, suffix, color, size = 100, stroke = 8 }: {
  value: number; display: string; suffix?: string; color: string; size?: number; stroke?: number;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - v / 100);
  return (
    <div style={{ position: "relative", width: size, height: size, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={BORDER} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <div style={{ position: "absolute", textAlign: "center", lineHeight: 1 }}>
        <div style={{ fontSize: size >= 100 ? 28 : 18, fontWeight: 800, color: DARK_TEXT }}>{display}</div>
        {suffix && <div style={{ fontSize: 10, color: MUTED, marginTop: 4 }}>{suffix}</div>}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span style={{
      display: "inline-block", width: 14, height: 14, border: `2px solid ${BORDER}`,
      borderTopColor: PRIMARY, borderRadius: "50%", animation: "spin 0.7s linear infinite",
    }} />
  );
}

function StatusBadge({ status }: { status: StageStatus }) {
  const cfg = {
    idle:    { bg: `${MUTED}18`,  color: MUTED,  label: "idle" },
    running: { bg: `${AMBER}18`,  color: AMBER,  label: "running" },
    done:    { bg: `${GREEN}18`,  color: GREEN,  label: "done" },
    error:   { bg: `${RED}18`,    color: RED,    label: "error" },
  }[status];
  return (
    <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: cfg.bg, color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

export function AeoScannerPanel() {
  const siteUrl    = useAeoScanStore((s) => s.siteUrl);
  const phase      = useAeoScanStore((s) => s.phase);
  const stages     = useAeoScanStore((s) => s.stages);
  const pipelineMsg= useAeoScanStore((s) => s.pipelineMsg);
  const errorMsg   = useAeoScanStore((s) => s.errorMsg);
  const pages      = useAeoScanStore((s) => s.pages);
  const report     = useAeoScanStore((s) => s.report);
  const startedAt  = useAeoScanStore((s) => s.startedAt);
  const history    = useAeoScanStore((s) => s.history);
  const hydrated   = useAeoScanStore((s) => s.hydratedFromDB);
  const setSiteUrl = useAeoScanStore((s) => s.setSiteUrl);
  const startScan  = useAeoScanStore((s) => s.startScan);
  const cancel     = useAeoScanStore((s) => s.cancel);
  const reset      = useAeoScanStore((s) => s.reset);
  const loadFromDB = useAeoScanStore((s) => s.loadFromDB);
  const loadHistory= useAeoScanStore((s) => s.loadHistory);
  const deleteScan = useAeoScanStore((s) => s.deleteScan);

  // Auto-load latest scan + history from MongoDB on first mount.
  useEffect(() => {
    if (!hydrated) void loadFromDB();
    void loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const running = phase === "running";
  const run = useCallback(() => { void startScan(); }, [startScan]);

  const elapsed = startedAt && running ? Math.round((Date.now() - new Date(startedAt).getTime()) / 1000) : null;
  const doneCount = AEO_STAGES.filter(s => stages[s.id] === "done").length;
  const totalStages = AEO_STAGES.length;
  const pct = Math.round((doneCount / totalStages) * 100);

  const downloadReport = () => {
    if (!report) return;
    const md = renderReportMarkdown(report);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aeo-report-${new URL(report.siteUrl).hostname}-${report.startedAt.slice(0,10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJson = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aeo-report-${new URL(report.siteUrl).hostname}-${report.startedAt.slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const dimColor = (v: number) => v >= 18 ? GREEN : v >= 12 ? AMBER : RED;
  const scoreColor = (v: number) => v >= 80 ? GREEN : v >= 60 ? AMBER : RED;

  return (
    <div className="flex flex-col gap-5">
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Hero banner */}
      <div className="rounded-2xl p-6" style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, hsl(25,62%,30%) 100%)`, color: "#fff" }}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(255,255,255,0.18)" }}>
            <Sparkles size={22} color="#fff" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold" style={{ margin: 0 }}>AI Visibility Scanner</h2>
            <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.85)", margin: 0 }}>
              Crawls homepage · docs · API · pricing · integrations · blog. Extracts AEO signals, scores them with an analyzer agent, and returns a prioritized fix list.
            </p>
          </div>
          {running && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full shrink-0" style={{ background: "rgba(255,255,255,0.18)" }}>
              <Loader2 size={13} className="animate-spin" />
              <span className="text-xs font-bold">{doneCount}/{totalStages} · {pct}%{elapsed != null ? ` · ${elapsed}s` : ""}</span>
            </div>
          )}
        </div>
      </div>

      {/* URL input + actions */}
      <div className="rounded-xl p-4 flex items-center gap-3" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <input
          type="text" value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} disabled={running}
          placeholder="https://yoursite.com"
          className="flex-1 px-3 py-2.5 rounded-lg text-sm outline-none disabled:opacity-60"
          style={{ background: PAGE_BG, border: `1.5px solid ${BORDER}`, color: DARK_TEXT }}
        />
        <button
          onClick={run} disabled={running}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold"
          style={{ background: running ? `${PRIMARY}80` : PRIMARY, color: "#fff", border: "none", cursor: running ? "wait" : "pointer", boxShadow: `0 2px 10px ${PRIMARY}40` }}
        >
          {running ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {running ? "Scanning…" : phase === "done" ? "Re-scan" : "Run AI Visibility Scan"}
        </button>
        {running && (
          <button onClick={cancel} className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-semibold"
            style={{ background: "#fff", color: MUTED, border: `1.5px solid ${BORDER}`, cursor: "pointer" }}>
            <X size={13} /> Cancel
          </button>
        )}
        {!running && (phase === "done" || phase === "error") && (
          <button onClick={reset} className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-semibold"
            style={{ background: "#fff", color: MUTED, border: `1.5px solid ${BORDER}`, cursor: "pointer" }}>
            <RefreshCw size={13} /> Reset
          </button>
        )}
      </div>

      {/* Saved scans (Mongo-backed history) */}
      {history.length > 0 && (
        <div className="rounded-xl p-4" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div className="flex items-center gap-2 mb-3">
            <Database size={13} style={{ color: PRIMARY }} />
            <div style={{ fontSize: 12, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Saved scans</div>
            <span style={{ fontSize: 11, color: MUTED }}>· stored in MongoDB · click to reload</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map(h => {
              const active = report?.siteUrl === h.siteUrl;
              return (
                <div key={h.siteUrl} className="flex items-center gap-1" style={{
                  background: active ? "#fff" : PAGE_BG,
                  border: `1.5px solid ${active ? PRIMARY : BORDER}`,
                  borderRadius: 99, padding: "4px 4px 4px 12px",
                }}>
                  <button onClick={() => { setSiteUrl(h.siteUrl); void loadFromDB(h.siteUrl); }} className="flex items-center gap-2" style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: DARK_TEXT }}>{new URL(h.siteUrl).hostname}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 99, background: `${scoreColor(h.overall.score)}15`, color: scoreColor(h.overall.score) }}>{h.overall.score}</span>
                    <span style={{ fontSize: 10, color: MUTED }}>{new Date(h.updatedAt).toLocaleDateString()}</span>
                  </button>
                  <button onClick={() => void deleteScan(h.siteUrl)} title="Delete saved scan" style={{ background: "transparent", border: "none", cursor: "pointer", color: MUTED, padding: 4, display: "flex", alignItems: "center", borderRadius: 99 }}>
                    <Trash2 size={11} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Error */}
      {errorMsg && phase === "error" && (
        <div className="flex items-start gap-3 rounded-xl p-4" style={{ background: `${RED}10`, border: `1px solid ${RED}30` }}>
          <AlertCircle size={16} style={{ color: RED, marginTop: 2, flexShrink: 0 }} />
          <p style={{ fontSize: 13, color: RED, margin: 0 }}>{errorMsg}</p>
        </div>
      )}

      {/* Pipeline stages */}
      {(running || phase === "done") && (
        <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div className="flex items-center justify-between mb-3">
            <div style={{ fontSize: 12, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Pipeline</div>
            <div style={{ fontSize: 11, color: MUTED }}>{pipelineMsg}</div>
          </div>
          <div style={{ height: 5, background: BORDER, borderRadius: 99, overflow: "hidden", marginBottom: 14 }}>
            <div style={{ width: `${pct}%`, height: "100%", background: PRIMARY, borderRadius: 99, transition: "width 0.4s" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {AEO_STAGES.map((s, i) => {
              const status = stages[s.id as AeoStageId];
              const isActive = status === "running";
              const isDone = status === "done";
              return (
                <div key={s.id} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 14px", borderRadius: 10,
                  background: isActive ? "#fff" : isDone ? `${GREEN}08` : PAGE_BG,
                  border: `1px solid ${isActive ? PRIMARY : isDone ? `${GREEN}30` : BORDER}`,
                  borderLeft: `3px solid ${isActive ? PRIMARY : isDone ? GREEN : "transparent"}`,
                  transition: "all 0.2s",
                }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: "50%",
                    background: isDone ? GREEN : isActive ? `${PRIMARY}18` : PAGE_BG,
                    border: isActive ? `2px solid ${PRIMARY}` : isDone ? "none" : `1.5px solid ${BORDER}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 800, color: isDone ? "#fff" : isActive ? PRIMARY : MUTED, flexShrink: 0,
                  }}>
                    {isDone ? <CheckCircle size={13} color="#fff" /> : isActive ? <Spinner /> : i + 1}
                  </div>
                  <span style={{ fontSize: 16 }}>{s.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: isActive ? 700 : 600, color: DARK_TEXT }}>{s.label}</div>
                  </div>
                  <StatusBadge status={status} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Page-level results during/after scan */}
      {pages.length > 0 && (
        <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 12 }}>Pages scanned</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
            {pages.map(p => {
              const Icon = PAGE_ICONS[p.kind];
              const status = p.missing ? "missing" : p.finalScore != null ? "scored" : p.tech ? "analyzing" : p.h1 ? "extracted" : "crawled";
              const score = p.finalScore ?? p.tech?.total;
              return (
                <motion.div
                  key={p.kind}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  style={{
                    background: "#fff", border: `1px solid ${p.missing ? RED + "40" : BORDER}`,
                    borderRadius: 11, padding: 12, display: "flex", flexDirection: "column", gap: 8,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: `${PRIMARY}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={14} style={{ color: PRIMARY }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{PAGE_LABEL[p.kind]}</div>
                      <div style={{ fontSize: 10.5, color: MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.url}</div>
                    </div>
                    {score != null ? (
                      <span style={{
                        fontSize: 12, fontWeight: 800, padding: "3px 8px", borderRadius: 6,
                        background: `${scoreColor(score)}15`, color: scoreColor(score), border: `1px solid ${scoreColor(score)}30`,
                      }}>{score}</span>
                    ) : p.missing ? (
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99, background: `${RED}15`, color: RED, border: `1px solid ${RED}30` }}>missing</span>
                    ) : (
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99, background: `${MUTED}15`, color: MUTED }}>{status}</span>
                    )}
                  </div>
                  {p.h1 && <div style={{ fontSize: 11, color: DARK_TEXT, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><strong>H1:</strong> {p.h1}</div>}
                  {p.schemaTypes && p.schemaTypes.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {p.schemaTypes.slice(0, 4).map(t => (
                        <span key={t} style={{ fontSize: 10, padding: "1px 6px", borderRadius: 4, background: `${BLUE}12`, color: BLUE, border: `1px solid ${BLUE}25` }}>{t}</span>
                      ))}
                    </div>
                  )}
                  {p.notes && <div style={{ fontSize: 10.5, color: MUTED, lineHeight: 1.4, fontStyle: "italic" }}>{p.notes}</div>}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Final report */}
      {report && (
        <>
          {/* Hero score */}
          <div className="rounded-xl p-6" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Overall AI Visibility</div>
                <div style={{ fontSize: 13, color: DARK_TEXT, marginTop: 2 }}>{report.siteUrl}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={downloadReport} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "#fff", color: PRIMARY, border: `1px solid ${PRIMARY}30`, cursor: "pointer" }}>
                  <Download size={12} /> Markdown
                </button>
                <button onClick={downloadJson} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "#fff", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer" }}>
                  <Download size={12} /> JSON
                </button>
              </div>
            </div>
            <div className="flex items-center gap-6 flex-wrap">
              <ScoreRing value={report.overall.score} display={`${report.overall.score}`} suffix="/100" color={scoreColor(report.overall.score)} size={140} stroke={12} />
              <div style={{ textAlign: "center" }}>
                <div style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  width: 72, height: 72, borderRadius: "50%",
                  background: `${scoreColor(report.overall.score)}18`, color: scoreColor(report.overall.score),
                  fontSize: 28, fontWeight: 900, marginBottom: 6,
                }}>{report.overall.grade}</div>
                <div style={{ fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Grade</div>
              </div>
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Citation likelihood</div>
                <div style={{
                  display: "inline-block", padding: "5px 14px", borderRadius: 99,
                  background: report.overall.citationLikelihood === "high" ? `${GREEN}18` : report.overall.citationLikelihood === "medium" ? `${AMBER}18` : `${RED}18`,
                  color: report.overall.citationLikelihood === "high" ? GREEN : report.overall.citationLikelihood === "medium" ? AMBER : RED,
                  fontSize: 13, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em",
                }}>
                  {report.overall.citationLikelihood}
                </div>
                <p style={{ fontSize: 13, color: DARK_TEXT, margin: "12px 0 0", lineHeight: 1.55 }}>{report.summary}</p>
              </div>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-4 gap-3 mt-5">
              {[
                { label: "Definition Clarity", v: report.dimensions.definitionClarity },
                { label: "Schema Coverage",    v: report.dimensions.schemaCoverage    },
                { label: "Structure",          v: report.dimensions.structure         },
                { label: "Citability",         v: report.dimensions.citability        },
              ].map(d => (
                <div key={d.label} style={{ background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "14px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <ScoreRing value={(d.v / 25) * 100} display={`${d.v}`} suffix="/25" color={dimColor(d.v)} size={72} stroke={6} />
                  <div style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT, textAlign: "center" }}>{d.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Keyword opportunities */}
          {report.keywords && report.keywords.length > 0 && (
            <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
              <div className="flex items-center gap-2 mb-1">
                <Search size={14} style={{ color: PRIMARY }} />
                <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Keywords to add for AEO</div>
                <span style={{ fontSize: 10.5, color: MUTED }}>· {report.keywords.length} suggestions</span>
              </div>
              <p style={{ fontSize: 12, color: MUTED, margin: "4px 0 14px", lineHeight: 1.5 }}>
                Question-form and comparison queries that answer engines are most likely to cite. Use them as H1s, FAQ items, and meta titles on the suggested page.
              </p>

              {/* Group by intent */}
              {(["definition", "comparison", "how-to", "transactional", "navigational"] as const).map(intent => {
                const items = report.keywords.filter(k => k.intent === intent);
                if (items.length === 0) return null;
                const intentColor =
                  intent === "definition" ? BLUE :
                  intent === "comparison" ? PRIMARY :
                  intent === "how-to" ? AMBER :
                  intent === "transactional" ? GREEN : MUTED;
                return (
                  <div key={intent} style={{ marginBottom: 12 }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span style={{ fontSize: 10.5, fontWeight: 800, padding: "2px 8px", borderRadius: 99, background: `${intentColor}15`, color: intentColor, textTransform: "uppercase", letterSpacing: "0.06em" }}>{intent}</span>
                      <span style={{ fontSize: 10.5, color: MUTED }}>· {items.length}</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {items.map((k, i) => {
                        const diffColor = k.difficulty === "low" ? GREEN : k.difficulty === "medium" ? AMBER : RED;
                        return (
                          <div key={i} style={{
                            background: PAGE_BG, border: `1px solid ${BORDER}`, borderLeft: `3px solid ${intentColor}`,
                            borderRadius: 10, padding: "10px 12px",
                            display: "flex", alignItems: "flex-start", gap: 10,
                          }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{k.keyword}</span>
                                <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: `${diffColor}15`, color: diffColor }}>{k.difficulty}</span>
                                <span style={{ fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 99, background: `${MUTED}12`, color: MUTED }}>
                                  → {k.suggestedPage}
                                </span>
                              </div>
                              <div style={{ fontSize: 11.5, color: MUTED, marginTop: 3, lineHeight: 1.5 }}>{k.rationale}</div>
                            </div>
                            <button
                              onClick={() => { navigator.clipboard.writeText(k.keyword).catch(() => {}); }}
                              title="Copy keyword"
                              className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded shrink-0"
                              style={{ background: "#fff", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer" }}
                            >
                              <Copy size={10} /> Copy
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => { navigator.clipboard.writeText(report.keywords.map(k => k.keyword).join("\n")).catch(() => {}); }}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg"
                  style={{ background: "#fff", color: PRIMARY, border: `1px solid ${PRIMARY}30`, cursor: "pointer" }}
                >
                  <Copy size={12} /> Copy all keywords
                </button>
                <button
                  onClick={() => {
                    const csv = "keyword,intent,difficulty,suggested_page,rationale\n" + report.keywords.map(k =>
                      [k.keyword, k.intent, k.difficulty, k.suggestedPage, `"${k.rationale.replace(/"/g, '""')}"`].join(",")
                    ).join("\n");
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url; a.download = `aeo-keywords-${new URL(report.siteUrl).hostname}.csv`; a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg"
                  style={{ background: "#fff", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer" }}
                >
                  <Download size={12} /> Download CSV
                </button>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {report.recommendations.length > 0 && (
            <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} style={{ color: PRIMARY }} />
                <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>AEO Recommendations</div>
                <span style={{ fontSize: 10.5, color: MUTED }}>· {report.recommendations.length} actions</span>
              </div>
              <div className="flex flex-col gap-2">
                {report.recommendations.map((r, i) => {
                  const priColor = r.priority === "critical" ? RED : r.priority === "high" ? AMBER : r.priority === "medium" ? BLUE : MUTED;
                  const effColor = r.effort === "low" ? GREEN : r.effort === "medium" ? AMBER : RED;
                  return (
                    <div key={i} style={{ background: PAGE_BG, border: `1px solid ${BORDER}`, borderLeft: `3px solid ${priColor}`, borderRadius: 10, padding: 12 }}>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{r.title}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: `${priColor}18`, color: priColor }}>{r.priority}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: `${effColor}15`, color: effColor }}>{r.effort} effort</span>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 99, background: `${GREEN}15`, color: GREEN }}>+{r.points} pts</span>
                        {r.appliesTo && r.appliesTo.length > 0 && (
                          <span style={{ fontSize: 10, color: MUTED }}>· {r.appliesTo.join(", ")}</span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.55 }}>{r.description}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function renderReportMarkdown(report: import("@/lib/aeo-scan-store").AeoReport): string {
  const lines: string[] = [];
  lines.push(`# AEO Visibility Report — ${report.siteUrl}`);
  lines.push("");
  lines.push(`_Scanned: ${report.startedAt} → ${report.finishedAt}_`);
  lines.push("");
  lines.push(`## Overall`);
  lines.push(`- **Score**: ${report.overall.score}/100 (grade ${report.overall.grade})`);
  lines.push(`- **Citation likelihood**: ${report.overall.citationLikelihood.toUpperCase()}`);
  lines.push("");
  lines.push(`## Summary`);
  lines.push(report.summary);
  lines.push("");
  lines.push(`## Dimensions`);
  lines.push(`| Dimension | Score |`);
  lines.push(`|---|---|`);
  lines.push(`| Definition Clarity | ${report.dimensions.definitionClarity}/25 |`);
  lines.push(`| Schema Coverage    | ${report.dimensions.schemaCoverage}/25 |`);
  lines.push(`| Structure          | ${report.dimensions.structure}/25 |`);
  lines.push(`| Citability         | ${report.dimensions.citability}/25 |`);
  lines.push("");
  lines.push(`## Pages`);
  for (const p of report.pages) {
    lines.push(`### ${p.kind} — ${p.url}`);
    lines.push(`- Score: **${p.finalScore}/100** (agent ${p.agentScore}, deterministic ${p.tech?.total ?? "-"})`);
    if (p.agentNotes) lines.push(`- Notes: _${p.agentNotes}_`);
    lines.push("");
  }
  lines.push(`## Recommendations`);
  for (const r of report.recommendations) {
    lines.push(`### ${r.title}`);
    lines.push(`- Priority: **${r.priority}** · Effort: **${r.effort}** · Expected gain: +${r.points} pts`);
    lines.push(`- Applies to: ${r.appliesTo.join(", ")}`);
    lines.push(`- ${r.description}`);
    lines.push("");
  }
  return lines.join("\n");
}
