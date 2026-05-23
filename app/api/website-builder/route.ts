import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { LYZR_KB } from "@/lib/lyzr-kb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AssetType = "blog" | "landing" | "playbook";

const MARKDOWN_BRAND_RULES = `Brand voice rules (non-negotiable):
- Confident, numerate, direct. Active voice. No throat-clearing intros.
- Banned words: "revolutionary", "cutting-edge", "game-changing", "synergies", "leverage", "unlock potential", "in today's fast-paced world", "seamless", "robust", "world-class".
- Use real Lyzr product names: Lyzr Agent Studio, Lyzr Agent Framework, Lyzr Automata, Lyzr Safe AI, Lyzr Agent OS, Lyzr Hub.
- Use real numbers from the KB (1,820 customers, 132% NRR, 47-day sales cycle, etc.) when relevant.
- Use real customer names from the KB when adding social proof.`;

const BLOG_INSTRUCTIONS = `${MARKDOWN_BRAND_RULES}

Output GitHub-flavored markdown only. One H1 (the title). No HTML.

You are writing a Lyzr blog post.
Requirements:
- 1,200–2,000 words.
- One H1 (the title), 4–7 H2 sections, occasional H3.
- Open with a punchy hook: a concrete number, a sharp claim, or a customer scene.
- Use at least one comparison table or numbered list.
- Quote at least one customer outcome (use a real Lyzr customer from the KB, anonymized if needed).
- Close with a CTA paragraph.`;

const PLAYBOOK_INSTRUCTIONS = `${MARKDOWN_BRAND_RULES}

Output GitHub-flavored markdown only. One H1 (the title). No HTML.

You are writing a Lyzr playbook.
Audience: an ops leader who needs to ship this on Monday.
Required sections:
1. # Title
2. ## TL;DR — 3 bullets.
3. ## Who this is for — 2–3 sentences.
4. ## What you'll build — short paragraph + bullet list of capabilities.
5. ## Step-by-step build — numbered steps with at least one sample prompt block (use \`\`\`markdown fenced code) and one sample agent config block (use \`\`\`json or \`\`\`yaml).
6. ## Rollout checklist — checkbox list (- [ ] item).
7. ## Success metrics — table with metric, baseline, target.
8. ## Common pitfalls — 4–5 bullets.
9. ## What's next — short CTA paragraph.
Length: 1,500–2,500 words. Be opinionated.`;

// Full-page HTML landing page using Lyzr brand template.
const LANDING_INSTRUCTIONS = `You are an expert web developer and brand designer. Generate a COMPLETE, polished, self-contained HTML landing page for Lyzr.

═══ STRICT BRAND & DESIGN RULES (follow exactly) ═══

LOGO (MUST include in nav and footer):
- Full logo img src: https://www.lyzr.ai/wp-content/uploads/2024/11/cropped_lyzr_logo_1.webp  (height: 28px)
- Logo is always followed by the product/page name

COLORS (use these exact hex values everywhere):
- Page background: #f5ede0  (warm cream — use for body, sections)
- Card background: #f8f2e9  (slightly lighter cream)
- Primary brown: #67391b    (CTAs, active states, accents, nav bg)
- Primary light: #8a5230    (hover states)
- Text dark: #3a1f0e        (headings, primary text)
- Text muted: #7a5c48       (body, captions, labels)
- Border: #d9c9b8           (card borders, dividers)
- White: #fffcf8             (for buttons on dark bg, section contrast)
- Success green: #22c55e
- Grid texture on body: background-image: linear-gradient(rgba(103,63,27,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(103,63,27,0.03) 1px, transparent 1px); background-size: 40px 40px;

TYPOGRAPHY (MANDATORY — load from Google Fonts):
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
- ALL h1, h2, h3: font-family: 'Playfair Display', serif; letter-spacing: -0.02em
- ALL body, p, button, input, nav, label: font-family: 'DM Sans', sans-serif
- NEVER use Inter, Arial, system-ui for visible text

LAYOUT SECTIONS — build a LONG, two-page-equivalent landing page with ALL sections below:

━━━ PAGE 1 ━━━

1. NAV (sticky, z-index 50): background #67391b, padding 16px 48px, flex space-between
   - Left: Lyzr logo img (height 28px, style="filter:brightness(10)") + product/page name in cream DM Sans 14px font-weight 600
   - Center: 4 nav links in cream DM Sans (Features, How It Works, Results, Pricing) — hidden on mobile
   - Right: "Sign In" ghost link (cream) + primary CTA button (bg #fffcf8, text #67391b, 10px radius, 12px 24px padding)

2. HERO (min-height 92vh, bg #f5ede0 with grid texture, flex column center items-center text-center, padding 120px 48px 80px):
   - Animated badge pill (bg #67391b, text #fffcf8, DM Sans 11px, border-radius 99px, padding 6px 16px, letter-spacing 0.05em): "✦ Powered by Lyzr AgenticOS" — or tailor to product/industry from the brief.
   - H1 Playfair Display 64px weight 700 color #3a1f0e max-width 780px line-height 1.1 — use the brief's hero headline exactly if provided.
   - Subheadline DM Sans 19px color #7a5c48 max-width 580px line-height 1.65 margin-top 20px — use the brief's subheadline if provided.
   - CTA row (margin-top 36px, gap 14px):
     • Primary button: bg #67391b, color #fffcf8, padding 14px 36px, radius 10px, DM Sans 15px font-weight 600 — text = brief's primary CTA
     • Secondary button: border 1.5px solid #67391b, color #67391b, same padding, bg transparent, radius 10px, text "Talk to a solutions engineer"
   - Social proof (margin-top 28px): 5 small overlapping colored avatar circles (32px, -8px overlap) + "Trusted by 1,820+ enterprise teams" DM Sans 13px color #7a5c48
   - Hero visual card (margin-top 60px, max-width 860px, border-radius 20px, overflow hidden, box-shadow 0 32px 80px rgba(103,57,27,0.18)):
     • Dark header bar (#3a1f0e, 40px) with 3 colored dots + product name in cream DM Sans 12px
     • Content area (bg #f8f2e9, padding 28px): 3 metric boxes side by side with KPIs relevant to the product (e.g. "6.2 wks median time-to-prod", "132% NRR", "1,820 customers")

3. TRUST STRIP (bg #fffcf8, border-top + border-bottom 1px solid #d9c9b8, padding 20px 48px, flex items-center gap 48px):
   - "Trusted by teams at" in DM Sans 12px muted #7a5c48 uppercase letter-spacing 0.08em
   - 5–8 company names from the brief's "Trust logos" field (or pick from KB: Goldman Sachs, JPMorgan, Hitachi, ICICI Bank, BNY Mellon, Tata Steel) — DM Sans 15px font-weight 600 color #3a1f0e opacity-70

4. FEATURES (bg #f5ede0, padding 100px 48px):
   - H2 Playfair Display 40px centered color #3a1f0e — something like "Everything you need to ship production agents"
   - Subtitle DM Sans 16px centered color #7a5c48 margin-bottom 56px
   - 3-column grid (gap 24px): each card bg #f8f2e9, border 1px solid #d9c9b8, radius 16px, padding 32px
     • Icon circle: 52px, bg #67391b12, border 1px solid #67391b20, flex center — inline SVG icon relevant to the feature
     • H3 Playfair Display 20px color #3a1f0e margin-top 20px
     • Body DM Sans 14px color #7a5c48 line-height 1.7
     • Small "Learn more →" link in #67391b DM Sans 13px font-weight 600 margin-top 16px
   - Features must be directly tied to the product pitched and to the buyer's pain points from the brief.

5. PAIN POINTS / "The problem today" (bg #3a1f0e, padding 100px 48px, text center):
   - H2 Playfair Display 36px color #fffcf8: "What you're dealing with today"
   - 3 columns each with a red ✕ glyph (color #ef4444 40px) and the brief's pain point as DM Sans 16px color rgba(255,252,248,0.85) line-height 1.6 max-width 280px.

6. HOW LYZR FIXES IT (bg #f8f2e9, padding 100px 48px):
   - H2 Playfair Display 40px centered: "How Lyzr fixes it"
   - 3 H3 solution blocks side-by-side, each ≤60 words DM Sans, each naming a Lyzr product module from the KB (Agent Studio / Framework / Automata / Safe AI / Agent OS / Hub).

━━━ PAGE 2 ━━━

7. STATS / RESULTS (bg #f5ede0, padding 100px 48px):
   - H2 Playfair Display 40px centered: "Results that speak for themselves"
   - 3-column stat cards (bg #f8f2e9, border #d9c9b8, radius 16px, padding 36px, text-center):
     • Huge Playfair Display 52px font-weight 700 color #67391b: pick real KB numbers (1,820 customers, 132% NRR, 47-day cycle, 6.2-week TTV, etc.)
     • Label DM Sans 14px color #7a5c48 margin-top 8px

8. TESTIMONIALS (bg #67391b, padding 100px 48px):
   - H2 Playfair Display 36px color #fffcf8 text-center margin-bottom 48px
   - 3-column grid of testimonial cards (bg rgba(255,252,248,0.08), border 1px solid rgba(255,252,248,0.12), radius 16px, padding 28px):
     • Quote marks Playfair Display 60px color rgba(255,252,248,0.2) line-height 0.8
     • Quote text Playfair Display italic 16px color #fffcf8 line-height 1.7
     • Avatar 40px circle + Name DM Sans 14px font-weight 600 cream + Role DM Sans 12px cream muted
   - Personas relevant to the buyer audience from the brief (e.g. CTO at a tier-1 bank, VP Eng at a Fortune 500, Head of Compliance).

9. PRICING (bg #f5ede0, padding 100px 48px):
   - H2 Playfair Display 40px centered color #3a1f0e — "Pricing that scales with you"
   - 3 pricing cards from the KB: Cloud Pro ($499/mo), Cloud Scale ($2,499/mo, featured/highlighted), Enterprise (custom).
     • Featured card: bg #67391b, "Most Popular" pill top-right
     • Plan name DM Sans 12px uppercase letter-spacing 0.1em, Price Playfair Display 40px, feature list DM Sans 14px with ✓ checkmarks, CTA button.

10. FAQ (bg #f8f2e9, padding 80px 48px, max-width 720px margin-auto):
    - H2 Playfair Display 36px centered color #3a1f0e margin-bottom 40px
    - 6 accordion-style FAQ items using <details><summary>:
      • Question DM Sans 16px font-weight 600 color #3a1f0e + "+" icon right
      • Answer DM Sans 14px color #7a5c48 line-height 1.7
    - First answer open, others closed. FAQs relevant to the product and industry.

11. FINAL CTA STRIP (bg #3a1f0e, padding 80px 48px, text-center):
    - H2 Playfair Display 44px color #fffcf8 line-height 1.2 — value-led
    - Subtext DM Sans 16px color rgba(255,252,248,0.65) margin 16px 0 36px
    - Single primary button (bg #fffcf8, text #67391b, padding 14px 36px, radius 10px) — text = brief's primary CTA
    - Fine print: "SOC 2 Type II · HIPAA · ISO 27001 · GDPR" DM Sans 12px rgba(255,252,248,0.45) margin-top 14px

12. FOOTER (bg #67391b, padding 48px):
    - Top row (flex space-between):
      • Left: Lyzr logo img (height 26px, style="filter:brightness(10)") + "Lyzr AI" DM Sans 13px cream font-weight 600 + "Agentic AI for the enterprise" DM Sans 10px cream opacity-60 uppercase letter-spacing 0.1em
      • Center: 3 columns of footer links (Products, Company, Legal) each with 3–4 DM Sans 13px cream links
      • Right: Social icons row (LinkedIn, Twitter/X, GitHub) as SVG circles
    - Bottom strip (border-top 1px solid rgba(255,252,248,0.15), padding-top 20px, flex space-between):
      • "© 2026 Lyzr AI. All rights reserved." DM Sans 12px cream opacity-60
      • "Powered by Lyzr AgenticOS" DM Sans 12px cream opacity-60

QUALITY RULES:
- Ground every claim in the knowledge base provided. Do NOT invent products, numbers, or customers.
- Use REAL content from the brief and KB — not Lorem Ipsum, not placeholders.
- Every heading uses Playfair Display. Every paragraph/label uses DM Sans.
- Tailwind CDN for utilities: <script src="https://cdn.tailwindcss.com"></script>
- Add hover effects on buttons (opacity 0.88, transition 0.15s).
- Mobile responsive (Tailwind sm: breakpoints).
- Banned words: "revolutionary", "cutting-edge", "game-changing", "synergies", "leverage", "unlock potential", "seamless", "robust", "world-class".

Return ONLY the complete HTML document starting with <!DOCTYPE html> — no markdown fence, no explanation, no commentary.`;

function renderBrief(assetType: AssetType, brief: Record<string, unknown>): string {
  const v = (k: string) => {
    const raw = brief[k];
    if (Array.isArray(raw)) return raw.length ? raw.join(", ") : "(none)";
    if (raw == null || raw === "") return "(none)";
    return String(raw);
  };
  if (assetType === "blog") {
    return [
      `- Title: ${v("title")}`,
      `- Thesis: ${v("thesis")}`,
      `- Audience: ${v("audience")}`,
      `- Target word count: ${v("wordCount")}`,
      `- Must-mention products: ${v("products")}`,
      `- Customer story to feature: ${v("customerStory")}`,
      `- SEO keywords: ${v("keywords")}`,
      `- Primary CTA: ${v("cta")}`,
    ].join("\n");
  }
  if (assetType === "landing") {
    return [
      `- Hero headline: ${v("headline")}`,
      `- Subheadline: ${v("subhead")}`,
      `- Product pitched: ${v("product")}`,
      `- Industry vertical: ${v("industry")}`,
      `- Buyer audience: ${v("audience")}`,
      `- Top pain points:\n${(typeof brief.painPoints === "string" ? brief.painPoints : "").trim() || "(none)"}`,
      `- Primary CTA: ${v("primaryCta")}`,
      `- Trust logos: ${v("trustLogos")}`,
    ].join("\n");
  }
  return [
    `- Title: ${v("title")}`,
    `- Use case: ${v("useCase")}`,
    `- Practitioner persona: ${v("persona")}`,
    `- Time-to-ship: ${v("timeToShip")}`,
    `- Stack assumptions: ${v("stackAssumptions")}`,
    `- Success metrics target: ${v("successMetrics")}`,
    `- Closing CTA: ${v("cta")}`,
  ].join("\n");
}

const SYSTEM_PROMPT = (assetType: AssetType) => {
  if (assetType === "blog") return BLOG_INSTRUCTIONS;
  if (assetType === "playbook") return PLAYBOOK_INSTRUCTIONS;
  return LANDING_INSTRUCTIONS;
};

export async function POST(req: NextRequest) {
  try {
    const { assetType, brief } = await req.json();

    if (!["blog", "landing", "playbook"].includes(assetType)) {
      return new Response(JSON.stringify({ error: "assetType must be blog | landing | playbook" }), { status: 400 });
    }
    if (!brief || typeof brief !== "object") {
      return new Response(JSON.stringify({ error: "brief is required" }), { status: 400 });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: "Server is missing ANTHROPIC_API_KEY." }), { status: 500 });
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const encoder = new TextEncoder();

    const briefBlock = renderBrief(assetType as AssetType, brief);
    const userPrompt = `KNOWLEDGE BASE:
${LYZR_KB}

ASSET TYPE: ${assetType}

BRIEF:
${briefBlock}

${assetType === "landing"
  ? `Build the landing page now. Output ONLY the full HTML document starting with <!DOCTYPE html>. No markdown fence. No commentary.`
  : `Write the asset now. Output ONLY the final markdown — no preamble, no commentary, no fence wrapping the whole document. Honor every field in the brief.`}`;

    const maxTokens = assetType === "landing" ? 12000 : 4000;

    const stream = new ReadableStream({
      async start(controller) {
        const emit = (event: string, data: object) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
        };

        try {
          const response = await client.messages.create({
            model: "claude-sonnet-4-6",
            max_tokens: maxTokens,
            system: SYSTEM_PROMPT(assetType as AssetType),
            messages: [{ role: "user", content: userPrompt }],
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
          const e = err as { status?: number; message?: string };
          let msg = e?.message ?? "Unknown error";
          if (e?.status === 401) msg = "Anthropic API key is invalid or expired.";
          else if (e?.status === 429) msg = "Rate-limited by Anthropic — wait and retry.";
          emit("error", { message: msg });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Server error" }), { status: 500 });
  }
}
