"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Send, X, Loader2, Copy, Download, Trash2, ChevronRight, MessageSquare,
} from "lucide-react";
import { useCmoAgentStore } from "@/lib/cmo-agent-store";
import { getSuggestionsForPath } from "@/lib/cmo-agent-suggestions";
import { MarkdownAnswer } from "@/components/shared/MarkdownAnswer";

const PRIMARY    = "hsl(25,62%,25%)";
const MUTED      = "hsl(25,20%,50%)";
const CARD       = "hsl(36,30%,97%)";
const BORDER     = "hsl(30,15%,87%)";
const PAGE_BG    = "hsl(36,33%,94%)";
const DARK_TEXT  = "#3a1f0e";

const DOCK_WIDTH = 380;

export function CMOAgentDock() {
  const pathname = usePathname() ?? "/";
  const suggestions = useMemo(() => getSuggestionsForPath(pathname), [pathname]);

  const open      = useCmoAgentStore((s) => s.open);
  const history   = useCmoAgentStore((s) => s.history);
  const phase     = useCmoAgentStore((s) => s.phase);
  const current   = useCmoAgentStore((s) => s.current);
  const statusMsg = useCmoAgentStore((s) => s.statusMsg);
  const errorMsg  = useCmoAgentStore((s) => s.errorMsg);
  const toggle    = useCmoAgentStore((s) => s.toggle);
  const ask       = useCmoAgentStore((s) => s.ask);
  const clear     = useCmoAgentStore((s) => s.clear);
  const cancel    = useCmoAgentStore((s) => s.cancel);

  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const busy = phase === "thinking" || phase === "streaming";

  // Auto-scroll to bottom on new content
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history.length, current]);

  // Push main content over when open so it doesn't get covered.
  useEffect(() => {
    const w = open ? `${DOCK_WIDTH}px` : "0px";
    document.documentElement.style.setProperty("--cmo-dock-width", w);
    return () => { document.documentElement.style.setProperty("--cmo-dock-width", "0px"); };
  }, [open]);

  const send = () => {
    const q = draft.trim();
    if (!q || busy) return;
    setDraft("");
    void ask(q, { pathname, feature: suggestions.feature });
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const copyTurn = (text: string) => { navigator.clipboard.writeText(text).catch(() => {}); };
  const saveTurn = (text: string, idx: number) => {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cmo-agent-${idx}-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Floating launcher (visible when closed) */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={() => toggle()}
            style={{
              position: "fixed", right: 20, bottom: 24, zIndex: 60,
              display: "flex", alignItems: "center", gap: 10,
              padding: "12px 16px",
              borderRadius: 999,
              background: `linear-gradient(135deg, ${PRIMARY} 0%, hsl(25,62%,30%) 100%)`,
              color: "#fff", border: "none",
              boxShadow: `0 12px 32px ${PRIMARY}55, 0 2px 4px rgba(0,0,0,0.08)`,
              cursor: "pointer",
            }}
          >
            <Sparkles size={16} />
            <span style={{ fontSize: 13, fontWeight: 700 }}>Ask the CMO Agent</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Dock */}
      <AnimatePresence>
        {open && (
          <motion.aside
            key="dock"
            initial={{ x: DOCK_WIDTH + 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: DOCK_WIDTH + 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            style={{
              position: "fixed", top: 0, right: 0, bottom: 0,
              width: DOCK_WIDTH, zIndex: 70,
              background: PAGE_BG, borderLeft: `1px solid ${BORDER}`,
              boxShadow: "-16px 0 60px rgba(58,31,14,0.18)",
              display: "flex", flexDirection: "column",
            }}
          >
            {/* Header */}
            <div style={{
              padding: "14px 16px", borderBottom: `1px solid ${BORDER}`,
              background: `linear-gradient(135deg, ${PRIMARY} 0%, hsl(25,62%,30%) 100%)`, color: "#fff",
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
            }}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Sparkles size={16} />
                </div>
                <div className="min-w-0">
                  <div style={{ fontSize: 13.5, fontWeight: 800 }}>CMO Office Agent</div>
                  <div style={{ fontSize: 10.5, opacity: 0.8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    Context: {suggestions.feature}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {history.length > 0 && (
                  <button onClick={clear} title="Clear chat"
                    style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 7, padding: 6, cursor: "pointer", color: "#fff", display: "flex" }}>
                    <Trash2 size={13} />
                  </button>
                )}
                <button onClick={toggle} title="Minimize"
                  style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 7, padding: 6, cursor: "pointer", color: "#fff", display: "flex" }}>
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "14px 14px 6px", display: "flex", flexDirection: "column", gap: 10 }}>
              {history.length === 0 && phase === "idle" && (
                <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 14 }}>
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare size={13} style={{ color: PRIMARY }} />
                    <span style={{ fontSize: 11, fontWeight: 800, color: PRIMARY, textTransform: "uppercase", letterSpacing: "0.06em" }}>Suggested questions</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {suggestions.questions.map((q) => (
                      <button key={q} onClick={() => void ask(q, { pathname, feature: suggestions.feature })} disabled={busy}
                        style={{
                          textAlign: "left", padding: "9px 11px", borderRadius: 9,
                          background: "#fff", border: `1px solid ${BORDER}`,
                          fontSize: 12, color: DARK_TEXT, cursor: busy ? "wait" : "pointer", lineHeight: 1.45,
                          display: "flex", alignItems: "flex-start", gap: 8,
                        }}>
                        <ChevronRight size={12} style={{ color: PRIMARY, marginTop: 2, flexShrink: 0 }} />
                        <span>{q}</span>
                      </button>
                    ))}
                  </div>
                  <p style={{ fontSize: 10.5, color: MUTED, margin: "10px 0 0", lineHeight: 1.5 }}>
                    Ask anything about the CMO Office, employee agents, your numbers, or Lyzr&apos;s products. Grounded in your full KB + skills catalog.
                  </p>
                </div>
              )}

              {history.map((turn, i) => (
                turn.role === "user" ? (
                  <div key={i} style={{ alignSelf: "flex-end", maxWidth: "92%", background: PRIMARY, color: "#fff", borderRadius: "14px 14px 4px 14px", padding: "8px 12px", fontSize: 13, lineHeight: 1.5 }}>
                    {turn.content}
                  </div>
                ) : (
                  <div key={i} style={{ alignSelf: "flex-start", maxWidth: "100%", background: "#fff", border: `1px solid ${BORDER}`, borderRadius: "14px 14px 14px 4px", padding: "10px 12px" }}>
                    <MarkdownAnswer text={turn.content} filenamePrefix="cmo-agent" />
                    <div className="flex items-center gap-1 mt-2 pt-2" style={{ borderTop: `1px dashed ${BORDER}` }}>
                      <button onClick={() => copyTurn(turn.content)} style={{ background: "transparent", border: "none", padding: "3px 6px", cursor: "pointer", color: MUTED, fontSize: 10.5, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, borderRadius: 5 }}>
                        <Copy size={11} /> Copy
                      </button>
                      <button onClick={() => saveTurn(turn.content, i)} style={{ background: "transparent", border: "none", padding: "3px 6px", cursor: "pointer", color: MUTED, fontSize: 10.5, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, borderRadius: 5 }}>
                        <Download size={11} /> Save
                      </button>
                    </div>
                  </div>
                )
              ))}

              {/* Live streaming bubble */}
              {(phase === "thinking" || phase === "streaming") && (
                <div style={{ alignSelf: "flex-start", maxWidth: "100%", background: "#fff", border: `1px solid ${BORDER}`, borderRadius: "14px 14px 14px 4px", padding: "10px 12px" }}>
                  {current ? (
                    <>
                      <MarkdownAnswer text={current} filenamePrefix="cmo-agent" />
                      <span style={{ display: "inline-block", width: 7, height: 13, background: PRIMARY, marginLeft: 2, animation: "blink 1s steps(2) infinite" }} />
                    </>
                  ) : (
                    <div className="flex items-center gap-2" style={{ color: MUTED }}>
                      <Loader2 size={13} className="animate-spin" />
                      <span style={{ fontSize: 12 }}>{statusMsg ?? "Thinking…"}</span>
                    </div>
                  )}
                </div>
              )}

              {phase === "error" && errorMsg && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "9px 11px", color: "#b91c1c", fontSize: 12, lineHeight: 1.5 }}>
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Input */}
            <div style={{ borderTop: `1px solid ${BORDER}`, background: CARD, padding: "10px 12px" }}>
              <div style={{ background: "#fff", border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "8px 10px", display: "flex", alignItems: "flex-end", gap: 8 }}>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKey}
                  placeholder={busy ? "Generating…" : "Ask anything…"}
                  rows={1}
                  disabled={busy}
                  style={{
                    flex: 1, resize: "none", border: "none", outline: "none",
                    background: "transparent", color: DARK_TEXT, fontSize: 13, lineHeight: 1.5,
                    maxHeight: 120, minHeight: 22, fontFamily: "inherit",
                  }}
                />
                {busy ? (
                  <button onClick={cancel} title="Cancel"
                    style={{ width: 30, height: 30, borderRadius: 8, background: "#fff", border: `1px solid ${BORDER}`, color: MUTED, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <X size={14} />
                  </button>
                ) : (
                  <button onClick={send} disabled={!draft.trim()} title="Send (Enter)"
                    style={{
                      width: 30, height: 30, borderRadius: 8, border: "none",
                      background: draft.trim() ? PRIMARY : `${PRIMARY}40`,
                      color: "#fff", cursor: draft.trim() ? "pointer" : "not-allowed",
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>
                    <Send size={13} />
                  </button>
                )}
              </div>
              <div style={{ fontSize: 10, color: MUTED, marginTop: 6, textAlign: "center" }}>
                Grounded in Lyzr KB · Analytics KB · Skills catalog · click <X size={9} style={{ display: "inline" }} /> to minimize
              </div>
            </div>

            <style jsx global>{`@keyframes blink { to { opacity: 0; } }`}</style>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
