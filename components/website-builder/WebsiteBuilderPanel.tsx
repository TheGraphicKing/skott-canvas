"use client";

import { motion } from "framer-motion";
import {
  Sparkles, FileText, LayoutTemplate, BookOpen, Copy, Download,
  Loader2, AlertCircle, Send, CheckCircle2, X,
} from "lucide-react";
import { MarkdownAnswer } from "@/components/shared/MarkdownAnswer";
import { useWebsiteBuilderStore, AssetType } from "@/lib/website-builder-store";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const DARK_TEXT = "#3a1f0e";

const ASSETS: { id: AssetType; label: string; icon: React.ElementType; description: string }[] = [
  { id: "blog",     label: "Blog Post",     icon: FileText,        description: "1,200–2,000 word thought-leadership article grounded in Lyzr KB." },
  { id: "landing",  label: "Landing Page",  icon: LayoutTemplate,  description: "Hero → benefits → proof → FAQ. Ship-ready marketing page." },
  { id: "playbook", label: "Playbook",      icon: BookOpen,        description: "Tactical, opinionated guide an ops leader can ship Monday." },
];

const LYZR_PRODUCTS = [
  "Lyzr Agent Studio", "Lyzr Agent Framework", "Lyzr Automata",
  "Lyzr Safe AI", "Lyzr Agent OS", "Lyzr Hub",
];

const INDUSTRIES = [
  "BFSI", "Insurance", "Healthcare", "Manufacturing", "Enterprise SaaS", "Public Sector",
];

const CTA_OPTIONS = [
  "Book a 30-minute demo",
  "Start free — no credit card",
  "Talk to a solutions engineer",
  "Download the playbook",
];

const USE_CASES = [
  "Sales SDR Agent", "Customer Support Agent", "Compliance / KYC Agent",
  "Underwriting Agent", "RCM / Healthcare Agent", "Marketing Ops Agent",
  "HR Agent", "Finance / AP Agent", "DevOps Agent",
];

// ─── Field helpers ────────────────────────────────────────────────────────────
function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-semibold mb-1.5 block" style={{ color: DARK_TEXT }}>
        {label} {required && <span style={{ color: RED }}>*</span>}
        {hint && <span className="font-normal ml-1.5" style={{ color: MUTED }}>· {hint}</span>}
      </label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, disabled }: { value: string; onChange: (v: string) => void; placeholder?: string; disabled?: boolean }) {
  return (
    <input
      type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} disabled={disabled}
      className="w-full px-3 py-2.5 rounded-lg text-sm outline-none disabled:opacity-60"
      style={{ background: PAGE_BG, border: `1.5px solid ${BORDER}`, color: DARK_TEXT }}
    />
  );
}

function TextArea({ value, onChange, placeholder, rows = 3, disabled }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; disabled?: boolean }) {
  return (
    <textarea
      value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} disabled={disabled}
      className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-y disabled:opacity-60"
      style={{ background: PAGE_BG, border: `1.5px solid ${BORDER}`, color: DARK_TEXT, fontFamily: "inherit" }}
    />
  );
}

function Select({ value, onChange, options, disabled }: { value: string; onChange: (v: string) => void; options: string[]; disabled?: boolean }) {
  return (
    <select
      value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
      className="w-full px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer disabled:opacity-60"
      style={{ background: PAGE_BG, border: `1.5px solid ${BORDER}`, color: DARK_TEXT }}
    >
      <option value="">— Select —</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function ChipMultiSelect({ values, options, onChange, disabled }: { values: string[]; options: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  const toggle = (o: string) => {
    if (disabled) return;
    onChange(values.includes(o) ? values.filter(v => v !== o) : [...values, o]);
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(o => {
        const active = values.includes(o);
        return (
          <button
            key={o} onClick={() => toggle(o)} disabled={disabled}
            className="text-xs px-3 py-1.5 rounded-full font-medium transition-all disabled:opacity-60"
            style={{
              background: active ? PRIMARY : PAGE_BG,
              color: active ? "#fff" : DARK_TEXT,
              border: `1.5px solid ${active ? PRIMARY : BORDER}`,
              cursor: disabled ? "not-allowed" : "pointer",
            }}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

function SegmentedControl<T extends string>({ value, options, onChange, disabled }: { value: T; options: readonly T[]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="inline-flex rounded-lg p-1" style={{ background: PAGE_BG, border: `1px solid ${BORDER}`, opacity: disabled ? 0.6 : 1 }}>
      {options.map(o => (
        <button
          key={o} onClick={() => onChange(o)} disabled={disabled}
          className="text-xs font-semibold px-3 py-1.5 rounded-md"
          style={{
            background: value === o ? PRIMARY : "transparent",
            color: value === o ? "#fff" : MUTED,
            cursor: disabled ? "not-allowed" : "pointer", border: "none",
          }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────
export function WebsiteBuilderPanel({ onPublishToast }: { onPublishToast?: (msg: string) => void }) {
  const assetType   = useWebsiteBuilderStore((s) => s.assetType);
  const blog        = useWebsiteBuilderStore((s) => s.blog);
  const landing     = useWebsiteBuilderStore((s) => s.landing);
  const playbook    = useWebsiteBuilderStore((s) => s.playbook);
  const phase       = useWebsiteBuilderStore((s) => s.phase);
  const output      = useWebsiteBuilderStore((s) => s.output);
  const errorMsg    = useWebsiteBuilderStore((s) => s.errorMsg);
  const published   = useWebsiteBuilderStore((s) => s.published);
  const startedAt   = useWebsiteBuilderStore((s) => s.startedAt);

  const setAssetType   = useWebsiteBuilderStore((s) => s.setAssetType);
  const setBlog        = useWebsiteBuilderStore((s) => s.setBlog);
  const setLanding     = useWebsiteBuilderStore((s) => s.setLanding);
  const setPlaybook    = useWebsiteBuilderStore((s) => s.setPlaybook);
  const startGenerate  = useWebsiteBuilderStore((s) => s.startGenerate);
  const cancelGenerate = useWebsiteBuilderStore((s) => s.cancelGenerate);
  const reset          = useWebsiteBuilderStore((s) => s.reset);
  const markPublished  = useWebsiteBuilderStore((s) => s.markPublished);

  const generating = phase === "generating";
  const error = phase === "error" ? errorMsg : null;

  const titleForFilename = () => {
    if (assetType === "blog") return blog.title;
    if (assetType === "landing") return landing.headline;
    return playbook.title;
  };

  const isLanding = assetType === "landing";

  // Strip an accidental ```html / ``` fence the model may emit, and trim leading
  // commentary so the iframe only renders the actual HTML document.
  const cleanedHtml = (() => {
    if (!isLanding) return "";
    let h = output.trim();
    h = h.replace(/^```(?:html)?\s*/i, "").replace(/```\s*$/i, "");
    const idx = h.search(/<!doctype html|<html/i);
    return idx > 0 ? h.slice(idx) : h;
  })();

  const copyMarkdown = () => {
    navigator.clipboard.writeText(isLanding ? cleanedHtml : output).catch(() => {});
  };
  const downloadMarkdown = () => {
    const ext = isLanding ? "html" : "md";
    const mime = isLanding ? "text/html;charset=utf-8" : "text/markdown;charset=utf-8";
    const body = isLanding ? cleanedHtml : output;
    const blob = new Blob([body], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = titleForFilename().trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || assetType;
    a.href = url; a.download = `${assetType}-${slug}.${ext}`; a.click();
    URL.revokeObjectURL(url);
  };
  const openInNewTab = () => {
    const blob = new Blob([cleanedHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener");
  };
  const publish = () => {
    markPublished();
    onPublishToast?.(`${assetType === "blog" ? "Blog post" : assetType === "landing" ? "Landing page" : "Playbook"} queued for publish on lyzr.ai`);
  };

  const elapsed = startedAt && generating
    ? Math.round((Date.now() - new Date(startedAt).getTime()) / 1000)
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Hero banner */}
      <div className="rounded-2xl p-6" style={{
        background: `linear-gradient(135deg, ${PRIMARY} 0%, hsl(25,62%,30%) 100%)`,
        color: "#fff",
      }}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(255,255,255,0.18)" }}>
            <Sparkles size={22} color="#fff" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold" style={{ margin: 0 }}>AI Content Builder</h2>
            <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.82)", margin: 0 }}>
              Generate pages, blogs, and playbooks for lyzr.ai — grounded in the Lyzr KB. Generation runs in the background; switch tabs freely.
            </p>
          </div>
          {generating && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full shrink-0" style={{ background: "rgba(255,255,255,0.18)" }}>
              <Loader2 size={13} className="animate-spin" />
              <span className="text-xs font-bold">Running{elapsed != null ? ` · ${elapsed}s` : "…"}</span>
            </div>
          )}
        </div>
      </div>

      {/* Asset picker */}
      <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: MUTED }}>Choose asset type</p>
        <div className="grid grid-cols-3 gap-3">
          {ASSETS.map((a) => {
            const active = assetType === a.id;
            return (
              <button
                key={a.id}
                onClick={() => setAssetType(a.id)}
                disabled={generating}
                className="flex flex-col items-start gap-2 p-4 rounded-xl text-left transition-all disabled:opacity-60"
                style={{
                  background: active ? "#fff" : PAGE_BG,
                  border: `1.5px solid ${active ? PRIMARY : BORDER}`,
                  boxShadow: active ? `0 2px 12px ${PRIMARY}25` : "none",
                  cursor: generating ? "not-allowed" : "pointer",
                }}
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: active ? `${PRIMARY}15` : "#fff", border: `1px solid ${active ? PRIMARY : BORDER}` }}>
                  <a.icon size={16} style={{ color: active ? PRIMARY : MUTED }} />
                </div>
                <div>
                  <p className="text-sm font-bold" style={{ color: DARK_TEXT, margin: 0 }}>{a.label}</p>
                  <p className="text-[11px] mt-1" style={{ color: MUTED, margin: 0, lineHeight: 1.45 }}>{a.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Per-asset brief form */}
      <div className="rounded-xl p-5" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-xs font-semibold mb-4 uppercase tracking-wider" style={{ color: MUTED }}>
          {assetType === "blog" ? "Blog post brief" : assetType === "landing" ? "Landing page brief" : "Playbook brief"}
        </p>

        {assetType === "blog" && (
          <div className="flex flex-col gap-4">
            <Field label="Title" required hint="The H1 readers will see">
              <TextInput disabled={generating} value={blog.title} onChange={(v) => setBlog({ title: v })} placeholder="e.g. Why agentic AI guardrails matter more than model choice" />
            </Field>
            <Field label="Thesis / angle" required hint="One sentence — the sharp claim the post defends">
              <TextArea disabled={generating} rows={2} value={blog.thesis} onChange={(v) => setBlog({ thesis: v })} placeholder="e.g. Most enterprise AI projects fail at the guardrail layer, not the model layer." />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Target audience">
                <TextInput disabled={generating} value={blog.audience} onChange={(v) => setBlog({ audience: v })} placeholder="e.g. BFSI CTOs and platform leads" />
              </Field>
              <Field label="Target length">
                <SegmentedControl<"800" | "1500" | "2000">
                  disabled={generating}
                  value={blog.wordCount}
                  options={["800", "1500", "2000"] as const}
                  onChange={(v) => setBlog({ wordCount: v })}
                />
              </Field>
            </div>
            <Field label="Must-mention products" hint="Lyzr modules to highlight">
              <ChipMultiSelect disabled={generating} values={blog.products} options={LYZR_PRODUCTS} onChange={(v) => setBlog({ products: v })} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Customer story to feature" hint="Optional — pick one from the KB">
                <Select disabled={generating} value={blog.customerStory} onChange={(v) => setBlog({ customerStory: v })}
                  options={["Goldman Sachs", "JPMorgan", "Hitachi", "ICICI Bank", "BNY Mellon", "Tata Steel", "Anonymous Tier-1 US bank"]} />
              </Field>
              <Field label="Primary CTA">
                <Select disabled={generating} value={blog.cta} onChange={(v) => setBlog({ cta: v })} options={CTA_OPTIONS} />
              </Field>
            </div>
            <Field label="SEO keywords" hint="Comma-separated, used as anchor terms">
              <TextInput disabled={generating} value={blog.keywords} onChange={(v) => setBlog({ keywords: v })} placeholder="e.g. agentic AI guardrails, AI compliance, enterprise AI safety" />
            </Field>
          </div>
        )}

        {assetType === "landing" && (
          <div className="flex flex-col gap-4">
            <Field label="Hero headline" required hint="One line. Value-led. No fluff.">
              <TextInput disabled={generating} value={landing.headline} onChange={(v) => setLanding({ headline: v })} placeholder="e.g. Agentic AI for regulated banks — built, deployed, governed" />
            </Field>
            <Field label="Subheadline" hint="One sentence under the H1">
              <TextInput disabled={generating} value={landing.subhead} onChange={(v) => setLanding({ subhead: v })} placeholder="e.g. Ship compliance and underwriting agents in your VPC in 8 weeks." />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Product being pitched" required>
                <Select disabled={generating} value={landing.product} onChange={(v) => setLanding({ product: v })} options={LYZR_PRODUCTS} />
              </Field>
              <Field label="Industry vertical" hint="Optional — leave blank for horizontal">
                <Select disabled={generating} value={landing.industry} onChange={(v) => setLanding({ industry: v })} options={INDUSTRIES} />
              </Field>
            </div>
            <Field label="Primary buyer audience" hint="Who clicks the CTA?">
              <TextInput disabled={generating} value={landing.audience} onChange={(v) => setLanding({ audience: v })} placeholder="e.g. Chief Compliance Officers in Tier-1 banks" />
            </Field>
            <Field label="Top 3 pain points" hint="One per line, in the buyer's own language">
              <TextArea disabled={generating} rows={3} value={landing.painPoints} onChange={(v) => setLanding({ painPoints: v })}
                placeholder={"e.g.\nKYC takes 14 days — competitors do it in 2.\nAuditors flag 23% of model decisions as unexplainable.\nEngineering can't ship without 6 months of compliance review."} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Primary CTA text">
                <Select disabled={generating} value={landing.primaryCta} onChange={(v) => setLanding({ primaryCta: v })} options={CTA_OPTIONS} />
              </Field>
              <Field label="Trust logos to feature" hint="Comma-separated">
                <TextInput disabled={generating} value={landing.trustLogos} onChange={(v) => setLanding({ trustLogos: v })} placeholder="e.g. Goldman Sachs, JPMorgan, ICICI Bank, BNY Mellon" />
              </Field>
            </div>
          </div>
        )}

        {assetType === "playbook" && (
          <div className="flex flex-col gap-4">
            <Field label="Playbook title" required>
              <TextInput disabled={generating} value={playbook.title} onChange={(v) => setPlaybook({ title: v })} placeholder="e.g. How to ship your first Sales SDR agent in 30 days" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Use case" required>
                <Select disabled={generating} value={playbook.useCase} onChange={(v) => setPlaybook({ useCase: v })} options={USE_CASES} />
              </Field>
              <Field label="Time-to-ship">
                <SegmentedControl<"30 days" | "60 days" | "90 days">
                  disabled={generating}
                  value={playbook.timeToShip}
                  options={["30 days", "60 days", "90 days"] as const}
                  onChange={(v) => setPlaybook({ timeToShip: v })}
                />
              </Field>
            </div>
            <Field label="Practitioner persona" hint="Who is reading this and needs to ship?">
              <TextInput disabled={generating} value={playbook.persona} onChange={(v) => setPlaybook({ persona: v })} placeholder="e.g. RevOps lead at a 200-person B2B SaaS" />
            </Field>
            <Field label="Tools & stack assumptions" hint="What does the reader already use?">
              <TextArea disabled={generating} rows={2} value={playbook.stackAssumptions} onChange={(v) => setPlaybook({ stackAssumptions: v })}
                placeholder="e.g. Salesforce CRM, Apollo for prospecting, Outreach for sequences, Slack for alerts" />
            </Field>
            <Field label="Success metrics to target" hint="Concrete numbers the reader should hit">
              <TextArea disabled={generating} rows={2} value={playbook.successMetrics} onChange={(v) => setPlaybook({ successMetrics: v })}
                placeholder="e.g. 3x meetings booked per SDR, 60% reduction in research time, <8% bounce rate" />
            </Field>
            <Field label="Closing CTA">
              <Select disabled={generating} value={playbook.cta} onChange={(v) => setPlaybook({ cta: v })} options={CTA_OPTIONS} />
            </Field>
          </div>
        )}

        <div className="flex items-center gap-3 mt-5">
          <button
            onClick={() => { void startGenerate(); }}
            disabled={generating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold"
            style={{
              background: generating ? `${PRIMARY}80` : PRIMARY,
              color: "#fff", border: "none",
              cursor: generating ? "wait" : "pointer",
              boxShadow: `0 2px 10px ${PRIMARY}40`,
            }}
          >
            {generating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {generating ? "Generating in background…" : `Generate ${ASSETS.find(a => a.id === assetType)!.label}`}
          </button>

          {generating && (
            <button
              onClick={cancelGenerate}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold"
              style={{ background: "#fff", color: MUTED, border: `1.5px solid ${BORDER}`, cursor: "pointer" }}
            >
              <X size={13} /> Cancel
            </button>
          )}

          {!generating && (phase === "done" || phase === "error") && (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold"
              style={{ background: "#fff", color: MUTED, border: `1.5px solid ${BORDER}`, cursor: "pointer" }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl p-4" style={{ background: `${RED}10`, border: `1px solid ${RED}30` }}>
          <AlertCircle size={16} style={{ color: RED, flexShrink: 0, marginTop: 2 }} />
          <p className="text-sm" style={{ color: RED, margin: 0 }}>{error}</p>
        </div>
      )}

      {/* Output */}
      {(output || generating) && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl overflow-hidden"
          style={{ background: "#fff", border: `1px solid ${BORDER}` }}
        >
          <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
            <div className="flex items-center gap-2">
              <Sparkles size={14} style={{ color: PRIMARY }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: PRIMARY }}>
                {generating ? "Drafting in background…" : `${ASSETS.find(a => a.id === assetType)!.label} draft`}
              </span>
              {generating && elapsed != null && (
                <span className="text-[11px]" style={{ color: MUTED }}>· {elapsed}s elapsed</span>
              )}
            </div>
            {!generating && output && (
              <div className="flex items-center gap-2">
                <button onClick={copyMarkdown} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "#fff", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer" }}>
                  <Copy size={12} /> Copy
                </button>
                <button onClick={downloadMarkdown} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "#fff", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer" }}>
                  <Download size={12} /> {isLanding ? "HTML" : "Markdown"}
                </button>
                <button
                  onClick={publish}
                  disabled={published}
                  className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg"
                  style={{ background: published ? GREEN : PRIMARY, color: "#fff", border: "none", cursor: published ? "default" : "pointer" }}
                >
                  {published ? <CheckCircle2 size={12} /> : <Send size={12} />}
                  {published ? "Queued" : "Publish to lyzr.ai"}
                </button>
              </div>
            )}
          </div>
          {isLanding ? (
            <div>
              {output ? (
                <>
                  <iframe
                    title="Landing page preview"
                    srcDoc={cleanedHtml}
                    sandbox="allow-scripts allow-same-origin"
                    style={{ width: "100%", height: 760, border: "none", background: "#fff", display: "block" }}
                  />
                  {!generating && (
                    <div className="flex items-center justify-end gap-2 px-4 py-2" style={{ borderTop: `1px solid ${BORDER}`, background: PAGE_BG }}>
                      <button onClick={openInNewTab} className="text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "#fff", color: PRIMARY, border: `1px solid ${PRIMARY}30`, cursor: "pointer" }}>
                        Open full-screen ↗
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-6 flex items-center gap-2" style={{ color: MUTED }}>
                  <Loader2 size={14} className="animate-spin" />
                  <span className="text-sm">Building landing page… (you can switch tabs — generation continues)</span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6" style={{ maxHeight: 640, overflowY: "auto" }}>
              {output ? (
                <MarkdownAnswer text={output} filenamePrefix={`lyzr-${assetType}`} />
              ) : (
                <div className="flex items-center gap-2" style={{ color: MUTED }}>
                  <Loader2 size={14} className="animate-spin" />
                  <span className="text-sm">Waiting for first token… (you can switch tabs — generation continues)</span>
                </div>
              )}
              {generating && output && (
                <span style={{ display: "inline-block", width: 8, height: 14, background: PRIMARY, marginLeft: 2, animation: "blink 1s steps(2) infinite" }} />
              )}
            </div>
          )}
        </motion.div>
      )}

      <style jsx global>{`
        @keyframes blink { to { opacity: 0; } }
      `}</style>
    </div>
  );
}
