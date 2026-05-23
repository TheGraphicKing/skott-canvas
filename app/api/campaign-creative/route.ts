export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const LYZR_BRAND = `
Lyzr AgenticOS Brand:
- Logo: https://www.lyzr.ai/wp-content/uploads/2024/11/cropped_lyzr_logo_1.webp
- Primary brown: #67391b | Cream bg: #f5ede0 | Card: #f8f2e9
- Text dark: #3a1f0e | Text muted: #7a5c48 | Border: #d9c9b8
- Fonts: Playfair Display (headings) + DM Sans (body) from Google Fonts
- Aesthetic: warm, premium, earthy — like aged paper and leather
`;

export async function POST(req: Request) {
  const { brief, blogTitle, keyMessage } = await req.json();

  // Generate creative brief + social specs (JSON)
  const briefPrompt = `You are a creative director. Generate a creative direction document for this campaign as JSON.

Campaign: ${brief.name}
Objective: ${brief.objective}
Audience: ${brief.targetAudience}
Key Message: ${brief.keyMessage}
${blogTitle ? `Blog Title: ${blogTitle}` : ""}

Brand Context:
${LYZR_BRAND}

Return ONLY valid JSON (no markdown fences):
{
  "creativeBrief": {
    "visualTone": "2-sentence description of the visual tone and mood",
    "colorPalette": [
      { "name": "Primary Brown", "hex": "#67391b", "usage": "CTAs, headlines, key accents" },
      { "name": "Warm Cream", "hex": "#f5ede0", "usage": "Backgrounds, breathing space" },
      { "name": "accent color relevant to campaign", "hex": "#hex", "usage": "usage description" },
      { "name": "fourth color", "hex": "#hex", "usage": "usage description" }
    ],
    "typography": {
      "heading": "Playfair Display — 600 weight, tight tracking, for all display text",
      "body": "DM Sans — 400-500 weight, comfortable line-height 1.6",
      "accent": "DM Sans Bold — uppercase, wide tracking — for badges and labels"
    },
    "imageryStyle": "2 sentences describing photography/illustration style",
    "doList": ["Do item 1", "Do item 2", "Do item 3", "Do item 4"],
    "dontList": ["Don't item 1", "Don't item 2", "Don't item 3"],
    "moodKeywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
  },
  "socialGraphics": {
    "linkedin": {
      "spec": "Full design spec: describe layout, background color, text placement, image area",
      "copyOverlay": "Exact headline text to overlay on the graphic (max 8 words)",
      "dimensions": "1200×627px"
    },
    "instagram": {
      "spec": "Full design spec for square post",
      "copyOverlay": "Exact headline text for graphic (max 6 words)",
      "dimensions": "1080×1080px"
    },
    "twitter": {
      "spec": "Full design spec for Twitter/X card",
      "copyOverlay": "Exact headline text for graphic (max 8 words)",
      "dimensions": "1600×900px"
    }
  }
}`;

  // Generate all 4 banners in parallel (each as separate raw HTML call)
  const bannerPrompt = (width: number, height: number, label: string) => `Generate a SINGLE self-contained HTML ad banner for this campaign.

Campaign: ${brief.name}
Objective: ${brief.objective}
Key Message: ${keyMessage ?? brief.keyMessage}
Size: ${width}×${height}px (${label})

Brand:
${LYZR_BRAND}

STRICT REQUIREMENTS:
- Exactly ${width}px wide × ${height}px tall — set width/height on the outer div
- Self-contained: inline styles only, no external CSS files
- Include Google Fonts link for Playfair Display + DM Sans
- Background: warm cream #f5ede0 OR dark brown #67391b (pick whichever looks better for this size)
- Lyzr logo: <img src="https://www.lyzr.ai/wp-content/uploads/2024/11/cropped_lyzr_logo_1.webp" style="height:${height > 400 ? 22 : 16}px;${height > 400 ? "" : "filter:brightness(10);"}">
- Campaign headline in Playfair Display, key message in DM Sans
- CTA button in contrasting color
- "Powered by Lyzr AgenticOS" footer text in tiny DM Sans
- Visually polished — not a skeleton
- Return ONLY the complete HTML starting with <!DOCTYPE html>`;

  const emailHeaderPrompt = `Generate a self-contained HTML email header block for this campaign.

Campaign: ${brief.name}
Objective: ${brief.objective}
Key Message: ${keyMessage ?? brief.keyMessage}

Brand:
${LYZR_BRAND}

REQUIREMENTS:
- Width: 600px (standard email width)
- Height: ~200-240px
- Include Google Fonts link for Playfair Display + DM Sans
- Nav bar: Lyzr logo left, campaign name right — bg #67391b
- Hero area: campaign headline (Playfair Display 28px), subline (DM Sans 15px), CTA button
- Background: warm cream #f5ede0
- Return ONLY complete HTML starting with <!DOCTYPE html>`;

  try {
    const [briefRes, leaderboardRes, squareRes, storyRes, rectangleRes, emailHeaderRes] = await Promise.all([
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 3000, messages: [{ role: "user", content: briefPrompt }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 3000, messages: [{ role: "user", content: bannerPrompt(1200, 628, "Leaderboard / OG Image") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 3000, messages: [{ role: "user", content: bannerPrompt(1080, 1080, "Square — Instagram / LinkedIn") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 3000, messages: [{ role: "user", content: bannerPrompt(1080, 1920, "Story / Reel") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2000, messages: [{ role: "user", content: bannerPrompt(300, 250, "Rectangle — Display Ad") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2000, messages: [{ role: "user", content: emailHeaderPrompt }] }),
    ]);

    const getText = (msg: Anthropic.Message) =>
      msg.content[0].type === "text" ? msg.content[0].text.replace(/^```(?:html|json)?\s*/i, "").replace(/```\s*$/i, "").trim() : "";

    const briefData = JSON.parse(getText(briefRes));

    const result = {
      ...briefData,
      banners: {
        leaderboard: { html: getText(leaderboardRes), width: 1200, height: 628, label: "Leaderboard / OG Image" },
        square:      { html: getText(squareRes),      width: 1080, height: 1080, label: "Square — Instagram / LinkedIn" },
        story:       { html: getText(storyRes),       width: 1080, height: 1920, label: "Story / Reel" },
        rectangle:   { html: getText(rectangleRes),   width: 300,  height: 250,  label: "Rectangle — Display Ad" },
      },
      emailHeader: {
        html: getText(emailHeaderRes),
        subject: `${brief.name} — ${brief.objective}`,
        preheader: (brief.keyMessage as string)?.slice(0, 90) ?? "",
      },
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("campaign-creative error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to generate creatives", detail: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
