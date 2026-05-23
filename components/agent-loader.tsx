"use client";

import { useEffect, useRef, useState } from "react";

interface AgentLoaderProps {
  steps: string[];
  /** ms per step advance — default 1400 */
  interval?: number;
  title?: string;
  icon?: React.ReactNode;
}

/**
 * iOS-style picker loading animation.
 * Shows 3 lines at a time; center line is full brightness, top/bottom are faded.
 * Steps advance upward in a continuous loop until the parent unmounts/hides.
 */
export function AgentLoader({ steps, interval = 1400, title, icon }: AgentLoaderProps) {
  const [offset, setOffset] = useState(0); // which step is in the center slot
  const [animating, setAnimating] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timer.current = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setOffset(prev => (prev + 1) % steps.length);
        setAnimating(false);
      }, 280);
    }, interval);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [steps.length, interval]);

  // The three visible indices: prev, center, next
  const prev   = (offset - 1 + steps.length) % steps.length;
  const center = offset;
  const next   = (offset + 1) % steps.length;

  const PRIMARY   = "hsl(25,62%,25%)";
  const DARK_TEXT = "#3a1f0e";
  const MUTED     = "hsl(25,20%,50%)";
  const CARD      = "hsl(36,30%,97%)";
  const BORDER    = "hsl(30,15%,87%)";

  const ROW_H = 40; // px per row

  return (
    <div style={{
      padding: "32px 24px",
      background: CARD,
      borderRadius: 14,
      border: `1px solid ${BORDER}`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 20,
    }}>
      {/* Icon + title */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {icon && (
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            background: `${PRIMARY}12`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {icon}
          </div>
        )}
        {title && (
          <p style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, margin: 0, textAlign: "center" }}>
            {title}
          </p>
        )}
      </div>

      {/* Picker drum */}
      <div style={{
        width: "100%",
        maxWidth: 400,
        position: "relative",
        height: ROW_H * 3,
        overflow: "hidden",
      }}>
        {/* Highlight band behind center row */}
        <div style={{
          position: "absolute",
          top: ROW_H,
          left: 0,
          right: 0,
          height: ROW_H,
          background: `${PRIMARY}0e`,
          borderRadius: 8,
          borderTop: `1px solid ${PRIMARY}22`,
          borderBottom: `1px solid ${PRIMARY}22`,
          pointerEvents: "none",
        }} />

        {/* The three rows, sliding up on tick */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          transform: animating ? `translateY(-${ROW_H}px)` : "translateY(0)",
          transition: animating ? "transform 0.28s cubic-bezier(0.33,1,0.68,1)" : "none",
        }}>
          {[prev, center, next].map((idx, slot) => {
            const isCenter = slot === 1;
            return (
              <div
                key={`${idx}-${slot}`}
                style={{
                  height: ROW_H,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  padding: "0 16px",
                  opacity: isCenter ? 1 : 0.28,
                  transition: "opacity 0.28s",
                }}
              >
                {/* Step number pill */}
                <span style={{
                  flexShrink: 0,
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: isCenter ? PRIMARY : `${PRIMARY}20`,
                  color: isCenter ? "#fff" : MUTED,
                  fontSize: 10,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.28s, color 0.28s",
                }}>
                  {idx + 1}
                </span>

                {/* Step text */}
                <span style={{
                  fontSize: isCenter ? 13 : 12,
                  fontWeight: isCenter ? 600 : 400,
                  color: isCenter ? DARK_TEXT : MUTED,
                  lineHeight: 1.4,
                  transition: "font-size 0.28s, color 0.28s",
                  textAlign: "center",
                }}>
                  {steps[idx]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Top fade */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          height: ROW_H * 0.9,
          background: `linear-gradient(to bottom, ${CARD}, transparent)`,
          pointerEvents: "none",
        }} />
        {/* Bottom fade */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          height: ROW_H * 0.9,
          background: `linear-gradient(to top, ${CARD}, transparent)`,
          pointerEvents: "none",
        }} />
      </div>

      {/* Subtle progress dots */}
      <div style={{ display: "flex", gap: 6 }}>
        {steps.map((_, i) => (
          <div key={i} style={{
            width: i === center ? 18 : 6,
            height: 6,
            borderRadius: 3,
            background: i === center ? PRIMARY : `${PRIMARY}30`,
            transition: "width 0.3s, background 0.3s",
          }} />
        ))}
      </div>
    </div>
  );
}
