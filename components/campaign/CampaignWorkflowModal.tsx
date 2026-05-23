"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Check, ChevronRight, FileText, Palette, Mail, Share2,
  DollarSign, Rocket, Loader2, RefreshCcw, ExternalLink,
} from "lucide-react";
import { useCampaignStore, CampaignBrief, CampaignObjective, ActiveCampaign } from "@/lib/campaign-store";
import { LaunchPanel } from "@/components/shared/LaunchPanel";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const DARK_TEXT = "#3a1f0e";
const SIDEBAR_BG = "#3a1f0e";

// ─── Stage Config ─────────────────────────────────────────────────────────────
const STAGES = [
  { id: "brief",     label: "Campaign Brief",  Icon: FileText    },
  { id: "content",   label: "Content Studio",  Icon: FileText    },
  { id: "creative",  label: "Creative Hub",    Icon: Palette     },
  { id: "email",     label: "Email & CRM",     Icon: Mail        },
  { id: "social",    label: "Social",          Icon: Share2      },
  { id: "paid",      label: "Paid Media",      Icon: DollarSign  },
  { id: "launch",    label: "Launch",          Icon: Rocket      },
] as const;
type StageId = typeof STAGES[number]["id"];

// ─── Helpers ─────────────────────────────────────────────────────────────────
async function readSSE(
  url: string,
  body: Record<string, unknown>,
  onEvent: (event: string, data: unknown) => void
): Promise<void> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    let eventName = "message";
    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        const raw = line.slice(5).trim();
        try { onEvent(eventName, JSON.parse(raw)); } catch { onEvent(eventName, raw); }
        eventName = "message";
      }
    }
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Spinner() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
      style={{ display: "inline-flex" }}
    >
      <Loader2 size={18} color={PRIMARY} />
    </motion.div>
  );
}

function SkeletonBlock({ height = 20, width = "100%" }: { height?: number; width?: string }) {
  return (
    <motion.div
      animate={{ opacity: [0.4, 0.8, 0.4] }}
      transition={{ repeat: Infinity, duration: 1.4 }}
      style={{ height, width, background: BORDER, borderRadius: 6 }}
    />
  );
}

function TabBar({
  tabs,
  active,
  onSelect,
}: {
  tabs: string[];
  active: string;
  onSelect: (t: string) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 4, borderBottom: `1px solid ${BORDER}`, marginBottom: 16 }}>
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onSelect(t)}
          style={{
            padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer",
            border: "none", background: "transparent",
            borderBottom: active === t ? `2px solid ${PRIMARY}` : "2px solid transparent",
            color: active === t ? PRIMARY : MUTED,
          }}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>{children}</div>;
}

function InputField({
  label, value, onChange, placeholder, type = "text", textarea = false,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; textarea?: boolean;
}) {
  const style: React.CSSProperties = {
    width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`,
    borderRadius: 8, padding: "9px 12px", fontSize: 13, color: DARK_TEXT,
    outline: "none", boxSizing: "border-box", resize: "vertical" as const,
  };
  return (
    <div style={{ marginBottom: 12 }}>
      <Label>{label}</Label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} style={style} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={style} />
      )}
    </div>
  );
}

// ─── Stage 1: Brief ───────────────────────────────────────────────────────────
function BriefStage({
  brief, setBrief, onGenerate, generating, planSteps, plan, error,
}: {
  brief: Partial<CampaignBrief>;
  setBrief: (b: Partial<CampaignBrief>) => void;
  onGenerate: () => void;
  generating: boolean;
  planSteps: string[];
  plan: string | null;
  error: string | null;
}) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <InputField
          label="Campaign Name"
          value={brief.name ?? ""}
          onChange={(v) => setBrief({ ...brief, name: v })}
          placeholder="e.g. BFSI Q3 ABM Push"
        />
        <div style={{ marginBottom: 12 }}>
          <Label>Objective</Label>
          <select
            value={brief.objective ?? ""}
            onChange={(e) => setBrief({ ...brief, objective: e.target.value as CampaignObjective })}
            style={{ width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "9px 12px", fontSize: 13, color: DARK_TEXT, outline: "none", appearance: "none", boxSizing: "border-box" as const }}
          >
            <option value="">Select…</option>
            <option>Product Launch</option>
            <option>Brand Awareness</option>
            <option>Lead Generation</option>
            <option>Event Promotion</option>
            <option>Vertical Expansion</option>
            <option>Customer Retention</option>
          </select>
        </div>
      </div>
      <InputField
        label="Target Audience"
        value={brief.targetAudience ?? ""}
        onChange={(v) => setBrief({ ...brief, targetAudience: v })}
        placeholder="e.g. Mid-market BFSI companies, 500-2000 employees"
        textarea
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <InputField
          label="Budget ($)"
          value={brief.budget ?? ""}
          onChange={(v) => setBrief({ ...brief, budget: v })}
          placeholder="e.g. 85000"
        />
        <InputField
          label="Launch Date"
          value={brief.launchDate ?? ""}
          onChange={(v) => setBrief({ ...brief, launchDate: v })}
          type="date"
        />
      </div>
      <InputField
        label="Key Message"
        value={brief.keyMessage ?? ""}
        onChange={(v) => setBrief({ ...brief, keyMessage: v })}
        placeholder="Core value proposition or campaign theme"
        textarea
      />
      <InputField
        label="Owner"
        value={brief.owner ?? ""}
        onChange={(v) => setBrief({ ...brief, owner: v })}
        placeholder="e.g. Sarah Chen"
      />

      {/* Generate button */}
      {!generating && !plan && (
        <motion.button
          onClick={onGenerate}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          disabled={!brief.name}
          style={{
            marginTop: 8, width: "100%", padding: "11px 0", borderRadius: 9,
            background: brief.name ? PRIMARY : BORDER, color: "#fff",
            border: "none", fontSize: 13, fontWeight: 700, cursor: brief.name ? "pointer" : "not-allowed",
          }}
        >
          Generate Campaign Plan
        </motion.button>
      )}

      {/* Progress steps */}
      {generating && (
        <div style={{ marginTop: 16, padding: 16, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Spinner />
            <span style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT }}>Generating campaign plan…</span>
          </div>
          {planSteps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", fontSize: 12, color: MUTED }}
            >
              <Check size={13} color={GREEN} />
              {step}
            </motion.div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ marginTop: 12, padding: 12, background: "#fef2f2", borderRadius: 8, border: "1px solid #fca5a5", fontSize: 12, color: "#dc2626" }}>
          {error}
          <button onClick={onGenerate} style={{ marginLeft: 8, fontWeight: 700, cursor: "pointer", background: "none", border: "none", color: "#dc2626" }}>Retry</button>
        </div>
      )}

      {/* Plan result */}
      {plan && !generating && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: 16, padding: 16, background: `${GREEN}10`, borderRadius: 10, border: `1px solid ${GREEN}40` }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <Check size={16} color={GREEN} />
            <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Campaign Plan Generated</span>
          </div>
          <div style={{ fontSize: 12, color: DARK_TEXT, whiteSpace: "pre-wrap", maxHeight: 240, overflowY: "auto" }}>{plan}</div>
        </motion.div>
      )}
    </div>
  );
}

// ─── Landing Page Preview ─────────────────────────────────────────────────────
function LandingPagePreview({ html }: { html: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!html) return;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [html]);

  if (!html) return <div style={{ fontSize: 13, color: MUTED, padding: 24, textAlign: "center" }}>No landing page generated.</div>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <Label>Landing Page Preview</Label>
        {blobUrl && (
          <a href={blobUrl} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: PRIMARY, fontWeight: 600, textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
            <ExternalLink size={12} /> Open full screen
          </a>
        )}
      </div>
      {blobUrl ? (
        <iframe
          ref={iframeRef}
          src={blobUrl}
          style={{ width: "100%", height: 460, border: `1px solid ${BORDER}`, borderRadius: 10, display: "block" }}
          title="Landing Page Preview"
        />
      ) : (
        <div style={{ padding: 24, textAlign: "center", fontSize: 13, color: MUTED }}>Loading preview…</div>
      )}
    </div>
  );
}

// ─── Stage 2: Content ─────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ContentStage({ content, loading, error, onRetry }: { content: any; loading: boolean; error: string | null; onRetry: () => void }) {
  const [tab, setTab] = useState("Blog Post");
  const tabs = ["Blog Post", "Email Sequence", "Social Posts", "Ad Copy", "Landing Page"];

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {["Generating Blog Post…", "Writing Email Sequence…", "Crafting Social Posts…", "Building Ad Copy…", "Creating Landing Page…"].map((label, i) => (
        <div key={i} style={{ padding: 16, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
            <Spinner />
            <span style={{ fontSize: 12, fontWeight: 600, color: MUTED }}>{label}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <SkeletonBlock height={14} />
            <SkeletonBlock height={14} width="80%" />
            <SkeletonBlock height={14} width="60%" />
          </div>
        </div>
      ))}
    </div>
  );

  if (error) return (
    <div style={{ padding: 16, background: "#fef2f2", borderRadius: 10, border: "1px solid #fca5a5", color: "#dc2626", fontSize: 13 }}>
      {error} <button onClick={onRetry} style={{ marginLeft: 8, fontWeight: 700, cursor: "pointer", background: "none", border: "none", color: "#dc2626" }}>Retry</button>
    </div>
  );

  if (!content) return null;

  return (
    <div>
      <TabBar tabs={tabs} active={tab} onSelect={setTab} />

      {tab === "Blog Post" && content.blogPost && (
        <div>
          <div style={{ marginBottom: 8 }}>
            <Label>Title</Label>
            <div style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT }}>{content.blogPost.title}</div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <Label>Meta Description</Label>
            <div style={{ fontSize: 12, color: MUTED }}>{content.blogPost.metaDescription}</div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <Label>Outline</Label>
            <ul style={{ paddingLeft: 18, margin: 0 }}>
              {(content.blogPost.outline ?? []).map((item: string, i: number) => (
                <li key={i} style={{ fontSize: 12, color: DARK_TEXT, marginBottom: 4 }}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <Label>Draft</Label>
            <textarea readOnly value={content.blogPost.draft ?? ""} rows={10} style={{ width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "9px 12px", fontSize: 12, color: DARK_TEXT, resize: "vertical", boxSizing: "border-box", outline: "none" }} />
          </div>
        </div>
      )}

      {tab === "Email Sequence" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {(content.emailSequence ?? []).map((email: { number: number; type: string; subject: string; previewText: string; body: string }, i: number) => (
            <div key={i} style={{ padding: 14, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: PRIMARY, background: `${PRIMARY}15`, borderRadius: 5, padding: "2px 8px" }}>Email {email.number}</span>
                <span style={{ fontSize: 11, color: MUTED }}>{email.type}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>{email.subject}</div>
              <div style={{ fontSize: 11, color: MUTED, marginBottom: 8 }}>{email.previewText}</div>
              <div style={{ fontSize: 12, color: DARK_TEXT }}>{email.body}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "Social Posts" && content.socialPosts && (
        <div>
          {["LinkedIn", "Twitter", "Instagram"].map((platform) => {
            const key = platform.toLowerCase();
            const post = content.socialPosts[key];
            if (!post) return null;
            return (
              <div key={platform} style={{ marginBottom: 16, padding: 14, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
                <Label>{platform}</Label>
                <div style={{ fontSize: 12, color: DARK_TEXT, marginBottom: 8 }}>{post.copy ?? post.hook ?? ""}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {(post.hashtags ?? []).map((tag: string, i: number) => (
                    <span key={i} style={{ fontSize: 11, color: PRIMARY, background: `${PRIMARY}10`, borderRadius: 5, padding: "2px 7px" }}>{tag}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "Ad Copy" && content.adCopy && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {Object.entries(content.adCopy).map(([platform, ad]) => {
            const adObj = ad as { headlines?: string[]; descriptions?: string[]; headline?: string; description?: string };
            return (
              <div key={platform} style={{ padding: 14, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
                <Label>{platform}</Label>
                {(adObj.headlines ?? (adObj.headline ? [adObj.headline] : [])).map((h: string, i: number) => (
                  <div key={i} style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>{h}</div>
                ))}
                {(adObj.descriptions ?? (adObj.description ? [adObj.description] : [])).map((d: string, i: number) => (
                  <div key={i} style={{ fontSize: 12, color: MUTED }}>{d}</div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {tab === "Landing Page" && content.landingPage && (
        <LandingPagePreview html={
          typeof content.landingPage === "string"
            ? content.landingPage
            : content.landingPage.htmlContent ?? content.landingPage.html ?? ""
        } />
      )}
    </div>
  );
}

// ─── Ad Banners Panel ────────────────────────────────────────────────────────
const BANNER_FORMATS = [
  { key: "leaderboard", label: "Leaderboard", dims: "728×90",    w: 728, h: 90  },
  { key: "og",          label: "OG Image",    dims: "1200×628",  w: 1200, h: 628 },
  { key: "square",      label: "Square",      dims: "1080×1080", w: 1080, h: 1080 },
  { key: "story",       label: "Story",       dims: "1080×1920", w: 1080, h: 1920 },
  { key: "banner",      label: "Banner",      dims: "300×250",   w: 300, h: 250  },
] as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function AdBannersPanel({ banners, brief }: { banners: Record<string, any>; brief: Record<string, any> }) {
  const keys = Object.keys(banners).length > 0
    ? Object.keys(banners)
    : BANNER_FORMATS.map(f => f.key);
  const [selected, setSelected] = useState(keys[0] ?? "leaderboard");

  const fmt = BANNER_FORMATS.find(f => f.key === selected) ?? BANNER_FORMATS[0];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const banner: any = banners[selected] ?? null;

  // Scale banner to fit 600px wide; for very short banners enforce a min visual height
  const MAX_W  = 600;
  const scale  = Math.min(1, MAX_W / fmt.w);
  const dispW  = Math.round(fmt.w * scale);
  const rawH   = Math.round(fmt.h * scale);
  const MIN_DISPLAY_H = 140;
  const dispH  = Math.max(rawH, MIN_DISPLAY_H);

  // Generate a CSS-only placeholder banner when no HTML is available
  const placeholderHtml = `<!DOCTYPE html><html><head><style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{width:${fmt.w}px;height:${fmt.h}px;background:#f5ede0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'DM Sans',sans-serif;overflow:hidden;position:relative}
    .bg{position:absolute;inset:0;background:linear-gradient(135deg,#67391b 0%,#8a5230 50%,#67391b 100%);opacity:0.92}
    .logo{position:absolute;top:${fmt.h > 200 ? 20 : 8}px;left:${fmt.w > 400 ? 28 : 12}px;color:#f5ede0;font-size:${fmt.h > 200 ? 14 : 10}px;font-weight:800;letter-spacing:0.05em;z-index:2}
    .content{position:relative;z-index:2;text-align:center;padding:${fmt.h > 200 ? 32 : 8}px}
    h1{color:#fff;font-size:${Math.max(10, Math.min(36, fmt.w / 20))}px;font-weight:800;line-height:1.2;margin-bottom:${fmt.h > 200 ? 12 : 4}px}
    p{color:rgba(255,255,255,0.8);font-size:${Math.max(8, Math.min(14, fmt.w / 40))}px;margin-bottom:${fmt.h > 200 ? 18 : 6}px}
    .cta{background:#fff;color:#67391b;padding:${fmt.h > 200 ? "10px 24px" : "4px 12px"};border-radius:6px;font-size:${Math.max(8, Math.min(13, fmt.w / 50))}px;font-weight:700;display:inline-block}
  </style></head><body>
    <div class="bg"></div>
    <div class="logo">✦ LYZR AI</div>
    <div class="content">
      <h1>${brief?.name ?? "Campaign"}</h1>
      ${fmt.h > 150 ? `<p>${brief?.keyMessage ?? "Enterprise AI Platform"}</p>` : ""}
      <div class="cta">Get Started →</div>
    </div>
  </body></html>`;

  const srcHtml = banner?.html ?? banner?.htmlContent ?? placeholderHtml;

  return (
    <div>
      {/* Format selector pills */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {BANNER_FORMATS.map(f => {
          const active = f.key === selected;
          const hasBanner = !!banners[f.key];
          return (
            <button
              key={f.key}
              onClick={() => setSelected(f.key)}
              style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                cursor: "pointer", border: `1.5px solid ${active ? PRIMARY : BORDER}`,
                background: active ? PRIMARY : "transparent",
                color: active ? "#fff" : hasBanner ? DARK_TEXT : MUTED,
                transition: "all 0.15s",
              }}
            >
              {f.label}
              <span style={{ marginLeft: 5, fontSize: 10, opacity: 0.7 }}>{f.dims}</span>
            </button>
          );
        })}
      </div>

      {/* Single banner preview */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{
          width: dispW, height: dispH, overflow: "hidden", borderRadius: 8,
          border: `1px solid ${BORDER}`, boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
          background: PAGE_BG, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{ width: dispW, height: rawH, flexShrink: 0, overflow: "hidden" }}>
            <iframe
              key={selected}
              srcDoc={srcHtml}
              style={{ width: fmt.w, height: fmt.h, border: "none", transform: `scale(${scale})`, transformOrigin: "top left", display: "block" }}
              sandbox="allow-scripts"
              title={`${fmt.label} banner`}
            />
          </div>
        </div>
        <div style={{ fontSize: 11, color: MUTED, fontWeight: 600 }}>
          {fmt.label} · {fmt.dims}px {!banners[selected] && "· placeholder — regenerate to get AI creative"}
        </div>
      </div>
    </div>
  );
}

// ─── Stage 3: Creative ────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CreativeStage({ creatives, loading, error, onRetry, brief }: { creatives: any; loading: boolean; error: string | null; onRetry: () => void; brief?: Partial<CampaignBrief> }) {
  const [tab, setTab] = useState("Creative Brief");
  const tabs = ["Creative Brief", "Ad Banners", "Social Graphics", "Email Header"];

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 60, gap: 16 }}>
      <Spinner />
      <div style={{ fontSize: 14, color: MUTED }}>Creative Agent designing assets…</div>
    </div>
  );

  if (error) return (
    <div style={{ padding: 16, background: "#fef2f2", borderRadius: 10, border: "1px solid #fca5a5", color: "#dc2626", fontSize: 13 }}>
      {error} <button onClick={onRetry} style={{ marginLeft: 8, fontWeight: 700, cursor: "pointer", background: "none", border: "none", color: "#dc2626" }}>Retry</button>
    </div>
  );

  if (!creatives) return null;

  const cb = creatives.creativeBrief ?? {};

  return (
    <div>
      <TabBar tabs={tabs} active={tab} onSelect={setTab} />

      {tab === "Creative Brief" && (
        <div>
          {cb.visualTone && <div style={{ marginBottom: 10 }}><Label>Visual Tone</Label><div style={{ fontSize: 13, color: DARK_TEXT }}>{cb.visualTone}</div></div>}
          {cb.imageryStyle && <div style={{ marginBottom: 10 }}><Label>Imagery Style</Label><div style={{ fontSize: 13, color: DARK_TEXT }}>{cb.imageryStyle}</div></div>}
          {cb.moodKeywords?.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <Label>Mood Keywords</Label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {cb.moodKeywords.map((kw: string, i: number) => (
                  <span key={i} style={{ fontSize: 11, color: PRIMARY, background: `${PRIMARY}10`, borderRadius: 5, padding: "2px 8px" }}>{kw}</span>
                ))}
              </div>
            </div>
          )}
          {cb.colorPalette?.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <Label>Color Palette</Label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {cb.colorPalette.map((c: { hex: string; name: string; usage: string }, i: number) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 20, height: 20, borderRadius: 4, background: c.hex, border: `1px solid ${BORDER}` }} />
                    <span style={{ fontSize: 11, color: MUTED }}>{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {cb.doList?.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <Label>Do</Label>
              <ul style={{ paddingLeft: 16, margin: 0 }}>
                {cb.doList.map((d: string, i: number) => <li key={i} style={{ fontSize: 12, color: DARK_TEXT, marginBottom: 2 }}>{d}</li>)}
              </ul>
            </div>
          )}
          {cb.dontList?.length > 0 && (
            <div>
              <Label>Don&apos;t</Label>
              <ul style={{ paddingLeft: 16, margin: 0 }}>
                {cb.dontList.map((d: string, i: number) => <li key={i} style={{ fontSize: 12, color: "#dc2626", marginBottom: 2 }}>{d}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === "Ad Banners" && (
        <AdBannersPanel banners={creatives.banners ?? {}} brief={brief ?? creatives.brief ?? {}} />
      )}

      {tab === "Social Graphics" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {Object.entries(creatives.socialGraphics ?? {}).map(([platform, graphic]) => {
            const g = graphic as { spec: string; copyOverlay: string; dimensions: string };
            return (
              <div key={platform} style={{ padding: 14, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
                <Label>{platform} — {g.dimensions}</Label>
                <div style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT, marginBottom: 4 }}>{g.copyOverlay}</div>
                <div style={{ fontSize: 11, color: MUTED }}>{g.spec}</div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "Email Header" && creatives.emailHeader && (
        <div>
          <div style={{ marginBottom: 10 }}><Label>Subject</Label><div style={{ fontSize: 13, color: DARK_TEXT }}>{creatives.emailHeader.subject}</div></div>
          <div style={{ marginBottom: 10 }}><Label>Preheader</Label><div style={{ fontSize: 12, color: MUTED }}>{creatives.emailHeader.preheader}</div></div>
          <div>
            <Label>Header Preview</Label>
            <div style={{ overflow: "hidden", borderRadius: 8, border: `1px solid ${BORDER}` }}>
              <iframe  srcDoc={creatives.emailHeader.html ?? ""} style={{ width: "100%", height:300,  border: "none" }} sandbox="allow-scripts" title="Email Header" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stage 4: Email & CRM ─────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function EmailStage({ emailConfig, setEmailConfig, content }: { emailConfig: Record<string, string>; setEmailConfig: (c: Record<string, string>) => void; content: any }) {
  function setField(key: string, value: string) {
    setEmailConfig({ ...emailConfig, [key]: value });
  }
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <InputField label="Sender Name" value={emailConfig.senderName ?? ""} onChange={(v) => setField("senderName", v)} placeholder="e.g. Lyzr Marketing" />
        <InputField label="From Email" value={emailConfig.fromEmail ?? ""} onChange={(v) => setField("fromEmail", v)} placeholder="marketing@lyzr.ai" />
        <InputField label="Reply-To" value={emailConfig.replyTo ?? ""} onChange={(v) => setField("replyTo", v)} placeholder="noreply@lyzr.ai" />
        <InputField label="Sequence Start Date" value={emailConfig.startDate ?? ""} onChange={(v) => setField("startDate", v)} type="date" />
        <div style={{ marginBottom: 12 }}>
          <Label>CRM</Label>
          <select value={emailConfig.crm ?? ""} onChange={(e) => setField("crm", e.target.value)} style={{ width: "100%", background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "9px 12px", fontSize: 13, color: DARK_TEXT, outline: "none", boxSizing: "border-box" as const }}>
            <option value="">Select CRM…</option>
            <option>HubSpot</option>
            <option>Salesforce</option>
            <option>Marketo</option>
          </select>
        </div>
        <InputField label="Send Time" value={emailConfig.sendTime ?? ""} onChange={(v) => setField("sendTime", v)} placeholder="e.g. 9:00 AM" />
      </div>

      {content?.emailSequence?.length > 0 && (
        <div>
          <Label>Email Previews</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {content.emailSequence.map((email: { number: number; type: string; subject: string; previewText: string; body: string }, i: number) => (
              <div key={i} style={{ padding: 12, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{email.subject}</div>
                <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{email.previewText}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stage 5: Social ──────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SocialStage({ social }: { social: any }) {
  const [tab, setTab] = useState("LinkedIn");

  if (!social) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 60, flexDirection: "column", gap: 12 }}>
      <Spinner />
      <div style={{ fontSize: 13, color: MUTED }}>Loading social content…</div>
    </div>
  );

  const linkedin = social.linkedin ?? {};
  const twitter = social.twitter ?? {};
  const instagram = social.instagram ?? {};
  const youtube = social.youtube ?? {};

  return (
    <div>
      <TabBar tabs={["LinkedIn", "Twitter/X", "Instagram", "YouTube"]} active={tab} onSelect={setTab} />

      {tab === "LinkedIn" && (
        <div style={{ background: "#f3f2ef", borderRadius: 12, border: `1px solid ${BORDER}`, overflow: "hidden" }}>
          {/* LinkedIn post header */}
          <div style={{ padding: "16px 16px 0", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#0a66c2", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 18, fontWeight: 800, flexShrink: 0 }}>L</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#000000e0" }}>Lyzr AI</div>
              <div style={{ fontSize: 12, color: "#00000099" }}>Enterprise AI Platform · Sponsored</div>
              <div style={{ fontSize: 11, color: "#00000066", marginTop: 1 }}>🌐 Anyone</div>
            </div>
          </div>
          {/* Engagement hook */}
          {linkedin.engagementHook && (
            <div style={{ padding: "12px 16px 0", fontSize: 14, fontWeight: 700, color: "#000000e0", lineHeight: 1.5 }}>{linkedin.engagementHook}</div>
          )}
          {/* Headline */}
          {linkedin.headline && (
            <div style={{ padding: "8px 16px 0", fontSize: 15, fontWeight: 700, color: "#000000e0" }}>{linkedin.headline}</div>
          )}
          {/* Body */}
          <div style={{ padding: "10px 16px", fontSize: 14, color: "#000000cc", lineHeight: 1.65, whiteSpace: "pre-wrap" }}>
            {linkedin.body ?? linkedin.copy ?? ""}
          </div>
          {/* CTA */}
          {linkedin.cta && (
            <div style={{ padding: "0 16px 10px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#0a66c2" }}>→ {linkedin.cta}</span>
            </div>
          )}
          {/* Hashtags */}
          <div style={{ padding: "0 16px 12px", display: "flex", flexWrap: "wrap", gap: 4 }}>
            {(linkedin.hashtags ?? []).map((tag: string, i: number) => (
              <span key={i} style={{ fontSize: 12, color: "#0a66c2", fontWeight: 600 }}>{tag.startsWith("#") ? tag : `#${tag}`}</span>
            ))}
          </div>
          {/* Reactions bar */}
          <div style={{ borderTop: "1px solid #0000001a", margin: "0 16px" }} />
          <div style={{ padding: "8px 16px 12px", display: "flex", gap: 20 }}>
            {["👍 Like", "💬 Comment", "🔁 Repost", "📤 Send"].map((a) => (
              <button key={a} style={{ fontSize: 12, color: "#00000099", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>{a}</button>
            ))}
          </div>
        </div>
      )}

      {tab === "Twitter/X" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {(twitter.thread ?? [twitter.hook]).filter(Boolean).map((tweet: string, i: number) => (
            <div key={i} style={{ padding: 14, background: "#fff", borderRadius: i === 0 ? "12px 12px 0 0" : i === (twitter.thread?.length ?? 1) - 1 ? "0 0 12px 12px" : 0, border: `1px solid ${BORDER}`, borderTop: i > 0 ? "none" : undefined }}>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#000", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14, fontWeight: 800, flexShrink: 0 }}>𝕏</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>Lyzr AI</span>
                    <span style={{ fontSize: 12, color: MUTED }}>@LyzrAI</span>
                    {i > 0 && <span style={{ fontSize: 11, color: MUTED, marginLeft: "auto" }}>{i + 1}/{twitter.thread?.length ?? 1}</span>}
                  </div>
                  <div style={{ fontSize: 14, color: DARK_TEXT, lineHeight: 1.55 }}>{tweet}</div>
                  {i === 0 && twitter.hashtags?.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                      {(twitter.hashtags ?? []).map((tag: string, j: number) => (
                        <span key={j} style={{ fontSize: 12, color: "#1d9bf0", fontWeight: 600 }}>{tag.startsWith("#") ? tag : `#${tag}`}</span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 18, marginTop: 10 }}>
                    {["💬", "🔁", "❤️", "📊"].map((icon) => (
                      <span key={icon} style={{ fontSize: 14, color: MUTED, cursor: "pointer" }}>{icon}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "Instagram" && (
        <div style={{ maxWidth: 380, margin: "0 auto", background: "#fff", borderRadius: 12, border: `1px solid ${BORDER}`, overflow: "hidden" }}>
          <div style={{ padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 800 }}>L</div>
            <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>lyzr.ai</span>
            <span style={{ marginLeft: "auto", fontSize: 11, color: "#0095f6", fontWeight: 700 }}>Follow</span>
          </div>
          <div style={{ aspectRatio: "1", background: `linear-gradient(135deg, ${PRIMARY} 0%, #8b5cf6 60%, #e1306c 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
            <span style={{ color: "#fff", fontSize: 15, fontWeight: 700, textAlign: "center", lineHeight: 1.5, textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
              {instagram.caption?.slice(0, 100) ?? "Instagram Post"}
            </span>
          </div>
          <div style={{ padding: "10px 14px 4px", display: "flex", gap: 14 }}>
            {["❤️", "💬", "📤"].map((icon) => <span key={icon} style={{ fontSize: 20, cursor: "pointer" }}>{icon}</span>)}
          </div>
          <div style={{ padding: "4px 14px 12px" }}>
            <div style={{ fontSize: 13, color: DARK_TEXT, marginBottom: 8, lineHeight: 1.55 }}>
              <span style={{ fontWeight: 700 }}>lyzr.ai </span>{instagram.caption ?? ""}
            </div>
            {instagram.storyIdea && (
              <div style={{ fontSize: 12, color: MUTED, fontStyle: "italic", marginBottom: 8 }}>💡 Story idea: {instagram.storyIdea}</div>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              {(instagram.hashtags ?? []).map((tag: string, i: number) => (
                <span key={i} style={{ fontSize: 12, color: "#00376b" }}>{tag.startsWith("#") ? tag : `#${tag}`}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "YouTube" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Video thumbnail mockup */}
          <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${BORDER}` }}>
            <div style={{ aspectRatio: "16/9", background: `linear-gradient(135deg, #1a1a2e 0%, ${PRIMARY} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 28 }}>▶</span>
              </div>
              <div style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(0,0,0,0.8)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "2px 6px", borderRadius: 4 }}>5:30</div>
            </div>
            <div style={{ padding: "12px 14px", background: "#fff" }}>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#ff0000", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 800, flexShrink: 0 }}>▶</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT, lineHeight: 1.4, marginBottom: 4 }}>{youtube.title ?? "Video Title"}</div>
                  <div style={{ fontSize: 12, color: MUTED }}>Lyzr AI · 0 views · Just now</div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div style={{ padding: 16, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
            <Label>Description</Label>
            <div style={{ fontSize: 13, color: DARK_TEXT, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>{youtube.description ?? ""}</div>
            {youtube.tags?.length > 0 && (
              <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 4 }}>
                {(youtube.tags ?? []).map((tag: string, i: number) => (
                  <span key={i} style={{ fontSize: 11, color: "#065fd4", background: "#e8f0fe", borderRadius: 4, padding: "2px 8px" }}>#{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Script outline */}
          {youtube.scriptOutline?.length > 0 && (
            <div style={{ padding: 16, background: PAGE_BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
              <Label>Script Outline</Label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(youtube.scriptOutline ?? []).map((section: string, i: number) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#ff0000", color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                    <span style={{ fontSize: 13, color: DARK_TEXT, lineHeight: 1.5 }}>{section}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Stage 6: Paid Media ──────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function PaidMediaStage({ paidMedia, loading, error, onRetry }: { paidMedia: any; loading: boolean; error: string | null; onRetry: () => void }) {
  const [tab, setTab] = useState("Google Search");

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 60, flexDirection: "column", gap: 12 }}>
      <Spinner />
      <div style={{ fontSize: 13, color: MUTED }}>Generating paid media strategy…</div>
    </div>
  );

  if (error) return (
    <div style={{ padding: 16, background: "#fef2f2", borderRadius: 10, border: "1px solid #fca5a5", color: "#dc2626", fontSize: 13 }}>
      {error} <button onClick={onRetry} style={{ marginLeft: 8, fontWeight: 700, cursor: "pointer", background: "none", border: "none", color: "#dc2626" }}>Retry</button>
    </div>
  );

  if (!paidMedia || Object.keys(paidMedia).length === 0) return null;

  const google   = paidMedia.google   ?? {};
  const linkedin = paidMedia.linkedin ?? {};
  const meta     = paidMedia.meta     ?? {};
  const budgetAlloc: { label: string; pct: number; color: string }[] = paidMedia.budgetAllocation ?? [
    { label: "Google Search",   pct: 35, color: "#4285f4" },
    { label: "LinkedIn Ads",    pct: 30, color: "#0a66c2" },
    { label: "Meta/Instagram",  pct: 25, color: "#e1306c" },
    { label: "Content & Other", pct: 10, color: PRIMARY   },
  ];

  const platformMap: Record<string, { data: any; accent: string; icon: string }> = {
    "Google Search":  { data: google,   accent: "#4285f4", icon: "🔍" },
    "LinkedIn Ads":   { data: linkedin, accent: "#0a66c2", icon: "💼" },
    "Meta/Instagram": { data: meta,     accent: "#e1306c", icon: "📷" },
  };

  const activeP = platformMap[tab];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[
          { label: "Projected ROAS",    value: paidMedia.projectedROAS ?? "—" },
          { label: "Monthly CPA",       value: paidMedia.projectedMonthlyCPA ?? "—" },
          { label: "Total Daily Budget",value: paidMedia.totalDailyBudget ? `$${paidMedia.totalDailyBudget}` : "—" },
        ].map(k => (
          <div key={k.label} style={{ background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{k.label}</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: DARK_TEXT }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Budget allocation bars */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 12 }}>Budget Allocation</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {budgetAlloc.map((item, i) => (
            <div key={i}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 12, color: DARK_TEXT }}>{item.label}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{item.pct}%</span>
              </div>
              <div style={{ height: 7, background: BORDER, borderRadius: 4, overflow: "hidden" }}>
                <motion.div
                  initial={{ width: 0 }} animate={{ width: `${item.pct}%` }}
                  transition={{ delay: i * 0.08, duration: 0.5, ease: "easeOut" }}
                  style={{ height: "100%", background: item.color, borderRadius: 4 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Platform ad copy tabs */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
        {/* Tab bar */}
        <div style={{ display: "flex", borderBottom: `1px solid ${BORDER}` }}>
          {Object.keys(platformMap).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "12px 8px", border: "none", background: "transparent", cursor: "pointer",
              fontSize: 12, fontWeight: tab === t ? 700 : 500,
              color: tab === t ? activeP.accent : MUTED,
              borderBottom: `2.5px solid ${tab === t ? activeP.accent : "transparent"}`,
              transition: "all 0.15s",
            }}>
              {platformMap[t].icon} {t}
            </button>
          ))}
        </div>

        {/* Platform content */}
        <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Headlines */}
          {activeP.data.headlines?.length > 0 && (
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Headlines</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {activeP.data.headlines.map((h: string, i: number) => (
                  <div key={i} style={{ padding: "10px 14px", background: activeP.accent + "0d", border: `1px solid ${activeP.accent}30`, borderRadius: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: activeP.accent }}>{h}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Descriptions */}
          {activeP.data.descriptions?.length > 0 && (
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Ad Copy</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {activeP.data.descriptions.map((d: string, i: number) => (
                  <div key={i} style={{ padding: "10px 14px", background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12, color: DARK_TEXT, lineHeight: 1.5 }}>{d}</div>
                ))}
              </div>
            </div>
          )}

          {/* Metrics row */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {activeP.data.estimatedCPC  && <div style={{ fontSize: 11, color: MUTED, background: PAGE_BG, padding: "5px 10px", borderRadius: 6, border: `1px solid ${BORDER}` }}>CPC: <strong>{activeP.data.estimatedCPC}</strong></div>}
            {activeP.data.estimatedCPM  && <div style={{ fontSize: 11, color: MUTED, background: PAGE_BG, padding: "5px 10px", borderRadius: 6, border: `1px solid ${BORDER}` }}>CPM: <strong>{activeP.data.estimatedCPM}</strong></div>}
            {activeP.data.estimatedClicks && <div style={{ fontSize: 11, color: MUTED, background: PAGE_BG, padding: "5px 10px", borderRadius: 6, border: `1px solid ${BORDER}` }}>Clicks: <strong>{activeP.data.estimatedClicks}</strong></div>}
            {activeP.data.estimatedReach && <div style={{ fontSize: 11, color: MUTED, background: PAGE_BG, padding: "5px 10px", borderRadius: 6, border: `1px solid ${BORDER}` }}>Reach: <strong>{activeP.data.estimatedReach}</strong></div>}
            {activeP.data.dailyBudget   && <div style={{ fontSize: 11, color: MUTED, background: PAGE_BG, padding: "5px 10px", borderRadius: 6, border: `1px solid ${BORDER}` }}>Daily budget: <strong>${activeP.data.dailyBudget}</strong></div>}
          </div>

          {/* CTA badge */}
          {activeP.data.cta && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", background: activeP.accent, color: "#fff", borderRadius: 8, fontSize: 12, fontWeight: 700, alignSelf: "flex-start" }}>
              {activeP.data.cta}
            </div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      {paidMedia.recommendations?.length > 0 && (
        <div style={{ background: PRIMARY + "08", border: `1px solid ${PRIMARY}20`, borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT, marginBottom: 10 }}>Strategist Recommendations</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {paidMedia.recommendations.map((r: string, i: number) => (
              <div key={i} style={{ display: "flex", gap: 8, fontSize: 12, color: DARK_TEXT }}>
                <span style={{ color: PRIMARY, fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stage 7: Launch ──────────────────────────────────────────────────────────
function LaunchStage({
  campaignName,
  campaignId,
  currentLaunchStatus,
  launchTime,
  scheduledFor,
  onLaunch,
}: {
  campaignName: string;
  campaignId: string | null;
  currentLaunchStatus?: "draft" | "scheduled" | "live";
  launchTime?: string;
  scheduledFor?: string;
  onLaunch: (status: "draft" | "scheduled" | "live", scheduledFor?: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Stages complete summary */}
      <div style={{ padding: "14px 18px", background: `${GREEN}10`, borderRadius: 12, border: `1px solid ${GREEN}40` }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, marginBottom: 10 }}>{campaignName}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {STAGES.filter(s => s.id !== "launch").map((stage) => (
            <div key={stage.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Check size={13} color={GREEN} />
              <span style={{ fontSize: 12, color: DARK_TEXT }}>{stage.label}</span>
            </div>
          ))}
        </div>
      </div>

      <LaunchPanel
        entityName={campaignName}
        entityType="campaign"
        currentStatus={currentLaunchStatus}
        launchTime={launchTime}
        scheduledFor={scheduledFor}
        onLaunch={onLaunch}
      />
    </div>
  );
}

// ─── Stage key → index mapping ────────────────────────────────────────────────
const STEP_KEY_TO_IDX: Record<string, number> = {
  brief: 0, content: 1, creatives: 2, email: 3, social: 4, "paid-media": 5, launched: 6,
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CampaignWorkflowModal({ onClose, resumeCampaign }: { onClose: () => void; resumeCampaign?: ActiveCampaign }) {
  const { createCampaign, saveGeneratedContent, saveGeneratedCreatives, completeStep, launchCampaign, setLaunch } = useCampaignStore();

  // Determine starting stage from resume data
  const initialStageIdx = resumeCampaign
    ? Math.min(STEP_KEY_TO_IDX[resumeCampaign.currentStep] ?? 0, STAGES.length - 1)
    : 0;
  const initialCompleted = resumeCampaign
    ? new Set(resumeCampaign.completedSteps.map(k => STEP_KEY_TO_IDX[k]).filter(i => i !== undefined) as number[])
    : new Set<number>();

  const [stageIdx, setStageIdx] = useState(initialStageIdx);
  const [completedStages, setCompletedStages] = useState<Set<number>>(initialCompleted);

  // Brief state — pre-fill from resume if available
  const [brief, setBrief] = useState<Partial<CampaignBrief>>(
    resumeCampaign?.brief ?? { owner: "Sarah Chen", name: "", objective: "", targetAudience: "", budget: "", launchDate: "", keyMessage: "", attachments: [] }
  );
  const [generating, setGenerating] = useState(false);
  const [planSteps, setPlanSteps] = useState<string[]>([]);
  const [plan, setPlan] = useState<string | null>(resumeCampaign ? "Resumed" : null);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [campaignId, setCampaignId] = useState<string | null>(resumeCampaign?.id ?? null);

  // Content state — pre-fill from resume if available
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [content, setContent] = useState<any>(resumeCampaign?.generatedContent ?? null);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);

  // Creative state — pre-fill from resume if available
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [creatives, setCreatives] = useState<any>(resumeCampaign?.generatedCreatives ?? null);
  const [creativesLoading, setCreativesLoading] = useState(false);
  const [creativesError, setCreativesError] = useState<string | null>(null);

  // Email config state
  const [emailConfig, setEmailConfig] = useState<Record<string, string>>({});

  // Social state — pre-fill from resume if available
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [social, setSocial] = useState<any>(resumeCampaign?.generatedSocialContent ?? null);

  // Paid media state
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [paidMedia, setPaidMedia] = useState<any>(null);
  const [paidLoading, setPaidLoading] = useState(false);
  const [paidError, setPaidError] = useState<string | null>(null);

  // Launch state
  const [launchStatus, setLaunchStatus] = useState<"draft" | "scheduled" | "live" | null>(
    resumeCampaign?.launchStatus ?? null
  );
  const [launchTime, setLaunchTime] = useState<string | undefined>(resumeCampaign?.launchTime);
  const [launchScheduledFor, setLaunchScheduledFor] = useState<string | undefined>(resumeCampaign?.scheduledFor);

  // ── API calls ────────────────────────────────────────────────────────────────
  const generatePlan = useCallback(async () => {
    setGenerating(true);
    setPlanSteps([]);
    setPlan(null);
    setBriefError(null);
    let accumulated = "";
    try {
      const res = await fetch("/api/campaign-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, goal: brief.keyMessage, segment: brief.targetAudience, budget: brief.budget, objective: brief.objective }),
      });
      if (!res.body) throw new Error("No response body");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const raw = line.slice(5).trim();
          let parsed: Record<string, unknown>;
          try { parsed = JSON.parse(raw); } catch { continue; }
          const evtName = parsed.event as string | undefined;
          if (evtName === "pipeline_step") {
            const label = (parsed.label ?? parsed.step ?? "") as string;
            if (label) setPlanSteps((prev) => [...prev, label]);
          } else if (evtName === "delta") {
            accumulated += (parsed.text as string) ?? "";
          } else if (evtName === "done") {
            const finalPlan = accumulated.trim();
            setPlan(finalPlan);
            const id = createCampaign({
              name: brief.name ?? "",
              objective: (brief.objective ?? "") as CampaignObjective,
              targetAudience: brief.targetAudience ?? "",
              launchDate: brief.launchDate ?? "",
              budget: brief.budget ?? "",
              owner: brief.owner ?? "",
              keyMessage: brief.keyMessage ?? "",
              attachments: [],
            });
            setCampaignId(id);
            setCompletedStages((prev) => new Set([...prev, 0]));
            setGenerating(false);
            setStageIdx(1);
            return;
          } else if (evtName === "error") {
            throw new Error((parsed.message as string) ?? "Agent error");
          }
        }
      }
    } catch (e) {
      setBriefError(String(e));
    } finally {
      setGenerating(false);
    }
  }, [brief, createCampaign]);

  const generateContent = useCallback(async () => {
    setContentLoading(true);
    setContentError(null);
    try {
      const res = await fetch("/api/campaign-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setContent(data);
      // Also store social from content if available
      if (data.socialPosts) setSocial(data.socialPosts);
      if (campaignId) saveGeneratedContent(campaignId, data);
      setCompletedStages((prev) => new Set([...prev, 1]));
    } catch (e) {
      setContentError(String(e));
    } finally {
      setContentLoading(false);
    }
  }, [brief, campaignId, saveGeneratedContent]);

  const generateCreatives = useCallback(async () => {
    setCreativesLoading(true);
    setCreativesError(null);
    try {
      const res = await fetch("/api/campaign-creative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, content }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCreatives(data);
      if (campaignId) saveGeneratedCreatives(campaignId, data);
      setCompletedStages((prev) => new Set([...prev, 2]));
    } catch (e) {
      setCreativesError(String(e));
    } finally {
      setCreativesLoading(false);
    }
  }, [brief, content, campaignId, saveGeneratedCreatives]);

  const generatePaidMedia = useCallback(async () => {
    setPaidLoading(true);
    setPaidError(null);
    const collected: Record<string, unknown> = {};
    try {
      await readSSE("/api/campaign-paid-media", { brief }, (event, data) => {
        if (event !== "message") {
          collected[event] = data;
        } else {
          const d = data as Record<string, unknown>;
          if (d && typeof d === "object") Object.assign(collected, d);
        }
        setPaidMedia({ ...collected });
      });
      setCompletedStages((prev) => new Set([...prev, 5]));
    } catch (e) {
      setPaidError(String(e));
    } finally {
      setPaidLoading(false);
    }
  }, [brief]);

  // ── Auto-trigger on stage enter ───────────────────────────────────────────
  useEffect(() => {
    if (stageIdx === 1 && !content && !contentLoading) {
      generateContent();
    }
    if (stageIdx === 2 && !creatives && !creativesLoading) {
      generateCreatives();
    }
    if (stageIdx === 5 && !paidMedia && !paidLoading) {
      generatePaidMedia();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx]);

  // ── Navigation ─────────────────────────────────────────────────────────────
  function canAdvance(): boolean {
    if (stageIdx === 0) return !!plan;
    if (stageIdx === 1) return !!content;
    if (stageIdx === 2) return !!creatives;
    return true;
  }

  function advance() {
    if (stageIdx < STAGES.length - 1) {
      setCompletedStages((prev) => new Set([...prev, stageIdx]));
      if (campaignId) completeStep(campaignId, stageKeyForIdx(stageIdx));
      setStageIdx(stageIdx + 1);
    }
  }

  function goBack() {
    if (stageIdx > 0) setStageIdx(stageIdx - 1);
  }

  function stageKeyForIdx(idx: number): "brief" | "content" | "creatives" | "email" | "social" | "paid-media" | "launched" {
    const map: Record<number, "brief" | "content" | "creatives" | "email" | "social" | "paid-media" | "launched"> = {
      0: "brief", 1: "content", 2: "creatives", 3: "email", 4: "social", 5: "paid-media", 6: "launched",
    };
    return map[idx] ?? "brief";
  }

  function handleLaunch(status: "draft" | "scheduled" | "live", scheduledFor?: string) {
    if (campaignId) {
      setLaunch(campaignId, status, scheduledFor);
      if (status === "live") launchCampaign(campaignId);
    }
    setLaunchStatus(status);
    if (scheduledFor) setLaunchScheduledFor(scheduledFor);
    setLaunchTime(new Date().toISOString());
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  const currentStage = STAGES[stageIdx];
  const isLastStage = stageIdx === STAGES.length - 1;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, display: "flex", fontFamily: "DM Sans, sans-serif" }}>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" }}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        style={{
          position: "relative", margin: "auto", display: "flex",
          width: "min(96vw, 1100px)", height: "min(96vh, 780px)",
          background: "#fff", borderRadius: 16, overflow: "hidden",
          boxShadow: "0 32px 80px rgba(0,0,0,0.35)",
        }}
      >
        {/* ── Left Sidebar ─────────────────────────────────────────── */}
        <div style={{ width: 220, background: SIDEBAR_BG, display: "flex", flexDirection: "column", padding: "28px 0", flexShrink: 0 }}>
          <div style={{ padding: "0 20px 24px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>Campaign Workflow</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>Stage {stageIdx + 1} of {STAGES.length}</div>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 0" }}>
            {STAGES.map((stage, i) => {
              const isDone = completedStages.has(i);
              const isActive = i === stageIdx;
              const clickable = isDone && !isActive;
              const StageIcon = stage.Icon;
              return (
                <button
                  key={stage.id}
                  onClick={() => clickable ? setStageIdx(i) : undefined}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 20px", background: isActive ? "rgba(255,255,255,0.12)" : "transparent",
                    border: "none", cursor: clickable ? "pointer" : "default",
                    borderLeft: isActive ? "3px solid #fff" : "3px solid transparent",
                    transition: "all 0.15s",
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: isDone ? GREEN : isActive ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)",
                    border: isActive ? "2px solid rgba(255,255,255,0.4)" : "none",
                  }}>
                    {isDone ? <Check size={13} color="#fff" /> : <StageIcon size={13} color={isActive ? "#fff" : "rgba(255,255,255,0.4)"} />}
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive ? "#fff" : isDone ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.4)" }}>
                      {stage.label}
                    </div>
                    {isDone && <div style={{ fontSize: 10, color: GREEN }}>Done ✓</div>}
                    {isActive && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Active</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Right Content ─────────────────────────────────────────── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          {/* Header */}
          <div style={{ padding: "18px 24px", borderBottom: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: DARK_TEXT }}>{currentStage.label}</div>
              <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>Stage {stageIdx + 1} of {STAGES.length}</div>
            </div>
            <button onClick={onClose} style={{ background: "transparent", border: `1px solid ${BORDER}`, borderRadius: 8, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <X size={15} color={MUTED} />
            </button>
          </div>

          {/* Body */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={stageIdx}
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {stageIdx === 0 && (
                  <BriefStage
                    brief={brief}
                    setBrief={setBrief}
                    onGenerate={generatePlan}
                    generating={generating}
                    planSteps={planSteps}
                    plan={plan}
                    error={briefError}
                  />
                )}
                {stageIdx === 1 && (
                  <ContentStage content={content} loading={contentLoading} error={contentError} onRetry={generateContent} />
                )}
                {stageIdx === 2 && (
                  <CreativeStage creatives={creatives} loading={creativesLoading} error={creativesError} onRetry={generateCreatives} brief={brief} />
                )}
                {stageIdx === 3 && (
                  <EmailStage emailConfig={emailConfig} setEmailConfig={setEmailConfig} content={content} />
                )}
                {stageIdx === 4 && (
                  <SocialStage social={social ?? content?.socialPosts} />
                )}
                {stageIdx === 5 && (
                  <PaidMediaStage paidMedia={paidMedia} loading={paidLoading} error={paidError} onRetry={generatePaidMedia} />
                )}
                {stageIdx === 6 && (
                  <LaunchStage
                    campaignName={brief.name ?? "Campaign"}
                    campaignId={campaignId}
                    currentLaunchStatus={launchStatus ?? undefined}
                    launchTime={launchTime}
                    scheduledFor={launchScheduledFor}
                    onLaunch={handleLaunch}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div style={{ padding: "14px 24px", borderTop: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, background: CARD }}>
            <button
              onClick={goBack}
              disabled={stageIdx === 0}
              style={{ padding: "9px 18px", borderRadius: 9, border: `1.5px solid ${BORDER}`, background: "transparent", fontSize: 13, fontWeight: 600, color: stageIdx === 0 ? BORDER : MUTED, cursor: stageIdx === 0 ? "not-allowed" : "pointer" }}
            >
              ← Back
            </button>

            <div style={{ display: "flex", gap: 8 }}>
              {/* Re-generate button for auto-generated stages */}
              {(stageIdx === 1 || stageIdx === 2 || stageIdx === 5) && (
                <button
                  onClick={stageIdx === 1 ? generateContent : stageIdx === 2 ? generateCreatives : generatePaidMedia}
                  style={{ padding: "9px 16px", borderRadius: 9, border: `1.5px solid ${BORDER}`, background: "transparent", fontSize: 12, fontWeight: 600, color: MUTED, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
                >
                  <RefreshCcw size={13} /> Regenerate
                </button>
              )}

              {!isLastStage ? (
                <motion.button
                  onClick={advance}
                  disabled={!canAdvance()}
                  whileHover={canAdvance() ? { scale: 1.03 } : {}}
                  whileTap={canAdvance() ? { scale: 0.97 } : {}}
                  style={{
                    padding: "9px 20px", borderRadius: 9, border: "none",
                    background: canAdvance() ? PRIMARY : BORDER,
                    color: "#fff", fontSize: 13, fontWeight: 700,
                    cursor: canAdvance() ? "pointer" : "not-allowed",
                    display: "flex", alignItems: "center", gap: 6,
                  }}
                >
                  {stageIdx === 3 ? "Configure & Continue" : stageIdx === 4 ? "Schedule & Continue" : `Proceed to ${STAGES[stageIdx + 1]?.label}`} <ChevronRight size={14} />
                </motion.button>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
