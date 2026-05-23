/**
 * Per-route suggested questions for the CMO Office Agent dock.
 * The dock reads the current pathname and surfaces the matching set.
 */

export interface PageSuggestion {
  feature: string;
  questions: string[];
}

// Ordered most-specific → most-generic. First match wins.
const ROUTE_MAP: Array<{ test: (p: string) => boolean; cfg: PageSuggestion }> = [
  { test: (p) => p.startsWith("/seo"), cfg: {
    feature: "SEO · AEO · GEO",
    questions: [
      "How does the AI Visibility Scanner work end-to-end?",
      "What signals does the AEO Analyzer agent grade pages on?",
      "What keyword types should I target for AEO?",
      "Which Lyzr page kinds have the lowest schema coverage today?",
    ],
  }},
  { test: (p) => p.startsWith("/digital/website-ops"), cfg: {
    feature: "Website Operations",
    questions: [
      "How is the AI Content Builder grounded in the Lyzr KB?",
      "What sections does the landing-page agent always render?",
      "Show the playbook structure the agent generates.",
      "How do I run a Health Scan and Opportunities together?",
    ],
  }},
  { test: (p) => p.startsWith("/campaigns") || p.startsWith("/campaign-planning"), cfg: {
    feature: "Campaigns",
    questions: [
      "What does the campaign-content agent produce?",
      "How does Strategy AI plan a campaign?",
      "Which campaigns are scheduled for next week?",
      "Show last 30 days' campaign ROI by channel.",
    ],
  }},
  { test: (p) => p.startsWith("/lead-ops"), cfg: {
    feature: "Lead Ops",
    questions: [
      "How does the 5-step nurture workflow work?",
      "What's our current MQL → SQL conversion rate?",
      "Explain the lead scoring model.",
      "Which leads should I prioritize this week?",
    ],
  }},
  { test: (p) => p.startsWith("/events"), cfg: {
    feature: "Events",
    questions: [
      "What does the event-content agent generate?",
      "Show the event workflow steps.",
      "Which events drove the most pipeline last quarter?",
      "How do I publish event landing pages?",
    ],
  }},
  { test: (p) => p.startsWith("/social"), cfg: {
    feature: "Social Studio",
    questions: [
      "How does the per-platform social agent adapt tone?",
      "Show the LinkedIn vs X format rules.",
      "Which posts performed best last week?",
      "What's our current LinkedIn ABM ROI?",
    ],
  }},
  { test: (p) => p.startsWith("/creative-hub"), cfg: {
    feature: "Ad Creative Studio",
    questions: [
      "What ad formats does the Creative Studio support?",
      "Show our brand voice rules for ad copy.",
      "Which creatives are pending approval?",
    ],
  }},
  { test: (p) => p.startsWith("/email-crm"), cfg: {
    feature: "Email & CRM Hub",
    questions: [
      "How does the email-studio agent build a sequence?",
      "Show our current email nurture conversion rate.",
      "Which email campaigns need follow-up?",
    ],
  }},
  { test: (p) => p.startsWith("/content-studio") || p.startsWith("/content-ops"), cfg: {
    feature: "Content Studio",
    questions: [
      "What content types can the studio generate?",
      "What's our current content production cadence?",
      "Which blog posts drive the most pipeline?",
    ],
  }},
  { test: (p) => p.startsWith("/intelligence"), cfg: {
    feature: "Competitive Intelligence",
    questions: [
      "How does the competitor counter-post agent work?",
      "Who are our top 3 competitors and their last move?",
      "Show our SWOT vs the agentic-AI category.",
    ],
  }},
  { test: (p) => p.startsWith("/analytics"), cfg: {
    feature: "Analytics",
    questions: [
      "What was our revenue last 30 days vs prior month?",
      "Break down pipeline by channel.",
      "Forecast revenue for next quarter.",
      "What's our LTV:CAC ratio?",
    ],
  }},
  { test: (p) => p.startsWith("/decision-inbox"), cfg: {
    feature: "Decision Inbox",
    questions: [
      "What's in the inbox right now?",
      "How many items are awaiting CMO approval?",
      "Which categories generate the most decisions?",
    ],
  }},
  { test: (p) => p.startsWith("/build/integrations"), cfg: {
    feature: "Integrations",
    questions: [
      "Which integrations are connected?",
      "What can the HubSpot integration do once connected?",
      "How does the Composio OAuth flow work?",
    ],
  }},
  { test: (p) => p.startsWith("/build/skills"), cfg: {
    feature: "Skills Manager",
    questions: [
      "How many skills are active across the product?",
      "Which skill grades pages for AEO?",
      "List all knowledge bases agents use.",
    ],
  }},
  { test: (p) => p.startsWith("/build/knowledge-base"), cfg: {
    feature: "Knowledge Base",
    questions: [
      "What KB files are loaded today?",
      "Which agents read the brand voice files?",
      "How do I add a new KB category?",
    ],
  }},
  { test: (p) => p.startsWith("/command-centre"), cfg: {
    feature: "Command Centre",
    questions: [
      "Summarize this week's marketing performance.",
      "What are the top 3 issues I should act on?",
      "Show our forecast vs target.",
    ],
  }},
];

const DEFAULT: PageSuggestion = {
  feature: "CMO Office",
  questions: [
    "Walk me through the full CMO Office product.",
    "List every agent we've shipped and what it does.",
    "Which knowledge bases ground our agents?",
    "Summarize current marketing performance.",
  ],
};

export function getSuggestionsForPath(pathname: string): PageSuggestion {
  for (const route of ROUTE_MAP) if (route.test(pathname)) return route.cfg;
  return DEFAULT;
}
