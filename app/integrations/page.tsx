"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Link2, Check, Plus, Settings, AlertCircle } from "lucide-react";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const AMBER     = "#d97706";

const INTEGRATIONS = [
  { id: "hubspot",    label: "HubSpot",       category: "CRM",           status: "connected",    description: "Sync contacts, companies, and deals. Pull pipeline data into dashboards.", logo: "H" },
  { id: "salesforce", label: "Salesforce",    category: "CRM",           status: "connected",    description: "Two-way sync for leads, opportunities, and accounts.", logo: "S" },
  { id: "slack",      label: "Slack",         category: "Messaging",     status: "connected",    description: "Post alerts and reports to channels. Receive campaign notifications.", logo: "Sl" },
  { id: "google-ads", label: "Google Ads",    category: "Advertising",   status: "connected",    description: "Pull campaign performance data and automate bidding insights.", logo: "G" },
  { id: "linkedin",   label: "LinkedIn Ads",  category: "Advertising",   status: "connected",    description: "Pull LinkedIn campaign metrics and audience insights.", logo: "Li" },
  { id: "semrush",    label: "SEMrush",       category: "SEO",           status: "connected",    description: "Keyword rankings, backlink data, and competitor analysis.", logo: "Se" },
  { id: "notion",     label: "Notion",        category: "Productivity",  status: "available",    description: "Export playbooks and reports directly to Notion pages.", logo: "N" },
  { id: "ga4",        label: "Google Analytics 4", category: "Analytics", status: "connected",  description: "Website traffic, conversion funnels, and audience behavior.", logo: "GA" },
  { id: "apollo",     label: "Apollo.io",     category: "Sales Intel",   status: "connected",    description: "Enrich leads, find contacts, and trigger outreach sequences.", logo: "Ap" },
  { id: "clearbit",   label: "Clearbit",      category: "Enrichment",    status: "available",    description: "Company and person enrichment for inbound leads.", logo: "Cl" },
  { id: "stripe",     label: "Stripe",        category: "Revenue",       status: "available",    description: "Pull MRR, churn, and expansion revenue into forecasts.", logo: "St" },
  { id: "jira",       label: "Jira",          category: "Project Mgmt",  status: "available",    description: "Link campaign tasks to Jira epics and track delivery.", logo: "Ji" },
];

const CATEGORIES = ["All", "CRM", "Advertising", "SEO", "Analytics", "Messaging", "Sales Intel", "Enrichment", "Revenue", "Productivity", "Project Mgmt"];

export default function IntegrationsPage() {
  const [category, setCategory] = useState("All");

  const filtered = INTEGRATIONS.filter((i) => category === "All" || i.category === category);
  const connected = INTEGRATIONS.filter((i) => i.status === "connected").length;

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "0 0 48px" }}>
      <div style={{ borderBottom: `1px solid ${BORDER}`, background: CARD, padding: "20px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <Link2 size={18} style={{ color: PRIMARY }} />
          <h1 style={{ fontSize: 20, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif", margin: 0 }}>
            Integrations
          </h1>
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
          {connected} connected · {INTEGRATIONS.length - connected} available to connect
        </p>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 32px" }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              style={{
                padding: "5px 11px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer",
                border: `1px solid ${BORDER}`,
                background: category === c ? PRIMARY : CARD,
                color: category === c ? "#fff" : MUTED,
              }}
            >
              {c}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
          {filtered.map((integ, i) => (
            <motion.div
              key={integ.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              style={{
                background: CARD, border: `1px solid ${integ.status === "connected" ? `${GREEN}30` : BORDER}`,
                borderRadius: 12, padding: 16,
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, background: PRIMARY + "15",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  fontSize: 12, fontWeight: 800, color: PRIMARY,
                }}>
                  {integ.logo}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{integ.label}</span>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                      background: integ.status === "connected" ? `${GREEN}15` : `${AMBER}12`,
                      color: integ.status === "connected" ? GREEN : AMBER,
                    }}>
                      {integ.status === "connected" ? "CONNECTED" : "AVAILABLE"}
                    </span>
                  </div>
                  <p style={{ fontSize: 11, color: MUTED, margin: "0 0 10px", lineHeight: 1.5 }}>{integ.description}</p>
                  <div style={{ display: "flex", gap: 6 }}>
                    {integ.status === "connected" ? (
                      <>
                        <button style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 6, border: `1px solid ${BORDER}`, background: "none", color: MUTED, fontSize: 10, fontWeight: 600, cursor: "pointer" }}>
                          <Settings size={9} /> Configure
                        </button>
                        <button style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 6, border: `1px solid ${GREEN}30`, background: `${GREEN}08`, color: GREEN, fontSize: 10, fontWeight: 700, cursor: "pointer" }}>
                          <Check size={9} /> Connected
                        </button>
                      </>
                    ) : (
                      <button style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 14px", borderRadius: 6, border: "none", background: PRIMARY, color: "#fff", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>
                        <Plus size={9} /> Connect
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
