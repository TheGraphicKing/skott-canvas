import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "recharts",
      "@xyflow/react",
    ],
  },
  async redirects() {
    // 301 redirects from all deleted/merged routes → new 7-tab structure
    const toCommandCentre = [
      "/agency", "/agent-console", "/analytics", "/dashboards",
      "/marketing-performance", "/revenue-influence", "/budget-spend",
      "/chief-of-staff", "/decision-inbox",
      "/market-intelligence", "/my-tasks", "/settings", "/team",
      "/build/integrations",
      "/observe/audit-trail",
    ];
    const toCanvas = [
      "/content", "/content-ops", "/content-studio", "/creative-hub",
      "/email-crm", "/social", "/social-media",
      "/content/blog", "/content/case-studies", "/content/pages",
      "/content/playbooks", "/content/pr",
      "/digital/video-studio",
    ];
    const toCampaigns = [
      "/campaign-planning", "/events", "/lead-ops", "/paid-media",
      "/partnerships", "/performance-marketing", "/sales-enablement",
      "/compliance",
      "/growth/abm", "/growth/advocacy", "/growth/analyst-relations",
      "/growth/influencer", "/growth/outbound", "/growth/partner-marketing",
      "/growth/sales-enablement", "/growth/viral", "/growth/webinars",
    ];
    const toSEO = [
      "/digital/website-ops",
      "/seo/backlinks", "/seo/keywords",
    ];
    const toCompetitor = [
      "/intelligence",
    ];
    const toBrandRep = [
      "/brand-brain", "/brand-design",
    ];
    const toWorkflows = [
      "/build/agent-studio", "/build/skills",
      "/workflows/builder",
    ];

    const makeRedirects = (sources: string[], dest: string) =>
      sources.map((source) => ({ source, destination: dest, permanent: true }));

    return [
      ...makeRedirects(toCommandCentre, "/command-centre"),
      ...makeRedirects(toCanvas,        "/canvas"),
      ...makeRedirects(toCampaigns,     "/campaigns"),
      ...makeRedirects(toSEO,           "/seo"),
      ...makeRedirects(toCompetitor,    "/competitor-intelligence"),
      ...makeRedirects(toBrandRep,      "/brand-reputation"),
      ...makeRedirects(toWorkflows,     "/workflows"),
    ];
  },
};

export default nextConfig;
