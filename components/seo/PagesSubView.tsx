"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckSquare, Square, Search, ChevronUp, ChevronDown, Play, ScanLine, Link2, Flag, Download } from "lucide-react";
import { useSeoRecipesStore, type SeoPage, SEO_RECIPES } from "@/lib/seo-recipes-store";
import { runStubWorkflow } from "@/lib/demo-runner";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const RED       = "#dc2626";
const AMBER     = "#d97706";
const BLUE      = "#2563eb";

const STATUS_COLOR: Record<SeoPage["status"], string> = {
  healthy: GREEN,
  "needs-attention": AMBER,
  critical: RED,
  "not-audited": MUTED,
  optimized: BLUE,
};
const STATUS_LABEL: Record<SeoPage["status"], string> = {
  healthy: "Healthy",
  "needs-attention": "Needs Attention",
  critical: "Critical",
  "not-audited": "Not Audited",
  optimized: "Optimized",
};

type SortKey = keyof Pick<SeoPage, "url" | "currentRank" | "wordCount" | "relatedImportantScore" | "ttfb">;

function BulkActionBar({ count, onClear, onAction }: { count: number; onClear: () => void; onAction: (label: string) => void }) {
  const [toast, setToast] = useState<string | null>(null);
  const t = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2000); };

  const btns = [
    { label: "Run Recipe",           icon: <Play size={10} />,     color: "#fff",   bg: PRIMARY },
    { label: "Audit Selected",        icon: <ScanLine size={10} />, color: PRIMARY,  bg: `${PRIMARY}12` },
    { label: "Internal Link",         icon: <Link2 size={10} />,    color: BLUE,     bg: `${BLUE}12` },
    { label: "Mark Priority",         icon: <Flag size={10} />,     color: "#d97706",bg: "#d9770612" },
    { label: "Export CSV",            icon: <Download size={10} />, color: MUTED,    bg: `${MUTED}12` },
  ];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: PRIMARY, flexShrink: 0 }}>{count} selected</span>
      {btns.map((b) => (
        <button
          key={b.label}
          onClick={() => { onAction(b.label); t(`${b.label} applied to ${count} pages`); }}
          style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 7, border: "none", background: b.bg, color: b.color, fontSize: 11, fontWeight: 700, cursor: "pointer" }}
        >
          {b.icon} {b.label}
        </button>
      ))}
      <button onClick={onClear} style={{ fontSize: 11, color: MUTED, background: "none", border: "none", cursor: "pointer" }}>Clear</button>
      {toast && <span style={{ fontSize: 11, color: GREEN, fontWeight: 600 }}>✓ {toast}</span>}
    </div>
  );
}

export function PagesSubView() {
  const { pages, selectedUrls, toggleSelectUrl, clearSelection, contextMenu, setContextMenu, openRunDialog } = useSeoRecipesStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<SeoPage["status"] | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("relatedImportantScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const menuRef = useRef<HTMLDivElement>(null);

  // Close context menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    if (contextMenu) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [contextMenu, setContextMenu]);

  const filtered = pages
    .filter((p) => {
      const matchSearch = p.url.includes(search) || p.primaryKeyword.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || p.status === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      const aVal = a[sortKey] ?? 999;
      const bVal = b[sortKey] ?? 999;
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === "asc" ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const allSelected = filtered.length > 0 && filtered.every((p) => selectedUrls.includes(p.url));

  const handleSelectAll = () => {
    if (allSelected) clearSelection();
    else filtered.forEach((p) => { if (!selectedUrls.includes(p.url)) toggleSelectUrl(p.url); });
  };

  const handleContextMenu = (e: React.MouseEvent, url: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, url });
  };

  const runRecipeOnUrl = (recipeId: number, url: string) => {
    const recipe = SEO_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    setContextMenu(null);
    openRunDialog(recipe, url);
  };

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k
      ? sortDir === "asc" ? <ChevronUp size={10} /> : <ChevronDown size={10} />
      : null;

  const STATUS_OPTIONS: Array<{ value: SeoPage["status"] | "all"; label: string }> = [
    { value: "all", label: "All" },
    { value: "critical", label: "Critical" },
    { value: "needs-attention", label: "Needs Attention" },
    { value: "healthy", label: "Healthy" },
    { value: "optimized", label: "Optimized" },
    { value: "not-audited", label: "Not Audited" },
  ];

  return (
    <div style={{ padding: "20px 0" }}>
      {/* Toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: MUTED }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search URL or keyword…"
            style={{ width: "100%", paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 8, border: `1px solid ${BORDER}`, background: CARD, fontSize: 12, color: DARK_TEXT, outline: "none" }}
          />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value as SeoPage["status"] | "all")}
              style={{
                padding: "5px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer", border: "none",
                background: statusFilter === opt.value ? PRIMARY : PAGE_BG,
                color: statusFilter === opt.value ? "#fff" : MUTED,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {selectedUrls.length > 0 && (
          <BulkActionBar count={selectedUrls.length} onClear={clearSelection} onAction={(label) => {
            if (label === "Run Recipe") {
              const r = SEO_RECIPES[0];
              void runStubWorkflow(`${r.name} (${selectedUrls.length} pages)`, r.steps);
            }
          }} />
        )}
      </div>

      {/* Table */}
      <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${BORDER}`, background: CARD }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: PAGE_BG }}>
                <th style={{ padding: "10px 12px", width: 40 }}>
                  <button onClick={handleSelectAll} style={{ background: "none", border: "none", cursor: "pointer", color: PRIMARY, display: "flex" }}>
                    {allSelected ? <CheckSquare size={14} /> : <Square size={14} />}
                  </button>
                </th>
                {[
                  { label: "URL", key: "url" as SortKey },
                  { label: "Primary Keyword", key: null },
                  { label: "Rank", key: "currentRank" as SortKey },
                  { label: "Words", key: "wordCount" as SortKey },
                  { label: "Score", key: "relatedImportantScore" as SortKey },
                  { label: "TTFB", key: "ttfb" as SortKey },
                  { label: "Last Audited", key: null },
                  { label: "Status", key: null },
                ].map((col) => (
                  <th
                    key={col.label}
                    onClick={() => col.key && handleSort(col.key)}
                    style={{
                      padding: "10px 12px", textAlign: "left", fontSize: 10, fontWeight: 700, textTransform: "uppercase",
                      letterSpacing: "0.06em", color: MUTED, cursor: col.key ? "pointer" : "default",
                      userSelect: "none", whiteSpace: "nowrap",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                      {col.label} {col.key && <SortIcon k={col.key} />}
                    </span>
                  </th>
                ))}
                <th style={{ padding: "10px 12px", textAlign: "left", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: MUTED }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((page, i) => {
                const selected = selectedUrls.includes(page.url);
                const scoreColor = page.relatedImportantScore >= 0.75 ? GREEN : page.relatedImportantScore >= 0.55 ? AMBER : RED;
                return (
                  <tr
                    key={page.url}
                    onContextMenu={(e) => handleContextMenu(e, page.url)}
                    style={{ borderTop: `1px solid ${BORDER}`, background: selected ? `${PRIMARY}06` : i % 2 === 0 ? "white" : `${PAGE_BG}50`, cursor: "context-menu" }}
                  >
                    <td style={{ padding: "8px 12px" }}>
                      <button onClick={() => toggleSelectUrl(page.url)} style={{ background: "none", border: "none", cursor: "pointer", color: selected ? PRIMARY : MUTED, display: "flex" }}>
                        {selected ? <CheckSquare size={13} /> : <Square size={13} />}
                      </button>
                    </td>
                    <td style={{ padding: "8px 12px", fontFamily: "monospace", color: BLUE, fontWeight: 600, fontSize: 11, whiteSpace: "nowrap" }}>{page.url}</td>
                    <td style={{ padding: "8px 12px", color: MUTED, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{page.primaryKeyword}</td>
                    <td style={{ padding: "8px 12px" }}>
                      {page.currentRank !== null ? (
                        <span style={{
                          fontWeight: 700, fontSize: 11, padding: "2px 7px", borderRadius: 999,
                          background: page.currentRank <= 10 ? `${GREEN}18` : page.currentRank <= 20 ? `${AMBER}18` : `${MUTED}18`,
                          color: page.currentRank <= 10 ? GREEN : page.currentRank <= 20 ? AMBER : MUTED,
                        }}>#{page.currentRank}</span>
                      ) : <span style={{ color: MUTED, fontSize: 11 }}>—</span>}
                    </td>
                    <td style={{ padding: "8px 12px", color: DARK_TEXT }}>{page.wordCount.toLocaleString()}</td>
                    <td style={{ padding: "8px 12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ width: 52, height: 5, borderRadius: 3, background: BORDER, overflow: "hidden" }}>
                          <div style={{ width: `${page.relatedImportantScore * 100}%`, height: "100%", background: scoreColor, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: scoreColor }}>{page.relatedImportantScore.toFixed(2)}</span>
                      </div>
                    </td>
                    <td style={{ padding: "8px 12px", fontSize: 11, color: page.ttfb > 400 ? RED : page.ttfb > 300 ? AMBER : MUTED }}>{page.ttfb}ms</td>
                    <td style={{ padding: "8px 12px", fontSize: 11, color: MUTED }}>{page.lastAudited ?? "Never"}</td>
                    <td style={{ padding: "8px 12px" }}>
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 999,
                        background: `${STATUS_COLOR[page.status]}15`,
                        color: STATUS_COLOR[page.status],
                      }}>
                        {STATUS_LABEL[page.status]}
                      </span>
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      <div style={{ display: "flex", gap: 5 }}>
                        <button
                          onClick={() => openRunDialog(SEO_RECIPES.find((r) => r.id === 1)!, page.url)}
                          style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 6, border: "none", background: `${PRIMARY}12`, color: PRIMARY, cursor: "pointer", whiteSpace: "nowrap" }}
                        >
                          Recover
                        </button>
                        <button
                          onClick={() => openRunDialog(SEO_RECIPES.find((r) => r.id === 4)!, page.url)}
                          style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 6, border: "none", background: `${AMBER}12`, color: AMBER, cursor: "pointer", whiteSpace: "nowrap" }}
                        >
                          Link
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ padding: "10px 16px", borderTop: `1px solid ${BORDER}`, fontSize: 11, color: MUTED, background: PAGE_BG }}>
          {filtered.length} pages · {pages.filter((p) => p.status === "critical").length} critical · {pages.filter((p) => p.status === "needs-attention").length} needs attention
        </div>
      </div>

      {/* Right-click context menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            style={{
              position: "fixed", left: contextMenu.x, top: contextMenu.y, zIndex: 9999,
              background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 10,
              boxShadow: "0 8px 32px rgba(0,0,0,0.15)", minWidth: 220, padding: 6,
            }}
          >
            <div style={{ padding: "4px 10px 6px", fontSize: 10, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {contextMenu.url}
            </div>
            {[1, 4, 6, 7, 10, 11].map((id) => {
              const r = SEO_RECIPES.find((x) => x.id === id)!;
              return (
                <button
                  key={id}
                  onClick={() => runRecipeOnUrl(id, contextMenu.url)}
                  style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "7px 10px", border: "none", background: "none", cursor: "pointer", borderRadius: 6, textAlign: "left", fontSize: 12, color: DARK_TEXT }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = PAGE_BG)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                >
                  <span style={{ fontSize: 10, fontWeight: 800, color: PRIMARY, minWidth: 20 }}>#{id}</span>
                  {r.name}
                </button>
              );
            })}
            <div style={{ height: 1, background: BORDER, margin: "4px 0" }} />
            <button
              onClick={() => { toggleSelectUrl(contextMenu.url); setContextMenu(null); }}
              style={{ display: "flex", width: "100%", padding: "7px 10px", border: "none", background: "none", cursor: "pointer", borderRadius: 6, textAlign: "left", fontSize: 12, color: MUTED }}
              onMouseEnter={(e) => (e.currentTarget.style.background = PAGE_BG)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
            >
              {selectedUrls.includes(contextMenu.url) ? "Deselect" : "Select"} page
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
