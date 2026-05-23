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
  const { event } = await req.json();

  const eventContext = `
Event Name: ${event.name}
Event Type: ${event.type}
Event Date: ${event.date}
Expected Attendees: ${event.attendees}
Target Audience: ${event.audience}
Budget: $${event.budget}
`;

  const briefPrompt = `You are a creative director. Generate a creative direction document for this event as JSON.

${eventContext}
Brand Context:
${LYZR_BRAND}

Return ONLY valid JSON (no markdown fences):
{
  "creativeBrief": {
    "visualTone": "2-sentence description of the visual tone and mood for this event",
    "colorPalette": [
      { "name": "Primary Brown", "hex": "#67391b", "usage": "Headlines, CTAs, key accents" },
      { "name": "Warm Cream", "hex": "#f5ede0", "usage": "Backgrounds, breathing space" },
      { "name": "Event accent color", "hex": "#hex", "usage": "usage description" },
      { "name": "Supporting color", "hex": "#hex", "usage": "usage description" }
    ],
    "typography": {
      "heading": "Playfair Display — 600 weight, tight tracking, for event name and key messages",
      "body": "DM Sans — 400-500 weight, comfortable line-height 1.6",
      "accent": "DM Sans Bold — uppercase, wide tracking — for dates, labels, CTAs"
    },
    "imageryStyle": "2 sentences describing photography/illustration style appropriate for this event",
    "doList": ["Do item 1", "Do item 2", "Do item 3", "Do item 4"],
    "dontList": ["Don't item 1", "Don't item 2", "Don't item 3"],
    "moodKeywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
  }
}`;

  const htmlBanner = (width: number, height: number, label: string, extra = "") => `
Generate a SINGLE self-contained HTML creative asset for this event.

${eventContext}
Asset: ${label} (${width}×${height}px)
Brand:
${LYZR_BRAND}
${extra}

STRICT REQUIREMENTS:
- Exactly ${width}px wide × ${height}px tall — set width and height on the outermost div
- Self-contained: inline styles only, no external CSS files
- Include Google Fonts link for Playfair Display + DM Sans
- Background: warm cream #f5ede0 OR dark brown #67391b (pick whichever suits this asset)
- Lyzr logo: <img src="https://www.lyzr.ai/wp-content/uploads/2024/11/cropped_lyzr_logo_1.webp" style="height:${height > 400 ? 22 : 16}px;${height > 400 ? "" : "filter:brightness(10);"}">
- Event name prominently in Playfair Display, date + audience in DM Sans
- CTA: "Register Now" button in contrasting color
- "Powered by Lyzr AgenticOS" footer in tiny DM Sans
- Visually polished — not a skeleton
- Return ONLY the complete HTML starting with <!DOCTYPE html>`;

  const speakerSlidePrompt = `Generate a self-contained HTML speaker slide template for this event.

${eventContext}
Brand:
${LYZR_BRAND}

REQUIREMENTS:
- Exactly 1920px wide × 1080px tall
- Include Google Fonts link for Playfair Display + DM Sans
- Layout: dark brown #67391b background, logo top-left, event name top-right
- Center: large "[Speaker Name]" placeholder in Playfair Display 64px cream
- Below: "[Title / Company]" in DM Sans 28px muted cream
- Bottom strip: event name + date in small DM Sans
- Decorative: subtle warm geometric accent element
- Return ONLY complete HTML starting with <!DOCTYPE html>`;

  const landingPagePrompt = `Generate a complete, self-contained HTML event landing page for this event.

${eventContext}
Brand:
${LYZR_BRAND}

REQUIREMENTS:
- Full responsive page, viewport width (max-width 1200px centered)
- Include Google Fonts link for Playfair Display + DM Sans
- Sections in order:
  1. NAV: sticky, bg #67391b, Lyzr logo left, "Register Now" CTA button right (cream)
  2. HERO: full-width, dark brown bg, large event name (Playfair Display 64px cream), event type + date pill, 1-sentence description, big "Register Now" + "Learn More" buttons, subtle warm gradient overlay
  3. ABOUT: warm cream bg, "About This Event" heading, 2-paragraph description, 3 key stat cards (expected attendees, date, audience)
  4. WHY ATTEND: 4 reason cards in 2×2 grid, icon + heading + 1-sentence each
  5. SPEAKERS: "Speakers & Topics" section, 2 placeholder speaker cards (avatar circle + [Speaker Name] + [Title, Company] + topic pill)
  6. AGENDA: simple 3-item timeline with time slots and session names
  7. REGISTRATION: centered CTA section, bg #67391b, headline "Secure Your Spot", date/attendees details, big "Register Now" form placeholder (name, email, company inputs + submit button)
  8. FOOTER: dark, logo, event name, copyright
- All styles inline, no external CSS
- Visually polished, not a skeleton — use real placeholder text relevant to the event
- Return ONLY the complete HTML starting with <!DOCTYPE html>`;

  const emailHeaderPrompt = `Generate a self-contained HTML email header for this event.

${eventContext}
Brand:
${LYZR_BRAND}

REQUIREMENTS:
- Width: 600px (standard email width), height ~200px
- Include Google Fonts link for Playfair Display + DM Sans
- Nav bar: Lyzr logo left, event name right — bg #67391b, text cream
- Hero area: event name (Playfair Display 26px), date + audience (DM Sans 14px), "Register Now" CTA button
- Background: warm cream #f5ede0
- Return ONLY complete HTML starting with <!DOCTYPE html>`;

  try {
    const getText = (msg: Anthropic.Message) =>
      msg.content[0].type === "text" ? msg.content[0].text.replace(/^```(?:html|json)?\s*/i, "").replace(/```\s*$/i, "").trim() : "";

    const [
      briefRes,
      landingPageRes,
      eventBannerRes,
      linkedinRes,
      twitterRes,
      igSquareRes,
      igStoryRes,
      facebookRes,
      emailHeaderRes,
      speakerSlideRes,
    ] = await Promise.all([
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2000, messages: [{ role: "user", content: briefPrompt }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 6000, messages: [{ role: "user", content: landingPagePrompt }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 3000, messages: [{ role: "user", content: htmlBanner(1920, 1080, "Event Banner — Main Hero") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2500, messages: [{ role: "user", content: htmlBanner(1200, 627, "LinkedIn Post Graphic") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2500, messages: [{ role: "user", content: htmlBanner(1200, 675, "Twitter/X Post Graphic") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2500, messages: [{ role: "user", content: htmlBanner(1080, 1080, "Instagram Square Post") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2500, messages: [{ role: "user", content: htmlBanner(1080, 1920, "Instagram Story / Reel") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2500, messages: [{ role: "user", content: htmlBanner(1200, 630, "Facebook Post Graphic") }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2000, messages: [{ role: "user", content: emailHeaderPrompt }] }),
      client.messages.create({ model: "claude-sonnet-4-6", max_tokens: 2500, messages: [{ role: "user", content: speakerSlidePrompt }] }),
    ]);

    const briefData = JSON.parse(getText(briefRes));

    const result = {
      ...briefData,
      landingPage: { html: getText(landingPageRes), label: "Event Landing Page" },
      eventBanner: { html: getText(eventBannerRes), width: 1920, height: 1080, label: "Event Banner" },
      socialGraphics: {
        linkedin:       { html: getText(linkedinRes),  width: 1200, height: 627,  label: "LinkedIn" },
        twitter:        { html: getText(twitterRes),   width: 1200, height: 675,  label: "Twitter/X" },
        instagramSquare:{ html: getText(igSquareRes),  width: 1080, height: 1080, label: "Instagram Square" },
        instagramStory: { html: getText(igStoryRes),   width: 1080, height: 1920, label: "Instagram Story" },
        facebook:       { html: getText(facebookRes),  width: 1200, height: 630,  label: "Facebook" },
      },
      emailHeader: {
        html: getText(emailHeaderRes),
        width: 600, height: 200,
        label: "Email Header",
        subject: `You're Invited: ${event.name}`,
        preheader: `Join us ${event.date} — ${event.audience}`,
      },
      speakerSlide: { html: getText(speakerSlideRes), width: 1920, height: 1080, label: "Speaker Slide Template" },
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("event-creative error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to generate event creatives", detail: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
