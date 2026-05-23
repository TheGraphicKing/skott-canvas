"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useCanvasStore } from "@/lib/canvas-store";
import { LeftRail } from "@/components/canvas/LeftRail";
import { RightRail } from "@/components/canvas/RightRail";
import { CanvasEditor } from "@/components/canvas/CanvasEditor";
import { CreationFormPanel } from "@/components/canvas/CreationFormPanel";
import { DiffModal } from "@/components/canvas/DiffModal";
import { ImageGenDialog } from "@/components/canvas/ImageGenDialog";
import { RepurposeInputDrawer } from "@/components/repurpose/RepurposeInputDrawer";
import { CanvasGallery } from "@/components/canvas/CanvasGallery";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";

export default function CanvasPage() {
  const {
    activeDocId, documents, openNewDialog, openImageDialog,
    newDialogOpen, focusMode,
  } = useCanvasStore();

  const activeDoc = documents.find((d) => d.id === activeDocId);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "n" && !e.shiftKey) {
        const el = document.activeElement as HTMLElement;
        if (!el || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable) return;
        e.preventDefault();
        openNewDialog();
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "N") {
        e.preventDefault();
        openImageDialog();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openNewDialog, openImageDialog]);

  // Custom events from other pages
  useEffect(() => {
    const onNew   = () => openNewDialog();
    const onImage = () => openImageDialog();
    document.addEventListener("canvas-new-creation", onNew);
    document.addEventListener("canvas-new-image", onImage);
    return () => {
      document.removeEventListener("canvas-new-creation", onNew);
      document.removeEventListener("canvas-new-image", onImage);
    };
  }, [openNewDialog, openImageDialog]);

  return (
    <div style={{ display: "flex", height: "100%", background: PAGE_BG, overflow: "hidden" }}>

      {/* Left rail (hidden in focus mode) */}
      {!focusMode && <LeftRail />}

      {/* Creation form panel (slides in when form is open) */}
      <AnimatePresence>
        {newDialogOpen && (
          <motion.div
            key="creation-form"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 380, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            style={{ flexShrink: 0, overflow: "hidden" }}
          >
            <CreationFormPanel />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Document canvas / Gallery */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
        <AnimatePresence mode="wait">
          {activeDoc ? (
            <motion.div
              key={activeDoc.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}
            >
              <CanvasEditor doc={activeDoc} />
            </motion.div>
          ) : newDialogOpen ? (
            /* Blank doc area while form is open */
            <motion.div
              key="blank-doc"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                background: "#fff", padding: 40,
              }}
            >
              <div style={{ textAlign: "center", color: MUTED }}>
                <Sparkles size={32} style={{ marginBottom: 12, opacity: 0.3, color: PRIMARY }} />
                <p style={{ fontSize: 14, fontWeight: 600, color: DARK_TEXT }}>Fill in the form to generate your content</p>
                <p style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>Your document will appear here after generation</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="gallery"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
            >
              <CanvasGallery />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right context panel (only when doc is open and not in focus mode) */}
      {activeDoc && !focusMode && <RightRail />}

      {/* Modals */}
      <DiffModal />
      <ImageGenDialog />
      <RepurposeInputDrawer />
    </div>
  );
}
