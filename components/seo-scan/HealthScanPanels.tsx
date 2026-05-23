"use client";

import { useCallback, useRef } from "react";
import { useSeoScanStore } from "@/lib/seo-scan-store";
import {
  Search, TrendingUp, Shield, AlertCircle, CheckCircle, Lock,
} from "lucide-react";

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

type SkillId = "crawler" | "queue" | "extract" | "analyzer";
type SkillStatus = "idle" | "running" | "done" | "error";

interface AuditResult {
  summary: { totalScore: number; grade: string };
  discovery: { score: number };
  identity: { score: number };
  auth: { score: number };
  ux: { score: number };
}

const SKILL_META: { id: SkillId; label: string; icon: string }[] = [
  { id: "crawler",  label: "Crawler Worker",  icon: "🕷️" },
  { id: "queue",    label: "Page Queue",       icon: "📋" },
  { id: "extract",  label: "HTML Extraction",  icon: "🔬" },
  { id: "analyzer", label: "Analyzer",         icon: "🧠" },
];

function SkillSpinner() {
  return (
    <span style={{
      display: "inline-block", width: 14, height: 14,
      border: `2px solid ${BORDER}`, borderTopColor: PRIMARY,
      borderRadius: "50%", animation: "spin 0.7s linear infinite", flexShrink: 0,
    }} />
  );
}

function StatusBadge({ status }: { status: SkillStatus }) {
  const cfg = {
    idle:    { bg: `${MUTED}18`,  color: MUTED,  label: "idle" },
    running: { bg: `${AMBER}18`,  color: AMBER,  label: "running" },
    done:    { bg: `${GREEN}18`,  color: GREEN,  label: "done" },
    error:   { bg: `${RED}18`,    color: RED,    label: "error" },
  }[status];
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: "2px 8px",
      borderRadius: 99, background: cfg.bg, color: cfg.color,
    }}>
      {cfg.label}
    </span>
  );
}

function ScoreRing({
  value, display, suffix, color, size = 100, stroke = 8,
}: {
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
        <circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div style={{ position: "absolute", textAlign: "center", lineHeight: 1 }}>
        <div style={{ fontSize: size >= 100 ? 28 : 18, fontWeight: 800, color: DARK_TEXT }}>{display}</div>
        {suffix && <div style={{ fontSize: 10, color: MUTED, marginTop: 4 }}>{suffix}</div>}
      </div>
    </div>
  );
}

export function HealthScanPanel({
  onAuditComplete,
}: {
  onAuditComplete?: (result: AuditResult, siteUrl: string) => void;
}) {
  const phase = useSeoScanStore((s) => s.phase);
  const siteUrl = useSeoScanStore((s) => s.siteUrl);
  const skills = useSeoScanStore((s) => s.skills) as Record<SkillId, SkillStatus>;
  const pipelineMsg = useSeoScanStore((s) => s.pipelineMsg);
  const errorMsg = useSeoScanStore((s) => s.errorMsg);
  const auditResult = useSeoScanStore((s) => s.auditResult) as AuditResult | null;
  const setSiteUrl = useSeoScanStore((s) => s.setSiteUrl);
  const startScan = useSeoScanStore((s) => s.startScan);
  const reset = useSeoScanStore((s) => s.reset);

  const runScan = useCallback(() => { void startScan(); }, [startScan]);
  const handleRerun = () => { reset(); };

  const prevPhase = useRef<typeof phase>("idle");
  if (phase === "done" && prevPhase.current !== "done" && auditResult) {
    prevPhase.current = "done";
    onAuditComplete?.(auditResult, siteUrl);
  } else if (phase !== "done") {
    prevPhase.current = phase;
  }

  const gradeColor = (g: string) => {
    if (g === "A" || g === "A+") return GREEN;
    if (g === "B") return AMBER;
    return RED;
  };

  return (
    <div style={{
      background: CARD, border: `1.5px solid ${BORDER}`,
      borderRadius: 16, overflow: "hidden",
    }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{
        padding: "16px 20px", borderBottom: `1px solid ${BORDER}`,
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, background: `${PRIMARY}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Shield size={18} style={{ color: PRIMARY }} />
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>Health Scan</div>
          <div style={{ fontSize: 11, color: MUTED }}>Deep crawl &amp; technical analysis</div>
        </div>
      </div>

      <div style={{ padding: 20, minHeight: 320 }}>
        {phase === "idle" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 24, paddingBottom: 16, gap: 12 }}>
            <div style={{ position: "relative", width: 64, height: 64 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid ${BORDER}` }} />
              <div style={{ position: "absolute", inset: 8, borderRadius: "50%", border: `3px solid ${MUTED}`, opacity: 0.4 }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Search size={22} style={{ color: PRIMARY }} />
              </div>
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT }}>Website Health Scan</div>
            <div style={{ fontSize: 12, color: MUTED, textAlign: "center", maxWidth: 280 }}>
              Crawls every page, checks technical health, and scores key SEO dimensions.
            </div>
            <input
              type="text" value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="https://yoursite.com"
              style={{
                width: "100%", maxWidth: 320, padding: "9px 14px", borderRadius: 10,
                border: `1.5px solid ${BORDER}`, background: PAGE_BG, color: DARK_TEXT,
                fontSize: 13, outline: "none", boxSizing: "border-box",
              }}
            />
            <button onClick={runScan} style={{
              padding: "10px 28px", borderRadius: 10, background: PRIMARY, color: "#fff",
              fontSize: 13, fontWeight: 700, cursor: "pointer", border: "none",
            }}>
              Run Health Scan
            </button>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 4 }}>
              {SKILL_META.map((s) => (
                <span key={s.id} style={{
                  fontSize: 11, padding: "4px 10px", borderRadius: 99,
                  background: PAGE_BG, border: `1px solid ${BORDER}`, color: MUTED,
                }}>
                  {s.icon} {s.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {phase === "running" && (() => {
          const doneCount = SKILL_META.filter(s => skills[s.id] === "done").length;
          const total = SKILL_META.length;
          const pct = Math.round((doneCount / total) * 100);
          const currentIdx = SKILL_META.findIndex(s => skills[s.id] === "running");
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ padding: "14px 16px", borderRadius: 12, background: `${PRIMARY}08`, border: `1px solid ${PRIMARY}25` }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <SkillSpinner />
                    <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Scanning {siteUrl.replace(/^https?:\/\//, "")}</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY }}>{doneCount} / {total} stages · {pct}%</span>
                </div>
                <div style={{ height: 5, background: BORDER, borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: PRIMARY, borderRadius: 99, transition: "width 0.4s" }} />
                </div>
                <div style={{ fontSize: 11, color: MUTED, marginTop: 8 }}>{pipelineMsg}</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {SKILL_META.map((s, i) => {
                  const status = skills[s.id];
                  const isActive = status === "running";
                  const isDone = status === "done";
                  const isLocked = status === "idle" && i > currentIdx && currentIdx !== -1;
                  return (
                    <div key={s.id} style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "12px 14px", borderRadius: 11,
                      background: isActive ? "#fff" : isDone ? `${GREEN}08` : PAGE_BG,
                      border: `1px solid ${isActive ? PRIMARY : isDone ? `${GREEN}30` : BORDER}`,
                      borderLeft: `3px solid ${isActive ? PRIMARY : isDone ? GREEN : "transparent"}`,
                      opacity: isLocked ? 0.45 : 1, transition: "all 0.2s",
                    }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                        background: isDone ? GREEN : isActive ? `${PRIMARY}18` : PAGE_BG,
                        border: isActive ? `2px solid ${PRIMARY}` : isDone ? "none" : `1.5px solid ${BORDER}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 11, fontWeight: 800,
                        color: isDone ? "#fff" : isActive ? PRIMARY : MUTED,
                      }}>
                        {isDone ? <CheckCircle size={14} color="#fff" /> : isActive ? <SkillSpinner /> : i + 1}
                      </div>
                      <span style={{ fontSize: 18 }}>{s.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: isActive ? 700 : 600, color: DARK_TEXT }}>{s.label}</div>
                        <div style={{ fontSize: 11, color: MUTED, marginTop: 1 }}>
                          {isDone ? "Complete" : isActive ? "Running now…" : isLocked ? "Waiting" : "Queued"}
                        </div>
                      </div>
                      <StatusBadge status={status} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {phase === "done" && auditResult && (() => {
          const total = auditResult.summary.totalScore;
          const totalPct = Math.round((total / 80) * 100);
          const gColor = gradeColor(auditResult.summary.grade);
          const dimensions = [
            { label: "Discovery", score: auditResult.discovery.score },
            { label: "Identity",  score: auditResult.identity.score },
            { label: "Auth",      score: auditResult.auth.score },
            { label: "UX",        score: auditResult.ux.score },
          ];
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{
                background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 22,
                display: "flex", alignItems: "center", gap: 22, justifyContent: "center",
              }}>
                <ScoreRing value={totalPct} display={`${total}`} suffix="/80" color={gColor} size={130} stroke={11} />
                <div style={{ textAlign: "center" }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    width: 72, height: 72, borderRadius: "50%",
                    background: `${gColor}18`, color: gColor,
                    fontSize: 28, fontWeight: 900, marginBottom: 6,
                  }}>{auditResult.summary.grade}</div>
                  <div style={{ fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Grade</div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                {dimensions.map((d) => {
                  const c = d.score >= 70 ? GREEN : d.score >= 50 ? AMBER : RED;
                  return (
                    <div key={d.label} style={{
                      background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 8px",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                    }}>
                      <ScoreRing value={d.score} display={`${d.score}`} color={c} size={68} stroke={6} />
                      <div style={{ fontSize: 11, fontWeight: 700, color: DARK_TEXT }}>{d.label}</div>
                    </div>
                  );
                })}
              </div>

              <button onClick={handleRerun} style={{
                alignSelf: "flex-end", padding: "8px 20px", borderRadius: 10,
                background: PAGE_BG, color: PRIMARY, border: `1.5px solid ${BORDER}`,
                fontSize: 12, fontWeight: 700, cursor: "pointer",
              }}>
                Re-run
              </button>
            </div>
          );
        })()}

        {phase === "error" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, paddingTop: 32, paddingLeft: 16, paddingRight: 16 }}>
            <AlertCircle size={32} style={{ color: RED }} />
            <div style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT }}>Scan failed</div>
            <div style={{ fontSize: 12, color: MUTED, textAlign: "center", maxWidth: 380, lineHeight: 1.55 }}>
              {errorMsg || "Check the site URL and try again."}
            </div>
            <button onClick={handleRerun} style={{
              padding: "9px 24px", borderRadius: 10, background: PRIMARY, color: "#fff",
              border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer",
            }}>
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface RecoItem { title: string; points: number; effort: string; description: string; }
interface RecoCategory { category: string; score: number; items: RecoItem[]; }
interface Recommendations { categories: RecoCategory[]; estimatedScoreAfter: number; }

export function SeoOpportunitiesPanel() {
  const auditResult = useSeoScanStore((s) => s.auditResult) as AuditResult | null;
  const locked = auditResult === null;
  const phase = useSeoScanStore((s) => s.recoPhase);
  const recos = useSeoScanStore((s) => s.recoData) as Recommendations | null;
  const checked = useSeoScanStore((s) => s.recoChecked);
  const toggleChecked = useSeoScanStore((s) => s.toggleRecoChecked);
  const startRecos = useSeoScanStore((s) => s.startRecos);

  const totalPts = recos?.categories.flatMap((c) => c.items).reduce((s, i) => s + (checked[i.title] ? 0 : i.points), 0) ?? 0;
  const runRecos = useCallback(() => { void startRecos(); }, [startRecos]);

  const effortColor = (effort: string) => {
    if (effort === "low") return GREEN;
    if (effort === "medium") return AMBER;
    return RED;
  };

  return (
    <div style={{
      background: CARD, border: `1.5px solid ${BORDER}`, borderRadius: 16,
      overflow: "hidden", opacity: locked ? 0.7 : 1, transition: "opacity 0.3s",
    }}>
      <div style={{
        padding: "16px 20px", borderBottom: `1px solid ${BORDER}`,
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, background: `${BLUE}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <TrendingUp size={18} style={{ color: BLUE }} />
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>Opportunities</div>
          <div style={{ fontSize: 11, color: MUTED }}>AI-generated improvement plan</div>
        </div>
      </div>

      <div style={{ padding: 20, minHeight: 320 }}>
        {locked && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 12 }}>
            <Lock size={32} style={{ color: MUTED }} />
            <div style={{ fontSize: 14, fontWeight: 600, color: MUTED }}>Complete Health Scan first</div>
            <div style={{ fontSize: 12, color: MUTED, textAlign: "center", maxWidth: 240 }}>
              Run the Health Scan on the left to unlock opportunity recommendations.
            </div>
          </div>
        )}

        {!locked && phase === "idle" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 12 }}>
            <TrendingUp size={32} style={{ color: BLUE }} />
            <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>Health Scan complete!</div>
            <div style={{ fontSize: 12, color: MUTED, textAlign: "center", maxWidth: 260 }}>
              Generate a prioritised list of improvements based on your audit.
            </div>
            <button onClick={runRecos} style={{
              padding: "10px 28px", borderRadius: 10, background: BLUE, color: "#fff",
              fontSize: 13, fontWeight: 700, cursor: "pointer", border: "none", marginTop: 8,
            }}>
              Generate Opportunities
            </button>
          </div>
        )}

        {!locked && phase === "loading" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 16 }}>
            <span style={{
              width: 36, height: 36, border: `3px solid ${BORDER}`, borderTopColor: BLUE,
              borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block",
            }} />
            <div style={{ fontSize: 14, fontWeight: 600, color: MUTED }}>Analysing audit data…</div>
          </div>
        )}

        {!locked && phase === "done" && recos && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 14px", borderRadius: 10,
              background: `${GREEN}10`, border: `1px solid ${GREEN}30`,
            }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: GREEN }}>
                Estimated score after: <strong>{recos.estimatedScoreAfter}</strong>
              </span>
              <span style={{ fontSize: 11, color: MUTED }}>+{totalPts} pts remaining</span>
            </div>

            {recos.categories.map((cat) => (
              <div key={cat.category}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{cat.category}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
                    background: cat.score >= 70 ? `${GREEN}18` : cat.score >= 50 ? `${AMBER}18` : `${RED}18`,
                    color: cat.score >= 70 ? GREEN : cat.score >= 50 ? AMBER : RED,
                  }}>
                    {cat.score}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {cat.items.map((item) => (
                    <div key={item.title} onClick={() => toggleChecked(item.title)} style={{
                      padding: "10px 12px", borderRadius: 10,
                      background: checked[item.title] ? `${GREEN}08` : PAGE_BG,
                      border: `1px solid ${checked[item.title] ? GREEN + "40" : BORDER}`,
                      cursor: "pointer", display: "flex", gap: 10, alignItems: "flex-start",
                      opacity: checked[item.title] ? 0.65 : 1, transition: "all 0.2s",
                    }}>
                      <div style={{
                        width: 16, height: 16, borderRadius: 4, flexShrink: 0, marginTop: 1,
                        border: `2px solid ${checked[item.title] ? GREEN : BORDER}`,
                        background: checked[item.title] ? GREEN : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        {checked[item.title] && <CheckCircle size={10} color="#fff" />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{item.title}</span>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: "1px 6px",
                            borderRadius: 99, background: `${GREEN}18`, color: GREEN,
                          }}>+{item.points}pts</span>
                          <span style={{
                            fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 99,
                            background: `${effortColor(item.effort)}15`, color: effortColor(item.effort),
                          }}>{item.effort}</span>
                        </div>
                        <div style={{ fontSize: 11, color: MUTED }}>{item.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {!locked && phase === "error" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, paddingTop: 60 }}>
            <AlertCircle size={28} style={{ color: RED }} />
            <div style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT }}>Failed to generate recommendations</div>
            <button onClick={runRecos} style={{
              padding: "8px 22px", borderRadius: 10, background: BLUE, color: "#fff",
              border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer",
            }}>
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
