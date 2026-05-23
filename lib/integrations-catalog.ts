// Marketing-focused integrations catalog. Composio integrations connect via
// OAuth2 through Composio's adapter; direct integrations connect via the
// provider's own OAuth/API key flow.

export type IntegrationProvider = "composio" | "direct";

export interface IntegrationDef {
  id: string;                  // slug, used as Mongo key
  name: string;
  category: string;
  description: string;
  provider: IntegrationProvider;
  authMethod: "oauth2" | "api-key";
  actions: string[];           // names of available actions
  logo?: string;               // optional emoji/letter fallback handled in UI
}

// ─── Composio integrations (OAuth2 via Composio) ──────────────────────────────
export const COMPOSIO_INTEGRATIONS: IntegrationDef[] = [
  {
    id: "gmail",
    name: "Gmail",
    category: "Communication",
    description: "Send marketing emails, search the inbox, get messages, reply to threads, create drafts, and manage labels.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Send Email", "Search Emails", "Get Email", "Reply To Email", "List Labels", "Create Draft"],
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    category: "Communication",
    description: "Schedule webinars, send meeting invites, find free slots, and coordinate marketing-event timelines.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["List Calendar Events", "Get Calendar Event", "Create Calendar Event", "Update Calendar Event", "Delete Calendar Event", "Find Free Slots", "Send Meeting Invite", "List Calendars"],
  },
  {
    id: "slack",
    name: "Slack",
    category: "Communication",
    description: "Post launch announcements, alert the marketing channel, search history, and create campaign channels.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Send Message", "Send DM", "Search Messages", "Create Channel", "Invite Users", "Upload File", "List Channels", "Get User"],
  },
  {
    id: "hubspot",
    name: "HubSpot",
    category: "CRM",
    description: "Sync leads, push MQLs, update deal stages, enrol contacts in workflows, and pull lifecycle data.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Get Contact", "Create Contact", "Update Contact", "Search Contacts", "List Deals", "Create Deal", "Update Deal", "Add To List", "Trigger Workflow", "Log Engagement"],
  },
  {
    id: "salesforce",
    name: "Salesforce",
    category: "CRM",
    description: "Pull lead/opportunity data, post MQLs, attach marketing campaign membership, and trigger flows.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Get Lead", "Create Lead", "Update Lead", "Convert Lead", "Get Opportunity", "Update Opportunity", "Add Campaign Member", "Run SOQL Query", "Create Task", "Update Task"],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    category: "Social",
    description: "Publish company posts, schedule content, search people for ABM, and pull post analytics.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Create Post", "Schedule Post", "Get Post Analytics", "Search People", "Search Companies", "Send Message", "List Connections"],
  },
  {
    id: "notion",
    name: "Notion",
    category: "Productivity",
    description: "Centralise briefs, drop campaign assets into docs, and read marketing wiki pages for grounding.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Create Page", "Update Page", "Get Page", "Search", "Query Database", "Append Block", "Create Database"],
  },
  {
    id: "asana",
    name: "Asana",
    category: "Project Management",
    description: "Spin up campaign tasks, sync content production checklists, and route approvals.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Create Task", "Update Task", "Get Task", "Search Tasks", "Create Project", "Add Comment", "Add Attachment"],
  },
  {
    id: "linear",
    name: "Linear",
    category: "Project Management",
    description: "Create marketing-ops tickets, link campaigns to engineering work, and watch shipping status.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Create Issue", "Update Issue", "Search Issues", "Add Comment", "List Projects", "List Cycles"],
  },
  {
    id: "google-drive",
    name: "Google Drive",
    category: "Files",
    description: "Drop creative assets, surface brand guidelines, and read briefs to ground content agents.",
    provider: "composio",
    authMethod: "oauth2",
    actions: ["Upload File", "Search Files", "Get File", "Download File", "Create Folder", "Share File", "List Folders"],
  },
];

// ─── Direct connect (mostly used by marketing) ────────────────────────────────
export const DIRECT_INTEGRATIONS: IntegrationDef[] = [
  {
    id: "mailchimp",
    name: "Mailchimp",
    category: "Email Marketing",
    description: "Sync audiences, create and send email campaigns, manage automation journeys, and pull engagement reports.",
    provider: "direct",
    authMethod: "api-key",
    actions: ["Create Campaign", "Send Campaign", "Add Subscriber", "Update Subscriber", "Create Audience", "Get Report", "Tag Member", "Create Automation"],
  },
  {
    id: "klaviyo",
    name: "Klaviyo",
    category: "Email Marketing",
    description: "Push profiles, trigger flows, create segments, and read campaign + flow performance.",
    provider: "direct",
    authMethod: "api-key",
    actions: ["Create Profile", "Update Profile", "Add To List", "Trigger Flow", "Create Segment", "Get Campaign Metrics", "Send Campaign"],
  },
  {
    id: "brevo",
    name: "Brevo",
    category: "Email Marketing",
    description: "Send transactional + marketing email, manage contact lists, and run SMS campaigns.",
    provider: "direct",
    authMethod: "api-key",
    actions: ["Send Transactional Email", "Create Campaign", "Add Contact", "Update Contact", "Create List", "Send SMS"],
  },
  {
    id: "segment",
    name: "Segment",
    category: "CDP & Analytics",
    description: "Track marketing events, identify users, and forward data to downstream destinations.",
    provider: "direct",
    authMethod: "api-key",
    actions: ["Track Event", "Identify User", "Group", "Page", "Screen", "Alias"],
  },
  {
    id: "ga4",
    name: "Google Analytics 4",
    category: "CDP & Analytics",
    description: "Query traffic, conversions, and attribution; pull KPIs for marketing dashboards.",
    provider: "direct",
    authMethod: "oauth2",
    actions: ["Run Report", "Get Realtime Data", "Get Conversions", "Get Audience", "List Properties"],
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    category: "CDP & Analytics",
    description: "Track product-led funnel events, read retention cohorts, and forward signals to lead scoring.",
    provider: "direct",
    authMethod: "api-key",
    actions: ["Track Event", "Set User Profile", "Query Funnel", "Query Retention", "Export Events"],
  },
  {
    id: "meta-ads",
    name: "Meta Ads",
    category: "Paid Media",
    description: "Manage Facebook + Instagram ad campaigns, ad sets, creatives, and pull spend / ROAS data.",
    provider: "direct",
    authMethod: "oauth2",
    actions: ["Create Campaign", "Update Campaign", "Pause Campaign", "Create Ad Set", "Create Ad", "Get Insights", "List Ad Accounts"],
  },
  {
    id: "google-ads",
    name: "Google Ads",
    category: "Paid Media",
    description: "Manage search and display campaigns, update keywords/bids, and read performance reports.",
    provider: "direct",
    authMethod: "oauth2",
    actions: ["Create Campaign", "Update Campaign", "Add Keyword", "Update Bid", "Pause Ad Group", "Get Performance Report"],
  },
  {
    id: "linkedin-ads",
    name: "LinkedIn Ads",
    category: "Paid Media",
    description: "Run ABM and sponsored content campaigns, manage audiences, and pull pipeline-influence data.",
    provider: "direct",
    authMethod: "oauth2",
    actions: ["Create Campaign", "Update Campaign", "Create Audience", "Update Creative", "Get Analytics"],
  },
  {
    id: "webflow",
    name: "Webflow",
    category: "Website & CMS",
    description: "Publish landing pages, push CMS content for blogs and case studies, and trigger site builds.",
    provider: "direct",
    authMethod: "api-key",
    actions: ["Create CMS Item", "Update CMS Item", "Publish Site", "List Collections", "Get Item"],
  },
  {
    id: "typeform",
    name: "Typeform",
    category: "Forms & Surveys",
    description: "Capture inbound leads, run NPS surveys, and pipe form responses into lead scoring.",
    provider: "direct",
    authMethod: "api-key",
    actions: ["List Responses", "Get Response", "Create Webhook", "List Forms"],
  },
  {
    id: "intercom",
    name: "Intercom",
    category: "Customer Messaging",
    description: "Send in-app messages, post lifecycle email, manage customer conversations, and tag users.",
    provider: "direct",
    authMethod: "oauth2",
    actions: ["Send Message", "Create Conversation", "Tag User", "Update Lead", "Create Note", "Search Contacts"],
  },
];

// Convenience: lookup by id
export const ALL_INTEGRATIONS: IntegrationDef[] = [...COMPOSIO_INTEGRATIONS, ...DIRECT_INTEGRATIONS];
export const findIntegration = (id: string) => ALL_INTEGRATIONS.find((i) => i.id === id);
