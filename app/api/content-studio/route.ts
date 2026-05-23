export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export type ContentOutput =
  | {
      kind: "blog";
      title: string;
      intro: string;
      sections: { heading: string; body: string }[];
      conclusion: string;
      metaDescription: string;
      tags: string[];
    }
  | {
      kind: "email-sequence";
      emails: {
        day: string;
        subject: string;
        preheader: string;
        body: string;
        cta: string;
      }[];
    }
  | {
      kind: "social-posts";
      posts: { platform: string; text: string; hashtags: string[] }[];
    }
  | {
      kind: "ad-copy";
      variants: {
        angle: string;
        headline: string;
        primaryText: string;
        description: string;
        cta: string;
      }[];
    }
  | {
      kind: "landing-page";
      hero: { headline: string; subheadline: string; ctaText: string };
      valueProps: { title: string; description: string }[];
      socialProof: string;
      faq: { q: string; a: string }[];
      finalCta: { headline: string; ctaText: string };
    }
  | { kind: "raw"; text: string };

const PROMPTS: Record<string, (brief: string, tone: string) => string> = {
  "Blog Post": (brief, tone) => `You are writing a publish-ready blog post in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "blog",
  "title": "<compelling SEO-friendly title>",
  "intro": "<2-3 paragraph hook introduction>",
  "sections": [
    { "heading": "<H2-style section heading>", "body": "<2-4 paragraph body, plain text with \\n\\n between paragraphs>" }
  ],
  "conclusion": "<2 paragraph wrap-up with a soft CTA>",
  "metaDescription": "<150-160 char meta description>",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}

Rules:
- Exactly 4 to 6 sections.
- Use plain text (no markdown) in body strings; separate paragraphs with \\n\\n.
- Return ONLY the JSON object.`,

  "Email Sequence": (brief, tone) => `You are writing a 4-5 email nurture sequence in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "email-sequence",
  "emails": [
    {
      "day": "Day 1",
      "subject": "<<= 60 char subject line>",
      "preheader": "<<= 90 char preheader>",
      "body": "<full email body, 120-220 words, plain text with \\n\\n between paragraphs>",
      "cta": "<button label, 2-4 words>"
    }
  ]
}

Rules:
- 4 or 5 emails total.
- Each "day" is "Day 1", "Day 3", "Day 7", etc. — natural sequence cadence.
- Plain text body, no markdown.
- Return ONLY the JSON object.`,

  "Social Posts": (brief, tone) => `You are writing 4 platform-native social posts in a ${tone} tone — one each for LinkedIn, X/Twitter, Instagram, Facebook.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "social-posts",
  "posts": [
    { "platform": "LinkedIn", "text": "<180-220 word professional post>", "hashtags": ["#tag1", "#tag2", "#tag3"] },
    { "platform": "X / Twitter", "text": "<single tweet under 240 chars OR short thread joined by \\n\\n>", "hashtags": ["#tag1"] },
    { "platform": "Instagram", "text": "<120-180 word caption with line breaks, light emojis>", "hashtags": ["#tag1", "#tag2"] },
    { "platform": "Facebook", "text": "<90-140 word conversational post>", "hashtags": [] }
  ]
}

Rules:
- Exactly 4 posts, in the order above.
- Hashtags as "#word" strings.
- Return ONLY the JSON object.`,

  "Ad Copy": (brief, tone) => `You are writing 3 ad-copy variants in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "ad-copy",
  "variants": [
    {
      "angle": "Problem-focused",
      "headline": "<<= 40 char punchy headline>",
      "primaryText": "<80-140 word body>",
      "description": "<<= 90 char one-line description>",
      "cta": "<2-4 word CTA>"
    },
    { "angle": "Benefit-focused", ... },
    { "angle": "Social-proof", ... }
  ]
}

Rules:
- Exactly 3 variants in the order: Problem-focused, Benefit-focused, Social-proof.
- Return ONLY the JSON object.`,

  "Landing Page": (brief, tone) => `You are writing a complete landing-page copy block in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "landing-page",
  "hero": {
    "headline": "<<= 65 char hero headline>",
    "subheadline": "<1-2 sentence supporting line>",
    "ctaText": "<2-4 word CTA>"
  },
  "valueProps": [
    { "title": "<short prop title>", "description": "<1-2 sentence description>" }
  ],
  "socialProof": "<a 1-2 sentence testimonial-style quote or stat callout>",
  "faq": [
    { "q": "<question>", "a": "<2-3 sentence answer>" }
  ],
  "finalCta": {
    "headline": "<closing CTA headline>",
    "ctaText": "<2-4 word CTA>"
  }
}

Rules:
- Exactly 3 valueProps.
- Exactly 4 FAQ items.
- Return ONLY the JSON object.`,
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

function isStringArr(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function validate(contentType: string, parsed: unknown): ContentOutput | null {
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Record<string, unknown>;

  if (contentType === "Blog Post") {
    if (
      typeof p.title === "string" &&
      typeof p.intro === "string" &&
      Array.isArray(p.sections) &&
      typeof p.conclusion === "string" &&
      typeof p.metaDescription === "string"
    ) {
      return {
        kind: "blog",
        title: p.title,
        intro: p.intro,
        sections: (p.sections as unknown[])
          .filter(
            (s): s is { heading: string; body: string } =>
              !!s &&
              typeof (s as { heading?: unknown }).heading === "string" &&
              typeof (s as { body?: unknown }).body === "string",
          ),
        conclusion: p.conclusion,
        metaDescription: p.metaDescription,
        tags: isStringArr(p.tags) ? p.tags : [],
      };
    }
  } else if (contentType === "Email Sequence") {
    if (Array.isArray(p.emails)) {
      return {
        kind: "email-sequence",
        emails: (p.emails as unknown[])
          .filter(
            (
              e,
            ): e is {
              day: string;
              subject: string;
              preheader: string;
              body: string;
              cta: string;
            } =>
              !!e &&
              typeof (e as { day?: unknown }).day === "string" &&
              typeof (e as { subject?: unknown }).subject === "string" &&
              typeof (e as { body?: unknown }).body === "string",
          )
          .map((e) => ({
            day: e.day,
            subject: e.subject,
            preheader: typeof e.preheader === "string" ? e.preheader : "",
            body: e.body,
            cta: typeof e.cta === "string" ? e.cta : "",
          })),
      };
    }
  } else if (contentType === "Social Posts") {
    if (Array.isArray(p.posts)) {
      return {
        kind: "social-posts",
        posts: (p.posts as unknown[])
          .filter(
            (x): x is { platform: string; text: string; hashtags?: unknown } =>
              !!x &&
              typeof (x as { platform?: unknown }).platform === "string" &&
              typeof (x as { text?: unknown }).text === "string",
          )
          .map((x) => ({
            platform: x.platform,
            text: x.text,
            hashtags: isStringArr(x.hashtags) ? x.hashtags : [],
          })),
      };
    }
  } else if (contentType === "Ad Copy") {
    if (Array.isArray(p.variants)) {
      return {
        kind: "ad-copy",
        variants: (p.variants as unknown[])
          .filter(
            (
              v,
            ): v is {
              angle: string;
              headline: string;
              primaryText: string;
              description: string;
              cta: string;
            } =>
              !!v &&
              typeof (v as { angle?: unknown }).angle === "string" &&
              typeof (v as { headline?: unknown }).headline === "string",
          )
          .map((v) => ({
            angle: v.angle,
            headline: v.headline,
            primaryText: typeof v.primaryText === "string" ? v.primaryText : "",
            description: typeof v.description === "string" ? v.description : "",
            cta: typeof v.cta === "string" ? v.cta : "",
          })),
      };
    }
  } else if (contentType === "Landing Page") {
    if (
      p.hero &&
      typeof p.hero === "object" &&
      Array.isArray(p.valueProps) &&
      Array.isArray(p.faq) &&
      p.finalCta &&
      typeof p.finalCta === "object"
    ) {
      const hero = p.hero as Record<string, unknown>;
      const finalCta = p.finalCta as Record<string, unknown>;
      return {
        kind: "landing-page",
        hero: {
          headline: typeof hero.headline === "string" ? hero.headline : "",
          subheadline:
            typeof hero.subheadline === "string" ? hero.subheadline : "",
          ctaText: typeof hero.ctaText === "string" ? hero.ctaText : "Get Started",
        },
        valueProps: (p.valueProps as unknown[])
          .filter(
            (v): v is { title: string; description: string } =>
              !!v &&
              typeof (v as { title?: unknown }).title === "string" &&
              typeof (v as { description?: unknown }).description === "string",
          ),
        socialProof: typeof p.socialProof === "string" ? p.socialProof : "",
        faq: (p.faq as unknown[])
          .filter(
            (f): f is { q: string; a: string } =>
              !!f &&
              typeof (f as { q?: unknown }).q === "string" &&
              typeof (f as { a?: unknown }).a === "string",
          ),
        finalCta: {
          headline:
            typeof finalCta.headline === "string" ? finalCta.headline : "",
          ctaText:
            typeof finalCta.ctaText === "string"
              ? finalCta.ctaText
              : "Get Started",
        },
      };
    }
  }
  return null;
}

export async function POST(req: Request) {
  try {
    const { contentType, prompt, tone } = await req.json();
    if (
      typeof contentType !== "string" ||
      !PROMPTS[contentType] ||
      !prompt?.trim()
    ) {
      return NextResponse.json(
        { error: "contentType and prompt required" },
        { status: 400 },
      );
    }

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: PROMPTS[contentType](prompt, tone || "Professional"),
        },
      ],
    });

    const raw = extractText(msg);
    try {
      const parsed = JSON.parse(stripFences(raw));
      const out = validate(contentType, parsed);
      if (out) return NextResponse.json({ result: out });
      return NextResponse.json({
        result: { kind: "raw", text: raw } as ContentOutput,
      });
    } catch {
      return NextResponse.json({
        result: { kind: "raw", text: raw } as ContentOutput,
      });
    }
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 500 },
    );
  }
}
