"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FileEdit, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import {
  BORDER, MUTED, RAISED, TEXT, PAGE_BG, AMBER,
} from "./shared";
import { useCanvasStore } from "@/lib/canvas-store";
import type { Artifact } from "@/lib/artifacts/types";

// Canvas-document artifacts redirect into the Canvas editor (Part C12). The
// editor is the rich-text source of truth; viewing it as a static report would
// strip the lifecycle / approve / regenerate affordances.

export function CanvasDocumentViewer({ artifact }: { artifact: Artifact }) {
  const router = useRouter();
  const docId = (artifact.meta.sourceDocumentId as string | undefined) ?? null;

  useEffect(() => {
    if (!docId) return;
    // Select the doc in the canvas store and route to the canvas tab.
    try {
      const store = useCanvasStore.getState() as unknown as {
        setActiveDoc?: (id: string | null) => void;
        setSelectedAssetId?: (id: string | null) => void;
      };
      if (typeof store.setActiveDoc === "function") {
        store.setActiveDoc(docId);
      }
      if (typeof store.setSelectedAssetId === "function") {
        store.setSelectedAssetId(docId);
      }
    } catch {
      // Best-effort — Canvas store may not expose either action.
    }
    const t = window.setTimeout(() => router.push(`/canvas?doc=${encodeURIComponent(docId)}`), 350);
    return () => window.clearTimeout(t);
  }, [docId, router]);

  return (
    <div style={{
      minHeight: "100vh", background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "center",
      padding: 32, fontFamily: "system-ui, -apple-system, sans-serif",
    }}>
      <div style={{
        width: "min(520px, 100%)", padding: 28, borderRadius: 12, border: `1px solid ${BORDER}`,
        background: RAISED, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
          <Loader2 size={22} style={{ color: AMBER }} />
        </motion.div>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: AMBER, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Opening in Canvas
        </p>
        <h2 style={{ margin: 0, fontSize: 15, color: TEXT, textAlign: "center" }}>
          <FileEdit size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
          {artifact.title}
        </h2>
        <p style={{ margin: 0, fontSize: 12, color: MUTED, textAlign: "center", lineHeight: 1.6 }}>
          Canvas documents are editable, not static. Loading the editor with this document selected so you can review,
          revise, and progress it through the lifecycle.
        </p>
        {docId ? (
          <button
            onClick={() => router.push(`/canvas?doc=${encodeURIComponent(docId)}`)}
            style={{
              display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 6,
              border: "none", background: AMBER, color: "#fff",
              cursor: "pointer", fontSize: 11, fontWeight: 800,
            }}
          >
            Open Canvas now <ArrowRight size={11} />
          </button>
        ) : (
          <p style={{ fontSize: 11, color: MUTED, margin: 0, textAlign: "center" }}>
            No source document ID on this artifact &mdash; redirect target unknown.
          </p>
        )}
      </div>
    </div>
  );
}
