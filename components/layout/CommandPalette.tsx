"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Rocket, PenTool, Brain, Search,
  Megaphone, Workflow, ArrowRight, Clock,
  Zap, BookOpen, Bot, BarChart2, Database,
  Settings, ChevronRight,
} from "lucide-react";
import { useAgentThinkingStore } from "@/lib/agent-thinking-store";

const PRIMARY = "hsl(25,62%,25%)";
const MUTED = "hsl(25,20%,50%)";
const BORDER = "hsl(30,15%,87%)";
const PAGE_BG = "hsl(36,33%,94%)";

interface CommandItem {
  label: string;
  icon: React.ElementType;
  href?: string;
  action?: () => void;
  shortcut: string | null;
}

interface CommandGroup {
  group: string;
  items: CommandItem[];
}

const COMMANDS: CommandGroup[] = [
  {
    group: "Navigate",
    items: [
      { label: "Command Centre",        icon: LayoutDashboard, href: "/command-centre",          shortcut: "⌘1" },
      { label: "Canvas",                icon: PenTool,         href: "/canvas",                  shortcut: "⌘2" },
      { label: "Campaigns",             icon: Rocket,          href: "/campaigns",               shortcut: "⌘3" },
      { label: "SEO",                   icon: Search,          href: "/seo",                     shortcut: "⌘4" },
      { label: "Competitor Intel",      icon: Brain,           href: "/competitor-intelligence", shortcut: "⌘5" },
      { label: "Brand & Reputation",    icon: Megaphone,       href: "/brand-reputation",        shortcut: "⌘6" },
      { label: "Workflows",             icon: Workflow,        href: "/workflows",               shortcut: "⌘7" },
    ],
  },
  {
    group: "Platform Tools",
    items: [
      { label: "LLM Wiki",              icon: BookOpen,    href: "/llm-wiki",       shortcut: null },
      { label: "Agent Metrics",         icon: BarChart2,   href: "/agent-metrics",  shortcut: null },
      { label: "Agent Runs",            icon: Bot,         href: "/agent-runs",     shortcut: null },
      { label: "Knowledge Base",        icon: Database,    href: "/knowledge-base", shortcut: null },
    ],
  },
  {
    group: "Create",
    items: [
      { label: "New Creation",          icon: PenTool,   href: "/canvas",      shortcut: "⌘N" },
      { label: "New Campaign",          icon: Rocket,    href: "/campaigns",   shortcut: null  },
      { label: "New Workflow",          icon: Workflow,  href: "/workflows",   shortcut: null  },
      { label: "Settings",             icon: Settings,  action: () => document.dispatchEvent(new CustomEvent("open-settings")), shortcut: "⌘," },
    ],
  },
  {
    group: "Recent",
    items: [
      { label: "BFSI Vertical Launch Campaign",  icon: Clock, href: "/campaigns",             shortcut: null },
      { label: "LinkedIn ABM Enterprise",        icon: Clock, href: "/campaigns",             shortcut: null },
      { label: "Moveworks Competitive Analysis", icon: Clock, href: "/competitor-intelligence", shortcut: null },
      { label: "lyzr.ai Full SEO Audit",         icon: Clock, href: "/seo",                   shortcut: null },
    ],
  },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = COMMANDS.flatMap(g => g.items);

  const filtered = query.trim()
    ? allItems.filter(item => item.label.toLowerCase().includes(query.toLowerCase()))
    : null;

  const openPalette = useCallback(() => {
    setOpen(true);
    setQuery("");
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  const execute = useCallback((item: CommandItem) => {
    if (item.action) {
      item.action();
    } else if (item.href) {
      router.push(item.href);
    }
    closePalette();
  }, [router, closePalette]);

  useEffect(() => {
    const handleCustomEvent = () => openPalette();
    document.addEventListener("open-cmd-palette", handleCustomEvent);

    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      // Cmd+K — command palette
      if (mod && e.key === "k") {
        e.preventDefault();
        open ? closePalette() : openPalette();
        return;
      }

      // Cmd+/ — toggle agent thinking panel
      if (mod && e.key === "/") {
        e.preventDefault();
        useAgentThinkingStore.getState().togglePanel();
        return;
      }

      // Cmd+, — open settings drawer
      if (mod && e.key === ",") {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent("open-settings"));
        return;
      }

      // Cmd+N — navigate to Canvas + open new creation
      if (mod && !e.shiftKey && e.key === "n") {
        e.preventDefault();
        router.push("/canvas");
        setTimeout(() => document.dispatchEvent(new CustomEvent("canvas-new-creation")), 150);
        return;
      }

      // Cmd+Shift+N — new image/text operation
      if (mod && e.shiftKey && e.key === "N") {
        e.preventDefault();
        router.push("/canvas");
        setTimeout(() => document.dispatchEvent(new CustomEvent("canvas-new-image")), 150);
        return;
      }

      // Esc — close panels / palette
      if (!open && e.key === "Escape") {
        useAgentThinkingStore.getState().closePanel();
        document.dispatchEvent(new CustomEvent("close-settings"));
        return;
      }

      if (!open) return;

      if (e.key === "Escape") { closePalette(); return; }

      const visibleItems = filtered || allItems;
      if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, visibleItems.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)); }
      if (e.key === "Enter" && visibleItems[activeIndex]) { execute(visibleItems[activeIndex]); }

      // ⌘1–⌘7 shortcuts
      if (mod && e.key >= "1" && e.key <= "7") {
        e.preventDefault();
        const navItems = COMMANDS[0].items;
        const idx = parseInt(e.key) - 1;
        if (navItems[idx]?.href) router.push(navItems[idx].href!);
        closePalette();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("open-cmd-palette", handleCustomEvent);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, openPalette, closePalette, execute, filtered, allItems, activeIndex, router]);

  const renderGroups = () => {
    if (filtered) {
      return filtered.length > 0 ? (
        <div className="py-2">
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest" style={{ color: MUTED }}>
            Results
          </div>
          {filtered.map((item, i) => (
            <CmdItem key={item.label} item={item} active={i === activeIndex}
              onHover={() => setActiveIndex(i)} onClick={() => execute(item)} />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center text-sm" style={{ color: MUTED }}>
          No commands found for &quot;{query}&quot;
        </div>
      );
    }

    let flatIndex = 0;
    return COMMANDS.map(group => (
      <div key={group.group} className="py-2" style={{ borderTop: `1px solid ${BORDER}` }}>
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest" style={{ color: MUTED }}>
          {group.group}
        </div>
        {group.items.map(item => {
          const thisIndex = flatIndex++;
          return (
            <CmdItem key={item.label} item={item} active={thisIndex === activeIndex}
              onHover={() => setActiveIndex(thisIndex)} onClick={() => execute(item)} />
          );
        })}
      </div>
    ));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-20"
          style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
          onClick={closePalette}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl"
            style={{ background: "hsl(36,33%,97%)", border: `1px solid ${BORDER}` }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: `1px solid ${BORDER}` }}>
              <Search className="w-4 h-4 shrink-0" style={{ color: MUTED }} />
              <input
                ref={inputRef}
                value={query}
                onChange={e => { setQuery(e.target.value); setActiveIndex(0); }}
                placeholder="Search or run a command…"
                className="flex-1 bg-transparent outline-none text-sm font-medium"
                style={{ color: "#3a1f0e" }}
              />
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: PAGE_BG, color: MUTED }}>
                ESC
              </kbd>
            </div>

            <div className="max-h-[420px] overflow-y-auto">{renderGroups()}</div>

            <div className="flex items-center gap-4 px-4 py-2.5 text-[10px]" style={{ borderTop: `1px solid ${BORDER}`, color: MUTED }}>
              <span><kbd className="font-mono">↑↓</kbd> navigate</span>
              <span><kbd className="font-mono">↵</kbd> open</span>
              <span><kbd className="font-mono">esc</kbd> close</span>
              <span><kbd className="font-mono">⌘/</kbd> agent panel</span>
              <span className="ml-auto flex items-center gap-1">
                <Zap className="w-3 h-3" /> Powered by Lyzr AgenticOS
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CmdItem({
  item, active, onHover, onClick
}: {
  item: CommandItem;
  active: boolean;
  onHover: () => void;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      className="w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors text-left"
      style={{
        background: active ? PRIMARY : "transparent",
        color: active ? "#fff" : "#3a1f0e",
      }}
      onMouseEnter={onHover}
      onClick={onClick}
    >
      <Icon className="w-4 h-4 shrink-0" style={{ color: active ? "rgba(255,255,255,0.8)" : MUTED }} />
      <span className="flex-1 font-medium">{item.label}</span>
      {item.shortcut && (
        <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded"
          style={{ background: active ? "rgba(255,255,255,0.2)" : "hsl(30,15%,87%)", color: active ? "#fff" : MUTED }}>
          {item.shortcut}
        </kbd>
      )}
      {active && <ArrowRight className="w-3 h-3" style={{ color: "rgba(255,255,255,0.7)" }} />}
    </button>
  );
}

// Standalone chip shortcut indicator used in Sidebar
export function ChipHint() {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
      <ChevronRight size={10} />
      <kbd style={{ fontSize: 9, fontFamily: "monospace" }}>⌘/</kbd>
    </span>
  );
}
