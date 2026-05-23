"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Loader2, Copy, Download, RefreshCw, AlertCircle, Briefcase, AtSign, FileText, Megaphone } from "lucide-react";
import { MarkdownAnswer } from "@/components/shared/MarkdownAnswer";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const RED       = "#dc2626";
const DARK_TEXT = "#3a1f0e";

export type Platform = "linkedin" | "twitter" | "blog" | "press";

export interface CompetitorPost {
  id: string;
  competitor: string;
  platform: Platform;
  postedAt: string;
  summary: string;
  link?: string;
  engagement?: { likes?: number; reposts?: number; comments?: number };
}

const PLATFORM_META: Record<Platform, { label: string; icon: React.ElementType; color: string }> = {
  linkedin: { label: "LinkedIn",     icon: Briefcase,  color: "#0a66c2" },
  twitter:  { label: "X / Twitter",  icon: AtSign,     color: "#000000" },
  blog:     { label: "Blog",         icon: FileText,   color: PRIMARY },
  press:    { label: "Press",        icon: Megaphone,  color: "#7c3aed" },
};

export function CounterPostModal({ post, onClose }: { post: CompetitorPost; onClose: () => void }) {
  const [platform, setPlatform] = useState<Platform>(post.platform);
  const [output, setOutput] = useState("");
  const [phase, setPhase] = useState<"idle" | "generating" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const meta = PLATFORM_META[platform];

  const run = async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setOutput("");
    setErrorMsg(null);
    setPhase("generating");

    try {
      const res = await fetch("/api/competitor-counter-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          competitor: post.competitor,
          platform,
          summary: post.summary,
          link: post.link,
        }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const txt = await res.text().catch(() => "");
        let msg = "Generation failed.";
        try { msg = JSON.parse(txt).error || msg; } catch {}
        setPhase("error"); setErrorMsg(msg);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.event === "delta") setOutput(prev => prev + data.text);
            if (data.event === "error") { setPhase("error"); setErrorMsg(data.message || "Generation failed."); }
          } catch {}
        }
      }
      setPhase(p => p === "generating" ? "done" : p);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setPhase("error"); setErrorMsg((e as Error).message);
    }
  };

  // Auto-start on open
  useEffect(() => {
    void run();
    return () => { controllerRef.current?.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copy = () => { navigator.clipboard.writeText(output).catch(() => {}); };
  const download = () => {
    const ext = platform === "blog" ? "md" : "txt";
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lyzr-counter-${post.competitor.toLowerCase().replace(/\s+/g, "-")}-${platform}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const platforms: Platform[] = ["linkedin", "twitter", "blog", "press"];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{
        position: "fixed", inset: 0, background: "rgba(58,31,14,0.55)",
        zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: PAGE_BG, borderRadius: 18, width: "100%", maxWidth: 1080,
          maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden",
          boxShadow: "0 24px 80px rgba(58,31,14,0.35)",
        }}
      >
        {/* Header */}
        <div style={{
          padding: "18px 24px", borderBottom: `1px solid ${BORDER}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: `linear-gradient(135deg, ${PRIMARY} 0%, hsl(25,62%,30%) 100%)`,
          color: "#fff",
        }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.18)" }}>
              <Sparkles size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>Generate Lyzr counter-post</div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>Reframing {post.competitor}&apos;s {PLATFORM_META[post.platform].label.toLowerCase()} post on Lyzr&apos;s terms</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", color: "#fff" }}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Source post */}
          <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 14 }}>
            <div className="flex items-center gap-2 mb-1.5">
              <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Source post</span>
              <span style={{
                fontSize: 11, fontWeight: 600, padding: "1px 8px", borderRadius: 99,
                background: `${PLATFORM_META[post.platform].color}15`,
                color: PLATFORM_META[post.platform].color,
                border: `1px solid ${PLATFORM_META[post.platform].color}30`,
              }}>
                {PLATFORM_META[post.platform].label} · {post.competitor}
              </span>
              <span style={{ fontSize: 11, color: MUTED }}>· {post.postedAt}</span>
            </div>
            <p style={{ fontSize: 13, color: DARK_TEXT, margin: 0, lineHeight: 1.55 }}>{post.summary}</p>
          </div>

          {/* Platform selector */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Output platform</div>
            <div className="flex flex-wrap gap-2">
              {platforms.map(p => {
                const m = PLATFORM_META[p];
                const active = platform === p;
                return (
                  <button
                    key={p}
                    onClick={() => setPlatform(p)}
                    disabled={phase === "generating"}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold"
                    style={{
                      background: active ? PRIMARY : "#fff",
                      color: active ? "#fff" : DARK_TEXT,
                      border: `1.5px solid ${active ? PRIMARY : BORDER}`,
                      cursor: phase === "generating" ? "not-allowed" : "pointer",
                      opacity: phase === "generating" ? 0.6 : 1,
                    }}
                  >
                    <m.icon size={13} /> {m.label}
                  </button>
                );
              })}
              <button
                onClick={() => void run()}
                disabled={phase === "generating"}
                className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold"
                style={{ background: phase === "generating" ? `${PRIMARY}80` : PRIMARY, color: "#fff", border: "none", cursor: phase === "generating" ? "wait" : "pointer" }}
              >
                {phase === "generating" ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                {phase === "generating" ? "Generating…" : "Regenerate"}
              </button>
            </div>
          </div>

          {/* Output */}
          <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: CARD, borderBottom: `1px solid ${BORDER}` }}>
              <div className="flex items-center gap-2">
                <meta.icon size={14} style={{ color: meta.color }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: DARK_TEXT }}>{meta.label} draft</span>
                {phase === "generating" && <Loader2 size={12} className="animate-spin" style={{ color: PRIMARY }} />}
              </div>
              {phase === "done" && output && (
                <div className="flex items-center gap-2">
                  <button onClick={copy} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded" style={{ background: "#fff", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer" }}>
                    <Copy size={11} /> Copy
                  </button>
                  <button onClick={download} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded" style={{ background: "#fff", color: MUTED, border: `1px solid ${BORDER}`, cursor: "pointer" }}>
                    <Download size={11} /> Save
                  </button>
                </div>
              )}
            </div>
            <div style={{ padding: 18, minHeight: 200, maxHeight: 480, overflowY: "auto" }}>
              {output ? (
                platform === "blog" ? (
                  <MarkdownAnswer text={output} filenamePrefix={`lyzr-counter-${platform}`} />
                ) : (
                  <pre style={{
                    fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
                    fontSize: 13.5, color: DARK_TEXT, lineHeight: 1.6,
                    whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0,
                  }}>
                    {output}
                  </pre>
                )
              ) : phase === "generating" ? (
                <div className="flex items-center gap-2" style={{ color: MUTED }}>
                  <Loader2 size={14} className="animate-spin" />
                  <span style={{ fontSize: 13 }}>Drafting…</span>
                </div>
              ) : null}
              {phase === "generating" && output && (
                <span style={{ display: "inline-block", width: 8, height: 14, background: PRIMARY, marginLeft: 2, animation: "blink 1s steps(2) infinite" }} />
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-3 rounded-xl p-4" style={{ background: `${RED}10`, border: `1px solid ${RED}30` }}>
              <AlertCircle size={16} style={{ color: RED, marginTop: 2 }} />
              <p style={{ fontSize: 13, color: RED, margin: 0 }}>{errorMsg}</p>
            </div>
          )}
        </div>

        <style jsx global>{`
          @keyframes blink { to { opacity: 0; } }
        `}</style>
      </motion.div>
    </motion.div>
  );
}

// Export a helper to keep AnimatePresence wrapping consistent in callers.
export { AnimatePresence as CounterPostAnimatePresence };
