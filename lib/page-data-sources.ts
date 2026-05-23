/**
 * Per-route "Data Sources" mapping for the CMO Office.
 * Each CMO page shows a small chip strip in the TopBar declaring which
 * upstream systems feed the data displayed on that page.
 *
 * Catalog entries use Clearbit's logo API (`logo.clearbit.com/<domain>`).
 * If a domain doesn't return a logo, the chip falls back to a brown dot.
 */

export interface DataSource {
  id: string;
  name: string;
  domain: string;   // used for Clearbit logo
}

export const SOURCE_CATALOG: Record<string, DataSource> = {
  hubspot:        { id: "hubspot",        name: "HubSpot",        domain: "hubspot.com" },
  salesforce:     { id: "salesforce",     name: "Salesforce",     domain: "salesforce.com" },
  ga4:            { id: "ga4",            name: "GA4",            domain: "analytics.google.com" },
  mixpanel:       { id: "mixpanel",       name: "Mixpanel",       domain: "mixpanel.com" },
  segment:        { id: "segment",        name: "Segment",        domain: "segment.com" },
  snowflake:      { id: "snowflake",      name: "Snowflake",      domain: "snowflake.com" },
  mailchimp:      { id: "mailchimp",      name: "Mailchimp",      domain: "mailchimp.com" },
  klaviyo:        { id: "klaviyo",        name: "Klaviyo",        domain: "klaviyo.com" },
  marketo:        { id: "marketo",        name: "Marketo",        domain: "marketo.com" },
  linkedin_ads:   { id: "linkedin_ads",   name: "LinkedIn Ads",   domain: "linkedin.com" },
  meta_ads:       { id: "meta_ads",       name: "Meta Ads",       domain: "facebook.com" },
  google_ads:     { id: "google_ads",     name: "Google Ads",     domain: "ads.google.com" },
  slack:          { id: "slack",          name: "Slack",          domain: "slack.com" },
  gong:           { id: "gong",           name: "Gong",           domain: "gong.io" },
  outreach:       { id: "outreach",       name: "Outreach",       domain: "outreach.io" },
  six_sense:      { id: "six_sense",      name: "6sense",         domain: "6sense.com" },
  demandbase:     { id: "demandbase",     name: "Demandbase",     domain: "demandbase.com" },
  apollo:         { id: "apollo",         name: "Apollo",         domain: "apollo.io" },
  zoominfo:       { id: "zoominfo",       name: "ZoomInfo",       domain: "zoominfo.com" },
  stripe:         { id: "stripe",         name: "Stripe",         domain: "stripe.com" },
  notion:         { id: "notion",         name: "Notion",         domain: "notion.so" },
  confluence:     { id: "confluence",     name: "Confluence",     domain: "atlassian.com" },
  google_drive:   { id: "google_drive",   name: "Google Drive",   domain: "drive.google.com" },
  asana:          { id: "asana",          name: "Asana",          domain: "asana.com" },
  linear:         { id: "linear",         name: "Linear",         domain: "linear.app" },
  g2:             { id: "g2",             name: "G2",             domain: "g2.com" },
  capterra:       { id: "capterra",       name: "Capterra",       domain: "capterra.com" },
  trustpilot:     { id: "trustpilot",     name: "Trustpilot",     domain: "trustpilot.com" },
  crayon:         { id: "crayon",         name: "Crayon",         domain: "crayon.co" },
  klue:           { id: "klue",           name: "Klue",           domain: "klue.com" },
  gartner:        { id: "gartner",        name: "Gartner",        domain: "gartner.com" },
  forrester:      { id: "forrester",      name: "Forrester",      domain: "forrester.com" },
  cision:         { id: "cision",         name: "Cision",         domain: "cision.com" },
  meltwater:      { id: "meltwater",      name: "Meltwater",      domain: "meltwater.com" },
  brand24:        { id: "brand24",        name: "Brand24",        domain: "brand24.com" },
  sprout:         { id: "sprout",         name: "Sprout Social",  domain: "sproutsocial.com" },
  datadog:        { id: "datadog",        name: "Datadog",        domain: "datadoghq.com" },
  posthog:        { id: "posthog",        name: "PostHog",        domain: "posthog.com" },
  drata:          { id: "drata",          name: "Drata",          domain: "drata.com" },
  vanta:          { id: "vanta",          name: "Vanta",          domain: "vanta.com" },
  workday:        { id: "workday",        name: "Workday",        domain: "workday.com" },
  lattice:        { id: "lattice",        name: "Lattice",        domain: "lattice.com" },
  anthropic:      { id: "anthropic",      name: "Anthropic",      domain: "anthropic.com" },
  composio:       { id: "composio",       name: "Composio",       domain: "composio.dev" },
  mongo:          { id: "mongo",          name: "MongoDB",        domain: "mongodb.com" },
  wordpress:      { id: "wordpress",      name: "WordPress",      domain: "wordpress.com" },
  bill:           { id: "bill",           name: "Bill.com",       domain: "bill.com" },
  pigment:        { id: "pigment",        name: "Pigment",        domain: "pigment.com" },
  intercom:       { id: "intercom",       name: "Intercom",       domain: "intercom.com" },
  webflow:        { id: "webflow",        name: "Webflow",        domain: "webflow.com" },
};

// ─── Route → sources ──────────────────────────────────────────────────────────
// Ordered most-specific first. Returns null if no mapping (chip strip hidden).
const ROUTE_MAP: Array<{ test: (p: string) => boolean; sources: string[] }> = [
  { test: (p) => p === "/",                                sources: ["hubspot", "salesforce", "ga4", "stripe"] },
  { test: (p) => p.startsWith("/command-centre"),          sources: ["hubspot", "salesforce", "ga4", "stripe", "slack"] },
  { test: (p) => p.startsWith("/team"),                    sources: ["workday", "lattice", "notion"] },
  { test: (p) => p.startsWith("/llm-wiki"),                sources: ["notion", "confluence", "google_drive"] },
  { test: (p) => p.startsWith("/decision-inbox"),          sources: ["mongo", "slack", "salesforce", "hubspot"] },
  { test: (p) => p.startsWith("/compliance"),              sources: ["drata", "vanta", "anthropic"] },

  { test: (p) => p.startsWith("/campaign-planning"),       sources: ["hubspot", "salesforce", "asana", "linear"] },
  { test: (p) => p.startsWith("/marketing-performance"),   sources: ["hubspot", "salesforce", "linkedin_ads", "meta_ads", "google_ads", "ga4"] },
  { test: (p) => p.startsWith("/brand-reputation"),        sources: ["cision", "meltwater", "g2", "capterra", "brand24", "sprout"] },
  { test: (p) => p.startsWith("/budget-spend"),            sources: ["stripe", "bill", "pigment", "salesforce"] },
  { test: (p) => p.startsWith("/content-ops"),             sources: ["notion", "asana", "wordpress", "google_drive"] },
  { test: (p) => p.startsWith("/analytics"),               sources: ["ga4", "mixpanel", "segment", "snowflake", "salesforce", "hubspot"] },

  { test: (p) => p.startsWith("/growth/abm"),              sources: ["six_sense", "demandbase", "linkedin_ads", "salesforce", "apollo", "zoominfo"] },
  { test: (p) => p.startsWith("/revenue-influence"),       sources: ["hubspot", "salesforce", "gong", "outreach", "g2", "capterra"] },
  { test: (p) => p.startsWith("/market-intelligence"),     sources: ["crayon", "klue", "gartner", "forrester", "g2", "cision", "brand24"] },

  { test: (p) => p.startsWith("/build/agent-studio"),      sources: ["anthropic", "composio"] },
  { test: (p) => p.startsWith("/build/skills"),            sources: ["anthropic", "composio", "mongo"] },
  { test: (p) => p.startsWith("/build/knowledge-base"),    sources: ["google_drive", "notion", "confluence"] },
  { test: (p) => p.startsWith("/build/integrations"),      sources: ["composio"] },

  { test: (p) => p.startsWith("/observe/agent-metrics"),   sources: ["datadog", "posthog"] },
  { test: (p) => p.startsWith("/observe/agent-runs"),      sources: ["datadog"] },
  { test: (p) => p.startsWith("/observe/audit-trail"),     sources: ["datadog"] },
];

export function getDataSourcesForPath(pathname: string): DataSource[] {
  for (const route of ROUTE_MAP) {
    if (route.test(pathname)) {
      return route.sources
        .map((id) => SOURCE_CATALOG[id])
        .filter((s): s is DataSource => Boolean(s));
    }
  }
  return [];
}
