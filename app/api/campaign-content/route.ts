export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const DESIGN_SYSTEM_SNIPPET = `
Lyzr AgenticOS Design System:
- Background: hsl(36,33%,94%) warm cream (#f5ede0)
- Primary/CTA: hsl(25,62%,25%) deep brown (#67391b), text: cream
- Text: hsl(25,40%,18%) dark brown; muted: hsl(25,20%,50%)
- Border radius: 12px cards, 8px buttons
- Fonts: Playfair Display (headings), DM Sans (body)
- Warm premium aesthetic — no cold blues
`;

export async function POST(req: Request) {
  const { brief } = await req.json();

  // Step 1: Generate all text content
  const contentPrompt = `You are a senior marketing content strategist. Generate campaign content as valid JSON.

Campaign:
- Name: ${brief.name}
- Objective: ${brief.objective}
- Target Audience: ${brief.targetAudience}
- Launch Date: ${brief.launchDate}
- Budget: $${brief.budget}
- Key Message: ${brief.keyMessage}

Return ONLY this JSON (no markdown, no extra text). Keep all string values concise to avoid truncation:
{
  "blogPost": {
    "title": "SEO title for this campaign",
    "metaDescription": "155-char meta description",
    "outline": ["Introduction", "Section 2", "Section 3", "Conclusion"],
    "draft": "600-word blog post with ## headings. Real content, not placeholders."
  },
  "emailSequence": [
    { "number": 1, "type": "Welcome", "subject": "...", "previewText": "50-char preview", "body": "150-word email body with CTA" },
    { "number": 2, "type": "Value", "subject": "...", "previewText": "50-char preview", "body": "150-word email body with CTA" },
    { "number": 3, "type": "Conversion", "subject": "...", "previewText": "50-char preview", "body": "150-word email body with CTA" }
  ],
  "socialPosts": {
    "linkedin": { "headline": "Post headline", "body": "200-word LinkedIn article-style post with line breaks", "hashtags": ["#tag1","#tag2","#tag3"], "cta": "CTA text", "engagementHook": "Opening hook line" },
    "twitter": { "thread": ["Tweet 1 hook (under 250 chars)", "Tweet 2", "Tweet 3", "Tweet 4", "Tweet 5 with CTA"], "hashtags": ["#tag1","#tag2"] },
    "instagram": { "caption": "Instagram caption with emojis", "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5"], "storyIdea": "One-sentence story idea" },
    "youtube": { "title": "Video title (60 chars max)", "description": "200-word YouTube description with timestamps", "tags": ["tag1","tag2","tag3","tag4"], "scriptOutline": ["Hook (0:00-0:30)", "Problem (0:30-1:30)", "Solution (1:30-3:00)", "Demo (3:00-5:00)", "CTA (5:00-5:30)"] }
  },
  "adCopy": {
    "google": { "headline1": "Max 25 chars", "headline2": "Max 25 chars", "headline3": "Max 25 chars", "description1": "Max 80 chars desc", "description2": "Max 80 chars desc" },
    "linkedin": { "headline": "Ad headline", "introText": "100-char intro", "cta": "Learn More" },
    "display": { "headline": "Short headline", "body": "One sentence body", "cta": "Get Started" }
  }
}`;

  // Step 2: Generate landing page separately to avoid JSON escaping issues
  const landingPagePrompt = `You are an expert web developer and brand designer. Generate a COMPLETE, polished, self-contained HTML landing page.

Campaign Details:
- Name: ${brief.name}
- Objective: ${brief.objective}
- Target Audience: ${brief.targetAudience}
- Key Message: ${brief.keyMessage}
- Launch Date: ${brief.launchDate}

═══ STRICT BRAND & DESIGN RULES (follow exactly) ═══

LOGO (MUST include in nav and footer):
- Full logo img src: https://www.lyzr.ai/wp-content/uploads/2024/11/cropped_lyzr_logo_1.webp  (height: 28px)
- Logo is always followed by the product/campaign name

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

LAYOUT SECTIONS — build a LONG, TWO-PAGE-EQUIVALENT page with ALL sections below:

━━━ PAGE 1 ━━━

1. NAV (sticky, z-index 50): background #67391b, padding 16px 48px, flex space-between
   - Left: Lyzr logo img (height 28px, style="filter:brightness(10)") + campaign name in cream DM Sans 14px font-weight 600
   - Center: 4 nav links in cream DM Sans (Features, How It Works, Results, Pricing) — hidden on mobile
   - Right: "Sign In" ghost link (cream) + "Get Started" button (bg #fffcf8, text #67391b, 10px radius, 12px 24px padding)

2. HERO (min-height 92vh, bg #f5ede0 with grid texture, flex column center items-center text-center, padding 120px 48px 80px):
   - Animated badge: "✦ NEW — Powered by Lyzr AgenticOS" pill (bg #67391b, text #fffcf8, DM Sans 11px, border-radius 99px, padding 6px 16px, letter-spacing 0.05em)
   - H1 Playfair Display 64px weight 700 color #3a1f0e max-width 780px line-height 1.1: make it punchy and specific to the campaign
   - Subheadline DM Sans 19px color #7a5c48 max-width 580px line-height 1.65 margin-top 20px
   - CTA row (margin-top 36px, gap 14px):
     • Primary button: bg #67391b, color #fffcf8, padding 14px 36px, radius 10px, DM Sans 15px font-weight 600
     • Secondary button: border 1.5px solid #67391b, color #67391b, same padding, bg transparent, radius 10px
   - Social proof (margin-top 28px): avatars row (5 small colored circles 32px each overlapping -8px) + "Join 2,400+ marketing leaders" DM Sans 13px color #7a5c48
   - Hero visual card (margin-top 60px, max-width 860px, border-radius 20px, overflow hidden, box-shadow 0 32px 80px rgba(103,57,27,0.18)):
     • Dark header bar (#3a1f0e, 40px height) with 3 colored dots (red/amber/green) + "Campaign Dashboard" text in cream DM Sans 12px
     • Content area (bg #f8f2e9, padding 28px): 3 metric boxes side by side showing campaign-relevant KPIs

3. TRUST STRIP (bg #fffcf8, border-top + border-bottom 1px solid #d9c9b8, padding 20px 48px, flex items-center gap 48px):
   - "Trusted by teams at" in DM Sans 12px muted #7a5c48 uppercase letter-spacing 0.08em
   - 5 company names in DM Sans 15px font-weight 600 color #3a1f0e opacity-70: use real well-known company names relevant to the target audience

4. FEATURES (bg #f5ede0, padding 100px 48px):
   - H2 Playfair Display 40px centered color #3a1f0e: "Everything you need to [campaign goal]"
   - Subtitle DM Sans 16px centered color #7a5c48 margin-bottom 56px
   - 3-column grid (gap 24px): each card bg #f8f2e9, border 1px solid #d9c9b8, radius 16px, padding 32px
     • Icon circle: 52px, bg #67391b12, border 1px solid #67391b20, flex center — use an SVG icon inline (not emoji) relevant to the feature
     • H3 Playfair Display 20px color #3a1f0e margin-top 20px
     • Body DM Sans 14px color #7a5c48 line-height 1.7
     • Small "Learn more →" link in #67391b DM Sans 13px font-weight 600 margin-top 16px
   - Features must be directly relevant to the campaign objective (not generic)

5. HOW IT WORKS (bg #3a1f0e, padding 100px 48px, text-center):
   - H2 Playfair Display 40px color #fffcf8: "How it works"
   - Subtitle DM Sans 16px color rgba(255,252,248,0.65) margin-bottom 60px
   - 4-step horizontal flow (flex, gap 0, each step flex-1):
     • Step number circle: 44px, border 1.5px solid rgba(255,252,248,0.25), DM Sans 16px color #fffcf8
     • Connecting line between steps: 1px dashed rgba(255,252,248,0.2) — use flex and relative positioning
     • Step title DM Sans 14px font-weight 600 color #fffcf8 margin-top 12px
     • Step desc DM Sans 13px color rgba(255,252,248,0.6) margin-top 4px max-width 160px

━━━ PAGE 2 ━━━

6. STATS / RESULTS (bg #f5ede0, padding 100px 48px):
   - H2 Playfair Display 40px centered: "Results that speak for themselves"
   - 3-column stat cards (bg #f8f2e9, border #d9c9b8, radius 16px, padding 36px, text-center):
     • Huge Playfair Display 52px font-weight 700 color #67391b: the stat number
     • Label DM Sans 14px color #7a5c48 margin-top 8px
   - Use real-feeling stats tied to the campaign (e.g. "3.4×", "68%", "14 days")

7. TESTIMONIALS (bg #67391b, padding 100px 48px):
   - H2 Playfair Display 36px color #fffcf8 text-center margin-bottom 48px
   - 3-column grid of testimonial cards (bg rgba(255,252,248,0.08), border 1px solid rgba(255,252,248,0.12), radius 16px, padding 28px):
     • Quote marks " " Playfair Display 60px color rgba(255,252,248,0.2) line-height 0.8
     • Quote text Playfair Display italic 16px color #fffcf8 line-height 1.7
     • Avatar row: 40px circle (bg #fffcf81a) + Name DM Sans 14px font-weight 600 cream + Role DM Sans 12px cream muted
   - 3 different personas relevant to the target audience

8. PRICING (bg #f5ede0, padding 100px 48px):
   - H2 Playfair Display 40px centered color #3a1f0e
   - Subtitle DM Sans 16px centered color #7a5c48 margin-bottom 48px
   - 3 pricing cards (the middle one highlighted):
     • Normal cards: bg #f8f2e9, border #d9c9b8, radius 16px, padding 32px
     • Featured card: bg #67391b, border none, radius 16px, padding 32px, box-shadow 0 20px 60px rgba(103,57,27,0.35)
       — add "Most Popular" badge top-right (bg #fffcf8, text #67391b, DM Sans 11px)
     • Plan name DM Sans 12px uppercase letter-spacing 0.1em, Price Playfair Display 40px, feature list DM Sans 14px with ✓ checkmarks, CTA button
   - Make pricing relevant to campaign (startup / growth / enterprise tiers)

9. FAQ (bg #f8f2e9, padding 80px 48px, max-width 720px margin-auto):
   - H2 Playfair Display 36px centered color #3a1f0e margin-bottom 40px
   - 5 accordion-style FAQ items (each: border-bottom 1px solid #d9c9b8, padding 20px 0):
     • Question: DM Sans 16px font-weight 600 color #3a1f0e + "+" icon right
     • Answer: DM Sans 14px color #7a5c48 line-height 1.7 (show first answer open, others closed using details/summary HTML)
   - FAQs relevant to the campaign objective

10. FINAL CTA STRIP (bg #3a1f0e, padding 80px 48px, text-center):
    - H2 Playfair Display 44px color #fffcf8 line-height 1.2
    - Subtext DM Sans 16px color rgba(255,252,248,0.65) margin 16px 0 36px
    - Email capture row (flex, inline, gap 12px, max-width 480px margin-auto):
      • input: bg rgba(255,252,248,0.1), border 1px solid rgba(255,252,248,0.2), color #fffcf8, placeholder color rgba(255,252,248,0.5), padding 12px 18px, radius 8px, flex-1
      • button: bg #67391b or #fffcf8 (pick whichever contrasts more), padding 12px 28px, radius 8px
    - Fine print: "No credit card required · Cancel anytime" DM Sans 12px rgba(255,252,248,0.45) margin-top 14px

11. FOOTER (bg #67391b, padding 48px):
    - Top row (flex space-between):
      • Left: Lyzr logo img (height 26px, style="filter:brightness(10) invert(0)") + "CMO's Office" DM Sans 13px cream font-weight 600 + "AgenticOS" DM Sans 10px cream opacity-60 uppercase letter-spacing 0.1em
      • Center: 3 columns of footer links (Products, Company, Legal) each with 3–4 DM Sans 13px cream links
      • Right: Social icons row (LinkedIn, Twitter/X, GitHub) as simple SVG circles
    - Bottom strip (border-top 1px solid rgba(255,252,248,0.15), padding-top 20px, flex space-between):
      • "© 2026 Lyzr AI. All rights reserved." DM Sans 12px cream opacity-60
      • "Powered by Lyzr AgenticOS" DM Sans 12px cream opacity-60

QUALITY RULES:
- Use REAL campaign content — not Lorem Ipsum, not placeholders
- Every heading must use Playfair Display
- Every paragraph/label must use DM Sans
- Tailwind CDN for utilities: <script src="https://cdn.tailwindcss.com"></script>
- Add hover effects on buttons (opacity: 0.88 on hover, transition 0.15s)
- The page must look premium and polished, like a high-end SaaS product page
- Mobile responsive (use Tailwind sm: breakpoints)

Return ONLY the complete HTML document starting with <!DOCTYPE html> — no markdown, no explanation, nothing else.`;

  try {
    // Run both in parallel
    const [contentMsg, landingMsg] = await Promise.all([
      client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 4000,
        messages: [{ role: "user", content: contentPrompt }],
      }),
      client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 8000,
        messages: [{ role: "user", content: landingPagePrompt }],
      }),
    ]);

    const rawContent = contentMsg.content[0].type === "text" ? contentMsg.content[0].text : "";
    const rawHtml = landingMsg.content[0].type === "text" ? landingMsg.content[0].text : "";

    // Clean and parse JSON
    const cleaned = rawContent
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    let data;
    try {
      data = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("JSON parse error. Raw response:", rawContent.slice(0, 500));
      throw parseErr;
    }

    // Clean HTML (strip markdown fences if present)
    const htmlContent = rawHtml
      .replace(/^```html\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    data.landingPage = { htmlContent };

    return NextResponse.json(data);
  } catch (err) {
    console.error("campaign-content error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Failed to generate content", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
