"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Search, Play, Star, ChevronRight } from "lucide-react";

const PRIMARY   = "hsl(25,62%,25%)";
const MUTED     = "hsl(25,20%,50%)";
const CARD      = "hsl(36,30%,97%)";
const BORDER    = "hsl(30,15%,87%)";
const PAGE_BG   = "hsl(36,33%,94%)";
const DARK_TEXT = "#3a1f0e";
const GREEN     = "hsl(142,55%,35%)";
const PURPLE    = "#7c3aed";
const AMBER     = "#d97706";

const SKILLS = [
  { id: "kb-retriever",           label: "KB Retriever",              category: "Research",    uses: 1247, rating: 4.9, description: "Retrieves relevant chunks from the knowledge base using semantic search." },
  { id: "seo-keyword-researcher", label: "SEO Keyword Researcher",    category: "SEO",         uses: 892,  rating: 4.8, description: "Discovers primary and related keywords with volume and difficulty scores." },
  { id: "brand-voice-checker",    label: "Brand Voice Checker",       category: "Compliance",  uses: 643,  rating: 4.7, description: "Scores content against the brand voice guidelines and suggests corrections." },
  { id: "html-report-generator",  label: "HTML Report Generator",     category: "Output",      uses: 531,  rating: 4.9, description: "Generates styled HTML audit reports with charts and recommendations." },
  { id: "brief-analyzer",         label: "Brief Analyzer",            category: "Planning",    uses: 478,  rating: 4.6, description: "Parses creative or campaign briefs and extracts structured intent." },
  { id: "email-writer",           label: "Email Writer",              category: "Content",     uses: 412,  rating: 4.8, description: "Drafts one-off and sequence emails with personalization tokens." },
  { id: "blog-writer",            label: "Blog Writer",               category: "Content",     uses: 389,  rating: 4.7, description: "Writes long-form SEO blog posts from brief to publish-ready draft." },
  { id: "social-media-writer",    label: "Social Media Writer",       category: "Content",     uses: 356,  rating: 4.5, description: "Creates platform-specific social content for LinkedIn, X, and Instagram." },
  { id: "competitor-analyzer",    label: "Competitor Analyzer",       category: "Research",    uses: 298,  rating: 4.8, description: "Extracts positioning, pricing, and claims from competitor pages." },
  { id: "sentiment-classifier",   label: "Sentiment Classifier",      category: "Analytics",   uses: 267,  rating: 4.6, description: "Classifies text sentiment as positive, neutral, negative, or crisis." },
  { id: "crisis-responder",       label: "Crisis Responder",          category: "Brand",       uses: 201,  rating: 4.9, description: "Drafts empathetic crisis response content within platform constraints." },
  { id: "pdf-exporter",           label: "PDF Exporter",              category: "Output",      uses: 189,  rating: 4.5, description: "Converts structured markdown or HTML to a styled PDF document." },
];

const CATEGORIES = ["All", "Content", "Research", "SEO", "Compliance", "Analytics", "Brand", "Planning", "Output"];

export default function SkillsLibraryPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = SKILLS.filter((s) => {
    const matchCat = category === "All" || s.category === category;
    const matchSearch = !search || s.label.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div style={{ minHeight: "100vh", background: PAGE_BG, padding: "0 0 48px" }}>
      {/* Header */}
      <div style={{ borderBottom: `1px solid ${BORDER}`, background: CARD, padding: "20px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <Zap size={18} style={{ color: PRIMARY }} />
          <h1 style={{ fontSize: 20, fontWeight: 700, color: DARK_TEXT, fontFamily: "'Playfair Display', serif", margin: 0 }}>
            Skills Library
          </h1>
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
          {SKILLS.length} skills available · Callable by any agent in your workspace
        </p>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 32px" }}>
        {/* Search + filter */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{
            flex: 1, minWidth: 200, display: "flex", alignItems: "center", gap: 8,
            background: CARD, border: `1px solid ${BORDER}`, borderRadius: 9, padding: "8px 12px",
          }}>
            <Search size={13} style={{ color: MUTED }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills…"
              style={{ flex: 1, background: "none", border: "none", outline: "none", fontSize: 13, color: DARK_TEXT }}
            />
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                style={{
                  padding: "6px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  border: `1px solid ${BORDER}`,
                  background: category === c ? PRIMARY : CARD,
                  color: category === c ? "#fff" : MUTED,
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Skills grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12 }}>
          {filtered.map((skill, i) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              style={{
                background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
                padding: 16, display: "flex", flexDirection: "column", gap: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, background: `${PRIMARY}15`,
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <Zap size={14} style={{ color: PRIMARY }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: DARK_TEXT }}>{skill.label}</span>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                      background: `${PURPLE}12`, color: PURPLE,
                    }}>{skill.category}</span>
                  </div>
                  <p style={{ fontSize: 11, color: MUTED, margin: 0, lineHeight: 1.5 }}>{skill.description}</p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 6, borderTop: `1px solid ${BORDER}` }}>
                <span style={{ fontSize: 10, color: MUTED }}>{skill.uses.toLocaleString()} uses</span>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <Star size={9} style={{ color: AMBER }} />
                  <span style={{ fontSize: 10, color: DARK_TEXT, fontWeight: 600 }}>{skill.rating}</span>
                </div>
                <div style={{ fontSize: 10, fontFamily: "monospace", color: MUTED, flex: 1 }}>skill:{skill.id}</div>
                <button
                  style={{
                    display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 6,
                    border: "none", background: `${GREEN}15`, color: GREEN, fontSize: 10, fontWeight: 700, cursor: "pointer",
                  }}
                >
                  <Play size={8} /> Test
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
