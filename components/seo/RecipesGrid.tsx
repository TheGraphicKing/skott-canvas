"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Play, X, Zap, Lock } from "lucide-react";
import { useSeoRecipesStore, type SeoRecipe, generateAuditReportHtml, generateManifestJson, type AuditRun } from "@/lib/seo-recipes-store";
import { runStubWorkflow } from "@/lib/demo-runner";
import { useSeoWorkspaceStore } from "@/lib/seo-live-workspace-store";

// Recipe IDs that have a live workspace scenario
const LIVE_WORKSPACE_RECIPES: Record<number, string> = {
  1: "recipe-1",
  6: "recipe-6",
};

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";

function RecipeCard({ recipe }: { recipe: SeoRecipe }) {
  const [expanded, setExpanded] = useState(false);
  const { openRunDialog } = useSeoRecipesStore();
  const hasLiveWorkspace = recipe.id in LIVE_WORKSPACE_RECIPES;

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: "0 6px 20px rgba(0,0,0,0.08)" }}
      style={{ background: CARD, border: `1px solid ${hasLiveWorkspace ? `${GREEN}40` : BORDER}`, borderRadius: 14, overflow: "hidden" }}
    >
      <div style={{ padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: PRIMARY, padding: "2px 7px", borderRadius: 6, flexShrink: 0 }}>
              #{recipe.id}
            </span>
            {recipe.isFullyImplemented ? (
              <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 999, background: `${GREEN}15`, color: GREEN }}>FULL</span>
            ) : (
              <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 999, background: `${AMBER}15`, color: AMBER }}>STUB</span>
            )}
            {hasLiveWorkspace && (
              <span style={{ fontSize: 9, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: "#1d4ed820", color: "#2563eb", letterSpacing: "0.04em" }}>⚡ LIVE</span>
            )}
          </div>
          <span style={{ fontSize: 10, color: MUTED, flexShrink: 0 }}>{recipe.estimatedTime}</span>
        </div>

        <p style={{ fontSize: 13.5, fontWeight: 700, color: DARK_TEXT, margin: "0 0 4px", lineHeight: 1.3 }}>{recipe.name}</p>
        <p style={{ fontSize: 12, color: MUTED, margin: "0 0 12px", lineHeight: 1.5 }}>{recipe.shortDesc}</p>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
          <span style={{ fontSize: 10, color: MUTED }}>{recipe.agentCount} agents</span>
          <span style={{ fontSize: 10, color: MUTED }}>·</span>
          <span style={{ fontSize: 10, color: MUTED }}>{recipe.steps.length} steps</span>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => openRunDialog(recipe)}
            style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "7px 12px", borderRadius: 8, border: "none", background: PRIMARY, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}
          >
            <Play size={11} /> Run Recipe
          </button>
          <button
            onClick={() => setExpanded((x) => !x)}
            style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${BORDER}`, background: "white", color: MUTED, cursor: "pointer" }}
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "14px 18px", borderTop: `1px solid ${BORDER}`, background: PAGE_BG }}>
              <p style={{ fontSize: 12, color: DARK_TEXT, lineHeight: 1.6, margin: "0 0 10px" }}>{recipe.longDesc}</p>
              {!recipe.isFullyImplemented && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: AMBER }}>
                  <Lock size={10} />
                  <span>Stub workflow — simplified steps for demo. Full implementation coming soon.</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function RecipeRunDialog() {
  const { runDialog, closeRunDialog, addAudit, pages } = useSeoRecipesStore();
  const { startWorkflow } = useSeoWorkspaceStore();
  const [url, setUrl] = useState(runDialog?.url ?? "");
  const [keyword, setKeyword] = useState("");
  const [running, setRunning] = useState(false);

  // Sync url/keyword when dialog opens
  if (!runDialog) return null;

  const recipe = runDialog.recipe;
  const pageData = pages.find((p) => p.url === (url || runDialog.url));

  // Pre-fill keyword from page data
  const resolvedKeyword = keyword || pageData?.primaryKeyword || "";

  const handleRun = async () => {
    const targetUrl = url || runDialog.url;
    if (!targetUrl) return;

    const liveScenarioId = LIVE_WORKSPACE_RECIPES[recipe.id];
    if (liveScenarioId) {
      closeRunDialog();
      startWorkflow(liveScenarioId);
      return;
    }

    setRunning(true);
    closeRunDialog();

    const page = pages.find((p) => p.url === targetUrl);
    const bScore = page?.relatedImportantScore ?? 0.60;
    const improvement = recipe.isFullyImplemented ? 0.12 + Math.random() * 0.08 : 0.04 + Math.random() * 0.04;
    const aScore = Math.min(0.92, bScore + improvement);
    const bWc = page?.wordCount ?? 1200;
    const aWc = bWc + Math.round(improvement * 1200);

    await runStubWorkflow(`Recipe #${recipe.id}: ${recipe.name} — ${targetUrl}`, recipe.steps);

    const newAudit: AuditRun = {
      id: `audit_${Date.now()}`,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      recipe: recipe.name, recipeNumber: recipe.id,
      pagesAffected: [targetUrl], status: "complete",
      beforeScore: bScore, afterScore: aScore,
      beforeWordCount: bWc, afterWordCount: aWc,
      changes: [`Recipe #${recipe.id} (${recipe.name}) applied to ${targetUrl}`, `related_important: ${bScore.toFixed(2)} → ${aScore.toFixed(2)}`],
      reportHtml: generateAuditReportHtml({
        url: targetUrl, keyword: resolvedKeyword, recipe: recipe.name, recipeNumber: recipe.id,
        date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
        beforeScore: bScore, afterScore: aScore, beforeWc: bWc, afterWc: aWc,
        changes: [`Recipe #${recipe.id} (${recipe.name}) applied`, `related_important improved: ${bScore.toFixed(2)} → ${aScore.toFixed(2)}`, `Word count: ${bWc} → ${aWc}`],
        prioritized: ["Monitor rank movement over next 2 weeks", "Schedule follow-up re-scan in 30 days"],
        plan30: ["Monitor keyword rankings", "Check crawl frequency in GSC"],
        plan60: ["Run Recipe #4 if internal link equity weak", "Schedule content refresh review"],
        plan90: ["Full re-audit if ranking target not met", "Evaluate next recipe based on re-scan results"],
      }),
      manifestJson: generateManifestJson({
        url: targetUrl, keyword: resolvedKeyword, recipe: recipe.name, recipeNumber: recipe.id,
        beforeScore: bScore, afterScore: aScore, beforeWc: bWc, afterWc: aWc,
        changes: [`Recipe #${recipe.id} applied to ${targetUrl}`],
      }),
    };

    addAudit(newAudit);
    setRunning(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
      onClick={closeRunDialog}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 12 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden" }}
      >
        {/* Header */}
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${BORDER}`, background: PAGE_BG, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: PRIMARY, padding: "2px 7px", borderRadius: 6 }}>#{recipe.id}</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: DARK_TEXT }}>{recipe.name}</span>
            </div>
            <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>{recipe.shortDesc}</p>
          </div>
          <button onClick={closeRunDialog} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}><X size={16} /></button>
        </div>

        {/* Form */}
        <div style={{ padding: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Target URL *</label>
            <input
              value={url || runDialog.url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="/solutions/bfsi"
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, outline: "none", fontFamily: "monospace", background: CARD }}
            />
            {pageData && (
              <p style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>
                Current score: <strong style={{ color: DARK_TEXT }}>{pageData.relatedImportantScore.toFixed(2)}</strong> · Rank: <strong style={{ color: DARK_TEXT }}>#{pageData.currentRank}</strong>
              </p>
            )}
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Primary Keyword</label>
            <input
              value={keyword || pageData?.primaryKeyword || ""}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={pageData?.primaryKeyword ?? "e.g. AI agents BFSI"}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${BORDER}`, fontSize: 13, color: DARK_TEXT, outline: "none", background: CARD }}
            />
          </div>

          {/* Workflow preview */}
          <div style={{ background: PAGE_BG, borderRadius: 10, padding: 14, marginBottom: 20 }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Workflow Preview</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {recipe.steps.slice(0, 4).map((step, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: DARK_TEXT }}>
                  <div style={{ width: 16, height: 16, borderRadius: "50%", background: `${PRIMARY}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 9, fontWeight: 800, color: PRIMARY }}>{i + 1}</div>
                  <span style={{ color: MUTED }}>{step.agentName}</span>
                </div>
              ))}
              {recipe.steps.length > 4 && (
                <p style={{ fontSize: 11, color: MUTED, marginLeft: 24 }}>+ {recipe.steps.length - 4} more steps</p>
              )}
            </div>
          </div>

          {!recipe.isFullyImplemented && (
            <div style={{ display: "flex", gap: 6, alignItems: "center", padding: "8px 12px", borderRadius: 8, background: `${AMBER}12`, marginBottom: 16 }}>
              <Lock size={11} style={{ color: AMBER, flexShrink: 0 }} />
              <p style={{ fontSize: 11, color: AMBER, margin: 0 }}>Stub workflow — simplified steps for demo purposes.</p>
            </div>
          )}

          <button
            onClick={() => void handleRun()}
            disabled={running}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "11px 20px", borderRadius: 10, border: "none", background: running ? MUTED : PRIMARY, color: "#fff", cursor: running ? "not-allowed" : "pointer", fontSize: 14, fontWeight: 700 }}
          >
            <Zap size={14} />
            {running ? "Running…" : `Run Recipe #${recipe.id}`}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function RecipesGrid() {
  const { recipes, runDialog } = useSeoRecipesStore();
  const [filterImpl, setFilterImpl] = useState<"all" | "full" | "stub">("all");

  const filtered = recipes.filter((r) =>
    filterImpl === "all" ? true : filterImpl === "full" ? r.isFullyImplemented : !r.isFullyImplemented
  );

  return (
    <div style={{ padding: "20px 0" }}>
      {/* Filter row */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, alignItems: "center" }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>Show:</span>
        {[
          { value: "all" as const, label: `All 17` },
          { value: "full" as const, label: "Fully Implemented" },
          { value: "stub" as const, label: "Stub" },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilterImpl(opt.value)}
            style={{ padding: "4px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer", border: "none", background: filterImpl === opt.value ? PRIMARY : PAGE_BG, color: filterImpl === opt.value ? "#fff" : MUTED }}
          >
            {opt.label}
          </button>
        ))}
        <span style={{ fontSize: 11, color: MUTED, marginLeft: "auto" }}>
          6 fully implemented · 11 stubs
        </span>
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {filtered.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>

      {/* Run Dialog */}
      <AnimatePresence>
        {runDialog && <RecipeRunDialog key="run-dialog" />}
      </AnimatePresence>
    </div>
  );
}
