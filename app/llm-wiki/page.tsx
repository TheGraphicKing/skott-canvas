"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Search, FileText, ExternalLink, Tag, Clock, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";

const ARTICLES = [
  { id: "what-is-agentic-ai", title: "What is Agentic AI?", category: "Concepts", readTime: "5 min", updated: "2 days ago", summary: "A deep dive into autonomous AI agents, their capabilities, and how they differ from traditional AI assistants.", tags: ["AI", "Agents", "Concepts"] },
  { id: "agent-sdk-guide", title: "Agent SDK Developer Guide", category: "Engineering", readTime: "12 min", updated: "1 week ago", summary: "Complete reference for the Lyzr Agent SDK — loading agents, defining skills, streaming execution, and tool use patterns.", tags: ["SDK", "Engineering", "API"] },
  { id: "skill-patterns", title: "Skill Definition Patterns", category: "Engineering", readTime: "8 min", updated: "3 days ago", summary: "How to define, version, and connect skills in the GitAgent framework. Includes prompt-embedded vs tool-use modes.", tags: ["Skills", "Engineering"] },
  { id: "bfsi-playbook", title: "BFSI Marketing Playbook", category: "Strategy", readTime: "9 min", updated: "5 days ago", summary: "Complete playbook for marketing to Banking, Financial Services, and Insurance verticals. Messaging, channels, and compliance.", tags: ["BFSI", "Strategy", "Playbook"] },
  { id: "campaign-launch-sop", title: "Campaign Launch SOP", category: "Operations", readTime: "7 min", updated: "1 week ago", summary: "Standard operating procedure for launching a campaign — from brief to live. 24 steps, checklists included.", tags: ["Campaigns", "Operations", "SOP"] },
  { id: "brand-voice-guide", title: "Lyzr Brand Voice Guide", category: "Brand", readTime: "6 min", updated: "2 weeks ago", summary: "The definitive guide to Lyzr's brand voice: tone principles, vocabulary, anti-patterns, and example rewrites.", tags: ["Brand", "Content", "Voice"] },
  { id: "aeo-guide", title: "Answer Engine Optimization Guide", category: "SEO", readTime: "10 min", updated: "4 days ago", summary: "How to optimize content for ChatGPT, Perplexity, and Gemini citations. Structured answer formats, credibility signals.", tags: ["AEO", "SEO", "AI Search"] },
  { id: "icp-profiles", title: "ICP Profiles: Target Buyer Personas", category: "Strategy", readTime: "8 min", updated: "3 weeks ago", summary: "Detailed ICP profiles for Lyzr's core buyer segments: VP Marketing, CMO, and Marketing Ops at enterprise SaaS companies.", tags: ["ICP", "Strategy", "Personas"] },
];

const CATEGORIES = ["All", "Concepts", "Engineering", "Strategy", "Operations", "Brand", "SEO"];

export default function LLMWikiPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = ARTICLES.filter((a) => {
    const matchesSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.summary.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === "All" || a.category === category;
    return matchesSearch && matchesCat;
  });

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "24px" }}>
      <PageHeader
        icon={<BookOpen size={20} />}
        title="LLM Wiki"
        description="Internal knowledge base — brand guidelines, playbooks, SDK docs, and strategy references."
        primaryCta={{
          label: "New Article",
          icon: <FileText size={14} />,
          onClick: () => {},
        }}
      />

      {/* Search + Filter row */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "8px 14px", flex: "1 1 200px", maxWidth: 340 }}>
          <Search size={14} style={{ color: MUTED }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles…"
            style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 13, color: DARK_TEXT }}
          />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: "6px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: "pointer", border: `1px solid ${BORDER}`,
                background: category === cat ? PRIMARY : CARD,
                color: category === cat ? "#fff" : MUTED,
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
        {filtered.map((article) => (
          <motion.div
            key={article.id}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            style={{
              background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: "18px 20px",
              cursor: "pointer", display: "flex", flexDirection: "column", gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, color: PRIMARY, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {article.category}
                </span>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: DARK_TEXT, margin: "4px 0 0", lineHeight: 1.35, fontFamily: "'Playfair Display', Georgia, serif" }}>
                  {article.title}
                </h3>
              </div>
              <ExternalLink size={13} style={{ color: MUTED, flexShrink: 0, marginTop: 2 }} />
            </div>

            <p style={{ fontSize: 12.5, color: MUTED, lineHeight: 1.55, margin: 0 }}>
              {article.summary}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {article.tags.map((tag) => (
                <span key={tag} style={{ fontSize: 10, fontWeight: 600, color: MUTED, background: PAGE_BG, border: `1px solid ${BORDER}`, borderRadius: 999, padding: "2px 8px", display: "flex", alignItems: "center", gap: 4 }}>
                  <Tag size={9} /> {tag}
                </span>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 8, borderTop: `1px solid ${BORDER}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 11, color: MUTED, display: "flex", alignItems: "center", gap: 4 }}>
                  <Clock size={11} /> {article.readTime}
                </span>
                <span style={{ fontSize: 11, color: MUTED }}>{article.updated}</span>
              </div>
              <ChevronRight size={13} style={{ color: PRIMARY }} />
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 0", color: MUTED }}>
          <BookOpen size={40} style={{ color: BORDER, marginBottom: 12 }} />
          <p style={{ fontSize: 14 }}>No articles match your search.</p>
        </div>
      )}
    </div>
  );
}
