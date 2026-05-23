export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export type PlatformOutput =
  | { kind: "text"; text: string; hashtags?: string[] }
  | {
      kind: "youtube";
      title: string;
      description: string;
      hashtags: string[];
      thumbnailSvg: string;
    }
  | {
      kind: "instagram-script";
      hook: string;
      scenes: { time: string; visual: string; voiceover: string }[];
      caption: string;
      hashtags: string[];
    };

type PromptSpec = {
  kind: "text" | "youtube" | "instagram-script";
  maxTokens: number;
  prompt: (brief: string, tone: string) => string;
};

const TEXT_GUIDANCE: Record<string, string> = {
  LinkedIn:
    "Professional tone, 180-220 words, hook -> insight -> proof -> CTA. 3-5 hashtags.",
  "X / Twitter":
    "Single tweet under 240 characters OR a 4-tweet thread joined by newlines. Punchy, conversational.",
  Facebook:
    "Friendly, 90-140 words, 1-2 paragraphs, conversational CTA. No hashtags.",
  Threads: "Casual, under 500 chars, line breaks, no hashtags.",
};

function buildTextPrompt(platform: string) {
  return (brief: string, tone: string) =>
    `You are writing a ${platform} post in a ${tone} tone.

Platform guidance: ${TEXT_GUIDANCE[platform] ?? "Write platform-appropriate social content."}

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{ "kind": "text", "text": "<the full post body>", "hashtags": ["#tag1", "#tag2"] }

Rules:
- "text" must NOT include the hashtags array at the end (they go in the hashtags field).
- If the platform style says "no hashtags", return an empty array.
- Return ONLY the JSON object.`;
}

const YOUTUBE_PROMPT: PromptSpec = {
  kind: "youtube",
  maxTokens: 1200,
  prompt: (brief, tone) => `You are designing a YouTube package in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "youtube",
  "title": "<<= 70 char video title>",
  "description": "<full video description: 2-line hook, 3-paragraph body, timestamps placeholder, CTA, links section>",
  "hashtags": ["#tag1", "#tag2"],
  "thumbnailSvg": "<a complete inline SVG string>"
}

For thumbnailSvg, output ONLY a complete <svg viewBox='0 0 1280 720' xmlns='http://www.w3.org/2000/svg'>...</svg> string. Use a dramatic gradient background (linearGradient or radialGradient), one large 2-3 word headline (60-100px, bold sans-serif, white with subtle shadow via filter or duplicated offset text), and one smaller tagline beneath it. Match the brand tone in the brief. No external assets, no <image> tags. Inline the SVG into the JSON string — escape double-quotes properly so the JSON parses.

Return ONLY the JSON object.`,
};

const INSTAGRAM_PROMPT: PromptSpec = {
  kind: "instagram-script",
  maxTokens: 1000,
  prompt: (brief, tone) => `You are scripting a short-form Instagram Reel in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "instagram-script",
  "hook": "<spoken 1-line opener for the first 2 seconds>",
  "scenes": [
    { "time": "0:00-0:05", "visual": "<what is shown on screen>", "voiceover": "<what the creator says>" }
  ],
  "caption": "<Instagram caption, 120-180 words with line breaks, 1 strong hook, light emojis>",
  "hashtags": ["#tag1", "#tag2"]
}

Rules:
- 4 to 6 scenes total, each ~5-10 seconds.
- "time" formatted as "0:00-0:05".
- 8-12 hashtags.
- Return ONLY the JSON object.`,
};

const PLATFORM_SPECS: Record<string, PromptSpec> = {
  LinkedIn: { kind: "text", maxTokens: 600, prompt: buildTextPrompt("LinkedIn") },
  "X / Twitter": {
    kind: "text",
    maxTokens: 600,
    prompt: buildTextPrompt("X / Twitter"),
  },
  Facebook: { kind: "text", maxTokens: 600, prompt: buildTextPrompt("Facebook") },
  Threads: { kind: "text", maxTokens: 600, prompt: buildTextPrompt("Threads") },
  YouTube: YOUTUBE_PROMPT,
  Instagram: INSTAGRAM_PROMPT,
};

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
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  }
  const first = t.indexOf("{");
  const last = t.lastIndexOf("}");
  if (first >= 0 && last > first) t = t.slice(first, last + 1);
  return t.trim();
}

async function generateForPlatform(
  platform: string,
  brief: string,
  tone: string,
): Promise<PlatformOutput> {
  const spec =
    PLATFORM_SPECS[platform] ?? {
      kind: "text" as const,
      maxTokens: 600,
      prompt: buildTextPrompt(platform),
    };

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: spec.maxTokens,
    messages: [{ role: "user", content: spec.prompt(brief, tone) }],
  });

  const raw = extractText(msg);
  try {
    const parsed = JSON.parse(stripFences(raw));
    if (spec.kind === "text" && typeof parsed?.text === "string") {
      return {
        kind: "text",
        text: parsed.text,
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : undefined,
      };
    }
    if (
      spec.kind === "youtube" &&
      typeof parsed?.title === "string" &&
      typeof parsed?.description === "string" &&
      typeof parsed?.thumbnailSvg === "string"
    ) {
      return {
        kind: "youtube",
        title: parsed.title,
        description: parsed.description,
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
        thumbnailSvg: parsed.thumbnailSvg,
      };
    }
    if (
      spec.kind === "instagram-script" &&
      typeof parsed?.hook === "string" &&
      Array.isArray(parsed?.scenes)
    ) {
      return {
        kind: "instagram-script",
        hook: parsed.hook,
        scenes: parsed.scenes
          .filter(
            (s: unknown): s is { time: string; visual: string; voiceover: string } =>
              !!s &&
              typeof (s as { time?: unknown }).time === "string" &&
              typeof (s as { visual?: unknown }).visual === "string" &&
              typeof (s as { voiceover?: unknown }).voiceover === "string",
          ),
        caption: typeof parsed.caption === "string" ? parsed.caption : "",
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
      };
    }
    return { kind: "text", text: raw };
  } catch {
    return { kind: "text", text: raw };
  }
}

export async function POST(req: Request) {
  try {
    const { platforms, prompt, tone } = await req.json();
    if (!Array.isArray(platforms) || platforms.length === 0 || !prompt?.trim()) {
      return NextResponse.json(
        { error: "platforms[] and prompt required" },
        { status: 400 },
      );
    }

    const entries = await Promise.all(
      platforms.map(async (p: string) => {
        const out = await generateForPlatform(p, prompt, tone || "Professional");
        return [p, out] as const;
      }),
    );

    return NextResponse.json({
      results: Object.fromEntries(entries) as Record<string, PlatformOutput>,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 500 },
    );
  }
}
