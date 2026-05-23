"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, RotateCcw, Image as ImageIcon, Wand2, ZoomIn, Eraser, Type, Download, Plus } from "lucide-react";
import { useCanvasStore } from "@/lib/canvas-store";
import { runStubWorkflow } from "@/lib/demo-runner";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";

type InputMode = "selection" | "prompt" | "auto";
type ImageSize = "1:1" | "16:9" | "9:16" | "4:5" | "3:2" | "custom";
type ImageStyle = "photorealistic" | "illustration" | "3d-render" | "flat-vector" | "isometric" | "line-art";

const IMAGE_SIZES: Array<{ id: ImageSize; label: string; dims: string }> = [
  { id: "1:1",   label: "1:1 Square",      dims: "1024×1024" },
  { id: "16:9",  label: "16:9 Hero",       dims: "1920×1080" },
  { id: "9:16",  label: "9:16 Story",      dims: "1080×1920" },
  { id: "4:5",   label: "4:5 LinkedIn",    dims: "1080×1350" },
  { id: "3:2",   label: "3:2 Blog Hero",   dims: "1500×1000" },
  { id: "custom", label: "Custom",         dims: "" },
];

const STYLE_OPTIONS: ImageStyle[] = ["photorealistic", "illustration", "3d-render", "flat-vector", "isometric", "line-art"];

// Synthetic "generated" placeholder URLs (solid color blocks with text)
const PLACEHOLDER_IMAGES = [
  "https://placehold.co/800x450/3a1f0e/f5ede0?text=Generated+Image",
  "https://placehold.co/800x450/5c3317/f5ede0?text=AI+Generated+Visual",
  "https://placehold.co/800x450/2d4a22/f5ede0?text=Brand+Aligned+Image",
];

const IMAGE_GEN_STEPS = [
  {
    agentName: "Prompt Improver",
    title: "Improving image prompt",
    thinkingLines: [
      { type: "skill" as const, content: "Executing skill: image-prompt-improver", delayMs: 400 },
      { type: "input" as const, content: "Analyzing rough prompt for visual intent, composition, and style requirements", delayMs: 600 },
      { type: "finding" as const, content: "Improved prompt: High-resolution professional photo of enterprise software dashboard, warm brown color palette, clean minimal interface, corporate setting, photorealistic, 4K --ar 16:9", delayMs: 900 },
    ],
    summary: "Prompt improved — added composition, style, and brand color guidance",
  },
  {
    agentName: "Image Agent",
    title: "Generating image",
    thinkingLines: [
      { type: "skill" as const, content: "Executing skill: image-generator", delayMs: 500 },
      { type: "input" as const, content: "Sending to generation API: size=1920×1080, style=photorealistic, brand_colors=enabled", delayMs: 700 },
      { type: "finding" as const, content: "Image generated successfully. Resolution: 1920×1080. Brand color compliance: 94%", delayMs: 1200 },
      { type: "handoff" as const, content: "Opening post-processing options", delayMs: 400 },
    ],
    summary: "Image generated — 1920×1080, 94% brand color match",
  },
];

export function ImageGenDialog() {
  const { imageDialogOpen, closeImageDialog } = useCanvasStore();

  const [mode, setMode] = useState<InputMode>("prompt");
  const [prompt, setPrompt] = useState("");
  const [improvedPrompt, setImprovedPrompt] = useState("");
  const [size, setSize] = useState<ImageSize | "">("");
  const [style, setStyle] = useState<ImageStyle>("photorealistic");
  const [brandColors, setBrandColors] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);

  const handleGenerate = async () => {
    if (!size) { setSizeError(true); return; }
    setSizeError(false);
    setIsGenerating(true);
    setGeneratedImage(null);
    await runStubWorkflow("Image Generation", IMAGE_GEN_STEPS);
    setIsGenerating(false);
    setGeneratedImage(PLACEHOLDER_IMAGES[Math.floor(Math.random() * PLACEHOLDER_IMAGES.length)]);
  };

  const handleImprovePrompt = async () => {
    if (!prompt.trim()) return;
    const improved = `Cinematic ${style} render: ${prompt}. Brand color palette: warm brown (#3a1f0e), cream (#f5ede0), forest green (#2d6a4f). Professional enterprise aesthetic, high detail, clean composition. ${size ? `Optimized for ${size} aspect ratio.` : ""}`;
    setImprovedPrompt(improved);
  };

  const reset = () => {
    setGeneratedImage(null);
    setPrompt("");
    setImprovedPrompt("");
    setSize("");
    setIsGenerating(false);
  };

  return (
    <AnimatePresence>
      {imageDialogOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeImageDialog}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200 }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            style={{
              position: "fixed", top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(720px, 94vw)", maxHeight: "90vh",
              background: CARD, borderRadius: 18, zIndex: 201,
              display: "flex", flexDirection: "column",
              boxShadow: "0 24px 64px rgba(0,0,0,0.25)",
              border: `1px solid ${BORDER}`, overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ImageIcon size={16} style={{ color: PRIMARY }} />
                <p style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif" }}>Generate Image</p>
              </div>
              <button onClick={closeImageDialog} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8 }}>
                <X size={16} style={{ color: MUTED }} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
              {/* Mode tabs */}
              <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
                {(["selection", "prompt", "auto"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    style={{
                      padding: "6px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: "pointer",
                      border: `1px solid ${BORDER}`,
                      background: mode === m ? PRIMARY : CARD,
                      color: mode === m ? "#fff" : MUTED,
                    }}
                  >
                    {m === "selection" ? "From Selection" : m === "prompt" ? "By Prompt" : "Auto"}
                  </button>
                ))}
              </div>

              {/* Prompt input */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {mode === "selection" ? "Selected text (used as basis)" : mode === "auto" ? "Describe what you need" : "Image prompt"}
                </label>
                <textarea
                  value={improvedPrompt || prompt}
                  onChange={(e) => { setPrompt(e.target.value); setImprovedPrompt(""); }}
                  placeholder={
                    mode === "auto"
                      ? "e.g. something for the hero section of our BFSI landing page…"
                      : "Describe the image you want to generate…"
                  }
                  rows={3}
                  style={{
                    width: "100%", marginTop: 6, padding: "10px 12px", borderRadius: 10,
                    background: PAGE_BG, border: `1px solid ${BORDER}`, color: DARK_TEXT,
                    fontSize: 12.5, outline: "none", resize: "vertical", boxSizing: "border-box",
                  }}
                />
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button
                    onClick={handleImprovePrompt}
                    disabled={!prompt.trim()}
                    style={{
                      display: "flex", alignItems: "center", gap: 5,
                      padding: "6px 14px", borderRadius: 7, border: `1px solid ${BORDER}`,
                      background: CARD, color: prompt.trim() ? PRIMARY : MUTED, fontSize: 11.5, fontWeight: 600, cursor: prompt.trim() ? "pointer" : "default",
                    }}
                  >
                    <Wand2 size={12} /> Improve prompt
                  </button>
                  <button
                    onClick={() => { setImprovedPrompt(""); handleImprovePrompt(); }}
                    disabled={!prompt.trim()}
                    style={{
                      display: "flex", alignItems: "center", gap: 5,
                      padding: "6px 14px", borderRadius: 7, border: `1px solid ${BORDER}`,
                      background: CARD, color: prompt.trim() ? MUTED : MUTED, fontSize: 11.5, fontWeight: 600, cursor: prompt.trim() ? "pointer" : "default",
                    }}
                  >
                    <RotateCcw size={12} /> Regenerate prompt
                  </button>
                </div>
              </div>

              {/* Image size — MANDATORY */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Image Size <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 8 }}>
                  {IMAGE_SIZES.map(({ id, label, dims }) => (
                    <button
                      key={id}
                      onClick={() => { setSize(id); setSizeError(false); }}
                      style={{
                        padding: "8px 10px", borderRadius: 9, cursor: "pointer", textAlign: "left",
                        border: `1.5px solid ${size === id ? PRIMARY : sizeError ? "#dc2626" : BORDER}`,
                        background: size === id ? PRIMARY + "10" : PAGE_BG,
                        color: DARK_TEXT,
                      }}
                    >
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: size === id ? PRIMARY : DARK_TEXT }}>{label}</div>
                      {dims && <div style={{ fontSize: 10, color: MUTED, marginTop: 1 }}>{dims}</div>}
                    </button>
                  ))}
                </div>
                {sizeError && (
                  <p style={{ fontSize: 11, color: "#dc2626", marginTop: 6 }}>Please select an image size before generating.</p>
                )}
              </div>

              {/* Style + Brand colors row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 14, alignItems: "start", marginBottom: 20 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.05em" }}>Style</label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value as ImageStyle)}
                    style={{ width: "100%", marginTop: 6, padding: "7px 10px", borderRadius: 8, background: PAGE_BG, border: `1px solid ${BORDER}`, color: DARK_TEXT, fontSize: 12, outline: "none" }}
                  >
                    {STYLE_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>
                    ))}
                  </select>
                </div>
                <div style={{ paddingTop: 24 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={brandColors}
                      onChange={(e) => setBrandColors(e.target.checked)}
                      style={{ accentColor: PRIMARY, width: 14, height: 14 }}
                    />
                    <span style={{ fontSize: 12, color: DARK_TEXT, whiteSpace: "nowrap" }}>Apply brand colors</span>
                  </label>
                </div>
              </div>

              {/* Generated image */}
              {generatedImage ? (
                <div style={{ marginBottom: 20 }}>
                  <img
                    src={generatedImage}
                    alt="Generated"
                    style={{ width: "100%", borderRadius: 12, border: `1px solid ${BORDER}` }}
                  />
                  {/* Post-processing controls */}
                  <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                    {[
                      { icon: RotateCcw, label: "Regenerate" },
                      { icon: Eraser, label: "Remove BG" },
                      { icon: Type, label: "Remove Text" },
                      { icon: ZoomIn, label: "Enhance Quality" },
                    ].map(({ icon: Icon, label }) => (
                      <button
                        key={label}
                        style={{
                          display: "flex", alignItems: "center", gap: 5,
                          padding: "6px 12px", borderRadius: 7, border: `1px solid ${BORDER}`,
                          background: CARD, color: MUTED, fontSize: 11.5, fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        <Icon size={12} /> {label}
                      </button>
                    ))}
                    <button
                      onClick={closeImageDialog}
                      style={{
                        display: "flex", alignItems: "center", gap: 5,
                        padding: "6px 12px", borderRadius: 7, border: "none",
                        background: PRIMARY, color: "#fff", fontSize: 11.5, fontWeight: 600, cursor: "pointer",
                      }}
                    >
                      <Plus size={12} /> Insert into document
                    </button>
                    <button
                      style={{
                        display: "flex", alignItems: "center", gap: 5,
                        padding: "6px 12px", borderRadius: 7, border: `1px solid ${BORDER}`,
                        background: CARD, color: MUTED, fontSize: 11.5, fontWeight: 600, cursor: "pointer",
                      }}
                    >
                      <Download size={12} /> Save to Asset Library
                    </button>
                  </div>
                </div>
              ) : isGenerating ? (
                <div style={{ height: 200, borderRadius: 12, background: PAGE_BG, border: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                  <div style={{ textAlign: "center", color: MUTED }}>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                      style={{ display: "inline-block", marginBottom: 8 }}
                    >
                      <Sparkles size={24} style={{ color: PRIMARY }} />
                    </motion.div>
                    <p style={{ fontSize: 12 }}>Generating…</p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div style={{ padding: "14px 20px", borderTop: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={closeImageDialog} style={{ padding: "8px 20px", borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, color: MUTED, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                Cancel
              </button>
              {generatedImage ? (
                <button onClick={reset} style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: PRIMARY, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                  <RotateCcw size={13} /> New Image
                </button>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  style={{
                    padding: "8px 24px", borderRadius: 8, border: "none",
                    background: isGenerating ? MUTED : PRIMARY, color: "#fff",
                    fontSize: 13, fontWeight: 600, cursor: isGenerating ? "default" : "pointer",
                    display: "flex", alignItems: "center", gap: 6,
                  }}
                >
                  <Sparkles size={13} /> Generate
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
