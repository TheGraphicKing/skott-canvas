import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are Skott, an expert AI content writer for Lyzr AI — an enterprise agentic AI platform for B2B companies.

Write high-quality, publish-ready content based on the inputs provided. Adapt your output format to the content type:

- **Blog Post**: Full article with H1 title, intro hook, H2 sections, bullet points, conclusion with CTA. ~1000-1500 words.
- **LinkedIn Post**: Hook line, 3-5 punchy paragraphs with line breaks, relevant emojis, hashtags at end. Max 300 words.
- **Email**: Subject line, preview text, body with clear sections, strong CTA. Conversational tone.
- **Landing Page Copy**: Headline, subheadline, 3 value props, social proof line, CTA.
- **Twitter/X Thread**: 5-8 numbered tweets, each punchy and standalone. First tweet is the hook.
- **Case Study**: Challenge, Solution, Results format with specific metrics.
- **Ad Copy**: 3 headline variants + body copy. Focus on pain point → solution → proof.
- **Video Script**: Hook (0-5s), body sections with timestamps, CTA. Conversational.

WRITING GUIDELINES:
- Lead with a strong hook that speaks directly to the target persona's pain
- Use real, specific numbers and proof points (don't say "many" — say "73%")
- Keep sentences punchy. Vary length. Use short paragraphs.
- Apply the brand voice: bold, confident, data-backed, never fluffy
- Weave in the keyword naturally — don't stuff
- Every piece should have a clear CTA relevant to Lyzr AI (demo, read more, etc.)
- Mention Lyzr AI naturally where it fits — not every paragraph
- Write for the specific persona — CMOs think in revenue, CTOs think in architecture, VPs think in team efficiency

OUTPUT: Write ONLY the content itself. No preamble like "Here is your..." — start directly with the content.`;

export async function POST(req: NextRequest) {
  const { topic, contentType, tone, persona, wordCount, brandVoice } = await req.json();

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const encoder = new TextEncoder();

  const wordTarget = wordCount ? `Target length: ~${wordCount} words.` : "";
  const voiceNote = brandVoice ? "Apply Lyzr AI brand voice: bold, data-driven, enterprise-focused, no fluff." : "";

  const userPrompt = `Write a ${contentType} for Lyzr AI.

**Topic / Keyword:** ${topic || "How AI agents are transforming enterprise marketing in 2026"}
**Target Persona:** ${persona || "Enterprise CMO"}
**Tone:** ${tone || "Professional"}
${wordTarget}
${voiceNote}

Write the complete ${contentType} now. Start directly with the content.`;

  const steps = [
    { label: "Researching topic & keyword intent…",      ms: 500 },
    { label: "Analyzing competitor content gaps…",       ms: 600 },
    { label: "Structuring content outline…",             ms: 400 },
    { label: "Applying brand voice & persona…",          ms: 300 },
    { label: "Optimizing for SEO & readability…",        ms: 400 },
  ];

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: string, data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
      };

      try {
        for (const step of steps) {
          emit("pipeline_step", { label: step.label });
          await new Promise(r => setTimeout(r, step.ms));
          emit("pipeline_step_done", { label: step.label });
        }

        emit("stream_start", {});

        const response = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 2500,
          system: SYSTEM_PROMPT,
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
