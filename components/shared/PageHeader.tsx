"use client";

import { motion } from "framer-motion";
import type { DemoChipConfig } from "@/lib/demo-chips";
import { runStubWorkflow } from "@/lib/demo-runner";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const DARK_TEXT = "#3a1f0e";

interface PrimaryCta {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
}

interface PageHeaderProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  chips?: DemoChipConfig[];
  primaryCta?: PrimaryCta;
}

function DemoChip({ chip }: { chip: DemoChipConfig }) {
  const handleClick = () => {
    if (chip.onClick) {
      chip.onClick();
    } else {
      void runStubWorkflow(chip.workflowName, chip.steps);
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      onClick={handleClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 12px",
        borderRadius: 999,
        background: CARD,
        border: `1px solid ${BORDER}`,
        cursor: "pointer",
        fontSize: 12,
        fontWeight: 600,
        color: DARK_TEXT,
        whiteSpace: "nowrap",
        lineHeight: 1,
        transition: "border-color 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = PRIMARY;
        (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 2px ${PRIMARY}22`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = BORDER;
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
    >
      <span
        style={{
          width: 6, height: 6, borderRadius: "50%",
          background: PRIMARY, flexShrink: 0,
        }}
      />
      {chip.label}
    </motion.button>
  );
}

export function PageHeader({ icon, title, description, chips, primaryCta }: PageHeaderProps) {
  return (
    <div style={{ marginBottom: 24 }}>
      {/* Title + CTA row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          {icon && (
            <div style={{ color: PRIMARY, flexShrink: 0 }}>{icon}</div>
          )}
          <h1
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: DARK_TEXT,
              fontFamily: "'Playfair Display', Georgia, serif",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            {title}
          </h1>
        </div>

        {primaryCta && (
          <button
            onClick={primaryCta.onClick}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "9px 18px", borderRadius: 10,
              background: PRIMARY, color: "#fff",
              border: "none", cursor: "pointer",
              fontSize: 13, fontWeight: 700, flexShrink: 0,
              boxShadow: `0 4px 14px ${PRIMARY}44`,
            }}
          >
            {primaryCta.icon}
            {primaryCta.label}
          </button>
        )}
      </div>

      {/* Description */}
      <p style={{ fontSize: 13.5, color: MUTED, lineHeight: 1.5, marginBottom: chips?.length ? 12 : 0 }}>
        {description}
      </p>

      {/* Demo chips */}
      {chips && chips.length > 0 && (
        <div
          style={{
            display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 10, fontWeight: 700, color: MUTED,
              textTransform: "uppercase", letterSpacing: "0.06em",
              flexShrink: 0,
            }}
          >
            Try:
          </span>
          {chips.map((chip) => (
            <DemoChip key={chip.label} chip={chip} />
          ))}
        </div>
      )}
    </div>
  );
}
