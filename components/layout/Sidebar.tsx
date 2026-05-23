"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useViewStore } from "@/lib/view-store";
import {
  LayoutDashboard, PenTool, Rocket, Search,
  Brain, Megaphone, Workflow, Command, CircleDot,
  BookOpen, BarChart2, Bot, Database, Zap, Link2, ClipboardList,
  FileText, TrendingUp, BarChart3,
} from "lucide-react";

const PLATFORM_ITEMS = [
  { label: "LLM Wiki",            href: "/llm-wiki",             icon: BookOpen     },
  { label: "Skills Library",      href: "/skills-library",       icon: Zap          },
  { label: "Agent Runs",          href: "/agent-runs",           icon: Bot          },
  { label: "Agent Metrics",       href: "/agent-metrics",        icon: BarChart2    },
  { label: "Knowledge Base",      href: "/knowledge-base",       icon: Database     },
  { label: "Integrations",        href: "/integrations",         icon: Link2        },
  { label: "Audit Logs",          href: "/audit-logs",           icon: ClipboardList },
  { label: "Report Builder",      href: "/report-builder",       icon: FileText     },
  { label: "Forecast Agent",      href: "/forecast",             icon: TrendingUp   },
  { label: "Content Performance", href: "/content-performance",  icon: BarChart3    },
];

const NAV_ITEMS = [
  { label: "Command Centre",         href: "/command-centre",          icon: LayoutDashboard },
  { label: "Canvas",                 href: "/canvas",                  icon: PenTool         },
  { label: "Campaigns",              href: "/campaigns",               icon: Rocket          },
  { label: "SEO",                    href: "/seo",                     icon: Search          },
  { label: "Competitor Intel",       href: "/competitor-intelligence", icon: Brain           },
  { label: "Brand & Reputation",     href: "/brand-reputation",        icon: Megaphone       },
  { label: "Workflows",              href: "/workflows",               icon: Workflow        },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sampleData, toggleSampleData } = useViewStore();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 flex flex-col z-40"
      style={{
        background: "#f8f2e9e6",
        backdropFilter: "blur(30px) saturate(200%)",
        WebkitBackdropFilter: "blur(30px) saturate(200%)",
        borderRight: "1px solid #673f1b1a",
        boxShadow: "4px 0 30px #673f1b08",
      }}
    >
      {/* Logo / brand */}
      <div className="h-16 flex items-center px-5 gap-3" style={{ borderBottom: "1px solid #673f1b1a" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/lyzr-logo.png"
          alt="Lyzr"
          style={{ width: 63, height: 25, objectFit: "contain", background: "transparent", mixBlendMode: "multiply" }}
        />
        <div>
          <p className="font-serif font-bold text-sm text-foreground tracking-tight leading-tight">
            Skott
          </p>
          <p className="text-[9px] font-semibold font-sans tracking-widest uppercase text-accent mt-0.5">
            Marketing OS
          </p>
        </div>
      </div>

      {/* CMD+K search trigger */}
      <div className="px-3 pt-3 pb-1">
        <button
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all bg-card hover:bg-muted text-muted-foreground"
          style={{ border: "1px solid rgba(113,81,79,0.1)" }}
          onClick={() => document.dispatchEvent(new CustomEvent("open-cmd-palette"))}
        >
          <Command className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1 text-left">Search or run action…</span>
          <kbd className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-muted">⌘K</kbd>
        </button>
      </div>

      {/* 7-tab nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-3 space-y-0.5">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(item.href)} />
        ))}

        {/* Platform tools sub-section */}
        <div className="pt-3 pb-1">
          <p
            className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: "hsl(25,20%,60%)" }}
          >
            Platform
          </p>
          {PLATFORM_ITEMS.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item.href)} />
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-3" style={{ borderTop: "1px solid #673f1b1a" }}>
        <button
          onClick={toggleSampleData}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg mb-2 transition-all text-left"
          style={{ background: "rgba(255,255,255,0.4)", border: "1px solid #673f1b15" }}
        >
          <div
            className="w-8 h-4 rounded-full relative transition-all"
            style={{ background: sampleData ? "hsl(25,62%,25%)" : "#d1c7bc" }}
          >
            <div
              className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200"
              style={{ left: sampleData ? "17px" : "2px" }}
            />
          </div>
          <span className="text-[10px] font-medium" style={{ color: "hsl(25,20%,50%)" }}>
            Sample Data
          </span>
          {sampleData && (
            <span
              className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded"
              style={{ background: "hsl(25,62%,25%)", color: "#fff" }}
            >
              DEMO
            </span>
          )}
        </button>
        <div
          className="flex items-center gap-3 px-2 py-2 rounded-xl"
          style={{ background: "#f8f2e999", border: "1px solid #673f1b1a" }}
        >
          <CircleDot className="w-4 h-4 animate-pulse" style={{ color: "hsl(142,55%,35%)" }} />
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-xs font-medium text-foreground truncate">Agent Active</span>
            <span className="text-[10px] text-muted-foreground">Powered by Lyzr AgenticOS</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NavLink({
  item,
  active,
}: {
  item: { label: string; href: string; icon: React.ElementType };
  active: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "group flex items-center gap-3 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-200",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
      style={active ? { background: "#E3D0C2", color: "#4A2F2D" } : undefined}
    >
      <Icon
        className="w-4 h-4 shrink-0 transition-colors duration-200"
        style={{ color: active ? "#71514F" : undefined }}
      />
      {item.label}
    </Link>
  );
}
