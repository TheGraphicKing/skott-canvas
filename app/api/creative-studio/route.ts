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

export type CreativeOutput =
  | { kind: "html"; html: string; width: number; height: number; label: string }
  | {
      kind: "brief";
      visualTone: string;
      colorPalette: { name: string; hex: string; usage: string }[];
      typography: { heading: string; body: string; accent: string };
      imageryStyle: string;
      doList: string[];
      dontList: string[];
      moodKeywords: string[];
    }
  | { kind: "raw"; text: string };

type BannerSpec = { kind: "banner"; width: number; height: number; label: string };
type AssetSpec =
  | BannerSpec
  | { kind: "email-header" }
  | { kind: "speaker-slide" }
  | { kind: "creative-brief" };

const ASSET_SPECS: Record<string, AssetSpec> = {
  "Banner — Hero (1920×1080)":             { kind: "banner", width: 1920, height: 1080, label: "Hero Banner" },
  "Banner — LinkedIn (1200×627)":          { kind: "banner", width: 1200, height: 627,  label: "LinkedIn" },
  "Banner — Twitter/X (1200×675)":         { kind: "banner", width: 1200, height: 675,  label: "Twitter/X" },
  "Banner — Instagram Square (1080×1080)": { kind: "banner", width: 1080, height: 1080, label: "Instagram Square" },
  "Banner — Instagram Story (1080×1920)":  { kind: "banner", width: 1080, height: 1920, label: "Instagram Story" },
  "Banner — Facebook (1200×630)":          { kind: "banner", width: 1200, height: 630,  label: "Facebook" },
  "Banner — Display Ad (300×250)":         { kind: "banner", width: 300,  height: 250,  label: "Display Ad" },
  "Email Header (600×200)":                { kind: "email-header" },
  "Social Graphic (1080×1080)":            { kind: "banner", width: 1080, height: 1080, label: "Social Graphic" },
  "Speaker Slide (1920×1080)":             { kind: "speaker-slide" },
  "Creative Brief":                        { kind: "creative-brief" },
};

const CONTENT_GUARDRAIL = `
CRITICAL CONTENT REQUIREMENT:
- Use the user's brief to write actual real-world headline copy, subtitle, and CTA text — never use "Headline here", "Subtitle here", "[Title]", "Lorem ipsum", or any other placeholder text.
- Every piece of copy in the image must be derived from or inferred from the user's brief.
- This must look like a publish-ready image, not a wireframe or skeleton.
- All text must be specific, vivid, and on-message — never empty.
`;

function htmlBannerPrompt(
  brandContext: string,
  brief: string,
  tone: string,
  width: number,
  height: number,
  label: string,
): string {
  return `Generate a SINGLE self-contained HTML creative asset based on this brief.

User Brief:
${brief}

Tone: ${tone}
Asset: ${label} (${width}×${height}px)

Brand context:
${brandContext}

STRICT REQUIREMENTS:
- Exactly ${width}px wide × ${height}px tall — set width and height on the outermost div.
- Self-contained: inline styles only, no external CSS files.
- Include <link> for Google Fonts: Playfair Display + DM Sans.
- Background: warm cream #f5ede0 OR dark brown #67391b (whichever fits the brief and tone).
- Lyzr logo: <img src="https://www.lyzr.ai/wp-content/uploads/2024/11/cropped_lyzr_logo_1.webp" style="height:${height > 400 ? 22 : 14}px;${height > 400 ? "" : "filter:brightness(10);"}">
- Big headline in Playfair Display (real copy from brief, not a placeholder).
- Subtitle/body in DM Sans (real supporting line from the brief).
- A CTA button in a contrasting color (real CTA text inferred from the brief — e.g. "Get Early Access", "Book a Demo", "Read the Report" — never "CTA here").
- Small "Powered by Lyzr AgenticOS" footer in tiny DM Sans where it fits.

${CONTENT_GUARDRAIL}

Return ONLY the complete HTML starting with <!DOCTYPE html>. No markdown fences, no commentary.`;
}

function emailHeaderPrompt(brandContext: string, brief: string, tone: string): string {
  return `Generate a self-contained HTML email header.

User Brief:
${brief}

Tone: ${tone}

Brand context:
${brandContext}

REQUIREMENTS:
- Width: 600px (standard email width), height ~200px.
- Include Google Fonts link for Playfair Display + DM Sans.
- Top nav bar: Lyzr logo left, short campaign/product name right — bg #67391b, text cream.
- Hero area: headline in Playfair Display 26px (real copy from brief), subtitle in DM Sans 14px (real copy), "Register Now" / "Read More" / "Get Started" CTA button (pick CTA from brief).
- Background: warm cream #f5ede0.
- Inline styles only.

${CONTENT_GUARDRAIL}

Return ONLY the complete HTML starting with <!DOCTYPE html>. No markdown fences.`;
}

function speakerSlidePrompt(brandContext: string, brief: string, tone: string): string {
  return `Generate a self-contained HTML speaker slide template.

User Brief:
${brief}

Tone: ${tone}

Brand context:
${brandContext}

REQUIREMENTS:
- Exactly 1920px wide × 1080px tall.
- Include Google Fonts link for Playfair Display + DM Sans.
- Layout: dark brown #67391b background, Lyzr logo top-left, brief/campaign name top-right.
- Center: large speaker name in Playfair Display 64px cream (use a credible-sounding speaker name OR a real speaker name inferred from the brief — never "[Speaker Name]").
- Below: title + company in DM Sans 28px muted cream (real-sounding, inferred from the brief context — never a placeholder).
- Bottom strip: brief name + date in small DM Sans (real copy inferred from the brief).
- Decorative: subtle warm geometric accent element.

${CONTENT_GUARDRAIL}

Return ONLY the complete HTML starting with <!DOCTYPE html>. No markdown fences.`;
}

function creativeBriefPrompt(brandContext: string, brief: string, tone: string): string {
  return `You are a creative director. Generate a creative direction document for the following brief, as JSON.

User Brief:
${brief}

Tone: ${tone}

Brand context:
${brandContext}

Return ONLY valid JSON (no markdown fences):
{
  "kind": "brief",
  "visualTone": "2-sentence description of the visual tone and mood tailored to this brief",
  "colorPalette": [
    { "name": "Primary Brown", "hex": "#67391b", "usage": "Headlines, CTAs, key accents" },
    { "name": "Warm Cream", "hex": "#f5ede0", "usage": "Backgrounds, breathing space" },
    { "name": "Accent color", "hex": "#hex", "usage": "usage description" },
    { "name": "Supporting color", "hex": "#hex", "usage": "usage description" }
  ],
  "typography": {
    "heading": "Playfair Display — 600 weight, tight tracking, for key messages",
    "body": "DM Sans — 400-500 weight, comfortable line-height 1.6",
    "accent": "DM Sans Bold — uppercase, wide tracking — for dates, labels, CTAs"
  },
  "imageryStyle": "2 sentences describing photography/illustration style appropriate for this brief",
  "doList": ["Do item 1", "Do item 2", "Do item 3", "Do item 4"],
  "dontList": ["Don't item 1", "Don't item 2", "Don't item 3"],
  "moodKeywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
}`;
}

function extractText(msg: Anthropic.Messages.Message): string {
  return msg.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("\n")
    .trim();
}

function stripFences(s: string): string {
  let t = s.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:html|json)?\s*/i, "").replace(/```\s*$/i, "");
  }
  return t.trim();
}

function stripJsonFences(s: string): string {
  let t = stripFences(s);
  const first = t.indexOf("{");
  const last = t.lastIndexOf("}");
  if (first >= 0 && last > first) t = t.slice(first, last + 1);
  return t.trim();
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}

function validateBrief(parsed: unknown): CreativeOutput | null {
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Record<string, unknown>;
  const palette = Array.isArray(p.colorPalette)
    ? (p.colorPalette as unknown[])
        .filter((c): c is Record<string, unknown> => !!c && typeof c === "object")
        .map((c) => ({
          name: asString(c.name, "Color"),
          hex: asString(c.hex, "#67391b"),
          usage: asString(c.usage, ""),
        }))
    : [];
  const typoRaw = (p.typography && typeof p.typography === "object" ? p.typography : {}) as Record<string, unknown>;
  return {
    kind: "brief",
    visualTone: asString(p.visualTone),
    colorPalette: palette,
    typography: {
      heading: asString(typoRaw.heading),
      body: asString(typoRaw.body),
      accent: asString(typoRaw.accent),
    },
    imageryStyle: asString(p.imageryStyle),
    doList: asStringArray(p.doList),
    dontList: asStringArray(p.dontList),
    moodKeywords: asStringArray(p.moodKeywords),
  };
}

async function generateBanner(
  brandContext: string,
  brief: string,
  tone: string,
  spec: BannerSpec,
): Promise<CreativeOutput> {
  const maxTokens = spec.width >= 1080 && spec.height >= 1080 ? 3000 : 2000;
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: maxTokens,
    messages: [
      {
        role: "user",
        content: htmlBannerPrompt(brandContext, brief, tone, spec.width, spec.height, spec.label),
      },
    ],
  });
  const raw = extractText(msg);
  const cleaned = stripFences(raw);
  if (/<!DOCTYPE/i.test(cleaned) || /<html/i.test(cleaned)) {
    return {
      kind: "html",
      html: cleaned,
      width: spec.width,
      height: spec.height,
      label: spec.label,
    };
  }
  return { kind: "raw", text: raw };
}

async function generateEmailHeader(
  brandContext: string,
  brief: string,
  tone: string,
): Promise<CreativeOutput> {
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    messages: [{ role: "user", content: emailHeaderPrompt(brandContext, brief, tone) }],
  });
  const raw = extractText(msg);
  const cleaned = stripFences(raw);
  if (/<!DOCTYPE/i.test(cleaned) || /<html/i.test(cleaned)) {
    return { kind: "html", html: cleaned, width: 600, height: 200, label: "Email Header" };
  }
  return { kind: "raw", text: raw };
}

async function generateSpeakerSlide(
  brandContext: string,
  brief: string,
  tone: string,
): Promise<CreativeOutput> {
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2500,
    messages: [{ role: "user", content: speakerSlidePrompt(brandContext, brief, tone) }],
  });
  const raw = extractText(msg);
  const cleaned = stripFences(raw);
  if (/<!DOCTYPE/i.test(cleaned) || /<html/i.test(cleaned)) {
    return { kind: "html", html: cleaned, width: 1920, height: 1080, label: "Speaker Slide" };
  }
  return { kind: "raw", text: raw };
}

async function generateCreativeBrief(
  brandContext: string,
  brief: string,
  tone: string,
): Promise<CreativeOutput> {
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    messages: [{ role: "user", content: creativeBriefPrompt(brandContext, brief, tone) }],
  });
  const raw = extractText(msg);
  try {
    const parsed = JSON.parse(stripJsonFences(raw));
    const out = validateBrief(parsed);
    if (out) return out;
    return { kind: "raw", text: raw };
  } catch {
    return { kind: "raw", text: raw };
  }
}

async function generateOne(
  assetType: string,
  brandContext: string,
  brief: string,
  tone: string,
): Promise<CreativeOutput> {
  const spec = ASSET_SPECS[assetType];
  if (!spec) return { kind: "raw", text: `Unknown asset type: ${assetType}` };
  if (spec.kind === "banner") return generateBanner(brandContext, brief, tone, spec);
  if (spec.kind === "email-header") return generateEmailHeader(brandContext, brief, tone);
  if (spec.kind === "speaker-slide") return generateSpeakerSlide(brandContext, brief, tone);
  return generateCreativeBrief(brandContext, brief, tone);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { assetTypes, brief, brand, tone } = body ?? {};

    if (
      !Array.isArray(assetTypes) ||
      assetTypes.length === 0 ||
      !assetTypes.every((t) => typeof t === "string" && !!ASSET_SPECS[t]) ||
      typeof brief !== "string" ||
      !brief.trim()
    ) {
      return NextResponse.json(
        { error: "assetTypes (non-empty array of known types) and brief required" },
        { status: 400 },
      );
    }

    const types = assetTypes as string[];
    const toneStr = typeof tone === "string" && tone ? tone : "Professional";
    const brandStr = typeof brand === "string" && brand.trim() ? brand.trim() : "";

    const brandContext = brandStr
      ? `${LYZR_BRAND}\n\nAdditional brand notes from user:\n${brandStr}`
      : LYZR_BRAND;

    const outs = await Promise.all(
      types.map((t) => generateOne(t, brandContext, brief, toneStr)),
    );

    const results: Record<string, CreativeOutput> = {};
    types.forEach((t, i) => {
      results[t] = outs[i];
    });

    return NextResponse.json({ results });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 500 },
    );
  }
}
