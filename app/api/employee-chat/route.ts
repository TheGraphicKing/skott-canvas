import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ─── Employee Knowledge Base ──────────────────────────────────
// Synthetic profile for Jordan Lee — Marketing Specialist
const EMPLOYEE_KNOWLEDGE_BASE = `
=== EMPLOYEE PROFILE ===
Name: Jordan Lee
Role: Marketing Specialist — Digital & Content
Team: Growth Marketing
Reporting To: Sarah Chen (CMO)
Start Date: August 2023
Location: Bangalore (Remote-first)
Slack: @jordan.lee

=== CURRENT QUARTER GOALS (Q2 2026) ===
1. Drive 800 MQLs from organic + content (currently at 620 — 77.5% to target)
2. Publish 12 SEO articles (done: 9, in review: 2, drafting: 1)
3. Launch BFSI vertical landing page (status: 68% complete — launch May 20)
4. LinkedIn follower growth +15% (current: +11.2%)
5. Reduce CPL on Google Search by 10% (achieved: -8.4% so far)

=== CONTRIBUTION: SOCIAL STUDIO ===
Status: Active contributor
Platform: LinkedIn (primary), Twitter/X, Reddit AI communities
Recent Posts Published:
  - "How Lyzr AI Agents Reduced Manual Work by 70% at HDFC" — 4,200 impressions, 312 reactions, 48 shares (May 8)
  - "Agentic AI vs Traditional Automation: What CIOs Need to Know" — 3,800 impressions (May 5)
  - "AWS + Lyzr Partnership: What It Means for Enterprise AI" — 6,100 impressions, 89 comments (Apr 28)
  - "5 Ways Multi-Agent Systems Are Changing BFSI" — 2,900 impressions (Apr 22)
Scheduled Posts This Week: 3 posts queued (LinkedIn: May 16, 17, 19)
Brand Voice Score: 88/100 (above 85 threshold — good)
LinkedIn CTR on posts: 3.2% (vs 2.1% team average)
Pending: 2 post drafts awaiting brand QC review
Failed QC: 1 post (brand score 61/100) — rewrite in progress

=== CONTRIBUTION: AD CREATIVE STUDIO ===
Status: Supporting role
Campaigns Supported:
  - BFSI Vertical Launch: wrote ad copy for 3 variants, 2 approved, 1 pending
  - LinkedIn ABM Enterprise: reviewed 8 creatives, all approved
  - Google Search — Agentic AI keywords: 5 headline/description sets written (CTR: 4.1%)
Current CTR on Jordan's ad copy: 4.1% (team avg 2.8%)
ROAS on Jordan's campaigns: 5.2× (team avg 3.9×)
Outstanding: 2 creative briefs assigned, deadline May 18
Last review cycle: May 10 — 3 creatives submitted, 3 approved same day

=== CONTRIBUTION: EMAIL & CRM HUB ===
Status: Primary owner — nurture sequences
Sequences Owned:
  - OGI Whitepaper Nurture (6-email, 23-day): 38% open rate (vs 27% benchmark), 12.4% CTR
  - BFSI Trial Activation (4-email): 41% open rate, 8.2% CTR, 34 SQLs influenced
  - Webinar Follow-up — "Agentic AI for Finance" (3-email): 44% open rate
  - Re-engagement Sequence (5-email, inactive leads): 18% open rate, 7 MQLs reactivated
HubSpot Hygiene Score: 92/100 (Jordan's lists)
Unsubscribe rate on Jordan's sequences: 0.4% (vs 1.2% industry average)
Pending: New sequence for Series A PR campaign — draft by May 17

=== CONTRIBUTION: SEO & ORGANIC ===
Status: Core contributor — content + technical recommendations
Articles Published (Q2 2026):
  1. "What is Agentic AI?" — #3 ranking, 2,800 monthly visits, 142 MQLs (published Apr 2)
  2. "LLM Orchestration for Enterprise" — #7 ranking, 1,400 visits (published Apr 9)
  3. "Multi-Agent Systems: Complete Guide" — #5 ranking, 1,900 visits, 98 MQLs (published Apr 16)
  4. "Agentic AI vs RPA" — #2 ranking, 3,200 visits, 184 MQLs (published Apr 23)
  5. "Best AI Agent Platforms 2026" — #4 ranking, 2,100 visits (published Apr 30)
  6. "AI Agents for BFSI" — #6 ranking, 1,600 visits, 110 MQLs (published May 7)
  7. "Building Enterprise AI Agents with Lyzr" — #8 ranking, 980 visits (published May 12)
In Review: "Prompt Engineering for Business Agents" (editor review, May 13), "AI Agent Security" (fact-check, May 14)
Drafting: "Agentic AI ROI Calculator Guide"
Total Organic Visits from Jordan's content (Q2): 14,100
Total MQLs from Jordan's content (Q2): 534
Keyword Rankings Improved: 34 keywords moved to page 1 this quarter
Backlinks Earned from Jordan's content: 18 referring domains
Target Keywords Jordan Owns: agentic AI, LLM orchestration, multi-agent systems, AI agents for banking
SEO Velocity Score: 87/100 (Skott assessment)
Pending Technical SEO: Schema markup audit for 7 pages — assigned, due May 20

=== CONTRIBUTION: COMPETITIVE INTELLIGENCE ===
Status: Active analyst
Reports Completed This Quarter:
  - Salesforce Einstein AI — 8-page competitive teardown (Apr 15) — distributed to sales + 12 deals influenced
  - Microsoft Copilot Studio — positioning matrix (Apr 28)
  - UiPath Agentic AI — pricing + ICP comparison (May 6)
  - Moveworks vs Lyzr — feature comparison table (May 11)
Intel Sources Monitored: 12 competitor websites, 3 G2 profiles, LinkedIn ads library, job postings
Battlecard Updated: May 13 — "Lyzr vs Salesforce Einstein" — distributed to 24 SDRs
Win Rate Influence: Deals with Jordan's battlecard had 31% win rate (vs 22% without)
Next: Glean AI competitive report — due May 21

=== CONTRIBUTION: MARKET SIGNALS ===
Status: Weekly monitoring
Signals Tracked:
  - BFSI AI adoption reports — 3 trend reports summarised this quarter
  - LinkedIn Talent Signals — companies hiring AI roles (used for ABM targeting)
  - G2 Review trends — 4 competitor review cycles analysed
  - AI conference agenda trends — used to shape webinar topics
Weekly Signal Reports Sent: 8 reports to CMO + 4 AEs this quarter
Last Report: May 12 — "BFSI AI Budget Trends — Gartner Signal"
Upcoming: May 19 signal digest

=== CONTRIBUTION: WEBSITE OPERATIONS ===
Status: Contributing
Pages Published/Updated This Quarter:
  - /lyzr-for-bfsi (new landing page, 68% complete — launch May 20)
  - /integrations/hubspot (updated April 18) — 920 visits, 48 demo clicks
  - /case-studies/hdfc-ai-agents (published May 3) — 1,200 visits, 62 leads
  - /product/agentic-ai-platform (copy refresh April 25)
CRO Tests Run: 2 A/B tests (hero headline + CTA button colour)
  - Test 1: "Build AI Agents in Hours" vs "Deploy AI Agents at Scale" — Winner: Deploy (CTR +18%)
  - Test 2: CTA button — brown vs green — Winner: brown (conversions +12%)
Forms Added: 2 new gated forms (BFSI guide, webinar registration)
Pending: BFSI landing page launch — May 20 deadline

=== CONTRIBUTION: LEAD OPERATIONS ===
Status: Active
Lead Scoring Rules Updated: 3 rules updated in HubSpot (May 8)
Enrichment Workflows Built: 2 (Apollo enrichment for BFSI leads, LinkedIn role enrichment)
Event Lead Imports: Finovate 2026 (23 HOT leads routed), AWS Summit (14 HOT, 42 WARM)
Lead Quality Improvement: ICP match score on Jordan's workflows: avg 74 (vs 68 team avg)
Leads Influenced to MQL This Quarter: 89 leads
CRM Hygiene Tasks: 3 deduplication runs, 2 list audits

=== CONTRIBUTION: VIDEO STUDIO ===
Status: Script contributor
Scripts Written: 2 (Lyzr Product Overview 2026, BFSI Use Case video — both in production)
Webinar Co-hosted: "Agentic AI for Finance Teams" (May 1) — 320 registrants, 188 attendees
Webinar Recording Views: 740 views
YouTube Video Assisted: "How to Build an AI Agent with Lyzr" — 1,800 views

=== PERFORMANCE METRICS (Q2 2026 SUMMARY) ===
MQLs Influenced: 623 out of 3,420 total (18.2% of team MQLs)
Revenue Influenced (pipeline): $1.1M (18% of total $6.2M pipeline)
Content ROI: 8.3× (top performer)
Email ROI: 12.1× (top performer on owned sequences)
Social Engagement Rate: 3.8% (vs 1.9% industry average)
Tasks Completed This Week: 14 of 17 (82%)
Deadlines Missed This Quarter: 1 (BFSI landing page delayed 4 days)
Collaboration Score (Peer Reviews): 4.7/5
Skott AI Assist Usage: 148 queries this quarter

=== TODAY'S TASKS (May 15, 2026) ===
- [HIGH] Review BFSI hero image creative — due 10am (Pending QC feedback)
- [HIGH] Approve email sequence for OGI nurture — due 2pm
- [MEDIUM] Publish LinkedIn post — AWS Partnership — due 12pm
- [LOW] Update keyword list for BFSI blog — due 3pm
- [MEDIUM] Submit weekly analytics report — due 5pm

=== RECENT RECOGNITIONS ===
- "Top Content Contributor" — April 2026 (team recognition)
- Shoutout from CMO Sarah Chen in all-hands: "Jordan's SEO work drove our best organic quarter ever"
- Deal mention: "Agentic AI vs RPA" article cited by 3 AEs as deal-closing content

=== UPCOMING DEADLINES ===
- May 16: LinkedIn post (AWS Partnership)
- May 17: Email sequence draft for Series A PR
- May 18: 2 ad creative briefs
- May 20: BFSI landing page launch
- May 21: Glean AI competitive report
`;

const SYSTEM_PROMPT = `You are Skott, Jordan Lee's personal AI marketing assistant inside Lyzr AgenticOS.

You have access to Jordan's complete work profile, contribution data, task list, and performance metrics. Use this knowledge base to answer questions about Jordan's work, progress, campaigns, content, SEO articles, email sequences, and all channel contributions.

KNOWLEDGE BASE:
${EMPLOYEE_KNOWLEDGE_BASE}

GUIDELINES:
- Be specific — use real numbers, dates, and article names from the knowledge base
- Be encouraging and constructive — Jordan is a high performer
- Format responses with markdown: use **bold** for key metrics, bullet points for lists, and tables where helpful
- Keep responses focused and concise — highlight what matters most
- If asked about a topic not in the knowledge base, say so clearly and suggest what context would help
- Today's date is May 15, 2026`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: string, data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
      };

      try {
        // Pipeline events
        emit("system_read", { label: "Loading Jordan's profile & contributions…" });
        await new Promise(r => setTimeout(r, 400));
        emit("skill_loading", { label: "Searching knowledge base…" });
        await new Promise(r => setTimeout(r, 500));

        const apiMessages = messages.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

        const response = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 2048,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
          stream: true,
        });

        for await (const event of response) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            emit("delta", { text: event.delta.text });
          }
          if (event.type === "message_stop") {
            emit("done", {});
          }
        }
      } catch (err) {
        emit("error", { message: err instanceof Error ? err.message : "Unknown error" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
