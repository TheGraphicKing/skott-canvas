export type AssetCategory =
  | "blog-longform"
  | "landing-web"
  | "social"
  | "email"
  | "playbooks"
  | "sales-enablement"
  | "ads"
  | "video-audio"
  | "internal-strategic"
  | "images";

export interface AssetDefinition {
  assetId: string;
  categoryId: AssetCategory;
  displayName: string;
  shortDescription: string;    // one line, ≤60 chars
  iconName: string;            // lucide-react icon name
  genTimeSec: number;          // estimated generation time in seconds
  monthlyUsage: number;        // workspace usage count this month (social proof)
}

export interface AssetCategoryDefinition {
  id: AssetCategory;
  label: string;               // display label
  primaryFilter: string;       // maps to filter chip label
}

export const ASSET_CATEGORIES: AssetCategoryDefinition[] = [
  { id: "blog-longform",        label: "Blog & Long-Form",       primaryFilter: "Blog" },
  { id: "landing-web",          label: "Landing & Web",          primaryFilter: "Web" },
  { id: "social",               label: "Social",                 primaryFilter: "Social" },
  { id: "email",                label: "Email",                  primaryFilter: "Email" },
  { id: "playbooks",            label: "Playbooks",              primaryFilter: "Playbook" },
  { id: "sales-enablement",     label: "Sales Enablement",       primaryFilter: "Sales" },
  { id: "ads",                  label: "Ads",                    primaryFilter: "Ads" },
  { id: "video-audio",          label: "Video & Audio",          primaryFilter: "Video" },
  { id: "internal-strategic",   label: "Internal & Strategic",   primaryFilter: "Internal" },
  { id: "images",               label: "Images",                 primaryFilter: "Image" },
];

export const ASSET_REGISTRY: AssetDefinition[] = [
  // ── Blog & Long-Form ──────────────────────────────────────────────────────
  {
    assetId: "blog-post",
    categoryId: "blog-longform",
    displayName: "Blog Post",
    shortDescription: "SEO-optimised thought leadership article",
    iconName: "FileText",
    genTimeSec: 135,
    monthlyUsage: 22,
  },
  {
    assetId: "thought-leadership-article",
    categoryId: "blog-longform",
    displayName: "Thought Leadership Article",
    shortDescription: "Executive POV on industry trends",
    iconName: "Lightbulb",
    genTimeSec: 150,
    monthlyUsage: 15,
  },
  {
    assetId: "listicle",
    categoryId: "blog-longform",
    displayName: "Listicle",
    shortDescription: "Data-backed list format for engagement",
    iconName: "List",
    genTimeSec: 90,
    monthlyUsage: 17,
  },
  {
    assetId: "how-to-guide",
    categoryId: "blog-longform",
    displayName: "How-to Guide",
    shortDescription: "Step-by-step instructional content",
    iconName: "BookOpen",
    genTimeSec: 120,
    monthlyUsage: 19,
  },
  {
    assetId: "comparison-page",
    categoryId: "blog-longform",
    displayName: "Comparison Page",
    shortDescription: "Head-to-head competitive comparison",
    iconName: "GitCompare",
    genTimeSec: 120,
    monthlyUsage: 13,
  },
  {
    assetId: "pillar-page",
    categoryId: "blog-longform",
    displayName: "Pillar Page",
    shortDescription: "Comprehensive topic authority hub",
    iconName: "Layers",
    genTimeSec: 180,
    monthlyUsage: 8,
  },
  {
    assetId: "case-study",
    categoryId: "blog-longform",
    displayName: "Case Study",
    shortDescription: "Customer win story with ROI proof",
    iconName: "Trophy",
    genTimeSec: 150,
    monthlyUsage: 16,
  },
  {
    assetId: "whitepaper-chapter",
    categoryId: "blog-longform",
    displayName: "Whitepaper Chapter",
    shortDescription: "In-depth research document section",
    iconName: "BookMarked",
    genTimeSec: 165,
    monthlyUsage: 9,
  },

  // ── Landing & Web ─────────────────────────────────────────────────────────
  {
    assetId: "landing-lead-capture",
    categoryId: "landing-web",
    displayName: "Landing Page (Lead Capture)",
    shortDescription: "Gated offer with form conversion",
    iconName: "MousePointerClick",
    genTimeSec: 120,
    monthlyUsage: 20,
  },
  {
    assetId: "landing-demo-signup",
    categoryId: "landing-web",
    displayName: "Landing Page (Demo Signup)",
    shortDescription: "Product demo booking page",
    iconName: "CalendarCheck",
    genTimeSec: 105,
    monthlyUsage: 24,
  },
  {
    assetId: "landing-product-launch",
    categoryId: "landing-web",
    displayName: "Landing Page (Product Launch)",
    shortDescription: "Launch announcement with sections",
    iconName: "Rocket",
    genTimeSec: 135,
    monthlyUsage: 11,
  },
  {
    assetId: "pricing-page",
    categoryId: "landing-web",
    displayName: "Pricing Page",
    shortDescription: "Tier comparison with CTAs",
    iconName: "CircleDollarSign",
    genTimeSec: 90,
    monthlyUsage: 14,
  },
  {
    assetId: "about-page",
    categoryId: "landing-web",
    displayName: "About Page",
    shortDescription: "Company narrative and mission",
    iconName: "Building2",
    genTimeSec: 90,
    monthlyUsage: 7,
  },
  {
    assetId: "faq-page",
    categoryId: "landing-web",
    displayName: "FAQ Page",
    shortDescription: "Common questions and answers",
    iconName: "HelpCircle",
    genTimeSec: 75,
    monthlyUsage: 10,
  },
  {
    assetId: "glossary-entry",
    categoryId: "landing-web",
    displayName: "Glossary Entry",
    shortDescription: "Definition page for SEO",
    iconName: "BookA",
    genTimeSec: 60,
    monthlyUsage: 6,
  },

  // ── Social ────────────────────────────────────────────────────────────────
  {
    assetId: "linkedin-single-post",
    categoryId: "social",
    displayName: "LinkedIn Single Post",
    shortDescription: "Thought leadership for your feed",
    iconName: "Linkedin",
    genTimeSec: 45,
    monthlyUsage: 28,
  },
  {
    assetId: "linkedin-carousel",
    categoryId: "social",
    displayName: "LinkedIn Carousel",
    shortDescription: "Multi-slide swipeable carousel",
    iconName: "GalleryHorizontal",
    genTimeSec: 90,
    monthlyUsage: 18,
  },
  {
    assetId: "linkedin-article",
    categoryId: "social",
    displayName: "LinkedIn Article",
    shortDescription: "Long-form platform article",
    iconName: "ScrollText",
    genTimeSec: 120,
    monthlyUsage: 10,
  },
  {
    assetId: "linkedin-newsletter",
    categoryId: "social",
    displayName: "LinkedIn Newsletter",
    shortDescription: "Subscriber newsletter edition",
    iconName: "Mail",
    genTimeSec: 120,
    monthlyUsage: 8,
  },
  {
    assetId: "x-thread",
    categoryId: "social",
    displayName: "X/Twitter Thread",
    shortDescription: "Multi-tweet engagement thread",
    iconName: "MessageSquare",
    genTimeSec: 60,
    monthlyUsage: 16,
  },
  {
    assetId: "x-single-post",
    categoryId: "social",
    displayName: "X Single Post",
    shortDescription: "Single tweet with hook",
    iconName: "MessageCircle",
    genTimeSec: 45,
    monthlyUsage: 21,
  },
  {
    assetId: "instagram-post",
    categoryId: "social",
    displayName: "Instagram Post",
    shortDescription: "Caption + hashtag package",
    iconName: "Instagram",
    genTimeSec: 45,
    monthlyUsage: 14,
  },
  {
    assetId: "instagram-carousel",
    categoryId: "social",
    displayName: "Instagram Carousel",
    shortDescription: "Visual story carousel",
    iconName: "Images",
    genTimeSec: 75,
    monthlyUsage: 12,
  },
  {
    assetId: "facebook-post",
    categoryId: "social",
    displayName: "Facebook Post",
    shortDescription: "Community-facing update",
    iconName: "Facebook",
    genTimeSec: 45,
    monthlyUsage: 9,
  },
  {
    assetId: "youtube-description",
    categoryId: "social",
    displayName: "YouTube Description",
    shortDescription: "Video SEO description",
    iconName: "Youtube",
    genTimeSec: 45,
    monthlyUsage: 11,
  },
  {
    assetId: "tiktok-script",
    categoryId: "social",
    displayName: "TikTok Script",
    shortDescription: "Short-form video script",
    iconName: "Video",
    genTimeSec: 60,
    monthlyUsage: 7,
  },

  // ── Email ─────────────────────────────────────────────────────────────────
  {
    assetId: "oneoff-email",
    categoryId: "email",
    displayName: "One-off Email",
    shortDescription: "Single standalone email",
    iconName: "Mail",
    genTimeSec: 60,
    monthlyUsage: 25,
  },
  {
    assetId: "cold-outbound",
    categoryId: "email",
    displayName: "Cold Outbound",
    shortDescription: "Personalised cold prospecting email",
    iconName: "Send",
    genTimeSec: 60,
    monthlyUsage: 23,
  },
  {
    assetId: "nurture-sequence",
    categoryId: "email",
    displayName: "Nurture Sequence",
    shortDescription: "Multi-touch email drip series",
    iconName: "Mails",
    genTimeSec: 150,
    monthlyUsage: 17,
  },
  {
    assetId: "newsletter",
    categoryId: "email",
    displayName: "Newsletter",
    shortDescription: "Subscriber digest edition",
    iconName: "Newspaper",
    genTimeSec: 120,
    monthlyUsage: 15,
  },
  {
    assetId: "reengagement-sequence",
    categoryId: "email",
    displayName: "Re-engagement Sequence",
    shortDescription: "Win-back dormant leads",
    iconName: "RefreshCw",
    genTimeSec: 135,
    monthlyUsage: 11,
  },
  {
    assetId: "drip-campaign",
    categoryId: "email",
    displayName: "Drip Campaign",
    shortDescription: "Automated educational drip",
    iconName: "Droplets",
    genTimeSec: 165,
    monthlyUsage: 13,
  },
  {
    assetId: "event-invite",
    categoryId: "email",
    displayName: "Event Invite",
    shortDescription: "Webinar or event invitation",
    iconName: "CalendarDays",
    genTimeSec: 60,
    monthlyUsage: 18,
  },

  // ── Playbooks ─────────────────────────────────────────────────────────────
  {
    assetId: "gtm-playbook",
    categoryId: "playbooks",
    displayName: "GTM Playbook",
    shortDescription: "Go-to-market strategy guide",
    iconName: "Map",
    genTimeSec: 180,
    monthlyUsage: 12,
  },
  {
    assetId: "sales-playbook",
    categoryId: "playbooks",
    displayName: "Sales Playbook",
    shortDescription: "Sales motion and objection guide",
    iconName: "BookCheck",
    genTimeSec: 165,
    monthlyUsage: 14,
  },
  {
    assetId: "abm-playbook",
    categoryId: "playbooks",
    displayName: "ABM Playbook",
    shortDescription: "Account-based marketing plan",
    iconName: "Target",
    genTimeSec: 165,
    monthlyUsage: 10,
  },
  {
    assetId: "event-playbook",
    categoryId: "playbooks",
    displayName: "Event Playbook",
    shortDescription: "End-to-end event plan",
    iconName: "ClipboardList",
    genTimeSec: 150,
    monthlyUsage: 8,
  },
  {
    assetId: "product-launch-playbook",
    categoryId: "playbooks",
    displayName: "Product Launch Playbook",
    shortDescription: "Launch strategy and checklist",
    iconName: "Rocket",
    genTimeSec: 165,
    monthlyUsage: 9,
  },
  {
    assetId: "crisis-response-playbook",
    categoryId: "playbooks",
    displayName: "Crisis Response Playbook",
    shortDescription: "PR and comms crisis plan",
    iconName: "ShieldAlert",
    genTimeSec: 150,
    monthlyUsage: 5,
  },

  // ── Sales Enablement ──────────────────────────────────────────────────────
  {
    assetId: "abm-one-pager",
    categoryId: "sales-enablement",
    displayName: "ABM One-Pager",
    shortDescription: "Account-specific 1-page brief",
    iconName: "FileUser",
    genTimeSec: 90,
    monthlyUsage: 19,
  },
  {
    assetId: "battle-card",
    categoryId: "sales-enablement",
    displayName: "Battle Card",
    shortDescription: "Competitive win-loss card",
    iconName: "Swords",
    genTimeSec: 90,
    monthlyUsage: 14,
  },
  {
    assetId: "sales-email-sequence",
    categoryId: "sales-enablement",
    displayName: "Sales Email Sequence",
    shortDescription: "AE outreach email series",
    iconName: "MailCheck",
    genTimeSec: 135,
    monthlyUsage: 16,
  },
  {
    assetId: "cold-outbound-email",
    categoryId: "sales-enablement",
    displayName: "Cold Outbound Email",
    shortDescription: "SDR cold prospecting copy",
    iconName: "SendHorizonal",
    genTimeSec: 60,
    monthlyUsage: 21,
  },
  {
    assetId: "sales-talk-track",
    categoryId: "sales-enablement",
    displayName: "Sales Call Talk Track",
    shortDescription: "Discovery call script",
    iconName: "PhoneCall",
    genTimeSec: 105,
    monthlyUsage: 13,
  },
  {
    assetId: "customer-reference-one-pager",
    categoryId: "sales-enablement",
    displayName: "Customer Reference One-Pager",
    shortDescription: "Case study in 1 page",
    iconName: "FileBadge",
    genTimeSec: 90,
    monthlyUsage: 11,
  },

  // ── Ads ───────────────────────────────────────────────────────────────────
  {
    assetId: "google-ads-copy",
    categoryId: "ads",
    displayName: "Google Ads Copy",
    shortDescription: "Search + PMax ad variants",
    iconName: "Search",
    genTimeSec: 75,
    monthlyUsage: 20,
  },
  {
    assetId: "linkedin-ad-copy",
    categoryId: "ads",
    displayName: "LinkedIn Ad Copy",
    shortDescription: "Sponsored content + InMail",
    iconName: "Linkedin",
    genTimeSec: 75,
    monthlyUsage: 17,
  },
  {
    assetId: "meta-ad-copy",
    categoryId: "ads",
    displayName: "Meta Ad Copy",
    shortDescription: "Facebook + Instagram ad copy",
    iconName: "Facebook",
    genTimeSec: 75,
    monthlyUsage: 15,
  },
  {
    assetId: "display-ad-copy",
    categoryId: "ads",
    displayName: "Display Ad Copy",
    shortDescription: "Banner ad headline + body",
    iconName: "RectangleHorizontal",
    genTimeSec: 60,
    monthlyUsage: 12,
  },
  {
    assetId: "youtube-ad-script",
    categoryId: "ads",
    displayName: "YouTube Ad Script",
    shortDescription: "Pre-roll and mid-roll script",
    iconName: "Clapperboard",
    genTimeSec: 90,
    monthlyUsage: 9,
  },

  // ── Video & Audio ─────────────────────────────────────────────────────────
  {
    assetId: "youtube-short-script",
    categoryId: "video-audio",
    displayName: "YouTube Short Script",
    shortDescription: "60-sec vertical video script",
    iconName: "Smartphone",
    genTimeSec: 60,
    monthlyUsage: 13,
  },
  {
    assetId: "youtube-longform-script",
    categoryId: "video-audio",
    displayName: "YouTube Long-Form Script",
    shortDescription: "10-min explainer script",
    iconName: "Film",
    genTimeSec: 165,
    monthlyUsage: 7,
  },
  {
    assetId: "webinar-deck-outline",
    categoryId: "video-audio",
    displayName: "Webinar Deck Outline",
    shortDescription: "Slide-by-slide deck plan",
    iconName: "PresentationIcon",
    genTimeSec: 105,
    monthlyUsage: 16,
  },
  {
    assetId: "conference-talk-outline",
    categoryId: "video-audio",
    displayName: "Conference Talk Outline",
    shortDescription: "Session structure + talking pts",
    iconName: "Mic",
    genTimeSec: 105,
    monthlyUsage: 8,
  },
  {
    assetId: "podcast-guest-pitch",
    categoryId: "video-audio",
    displayName: "Podcast Guest Pitch",
    shortDescription: "Media pitch for guest spots",
    iconName: "Radio",
    genTimeSec: 60,
    monthlyUsage: 6,
  },
  {
    assetId: "podcast-solo-episode",
    categoryId: "video-audio",
    displayName: "Podcast Solo Episode Script",
    shortDescription: "Solo host episode script",
    iconName: "Headphones",
    genTimeSec: 150,
    monthlyUsage: 5,
  },

  // ── Internal & Strategic ──────────────────────────────────────────────────
  {
    assetId: "press-release",
    categoryId: "internal-strategic",
    displayName: "Press Release",
    shortDescription: "Newswire-ready announcement",
    iconName: "Newspaper",
    genTimeSec: 90,
    monthlyUsage: 8,
  },
  {
    assetId: "investor-update",
    categoryId: "internal-strategic",
    displayName: "Investor Update",
    shortDescription: "Monthly/quarterly investor note",
    iconName: "TrendingUp",
    genTimeSec: 120,
    monthlyUsage: 5,
  },
  {
    assetId: "analyst-briefing",
    categoryId: "internal-strategic",
    displayName: "Analyst Briefing One-Pager",
    shortDescription: "Gartner/Forrester brief",
    iconName: "BarChart3",
    genTimeSec: 105,
    monthlyUsage: 4,
  },
  {
    assetId: "internal-announcement",
    categoryId: "internal-strategic",
    displayName: "Internal Announcement",
    shortDescription: "All-hands or team update",
    iconName: "Megaphone",
    genTimeSec: 60,
    monthlyUsage: 9,
  },

  // ── Images ────────────────────────────────────────────────────────────────
  {
    assetId: "hero-image",
    categoryId: "images",
    displayName: "Hero Image",
    shortDescription: "Landing or blog hero visual",
    iconName: "ImageIcon",
    genTimeSec: 90,
    monthlyUsage: 18,
  },
  {
    assetId: "social-image",
    categoryId: "images",
    displayName: "Social Image",
    shortDescription: "Platform-optimised social graphic",
    iconName: "Share2",
    genTimeSec: 75,
    monthlyUsage: 22,
  },
  {
    assetId: "blog-banner",
    categoryId: "images",
    displayName: "Blog Banner",
    shortDescription: "Article header image",
    iconName: "PanelTop",
    genTimeSec: 75,
    monthlyUsage: 16,
  },
  {
    assetId: "ad-creative",
    categoryId: "images",
    displayName: "Ad Creative",
    shortDescription: "Paid ad visual asset",
    iconName: "Palette",
    genTimeSec: 90,
    monthlyUsage: 14,
  },
  {
    assetId: "carousel-slide",
    categoryId: "images",
    displayName: "Carousel Slide",
    shortDescription: "One slide in a carousel",
    iconName: "SlidersHorizontal",
    genTimeSec: 60,
    monthlyUsage: 12,
  },
  {
    assetId: "email-header",
    categoryId: "images",
    displayName: "Email Header",
    shortDescription: "Email top-of-page visual",
    iconName: "MailOpen",
    genTimeSec: 60,
    monthlyUsage: 10,
  },
];

export function getAsset(assetId: string): AssetDefinition | undefined {
  return ASSET_REGISTRY.find((a) => a.assetId === assetId);
}

export function getAssetsByCategory(categoryId: AssetCategory): AssetDefinition[] {
  return ASSET_REGISTRY.filter((a) => a.categoryId === categoryId);
}

export function getAllAssets(): AssetDefinition[] {
  return ASSET_REGISTRY;
}

export function formatGenTime(sec: number): string {
  if (sec < 60) return `~${sec}s`;
  const m = Math.ceil(sec / 60);
  return `~${m} min`;
}

// Maps every assetId → the CreationType used by the creation form
import type { CreationType } from "@/lib/canvas-store";

export const ASSET_CREATION_TYPE: Record<string, CreationType> = {
  // Blog & Long-Form → blog
  "blog-post": "blog", "thought-leadership-article": "blog", "listicle": "blog",
  "how-to-guide": "blog", "comparison-page": "blog", "pillar-page": "blog",
  "case-study": "blog", "whitepaper-chapter": "blog",
  // Landing & Web → landing-page
  "landing-lead-capture": "landing-page", "landing-demo-signup": "landing-page",
  "landing-product-launch": "landing-page", "pricing-page": "landing-page",
  "about-page": "landing-page", "faq-page": "landing-page", "glossary-entry": "landing-page",
  // Social → social
  "linkedin-single-post": "social", "linkedin-carousel": "social", "linkedin-article": "social",
  "linkedin-newsletter": "social", "x-thread": "social", "x-single-post": "social",
  "instagram-post": "social", "instagram-carousel": "social", "facebook-post": "social",
  "youtube-description": "social", "tiktok-script": "social",
  // Email → email
  "oneoff-email": "email", "cold-outbound": "email", "nurture-sequence": "email",
  "newsletter": "email", "reengagement-sequence": "email", "drip-campaign": "email",
  "event-invite": "email",
  // Playbooks → playbook
  "gtm-playbook": "playbook", "sales-playbook": "playbook", "abm-playbook": "playbook",
  "event-playbook": "playbook", "product-launch-playbook": "playbook", "crisis-response-playbook": "playbook",
  // Sales Enablement → playbook (closest form)
  "abm-one-pager": "playbook", "battle-card": "playbook", "sales-email-sequence": "email",
  "cold-outbound-email": "email", "sales-talk-track": "playbook", "customer-reference": "playbook",
  // Ads → social (closest form)
  "google-ads-copy": "social", "linkedin-ad-copy": "social", "meta-ad-copy": "social",
  "display-ad-copy": "social", "youtube-ad-script": "social",
  // Video & Audio → playbook
  "youtube-short-script": "playbook", "youtube-longform-script": "playbook",
  "webinar-deck-outline": "playbook", "conference-talk-outline": "playbook",
  "podcast-guest-pitch": "playbook", "podcast-solo-episode": "playbook",
  // Internal & Strategic → playbook
  "press-release": "playbook", "investor-update": "playbook",
  "analyst-briefing": "playbook", "internal-announcement": "playbook",
  // Images → image
  "hero-image": "image", "social-image": "image", "blog-banner": "image",
  "ad-creative": "image", "carousel-slide": "image", "email-header": "image",
};

export function getCreationType(assetId: string): CreationType {
  return ASSET_CREATION_TYPE[assetId] ?? "blog";
}
