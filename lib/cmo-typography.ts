/**
 * Shared typography + spacing tokens for the CMO Office.
 * Use these everywhere so font sizes and weights stay consistent across pages.
 */

export const TYPO = {
  // Page hero
  pageTitle:    { fontSize: 26, fontWeight: 800, fontFamily: "Georgia, serif", letterSpacing: "-0.01em", lineHeight: 1.2 },
  pageSub:      { fontSize: 13, fontWeight: 400, color: "hsl(25,20%,50%)", lineHeight: 1.55, marginTop: 4 },

  // Section header (above a card / group)
  sectionTitle: { fontSize: 16, fontWeight: 700, fontFamily: "Georgia, serif", color: "#3a1f0e" },
  sectionSub:   { fontSize: 12.5, fontWeight: 400, color: "hsl(25,20%,50%)", lineHeight: 1.55, marginTop: 2 },

  // Card / panel header
  cardTitle:    { fontSize: 14, fontWeight: 700, color: "#3a1f0e", lineHeight: 1.35 },
  cardSub:      { fontSize: 11.5, fontWeight: 500, color: "hsl(25,20%,50%)", lineHeight: 1.5 },

  // Numbers and KPIs
  kpiNumber:    { fontSize: 24, fontWeight: 800, color: "#3a1f0e", lineHeight: 1, fontFamily: "Georgia, serif" },
  kpiLabel:     { fontSize: 11, fontWeight: 600, color: "hsl(25,20%,50%)", textTransform: "uppercase" as const, letterSpacing: "0.06em" },

  // Body / paragraph
  body:         { fontSize: 13, fontWeight: 400, color: "#3a1f0e", lineHeight: 1.6 },
  bodyMuted:    { fontSize: 13, fontWeight: 400, color: "hsl(25,20%,50%)", lineHeight: 1.6 },

  // Caption / small print
  caption:      { fontSize: 11.5, fontWeight: 500, color: "hsl(25,20%,50%)", lineHeight: 1.5 },
  microLabel:   { fontSize: 10, fontWeight: 700, color: "hsl(25,20%,50%)", textTransform: "uppercase" as const, letterSpacing: "0.08em" },

  // Pills / badges
  pill:         { fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 99 },

  // Tabs
  tabActive:    { fontSize: 13, fontWeight: 700 },
  tabIdle:      { fontSize: 13, fontWeight: 500 },
} as const;

export const PALETTE = {
  PRIMARY:   "hsl(25,62%,25%)",
  MUTED:     "hsl(25,20%,50%)",
  CARD:      "hsl(36,30%,97%)",
  BORDER:    "hsl(30,15%,87%)",
  PAGE_BG:   "hsl(36,33%,94%)",
  DARK_TEXT: "#3a1f0e",
  GREEN:     "hsl(142,55%,35%)",
  RED:       "#dc2626",
  AMBER:     "#d97706",
  BLUE:      "#2563eb",
  PURPLE:    "#7c3aed",
} as const;
