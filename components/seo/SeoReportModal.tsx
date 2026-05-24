"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Download, FileDown, FileText, Printer, X } from "lucide-react";
import type { RecipeReport } from "@/lib/seo-choreographer-script";
import { SeoReportViewer, renderReportToStandaloneHtml } from "./SeoReportViewer";
import { toast } from "@/lib/toast-store";

// ─── Visual tokens (warm Skott theme, modal-specific) ────────────────────────
const PAGE_BG  = "#faf7f2";
const SURFACE  = "hsl(36,30%,97%)";
const BORDER   = "hsl(30,15%,87%)";
const TEXT     = "#3a1f0e";
const MUTED    = "hsl(25,20%,42%)";
const PRIMARY  = "hsl(25,62%,25%)";
const AMBER    = "#d97706";

export function SeoReportModal({
  report, onClose,
}: { report: RecipeReport; onClose: () => void }) {
  const reportNodeRef = useRef<HTMLDivElement>(null);
  const [busyAction, setBusyAction] = useState<null | "pdf" | "html" | "print">(null);

  // Esc closes
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const filenameBase = buildFilenameBase(report);

  // ─── Download HTML ──────────────────────────────────────────────────────────
  const handleDownloadHtml = () => {
    if (!reportNodeRef.current) return;
    setBusyAction("html");
    try {
      const bodyHtml = reportNodeRef.current.outerHTML;
      const fullDoc = renderReportToStandaloneHtml(report, bodyHtml);
      const blob = new Blob([fullDoc], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${filenameBase}.html`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      toast("HTML report downloaded.", { type: "success" });
    } catch (err) {
      console.error(err);
      toast("Couldn't generate HTML download.", { type: "error" });
    } finally {
      setBusyAction(null);
    }
  };

  // ─── Download PDF (html2canvas + jspdf) ────────────────────────────────────
  const handleDownloadPdf = async () => {
    if (!reportNodeRef.current) return;
    setBusyAction("pdf");
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const node = reportNodeRef.current;

      // High-DPI capture for crisp text
      const canvas = await html2canvas(node, {
        backgroundColor: PAGE_BG,
        scale: 2,
        useCORS: true,
        windowWidth: node.scrollWidth,
        windowHeight: node.scrollHeight,
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Slice the rendered canvas across A4 pages.
      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${filenameBase}.pdf`);
      toast("PDF report downloaded.", { type: "success" });
    } catch (err) {
      console.error(err);
      toast("Couldn't generate PDF — try Print → Save as PDF as a fallback.", { type: "error", duration: 10000 });
    } finally {
      setBusyAction(null);
    }
  };

  // ─── Print ──────────────────────────────────────────────────────────────────
  const handlePrint = () => {
    if (!reportNodeRef.current) return;
    setBusyAction("print");
    try {
      const bodyHtml = reportNodeRef.current.outerHTML;
      const fullDoc = renderReportToStandaloneHtml(report, bodyHtml);
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0"; iframe.style.bottom = "0";
      iframe.style.width = "0"; iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);
      iframe.srcdoc = fullDoc;
      iframe.onload = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.error(e);
        }
        // Clean up after a delay so the print dialog has time to capture.
        setTimeout(() => iframe.remove(), 1500);
      };
      toast("Print dialog opened.", { type: "info" });
    } catch (err) {
      console.error(err);
      toast("Couldn't open print dialog.", { type: "error" });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      style={{
        position: "fixed", inset: 0, background: "rgba(58, 31, 14, 0.55)", zIndex: 1300,
        display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px",
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.97, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.97, y: 12 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(1100px, 100%)", maxHeight: "92vh",
          background: PAGE_BG, borderRadius: 12, border: `1px solid ${BORDER}`,
          display: "flex", flexDirection: "column", overflow: "hidden",
          fontFamily: "system-ui, -apple-system, sans-serif",
          boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
        }}
      >
        {/* Header / Action bar */}
        <div className="skott-report-actions" style={{
          flexShrink: 0, height: 60, padding: "0 18px",
          display: "flex", alignItems: "center", gap: 14,
          background: SURFACE, borderBottom: `1px solid ${BORDER}`,
        }}>
          <FileText size={16} style={{ color: AMBER, flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {report.title}
            </p>
            <p style={{ margin: 0, fontSize: 10, color: MUTED, fontFamily: "ui-monospace, monospace" }}>
              {report.meta.recipeName} · {report.meta.targetUrl}
            </p>
          </div>

          <ActionButton
            label="Download PDF"
            icon={FileDown}
            onClick={handleDownloadPdf}
            busy={busyAction === "pdf"}
            primary
          />
          <ActionButton
            label="Download HTML"
            icon={Download}
            onClick={handleDownloadHtml}
            busy={busyAction === "html"}
          />
          <ActionButton
            label="Print"
            icon={Printer}
            onClick={handlePrint}
            busy={busyAction === "print"}
          />
          <button
            onClick={onClose}
            title="Close"
            style={{
              padding: "6px 8px", borderRadius: 6, border: `1px solid ${BORDER}`,
              background: "transparent", color: MUTED, cursor: "pointer",
            }}
          >
            <X size={13} />
          </button>
        </div>

        {/* Scrollable report body */}
        <div style={{ flex: 1, overflowY: "auto", background: PAGE_BG }}>
          <SeoReportViewer ref={reportNodeRef} report={report} />
        </div>
      </motion.div>
    </motion.div>
  );
}

function ActionButton({
  label, icon: Icon, onClick, busy, primary,
}: {
  label: string;
  icon: React.ElementType;
  onClick: () => void;
  busy?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      style={{
        display: "flex", alignItems: "center", gap: 5, flexShrink: 0,
        padding: "6px 11px", borderRadius: 6,
        border: `1px solid ${primary ? AMBER : BORDER}`,
        background: primary ? `${AMBER}18` : "#ffffff",
        color: primary ? AMBER : TEXT,
        cursor: busy ? "not-allowed" : "pointer",
        fontSize: 11, fontWeight: primary ? 800 : 600,
        opacity: busy ? 0.55 : 1,
        whiteSpace: "nowrap",
      }}
    >
      <Icon size={11} /> {busy ? "Working…" : label}
    </button>
  );
}

function buildFilenameBase(report: RecipeReport): string {
  const date = new Date().toISOString().slice(0, 10);
  const recipeSlug = report.meta.recipeName.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  const urlSlug = report.meta.targetUrl.replace(/^\/+/, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 50) || "report";
  return `${recipeSlug}_${urlSlug}_${date}`;
}
