"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import { useToastStore, type ToastItem } from "@/lib/toast-store";

const PRIMARY   = "hsl(25,62%,25%)";
const BORDER    = "hsl(30,15%,87%)";
const DARK_TEXT = "#3a1f0e";
const MUTED     = "hsl(25,20%,50%)";

function Toast({ toast }: { toast: ToastItem }) {
  const remove = useToastStore((s) => s.removeToast);

  useEffect(() => {
    const timer = setTimeout(() => remove(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, remove]);

  const Icon =
    toast.type === "success" ? CheckCircle :
    toast.type === "error"   ? AlertCircle :
    toast.type === "warning" ? AlertTriangle :
    Info;

  const iconColor =
    toast.type === "success" ? "hsl(142,55%,35%)" :
    toast.type === "error"   ? "#dc2626" :
    toast.type === "warning" ? "#d97706" :
    PRIMARY;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "11px 14px",
        borderRadius: 12,
        background: "hsl(36,33%,98%)",
        border: `1px solid ${BORDER}`,
        boxShadow: "0 8px 28px rgba(58,31,14,0.14)",
        minWidth: 260,
        maxWidth: 380,
        pointerEvents: "auto",
      }}
    >
      <Icon size={15} style={{ color: iconColor, flexShrink: 0, marginTop: 1 }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: DARK_TEXT, lineHeight: 1.4 }}>
          {toast.message}
        </p>
        {toast.action && (
          <button
            onClick={() => { toast.action!.onClick(); remove(toast.id); }}
            style={{
              marginTop: 4, fontSize: 12, fontWeight: 700, color: PRIMARY,
              background: "transparent", border: "none", padding: 0,
              cursor: "pointer", textDecoration: "underline",
            }}
          >
            {toast.action.label}
          </button>
        )}
      </div>

      <button
        onClick={() => remove(toast.id)}
        style={{
          background: "transparent", border: "none", padding: 2,
          cursor: "pointer", color: MUTED, flexShrink: 0, display: "flex",
        }}
      >
        <X size={13} />
      </button>
    </motion.div>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9998,
        display: "flex",
        flexDirection: "column-reverse",
        alignItems: "center",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}
