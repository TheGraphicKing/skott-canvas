"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Share2,
  FileText,
  Image as ImageIcon,
  Mail,
  Megaphone,
  Calendar,
  Users,
  Globe,
  CheckCircle2,
  XCircle,
  Clock,
  Inbox,
  Loader2,
  Check,
  GitBranch,
} from "lucide-react";
import { PlatformLogo, PLATFORM_BRAND } from "@/components/social/PlatformLogo";
import { MermaidDiagram } from "@/components/email/MermaidDiagram";
import { cn } from "@/lib/utils";
import type { Decision, DecisionKind, DecisionStatus } from "@/lib/decisions-types";
import { useDecisionsStore } from "@/lib/decisions-store";

const PRIMARY = "hsl(25,62%,25%)";
const GREEN = "hsl(142,55%,35%)";
const AMBER = "#d97706";
const RED = "#dc2626";
const BORDER = "hsl(30,15%,85%)";
const CARD = "hsl(36,30%,96%)";
const MUTED = "hsl(25,20%,45%)";
const DARK_TEXT = "hsl(25,40%,18%)";
const BLUE = "#2563eb";
const PURPLE = "#7c3aed";

const KIND_META: Record<
  DecisionKind,
  { label: string; Icon: React.ComponentType<{ size?: number }> }
> = {
  "social-studio": { label: "Social", Icon: Share2 },
  "content-studio": { label: "Content", Icon: FileText },
  "creative-studio": { label: "Creative", Icon: ImageIcon },
  "email-studio": { label: "Email", Icon: Mail },
  campaign: { label: "Campaign", Icon: Megaphone },
  event: { label: "Event", Icon: Calendar },
  "lead-ops": { label: "Lead Ops", Icon: Users },
  "website-ops": { label: "Website Ops", Icon: Globe },
};

const STATUS_PILL: Record<
  DecisionStatus,
  { bg: string; fg: string; label: string }
> = {
  pending: { bg: `${AMBER}1a`, fg: AMBER, label: "Pending" },
  approved: { bg: `${GREEN}1a`, fg: GREEN, label: "Approved" },
  rejected: { bg: `${RED}1a`, fg: RED, label: "Rejected" },
};

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return "yesterday";
  if (d < 7) return `${d}d ago`;
  return `${Math.floor(d / 7)}w ago`;
}

type Tab = "pending" | "all" | "approved" | "rejected";

type CategoryFilter = "all" | DecisionKind;

const CATEGORY_ORDER: CategoryFilter[] = [
  "all",
  "social-studio",
  "content-studio",
  "creative-studio",
  "email-studio",
  "campaign",
  "event",
  "lead-ops",
  "website-ops",
];

const CATEGORY_LABEL: Record<CategoryFilter, string> = {
  all: "All",
  "social-studio": "Social",
  "content-studio": "Content",
  "creative-studio": "Creative",
  "email-studio": "Email",
  campaign: "Campaigns",
  event: "Events",
  "lead-ops": "Lead Ops",
  "website-ops": "Website Ops",
};

export function DecisionInbox() {
  const [tab, setTab] = useState<Tab>("pending");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [active, setActive] = useState<Decision | null>(null);

  const allDecisions = useDecisionsStore((s) => s.decisions);
  const loading = useDecisionsStore((s) => s.loading);
  const reload = useDecisionsStore((s) => s.reload);

  // First filter by status (tab), then by category
  const statusFiltered = useMemo(
    () => (tab === "all" ? allDecisions : allDecisions.filter((d) => d.status === tab)),
    [allDecisions, tab],
  );
  const decisions = useMemo(
    () => (category === "all" ? statusFiltered : statusFiltered.filter((d) => d.kind === category)),
    [statusFiltered, category],
  );

  const load = useCallback(() => reload(), [reload]);

  useEffect(() => {
    load();
  }, [load]);

  const pendingCount = useMemo(
    () => allDecisions.filter((d) => d.status === "pending").length,
    [allDecisions],
  );

  // Per-category counts (within the active status tab)
  const categoryCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const d of statusFiltered) m[d.kind] = (m[d.kind] ?? 0) + 1;
    return m;
  }, [statusFiltered]);

  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${BORDER}`,
        borderRadius: 12,
        padding: 20,
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Inbox size={15} style={{ color: PRIMARY }} />
        <h2 className="font-[600]" style={{ color: DARK_TEXT }}>
          Decision Inbox
        </h2>
        <span
          className="ml-2 text-[10px] px-2 py-0.5 rounded-full font-[600]"
          style={{
            background: `${AMBER}1a`,
            color: AMBER,
          }}
        >
          {tab === "pending"
            ? `${decisions.length} pending`
            : `${pendingCount} pending`}
        </span>
        <div className="ml-auto flex items-center gap-1">
          {(["pending", "all", "approved", "rejected"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "text-[11px] px-2.5 py-1 rounded-md font-[600] capitalize transition-colors",
              )}
              style={{
                background: tab === t ? PRIMARY : "transparent",
                color: tab === t ? "hsl(36,33%,94%)" : MUTED,
                border: `1px solid ${tab === t ? PRIMARY : BORDER}`,
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Category filter strip */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto" style={{ paddingBottom: 4 }}>
        {CATEGORY_ORDER.map((c) => {
          const isActive = category === c;
          const count = c === "all" ? statusFiltered.length : (categoryCounts[c] ?? 0);
          const meta = c === "all" ? null : KIND_META[c as DecisionKind];
          const Icon = meta?.Icon;
          return (
            <button
              key={c}
              onClick={() => setCategory(c)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "6px 12px", borderRadius: 9999,
                fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
                background: isActive ? PRIMARY : "white",
                color: isActive ? "#fff" : MUTED,
                border: `1px solid ${isActive ? PRIMARY : BORDER}`,
                cursor: "pointer", transition: "all 0.15s",
                opacity: c !== "all" && count === 0 ? 0.5 : 1,
              }}
            >
              {Icon ? <Icon size={12} /> : null}
              <span>{CATEGORY_LABEL[c]}</span>
              <span style={{
                fontSize: 10, padding: "1px 6px", borderRadius: 9999, fontWeight: 700,
                background: isActive ? "rgba(255,255,255,0.25)" : `${PRIMARY}12`,
                color: isActive ? "#fff" : PRIMARY,
              }}>{count}</span>
            </button>
          );
        })}
      </div>

      {loading && decisions.length === 0 ? (
        <div className="flex items-center gap-2 text-xs" style={{ color: MUTED }}>
          <Loader2 size={12} className="animate-spin" /> Loading…
        </div>
      ) : decisions.length === 0 ? (
        <div
          className="rounded-lg border border-dashed flex flex-col items-center justify-center py-8"
          style={{ borderColor: BORDER, color: MUTED }}
        >
          <CheckCircle2 size={20} style={{ color: GREEN }} />
          <p className="text-sm mt-2 font-[500]">
            {category !== "all"
              ? `No ${tab === "all" ? "" : tab + " "}${CATEGORY_LABEL[category]} items`
              : tab === "pending"
              ? "All caught up — no pending approvals"
              : `No ${tab} decisions`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {decisions.map((d) => (
            <DecisionCard
              key={d.id}
              decision={d}
              onReview={() => setActive(d)}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {active && (
          <DecisionReviewModal
            decision={active}
            onClose={() => setActive(null)}
            onReviewed={() => {
              setActive(null);
              load();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DecisionCard({
  decision,
  onReview,
}: {
  decision: Decision;
  onReview: () => void;
}) {
  const meta = KIND_META[decision.kind];
  const pill = STATUS_PILL[decision.status];
  const Icon = meta.Icon;
  return (
    <div
      style={{
        background: "white",
        border: `1px solid ${BORDER}`,
        borderRadius: 10,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-[10px] font-[600] px-2 py-0.5 rounded-full"
          style={{ background: `${PRIMARY}12`, color: PRIMARY }}
        >
          <Icon size={11} />
          {meta.label}
        </span>
        <span
          className="text-[10px] font-[600] px-2 py-0.5 rounded-full inline-flex items-center gap-1"
          style={{ background: pill.bg, color: pill.fg }}
        >
          {decision.status === "pending" ? (
            <Clock size={9} />
          ) : decision.status === "approved" ? (
            <CheckCircle2 size={9} />
          ) : (
            <XCircle size={9} />
          )}
          {pill.label}
        </span>
      </div>
      <div
        className="text-sm font-[700] leading-snug"
        style={{ color: DARK_TEXT }}
      >
        {decision.title}
      </div>
      {decision.summary && (
        <div className="text-[11.5px]" style={{ color: MUTED }}>
          {decision.summary}
        </div>
      )}
      <div className="text-[11px]" style={{ color: MUTED }}>
        {decision.createdBy} · {formatRelative(decision.createdAt)}
      </div>
      <button
        onClick={onReview}
        className="mt-1 text-xs font-[600] rounded-md py-1.5"
        style={{
          background: PRIMARY,
          color: "hsl(36,33%,94%)",
        }}
      >
        Review
      </button>
    </div>
  );
}

function DecisionReviewModal({
  decision,
  onClose,
  onReviewed,
}: {
  decision: Decision;
  onClose: () => void;
  onReviewed: () => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const applyPatch = useDecisionsStore((s) => s.applyPatch);

  const meta = KIND_META[decision.kind];
  const Icon = meta.Icon;

  async function submit(status: "approved" | "rejected") {
    setError(null);
    if (status === "rejected" && reason.trim().length < 2) {
      setError("Please provide a reason (min 2 chars).");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/decisions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: decision.id,
          status,
          rejectionReason: status === "rejected" ? reason.trim() : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          (data && typeof data === "object" && "error" in data
            ? String((data as { error?: unknown }).error)
            : null) || "Update failed",
        );
        return;
      }
      // Optimistic cache update so the inbox flips immediately
      applyPatch(decision.id, {
        status,
        reviewedAt: new Date().toISOString(),
        rejectionReason: status === "rejected" ? reason.trim() : undefined,
      });
      onReviewed();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[0.75rem] shadow-2xl"
        style={{ background: CARD, border: `1px solid ${BORDER}` }}
      >
        <div
          className="px-5 py-4 flex items-center gap-2"
          style={{ borderBottom: `1px solid ${BORDER}` }}
        >
          <span
            className="inline-flex items-center gap-1.5 text-[10px] font-[600] px-2 py-0.5 rounded-full"
            style={{ background: `${PRIMARY}12`, color: PRIMARY }}
          >
            <Icon size={11} />
            {meta.label}
          </span>
          <h3 className="font-[600] text-sm" style={{ color: DARK_TEXT }}>
            {decision.title}
          </h3>
          <button
            onClick={onClose}
            className="ml-auto text-xs"
            style={{ color: MUTED }}
          >
            Close
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div
            className="text-[11px] flex items-center gap-2 flex-wrap"
            style={{ color: MUTED }}
          >
            <span>By {decision.createdBy}</span>
            <span>·</span>
            <span>{formatRelative(decision.createdAt)}</span>
            {decision.summary && (
              <>
                <span>·</span>
                <span>{decision.summary}</span>
              </>
            )}
          </div>

          <div>
            <p
              className="text-[10px] uppercase tracking-widest mb-1.5"
              style={{ color: MUTED }}
            >
              Payload preview
            </p>
            <DecisionPayloadRenderer decision={decision} />
          </div>

          {rejecting && (
            <div>
              <p
                className="text-[10px] uppercase tracking-widest mb-1.5"
                style={{ color: MUTED }}
              >
                Rejection reason
              </p>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why are you rejecting this?"
                rows={3}
                className="w-full text-xs rounded-lg p-2.5"
                style={{
                  background: "white",
                  border: `1px solid ${BORDER}`,
                  color: DARK_TEXT,
                }}
              />
            </div>
          )}

          {error && (
            <div className="text-xs" style={{ color: RED }}>
              {error}
            </div>
          )}

          {decision.status !== "pending" ? (
            <div
              className="text-xs px-3 py-2 rounded-md"
              style={{
                background: STATUS_PILL[decision.status].bg,
                color: STATUS_PILL[decision.status].fg,
              }}
            >
              Already {decision.status}
              {decision.reviewedBy ? ` by ${decision.reviewedBy}` : ""}
              {decision.rejectionReason
                ? ` — ${decision.rejectionReason}`
                : ""}
            </div>
          ) : (
            <div className="flex gap-2 pt-1">
              {!rejecting ? (
                <>
                  <button
                    disabled={submitting}
                    onClick={() => setRejecting(true)}
                    className="flex-1 py-2.5 rounded-lg text-sm font-[600] inline-flex items-center justify-center gap-1.5"
                    style={{
                      background: "white",
                      color: RED,
                      border: `1px solid ${RED}`,
                    }}
                  >
                    <XCircle size={14} /> Reject
                  </button>
                  <button
                    disabled={submitting}
                    onClick={() => submit("approved")}
                    className="flex-1 py-2.5 rounded-lg text-sm font-[600] inline-flex items-center justify-center gap-1.5"
                    style={{
                      background: GREEN,
                      color: "white",
                    }}
                  >
                    <CheckCircle2 size={14} />{" "}
                    {submitting ? "Approving…" : "Approve"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    disabled={submitting}
                    onClick={() => {
                      setRejecting(false);
                      setReason("");
                      setError(null);
                    }}
                    className="flex-1 py-2.5 rounded-lg text-sm font-[600]"
                    style={{
                      background: "white",
                      color: MUTED,
                      border: `1px solid ${BORDER}`,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    disabled={submitting}
                    onClick={() => submit("rejected")}
                    className="flex-1 py-2.5 rounded-lg text-sm font-[600] inline-flex items-center justify-center gap-1.5"
                    style={{
                      background: RED,
                      color: "white",
                    }}
                  >
                    <XCircle size={14} />{" "}
                    {submitting ? "Rejecting…" : "Confirm Reject"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Payload Renderers ─────────────────────────────────────────────────────────

function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function getStr(o: Record<string, unknown>, k: string): string | undefined {
  const v = o[k];
  return typeof v === "string" ? v : undefined;
}

function getArr(o: Record<string, unknown>, k: string): unknown[] | undefined {
  const v = o[k];
  return Array.isArray(v) ? v : undefined;
}

function RawPayload({ data, note }: { data: unknown; note?: string }) {
  let text = "[unserializable payload]";
  try {
    text = JSON.stringify(data, null, 2).slice(0, 2000);
  } catch {
    /* ignore */
  }
  return (
    <div>
      {note && (
        <div className="text-[11px] mb-2" style={{ color: MUTED }}>
          {note}
        </div>
      )}
      <pre
        className="text-[10.5px] rounded-lg p-3 overflow-auto"
        style={{
          background: "white",
          border: `1px solid ${BORDER}`,
          color: DARK_TEXT,
          maxHeight: 320,
          margin: 0,
        }}
      >
        {text}
      </pre>
    </div>
  );
}

function HashtagChipsR({ tags }: { tags?: unknown }) {
  if (!Array.isArray(tags) || tags.length === 0) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
      {tags.map((t, i) => {
        if (typeof t !== "string") return null;
        return (
          <span
            key={i}
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: 9999,
              background: "white",
              border: `1px solid ${BORDER}`,
              color: PRIMARY,
            }}
          >
            {t.startsWith("#") ? t : `#${t}`}
          </span>
        );
      })}
    </div>
  );
}

function TabStrip({
  tabs,
  active,
  onChange,
  accent,
}: {
  tabs: string[];
  active: string;
  onChange: (t: string) => void;
  accent?: string;
}) {
  const color = accent ?? PRIMARY;
  return (
    <div
      style={{
        display: "flex",
        gap: 4,
        borderBottom: `1px solid ${BORDER}`,
        marginBottom: 14,
        overflowX: "auto",
      }}
    >
      {tabs.map((t) => {
        const isActive = t === active;
        return (
          <button
            key={t}
            onClick={() => onChange(t)}
            style={{
              padding: "8px 14px",
              fontSize: 12.5,
              fontWeight: 700,
              background: "transparent",
              color: isActive ? color : MUTED,
              border: "none",
              borderBottom: `2px solid ${isActive ? color : "transparent"}`,
              cursor: "pointer",
              whiteSpace: "nowrap",
              marginBottom: -1,
            }}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

function DecisionPayloadRenderer({ decision }: { decision: Decision }) {
  switch (decision.kind) {
    case "social-studio":
      return <SocialPayload data={decision.payload} />;
    case "content-studio":
      return <ContentPayload data={decision.payload} />;
    case "creative-studio":
      return <CreativePayload data={decision.payload} />;
    case "email-studio":
      return <EmailPayload data={decision.payload} />;
    case "campaign":
      return <CampaignPayload data={decision.payload} />;
    case "event":
      return <EventPayload data={decision.payload} />;
    case "lead-ops":
      return <LeadOpsPayload data={decision.payload} />;
    case "website-ops":
      return <WebsiteOpsPayload data={decision.payload} />;
    default:
      return (
        <RawPayload
          data={decision.payload}
          note="Preview renderer not available for this payload — showing raw data."
        />
      );
  }
}

// ─── Social Studio ─────────────────────────────────────────────────────────────

function SocialPayload({ data }: { data: unknown }) {
  const keys = isObj(data) ? Object.keys(data).filter((k) => isObj(data[k])) : [];
  const [active, setActive] = useState<string>(keys[0] ?? "");
  if (!isObj(data) || keys.length === 0) {
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const current = active && isObj(data[active]) ? (data[active] as Record<string, unknown>) : null;
  const brand = PLATFORM_BRAND[active] ?? PRIMARY;
  return (
    <div>
      <TabStrip tabs={keys} active={active} onChange={setActive} accent={brand} />
      {current && <SocialPlatformCard platform={active} out={current} brand={brand} />}
    </div>
  );
}

function SocialPlatformCard({
  platform,
  out,
  brand,
}: {
  platform: string;
  out: Record<string, unknown>;
  brand: string;
}) {
  const kind = getStr(out, "kind");
  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${BORDER}`,
        borderRadius: 12,
        padding: 16,
        position: "relative",
        paddingLeft: 20,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          background: brand,
          borderTopLeftRadius: 12,
          borderBottomLeftRadius: 12,
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <PlatformLogo platform={platform} size={20} />
        <span style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>{platform}</span>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            padding: "3px 8px",
            borderRadius: 9999,
            background: `${brand}15`,
            color: brand,
            marginLeft: "auto",
          }}
        >
          {kind === "youtube"
            ? "Thumbnail + Copy"
            : kind === "instagram-script"
            ? "Script"
            : "Text"}
        </span>
      </div>

      {kind === "text" && (
        <>
          <div
            style={{
              background: "white",
              border: `1px solid ${BORDER}`,
              borderRadius: 8,
              padding: "14px 16px",
              fontSize: 13.5,
              color: DARK_TEXT,
              whiteSpace: "pre-wrap",
              lineHeight: 1.6,
            }}
          >
            {getStr(out, "text") ?? ""}
          </div>
          <HashtagChipsR tags={out.hashtags} />
        </>
      )}

      {kind === "youtube" && (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 280px) 1fr", gap: 16, alignItems: "start" }}>
          <div>
            {typeof out.thumbnailSvg === "string" && (
              <div
                dangerouslySetInnerHTML={{ __html: out.thumbnailSvg }}
                style={{
                  width: "100%",
                  maxWidth: 280,
                  aspectRatio: "16 / 9",
                  borderRadius: 10,
                  overflow: "hidden",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.18)",
                  background: "#000",
                }}
              />
            )}
          </div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK_TEXT, margin: 0, lineHeight: 1.3 }}>
              {getStr(out, "title") ?? ""}
            </h3>
            <div
              style={{
                marginTop: 10,
                background: "white",
                border: `1px solid ${BORDER}`,
                borderRadius: 8,
                padding: "12px 14px",
                fontSize: 12.5,
                color: DARK_TEXT,
                whiteSpace: "pre-wrap",
                lineHeight: 1.6,
              }}
            >
              {getStr(out, "description") ?? ""}
            </div>
            <HashtagChipsR tags={out.hashtags} />
          </div>
        </div>
      )}

      {kind === "instagram-script" && (
        <div>
          <div
            style={{
              background: `${brand}10`,
              border: `1px solid ${brand}33`,
              borderRadius: 10,
              padding: "12px 14px",
              fontSize: 13.5,
              fontWeight: 600,
              color: DARK_TEXT,
              marginBottom: 14,
            }}
          >
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: brand,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 4,
              }}
            >
              Hook
            </div>
            {getStr(out, "hook") ?? ""}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {(getArr(out, "scenes") ?? []).map((s, i) => {
              if (!isObj(s)) return null;
              return (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "82px 1fr",
                    gap: 12,
                    background: "white",
                    border: `1px solid ${BORDER}`,
                    borderRadius: 8,
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "4px 8px",
                      borderRadius: 6,
                      background: `${brand}15`,
                      color: brand,
                      alignSelf: "start",
                      textAlign: "center",
                    }}
                  >
                    {getStr(s, "time") ?? ""}
                  </div>
                  <div>
                    <div style={{ fontSize: 12.5, color: MUTED, fontStyle: "italic", lineHeight: 1.5 }}>
                      {getStr(s, "visual") ?? ""}
                    </div>
                    <div style={{ marginTop: 6, fontSize: 13, color: DARK_TEXT, lineHeight: 1.55 }}>
                      {getStr(s, "voiceover") ?? ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div
            style={{
              marginTop: 14,
              background: "white",
              border: `1px solid ${BORDER}`,
              borderRadius: 8,
              padding: "12px 14px",
              fontSize: 13,
              color: DARK_TEXT,
              whiteSpace: "pre-wrap",
              lineHeight: 1.6,
            }}
          >
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: MUTED,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 6,
              }}
            >
              Caption
            </div>
            {getStr(out, "caption") ?? ""}
          </div>
          <HashtagChipsR tags={out.hashtags} />
        </div>
      )}
    </div>
  );
}

// ─── Content Studio ────────────────────────────────────────────────────────────

function ContentPayload({ data }: { data: unknown }) {
  if (!isObj(data)) {
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const kind = getStr(data, "kind");
  if (kind === "blog") return <ContentBlog data={data} />;
  if (kind === "email-sequence") return <ContentEmailSequence data={data} />;
  if (kind === "social-posts") return <ContentSocialPosts data={data} />;
  if (kind === "ad-copy") return <ContentAdCopy data={data} />;
  if (kind === "landing-page") return <ContentLandingPage data={data} />;
  if (kind === "raw") {
    return (
      <pre
        style={{
          background: CARD,
          border: `1px solid ${BORDER}`,
          borderRadius: 10,
          padding: 16,
          fontSize: 12.5,
          color: DARK_TEXT,
          whiteSpace: "pre-wrap",
          lineHeight: 1.55,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          margin: 0,
        }}
      >
        {getStr(data, "text") ?? ""}
      </pre>
    );
  }
  return (
    <RawPayload
      data={data}
      note="Preview renderer not available for this payload — showing raw data."
    />
  );
}

function ContentBlog({ data }: { data: Record<string, unknown> }) {
  const sections = (getArr(data, "sections") ?? []).filter(isObj);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16 }}>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: DARK_TEXT, margin: 0, lineHeight: 1.25 }}>
          {getStr(data, "title") ?? ""}
        </h3>
        {getStr(data, "metaDescription") && (
          <p style={{ fontSize: 12.5, color: MUTED, fontStyle: "italic", margin: "6px 0 0" }}>
            {getStr(data, "metaDescription")}
          </p>
        )}
        <HashtagChipsR tags={data.tags} />
      </div>
      {getStr(data, "intro") && (
        <div
          style={{
            background: "white",
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: 16,
            fontSize: 13.5,
            color: DARK_TEXT,
            lineHeight: 1.7,
            whiteSpace: "pre-wrap",
          }}
        >
          {getStr(data, "intro")}
        </div>
      )}
      {sections.map((s, i) => (
        <div
          key={i}
          style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 16 }}
        >
          <h4 style={{ fontSize: 15, fontWeight: 800, color: DARK_TEXT, margin: "0 0 8px" }}>
            {getStr(s, "heading") ?? ""}
          </h4>
          <div style={{ fontSize: 13.5, color: DARK_TEXT, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
            {getStr(s, "body") ?? ""}
          </div>
        </div>
      ))}
      {getStr(data, "conclusion") && (
        <div
          style={{
            background: `${PRIMARY}08`,
            border: `1px solid ${PRIMARY}25`,
            borderRadius: 12,
            padding: 16,
            fontSize: 13.5,
            color: DARK_TEXT,
            lineHeight: 1.7,
            whiteSpace: "pre-wrap",
          }}
        >
          {getStr(data, "conclusion")}
        </div>
      )}
    </div>
  );
}

function ContentEmailSequence({ data }: { data: Record<string, unknown> }) {
  const emails = (getArr(data, "emails") ?? []).filter(isObj);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {emails.map((e, i) => (
        <div
          key={i}
          style={{
            background: CARD,
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: 14,
            position: "relative",
            paddingLeft: 18,
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: PRIMARY }} />
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              padding: "3px 9px",
              borderRadius: 9999,
              background: `${PRIMARY}15`,
              color: PRIMARY,
              display: "inline-block",
              marginBottom: 8,
            }}
          >
            {getStr(e, "day") ?? `Day ${i + 1}`}
          </span>
          <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, marginBottom: 4 }}>
            {getStr(e, "subject") ?? ""}
          </div>
          {getStr(e, "preheader") && (
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 10 }}>{getStr(e, "preheader")}</div>
          )}
          <div
            style={{
              background: "white",
              border: `1px solid ${BORDER}`,
              borderRadius: 8,
              padding: "10px 12px",
              fontSize: 13,
              color: DARK_TEXT,
              lineHeight: 1.65,
              whiteSpace: "pre-wrap",
              marginBottom: 10,
            }}
          >
            {getStr(e, "body") ?? ""}
          </div>
          {getStr(e, "cta") && (
            <span
              style={{
                display: "inline-block",
                padding: "7px 14px",
                borderRadius: 9999,
                background: PRIMARY,
                color: "white",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {getStr(e, "cta")}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function ContentSocialPosts({ data }: { data: Record<string, unknown> }) {
  const posts = (getArr(data, "posts") ?? []).filter(isObj);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
      {posts.map((p, i) => {
        const platform = getStr(p, "platform") ?? "";
        const brand = PLATFORM_BRAND[platform] ?? PRIMARY;
        return (
          <div
            key={i}
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: 14,
              position: "relative",
              paddingLeft: 18,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: brand }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <PlatformLogo platform={platform} size={16} />
              <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{platform}</span>
            </div>
            <div
              style={{
                background: "white",
                border: `1px solid ${BORDER}`,
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 12.5,
                color: DARK_TEXT,
                whiteSpace: "pre-wrap",
                lineHeight: 1.55,
              }}
            >
              {getStr(p, "text") ?? ""}
            </div>
            <HashtagChipsR tags={p.hashtags} />
          </div>
        );
      })}
    </div>
  );
}

function ContentAdCopy({ data }: { data: Record<string, unknown> }) {
  const variants = (getArr(data, "variants") ?? []).filter(isObj);
  const ACCENTS = [AMBER, BLUE, GREEN];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
      {variants.map((v, i) => {
        const accent = ACCENTS[i % ACCENTS.length];
        return (
          <div
            key={i}
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: 14,
              position: "relative",
              paddingLeft: 18,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: accent }} />
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                padding: "3px 9px",
                borderRadius: 9999,
                background: `${accent}18`,
                color: accent,
                alignSelf: "flex-start",
              }}
            >
              {getStr(v, "angle") ?? `Variant ${i + 1}`}
            </span>
            <h4 style={{ fontSize: 15, fontWeight: 800, color: DARK_TEXT, margin: 0, lineHeight: 1.3 }}>
              {getStr(v, "headline") ?? ""}
            </h4>
            <div
              style={{
                background: "white",
                border: `1px solid ${BORDER}`,
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 12.5,
                color: DARK_TEXT,
                lineHeight: 1.55,
              }}
            >
              {getStr(v, "primaryText") ?? ""}
            </div>
            {getStr(v, "description") && (
              <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{getStr(v, "description")}</div>
            )}
            {getStr(v, "cta") && (
              <span
                style={{
                  alignSelf: "flex-start",
                  padding: "7px 14px",
                  borderRadius: 8,
                  background: accent,
                  color: "white",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {getStr(v, "cta")}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ContentLandingPage({ data }: { data: Record<string, unknown> }) {
  const hero = isObj(data.hero) ? (data.hero as Record<string, unknown>) : {};
  const valueProps = (getArr(data, "valueProps") ?? []).filter(isObj);
  const faq = (getArr(data, "faq") ?? []).filter(isObj);
  const finalCta = isObj(data.finalCta) ? (data.finalCta as Record<string, unknown>) : {};
  return (
    <div style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
      <div
        style={{
          padding: "32px 24px",
          textAlign: "center",
          background: `linear-gradient(135deg, ${PRIMARY}10, ${BLUE}08)`,
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <h1 style={{ fontSize: 26, fontWeight: 800, color: DARK_TEXT, margin: "0 0 10px", lineHeight: 1.2 }}>
          {getStr(hero, "headline") ?? ""}
        </h1>
        <p style={{ fontSize: 14, color: MUTED, margin: "0 auto 18px", lineHeight: 1.5, maxWidth: 560 }}>
          {getStr(hero, "subheadline") ?? ""}
        </p>
        {getStr(hero, "ctaText") && (
          <span
            style={{
              display: "inline-block",
              padding: "10px 22px",
              borderRadius: 10,
              background: PRIMARY,
              color: "white",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {getStr(hero, "ctaText")}
          </span>
        )}
      </div>
      <div
        style={{
          padding: "28px 20px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 14,
        }}
      >
        {valueProps.map((vp, i) => (
          <div
            key={i}
            style={{ padding: 14, borderRadius: 12, background: CARD, border: `1px solid ${BORDER}` }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: `${PRIMARY}18`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 8,
              }}
            >
              <Check size={16} color={PRIMARY} />
            </div>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, margin: "0 0 4px" }}>
              {getStr(vp, "title") ?? ""}
            </h4>
            <p style={{ fontSize: 12.5, color: MUTED, margin: 0, lineHeight: 1.55 }}>
              {getStr(vp, "description") ?? ""}
            </p>
          </div>
        ))}
      </div>
      {getStr(data, "socialProof") && (
        <div
          style={{
            padding: "22px",
            borderTop: `1px solid ${BORDER}`,
            borderBottom: `1px solid ${BORDER}`,
            background: `${GREEN}08`,
            textAlign: "center",
            fontSize: 14,
            color: DARK_TEXT,
            fontStyle: "italic",
            lineHeight: 1.55,
          }}
        >
          &ldquo;{getStr(data, "socialProof")}&rdquo;
        </div>
      )}
      {faq.length > 0 && (
        <div style={{ padding: "24px 20px" }}>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: DARK_TEXT,
              margin: "0 0 12px",
              textAlign: "center",
            }}
          >
            Frequently Asked Questions
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 640, margin: "0 auto" }}>
            {faq.map((f, i) => (
              <div
                key={i}
                style={{
                  background: CARD,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginBottom: 4 }}>
                  {getStr(f, "q") ?? ""}
                </div>
                <div style={{ fontSize: 12.5, color: MUTED, lineHeight: 1.6 }}>{getStr(f, "a") ?? ""}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{ padding: "32px 24px", textAlign: "center", background: PRIMARY, color: "white" }}>
        <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 14px", lineHeight: 1.3 }}>
          {getStr(finalCta, "headline") ?? ""}
        </h3>
        {getStr(finalCta, "ctaText") && (
          <span
            style={{
              display: "inline-block",
              padding: "10px 22px",
              borderRadius: 10,
              background: "white",
              color: PRIMARY,
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {getStr(finalCta, "ctaText")}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Creative Studio ───────────────────────────────────────────────────────────

function CreativePayload({ data }: { data: unknown }) {
  const keys = isObj(data) ? Object.keys(data).filter((k) => isObj(data[k])) : [];
  const [active, setActive] = useState<string>(keys[0] ?? "");
  if (!isObj(data) || keys.length === 0) {
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const current = active && isObj(data[active]) ? (data[active] as Record<string, unknown>) : null;
  return (
    <div>
      <TabStrip tabs={keys} active={active} onChange={setActive} />
      {current && <CreativeOutputCard out={current} />}
    </div>
  );
}

function CreativeOutputCard({ out }: { out: Record<string, unknown> }) {
  const kind = getStr(out, "kind");

  if (kind === "html") {
    const html = getStr(out, "html") ?? "";
    const width = typeof out.width === "number" ? out.width : 1200;
    const height = typeof out.height === "number" ? out.height : 627;
    const label = getStr(out, "label") ?? "";
    const MAX_W = 400;
    const MAX_H = 300;
    const scale = Math.min(MAX_W / width, MAX_H / height, 1);
    const displayW = width * scale;
    const displayH = height * scale;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
        <span
          style={{
            padding: "4px 10px",
            borderRadius: 9999,
            background: `${PRIMARY}14`,
            color: PRIMARY,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {width}×{height} · {label}
        </span>
        <div
          style={{
            width: displayW,
            height: displayH,
            maxWidth: "100%",
            borderRadius: 10,
            overflow: "hidden",
            border: `1px solid ${BORDER}`,
            background: "#fff",
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          }}
        >
          <iframe
            srcDoc={html}
            sandbox="allow-scripts"
            title={label}
            style={{
              width,
              height,
              border: "none",
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              display: "block",
            }}
          />
        </div>
      </div>
    );
  }

  if (kind === "brief") {
    const moodKeywords = (getArr(out, "moodKeywords") ?? []).filter(
      (k): k is string => typeof k === "string",
    );
    const colorPalette = (getArr(out, "colorPalette") ?? []).filter(isObj);
    const typo = isObj(out.typography) ? (out.typography as Record<string, unknown>) : {};
    const doList = (getArr(out, "doList") ?? []).filter((d): d is string => typeof d === "string");
    const dontList = (getArr(out, "dontList") ?? []).filter((d): d is string => typeof d === "string");
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ background: CARD, borderRadius: 12, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
            <p
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: MUTED,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                margin: "0 0 6px",
              }}
            >
              Visual Tone
            </p>
            <p style={{ fontSize: 13, color: DARK_TEXT, lineHeight: 1.6, margin: 0 }}>
              {getStr(out, "visualTone") ?? "—"}
            </p>
          </div>
          <div style={{ background: CARD, borderRadius: 12, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
            <p
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: MUTED,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                margin: "0 0 6px",
              }}
            >
              Imagery Style
            </p>
            <p style={{ fontSize: 13, color: DARK_TEXT, lineHeight: 1.6, margin: 0 }}>
              {getStr(out, "imageryStyle") ?? "—"}
            </p>
          </div>
          <div style={{ background: CARD, borderRadius: 12, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
            <p
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: MUTED,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                margin: "0 0 8px",
              }}
            >
              Mood Keywords
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {moodKeywords.map((k, i) => (
                <span
                  key={i}
                  style={{
                    padding: "3px 9px",
                    borderRadius: 9999,
                    background: `${PRIMARY}14`,
                    color: PRIMARY,
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  {k}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ background: CARD, borderRadius: 12, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
            <p
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: MUTED,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                margin: "0 0 10px",
              }}
            >
              Color Palette
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {colorPalette.map((col, i) => (
                <div
                  key={i}
                  style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center", minWidth: 78 }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 9,
                      background: getStr(col, "hex") ?? "#ccc",
                      border: "1px solid rgba(0,0,0,0.08)",
                    }}
                  />
                  <p style={{ fontSize: 10.5, fontWeight: 700, color: DARK_TEXT, margin: 0, textAlign: "center" }}>
                    {getStr(col, "name") ?? ""}
                  </p>
                  <p style={{ fontSize: 9.5, color: MUTED, margin: 0, fontFamily: "monospace" }}>
                    {getStr(col, "hex") ?? ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: CARD, borderRadius: 12, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
            <p
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: MUTED,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                margin: "0 0 8px",
              }}
            >
              Typography
            </p>
            <table style={{ width: "100%", fontSize: 12.5, color: DARK_TEXT, borderCollapse: "collapse" }}>
              <tbody>
                <tr>
                  <td style={{ padding: "3px 0", color: MUTED, width: 70 }}>Heading</td>
                  <td>{getStr(typo, "heading") ?? ""}</td>
                </tr>
                <tr>
                  <td style={{ padding: "3px 0", color: MUTED }}>Body</td>
                  <td>{getStr(typo, "body") ?? ""}</td>
                </tr>
                <tr>
                  <td style={{ padding: "3px 0", color: MUTED }}>Accent</td>
                  <td>{getStr(typo, "accent") ?? ""}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ background: CARD, borderRadius: 12, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
              <p
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: GREEN,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  margin: "0 0 6px",
                }}
              >
                Do
              </p>
              <ul style={{ margin: 0, paddingLeft: 16, color: DARK_TEXT, fontSize: 12.5, lineHeight: 1.55 }}>
                {doList.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
            <div style={{ background: CARD, borderRadius: 12, border: `1px solid ${BORDER}`, padding: "12px 14px" }}>
              <p
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: RED,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  margin: "0 0 6px",
                }}
              >
                Don&apos;t
              </p>
              <ul style={{ margin: 0, paddingLeft: 16, color: DARK_TEXT, fontSize: 12.5, lineHeight: 1.55 }}>
                {dontList.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // raw
  return <RawPayload data={out} note="Raw creative output." />;
}

// ─── Email Studio ──────────────────────────────────────────────────────────────

function EmailPayload({ data }: { data: unknown }) {
  const keys = isObj(data) ? Object.keys(data).filter((k) => isObj(data[k])) : [];
  const [active, setActive] = useState<string>(keys[0] ?? "");
  if (!isObj(data) || keys.length === 0) {
    // Maybe a single result with `kind` at root
    if (isObj(data) && getStr(data, "kind")) {
      return <EmailOutputCard out={data} />;
    }
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const current = active && isObj(data[active]) ? (data[active] as Record<string, unknown>) : null;
  return (
    <div>
      <TabStrip tabs={keys} active={active} onChange={setActive} />
      {current && <EmailOutputCard out={current} />}
    </div>
  );
}

function EmailOutputCard({ out }: { out: Record<string, unknown> }) {
  const kind = getStr(out, "kind");

  if (kind === "sequence") {
    const emails = (getArr(out, "emails") ?? []).filter(isObj);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {emails.map((e, i) => (
          <div
            key={i}
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: 14,
              position: "relative",
              paddingLeft: 18,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: PRIMARY }} />
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                padding: "3px 9px",
                borderRadius: 9999,
                background: `${PRIMARY}15`,
                color: PRIMARY,
                display: "inline-block",
                marginBottom: 8,
              }}
            >
              {getStr(e, "day") ?? `Day ${i + 1}`}
            </span>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, margin: "0 0 4px" }}>
              {getStr(e, "subject") ?? ""}
            </h4>
            {getStr(e, "preheader") && (
              <div style={{ fontSize: 12, color: MUTED, fontStyle: "italic", marginBottom: 10 }}>
                {getStr(e, "preheader")}
              </div>
            )}
            <div
              style={{
                background: "white",
                border: `1px solid ${BORDER}`,
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 13,
                color: DARK_TEXT,
                lineHeight: 1.65,
                whiteSpace: "pre-wrap",
                marginBottom: 10,
              }}
            >
              {getStr(e, "body") ?? ""}
            </div>
            {getStr(e, "cta") && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <span
                  style={{
                    padding: "7px 14px",
                    borderRadius: 9999,
                    background: PRIMARY,
                    color: "white",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {getStr(e, "cta")}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (kind === "campaign") {
    return (
      <div
        style={{
          background: CARD,
          border: `1px solid ${BORDER}`,
          borderRadius: 12,
          padding: 18,
          position: "relative",
          paddingLeft: 22,
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: PRIMARY }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
          <h3 style={{ fontSize: 18, fontWeight: 800, color: DARK_TEXT, margin: 0, lineHeight: 1.25 }}>
            {getStr(out, "subject") ?? ""}
          </h3>
          {getStr(out, "estimatedSendTime") && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: 9999,
                background: `${BLUE}15`,
                color: BLUE,
                whiteSpace: "nowrap",
              }}
            >
              <Clock size={11} style={{ display: "inline", marginRight: 4 }} />
              {getStr(out, "estimatedSendTime")}
            </span>
          )}
        </div>
        {getStr(out, "preheader") && (
          <div style={{ fontSize: 12.5, color: MUTED, fontStyle: "italic", marginBottom: 12 }}>
            {getStr(out, "preheader")}
          </div>
        )}
        <div
          style={{
            background: "white",
            border: `1px solid ${BORDER}`,
            borderRadius: 8,
            padding: "12px 14px",
            fontSize: 13.5,
            color: DARK_TEXT,
            lineHeight: 1.7,
            whiteSpace: "pre-wrap",
            marginBottom: 12,
          }}
        >
          {getStr(out, "body") ?? ""}
        </div>
        {getStr(out, "cta") && (
          <span
            style={{
              display: "inline-block",
              padding: "9px 18px",
              borderRadius: 9,
              background: PRIMARY,
              color: "white",
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {getStr(out, "cta")}
          </span>
        )}
      </div>
    );
  }

  if (kind === "automation") {
    const trigger = isObj(out.trigger) ? (out.trigger as Record<string, unknown>) : {};
    const steps = (getArr(out, "steps") ?? []).filter(isObj);
    const stepColors: Record<string, { fg: string; Icon: typeof Mail }> = {
      Email: { fg: BLUE, Icon: Mail },
      Wait: { fg: MUTED, Icon: Clock },
      Branch: { fg: PURPLE, Icon: GitBranch },
    };
    const mermaid = getStr(out, "mermaid");
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        {mermaid && mermaid.trim().length > 0 && (
          <div
            style={{
              width: "100%",
              background: "white",
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: "12px 14px",
              marginBottom: 14,
            }}
          >
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: PRIMARY,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 4,
              }}
            >
              Flow Diagram
            </div>
            <MermaidDiagram chart={mermaid} />
          </div>
        )}
        <div
          style={{
            width: "100%",
            maxWidth: 520,
            background: `${AMBER}10`,
            border: `2px solid ${AMBER}`,
            borderRadius: 12,
            padding: "12px 16px",
          }}
        >
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: AMBER,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 4,
            }}
          >
            Trigger
          </div>
          <div style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, marginBottom: 2 }}>
            {getStr(out, "flowName") ?? ""}
          </div>
          <div style={{ fontSize: 12.5, color: DARK_TEXT }}>
            <strong>{getStr(trigger, "type") ?? ""}</strong>
            {getStr(trigger, "condition") && <> — {getStr(trigger, "condition")}</>}
          </div>
        </div>
        {steps.map((s, i) => {
          const stepType = getStr(s, "stepType") ?? "Email";
          const c = stepColors[stepType] ?? stepColors.Email;
          const waitDays = typeof s.waitDays === "number" ? s.waitDays : null;
          return (
            <div
              key={i}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", maxWidth: 520 }}
            >
              <div style={{ width: 2, height: 20, background: BORDER }} />
              <div
                style={{
                  width: "100%",
                  background: `${c.fg}10`,
                  border: `1.5px solid ${c.fg}55`,
                  borderRadius: 12,
                  padding: "10px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 9,
                    background: `${c.fg}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <c.Icon size={15} color={c.fg} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 7px",
                      borderRadius: 9999,
                      background: `${c.fg}18`,
                      color: c.fg,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {stepType}
                  </span>
                  <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT, marginTop: 3 }}>
                    {stepType === "Wait" && waitDays !== null
                      ? `Wait ${waitDays} day${waitDays === 1 ? "" : "s"}`
                      : getStr(s, "label") ?? ""}
                  </div>
                  {getStr(s, "detail") && (
                    <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.5, marginTop: 2 }}>
                      {getStr(s, "detail")}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (kind === "cold-outreach") {
    const emails = (getArr(out, "emails") ?? []).filter(isObj);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {emails.map((e, i) => (
          <div
            key={i}
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: 14,
              position: "relative",
              paddingLeft: 18,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: BLUE }} />
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                padding: "3px 9px",
                borderRadius: 9999,
                background: `${BLUE}15`,
                color: BLUE,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                display: "inline-block",
                marginBottom: 8,
              }}
            >
              {getStr(e, "stage") ?? `Stage ${i + 1}`}
            </span>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, margin: "0 0 8px" }}>
              {getStr(e, "subject") ?? ""}
            </h4>
            <div
              style={{
                background: "white",
                border: `1px solid ${BORDER}`,
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 13,
                color: DARK_TEXT,
                lineHeight: 1.65,
                whiteSpace: "pre-wrap",
                marginBottom: 8,
              }}
            >
              {getStr(e, "body") ?? ""}
            </div>
            {getStr(e, "followupTiming") && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 11,
                  fontWeight: 600,
                  color: MUTED,
                  padding: "3px 9px",
                  borderRadius: 9999,
                  background: "white",
                  border: `1px solid ${BORDER}`,
                }}
              >
                <Clock size={10} /> {getStr(e, "followupTiming")}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (kind === "newsletter") {
    const sections = (getArr(out, "sections") ?? []).filter(isObj);
    return (
      <div
        style={{
          background: "white",
          border: `1px solid ${BORDER}`,
          borderRadius: 14,
          padding: 18,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div>
          <h3 style={{ fontSize: 18, fontWeight: 800, color: DARK_TEXT, margin: 0, lineHeight: 1.25 }}>
            {getStr(out, "subject") ?? ""}
          </h3>
          {getStr(out, "preheader") && (
            <div style={{ fontSize: 12.5, color: MUTED, fontStyle: "italic", marginTop: 4 }}>
              {getStr(out, "preheader")}
            </div>
          )}
        </div>
        {getStr(out, "intro") && (
          <div style={{ fontSize: 13.5, color: DARK_TEXT, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
            {getStr(out, "intro")}
          </div>
        )}
        {sections.map((s, i) => (
          <div
            key={i}
            style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 14 }}
          >
            <h4 style={{ fontSize: 14, fontWeight: 800, color: DARK_TEXT, margin: "0 0 6px" }}>
              {getStr(s, "heading") ?? ""}
            </h4>
            <div style={{ fontSize: 13, color: DARK_TEXT, lineHeight: 1.65, whiteSpace: "pre-wrap", marginBottom: 8 }}>
              {getStr(s, "body") ?? ""}
            </div>
            {getStr(s, "linkLabel") && (
              <span
                style={{
                  display: "inline-block",
                  padding: "6px 12px",
                  borderRadius: 8,
                  border: `1px solid ${PRIMARY}`,
                  background: "white",
                  color: PRIMARY,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {getStr(s, "linkLabel")} →
              </span>
            )}
          </div>
        ))}
        {getStr(out, "signOff") && (
          <div style={{ fontSize: 13, color: MUTED, fontStyle: "italic", lineHeight: 1.6 }}>
            {getStr(out, "signOff")}
          </div>
        )}
      </div>
    );
  }

  if (kind === "raw") {
    return <RawPayload data={out} note="Raw email output." />;
  }

  return <RawPayload data={out} note="Unknown email output kind." />;
}

// ─── Campaign / Event / Lead Ops / Website Ops ─────────────────────────────────

function CampaignPayload({ data }: { data: unknown }) {
  if (!isObj(data)) {
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const brief = isObj(data.brief) ? (data.brief as Record<string, unknown>) : null;
  const generatedContent = isObj(data.generatedContent)
    ? (data.generatedContent as Record<string, unknown>)
    : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {brief && (
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 14 }}>
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: PRIMARY,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 10,
            }}
          >
            Brief
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", rowGap: 6, columnGap: 12, fontSize: 13 }}>
            {(["objective", "audience", "keyMessage", "launchDate"] as const).flatMap((k) => {
              const v = getStr(brief, k);
              if (!v) return [];
              return [
                <div key={`${k}-l`} style={{ color: MUTED, fontWeight: 600 }}>
                  {k === "keyMessage"
                    ? "Key Message"
                    : k === "launchDate"
                    ? "Launch Date"
                    : k.charAt(0).toUpperCase() + k.slice(1)}
                </div>,
                <div key={`${k}-v`} style={{ color: DARK_TEXT }}>
                  {v}
                </div>,
              ];
            })}
          </div>
        </div>
      )}
      {generatedContent && Object.keys(generatedContent).length > 0 && (
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 14 }}>
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: PRIMARY,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 10,
            }}
          >
            Generated Content
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {Object.entries(generatedContent).map(([k, v]) => {
              const label = k
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (c) => c.toUpperCase())
                .trim();
              let preview = "";
              if (typeof v === "string") preview = v;
              else if (isObj(v)) {
                preview = getStr(v, "title") ?? getStr(v, "subject") ?? getStr(v, "headline") ?? "";
              } else if (Array.isArray(v)) {
                preview = `${v.length} item${v.length === 1 ? "" : "s"}`;
              }
              return (
                <div
                  key={k}
                  style={{
                    background: "white",
                    border: `1px solid ${BORDER}`,
                    borderRadius: 8,
                    padding: "8px 12px",
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: DARK_TEXT, minWidth: 130 }}>{label}</div>
                  <div
                    style={{
                      fontSize: 12,
                      color: MUTED,
                      lineHeight: 1.4,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {preview.slice(0, 140) || "—"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {!brief && !generatedContent && (
        <RawPayload
          data={data}
          note="Preview renderer not available for this payload — showing raw data."
        />
      )}
    </div>
  );
}

function EventPayload({ data }: { data: unknown }) {
  if (!isObj(data)) {
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const status = getStr(data, "status");
  const aiPlan = isObj(data.aiPlan) ? (data.aiPlan as Record<string, unknown>) : null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {status && (
        <div>
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: 9999,
              background: `${PRIMARY}15`,
              color: PRIMARY,
              fontSize: 11.5,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {status}
          </span>
        </div>
      )}
      {aiPlan && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
          {Object.entries(aiPlan).map(([k, v]) => {
            const label = k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();
            let body: ReactNode = null;
            if (typeof v === "string") {
              body = <div style={{ fontSize: 12.5, color: DARK_TEXT, lineHeight: 1.55 }}>{v}</div>;
            } else if (Array.isArray(v)) {
              body = (
                <div style={{ fontSize: 12, color: MUTED }}>
                  {v.length} item{v.length === 1 ? "" : "s"}
                  {v.length > 0 && v.length <= 6 && (
                    <ul style={{ margin: "6px 0 0", paddingLeft: 16, color: DARK_TEXT, lineHeight: 1.5 }}>
                      {v.map((item, i) => {
                        const t =
                          typeof item === "string"
                            ? item
                            : isObj(item)
                            ? getStr(item, "title") ?? getStr(item, "name") ?? JSON.stringify(item).slice(0, 80)
                            : String(item);
                        return <li key={i}>{t}</li>;
                      })}
                    </ul>
                  )}
                </div>
              );
            } else if (isObj(v)) {
              body = (
                <div style={{ fontSize: 11.5, color: MUTED, fontFamily: "monospace" }}>
                  {Object.keys(v).length} fields
                </div>
              );
            } else {
              body = <div style={{ fontSize: 12, color: MUTED }}>{String(v)}</div>;
            }
            return (
              <div
                key={k}
                style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 12 }}
              >
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: PRIMARY,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: 6,
                  }}
                >
                  {label}
                </div>
                {body}
              </div>
            );
          })}
        </div>
      )}
      {!status && !aiPlan && (
        <RawPayload
          data={data}
          note="Preview renderer not available for this payload — showing raw data."
        />
      )}
    </div>
  );
}

function LeadOpsPayload({ data }: { data: unknown }) {
  if (!isObj(data)) {
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const segment = isObj(data.segment) ? (data.segment as Record<string, unknown>) : null;
  const steps = (getArr(data, "steps") ?? []).filter((s) => typeof s === "string" || isObj(s));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {segment && (
        <div
          style={{
            background: CARD,
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: 14,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: PRIMARY,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 4,
              }}
            >
              Segment
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, color: DARK_TEXT }}>
              {getStr(segment, "name") ?? "—"}
            </div>
          </div>
          {typeof segment.matchingCount === "number" && (
            <span
              style={{
                padding: "5px 12px",
                borderRadius: 9999,
                background: `${BLUE}15`,
                color: BLUE,
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              {segment.matchingCount} matches
            </span>
          )}
        </div>
      )}
      {steps.length > 0 && (
        <div
          style={{
            background: "white",
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: 14,
          }}
        >
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: PRIMARY,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 10,
            }}
          >
            Steps
          </div>
          <ol style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
            {steps.map((s, i) => {
              const label =
                typeof s === "string"
                  ? s
                  : isObj(s)
                  ? getStr(s, "label") ?? getStr(s, "title") ?? getStr(s, "name") ?? ""
                  : "";
              const detail = isObj(s) ? getStr(s, "detail") ?? getStr(s, "description") : undefined;
              return (
                <li
                  key={i}
                  style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: i < steps.length - 1 ? `1px solid ${BORDER}` : "none" }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 9999,
                      background: PRIMARY,
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{label}</div>
                    {detail && (
                      <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.5, marginTop: 2 }}>{detail}</div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {!segment && steps.length === 0 && (
        <RawPayload
          data={data}
          note="Preview renderer not available for this payload — showing raw data."
        />
      )}
    </div>
  );
}

function WebsiteOpsPayload({ data }: { data: unknown }) {
  if (!isObj(data)) {
    return (
      <RawPayload
        data={data}
        note="Preview renderer not available for this payload — showing raw data."
      />
    );
  }
  const url = getStr(data, "url") ?? getStr(data, "siteUrl") ?? getStr(data, "website");
  const grade = getStr(data, "grade");
  const score = typeof data.score === "number" ? data.score : null;
  const dimensions: [string, unknown][] = Object.entries(data).filter(
    ([k]) => !["url", "siteUrl", "website", "grade", "score"].includes(k),
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {(url || grade || score !== null) && (
        <div
          style={{
            background: CARD,
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: 14,
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          {url && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: MUTED,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: 4,
                }}
              >
                Site
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: DARK_TEXT,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {url}
              </div>
            </div>
          )}
          {grade && (
            <span
              style={{
                padding: "6px 14px",
                borderRadius: 9999,
                background: `${GREEN}15`,
                color: GREEN,
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              {grade}
            </span>
          )}
          {score !== null && (
            <span
              style={{
                padding: "6px 14px",
                borderRadius: 9999,
                background: `${BLUE}15`,
                color: BLUE,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {score}
            </span>
          )}
        </div>
      )}
      {dimensions.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
          {dimensions.map(([k, v]) => {
            const label = k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();
            let body: ReactNode;
            if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
              body = <div style={{ fontSize: 12.5, color: DARK_TEXT, lineHeight: 1.55 }}>{String(v)}</div>;
            } else if (Array.isArray(v)) {
              body = (
                <div style={{ fontSize: 12, color: MUTED }}>
                  {v.length} item{v.length === 1 ? "" : "s"}
                </div>
              );
            } else if (isObj(v)) {
              body = (
                <div style={{ fontSize: 11.5, color: MUTED, fontFamily: "monospace" }}>
                  {Object.keys(v).length} fields
                </div>
              );
            } else {
              body = <div style={{ fontSize: 12, color: MUTED }}>—</div>;
            }
            return (
              <div
                key={k}
                style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 12 }}
              >
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: PRIMARY,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: 6,
                  }}
                >
                  {label}
                </div>
                {body}
              </div>
            );
          })}
        </div>
      )}
      {!url && !grade && score === null && dimensions.length === 0 && (
        <RawPayload
          data={data}
          note="Preview renderer not available for this payload — showing raw data."
        />
      )}
    </div>
  );
}
