import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { LYZR_KB } from "@/lib/lyzr-kb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Platform = "linkedin" | "twitter" | "blog" | "press";

const SYSTEM_PROMPT = `You are Lyzr's competitive content agent. You are given a recent post from a competitor and you write a Lyzr-native counter-post that lands in the same conversation — but on Lyzr's terms.

Hard rules:
- Ground every claim in the KB below. Never invent numbers, products, or customer names.
- Use real Lyzr product names: Lyzr Agent Studio, Lyzr Agent Framework, Lyzr Automata, Lyzr Safe AI, Lyzr Agent OS, Lyzr Hub.
- Do NOT name the competitor directly. Don't quote or paraphrase their post.
- Don't disparage. Reframe: state what Lyzr does and why it matters to the buyer, with one concrete number from the KB.
- Banned words: "revolutionary", "cutting-edge", "game-changing", "synergies", "leverage", "unlock potential", "seamless", "robust", "world-class".
- Brand voice: confident, numerate, direct. Active voice. No throat-clearing intros.

Format per platform:
- linkedin: 120–180 words. Hook in first line. 2–3 short paragraphs. End with one sharp CTA line. 3–5 hashtags on a final line.
- twitter: a thread of 4–6 tweets, each ≤270 chars. Number them 1/, 2/, … Last tweet has the CTA.
- blog: a 600–900-word LinkedIn-article-style post in markdown. Use one H1, 2–3 H2s, one bullet list, one bold pull-quote.
- press: a tight 180–250-word press-style note. Lead with the headline-style first line. Include one Lyzr customer name and one number. End with a CTA line.

Output ONLY the post body. No preamble, no commentary, no labels.`;

export async function POST(req: NextRequest) {
  try {
    const { competitor, platform, summary, link } = await req.json();

    if (!competitor || !platform || !summary) {
      return new Response(JSON.stringify({ error: "competitor, platform, summary are required" }), { status: 400 });
    }
    if (!["linkedin", "twitter", "blog", "press"].includes(platform)) {
      return new Response(JSON.stringify({ error: "invalid platform" }), { status: 400 });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: "Server is missing ANTHROPIC_API_KEY." }), { status: 500 });
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const encoder = new TextEncoder();

    const userPrompt = `LYZR KNOWLEDGE BASE:
${LYZR_KB}

COMPETITOR POST WE ARE COUNTERING:
- Competitor: ${competitor}
- Platform: ${platform}
- Summary of what they posted: ${summary}
${link ? `- Link: ${link}` : ""}

Write the Lyzr counter-post now. Target platform: ${platform}.`;

    const stream = new ReadableStream({
      async start(controller) {
        const emit = (event: string, data: object) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
        };
        try {
          const response = await client.messages.create({
            model: "claude-sonnet-4-6",
            max_tokens: platform === "blog" ? 2500 : 900,
            system: SYSTEM_PROMPT,
            messages: [{ role: "user", content: userPrompt }],
            stream: true,
          });
          for await (const event of response) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              emit("delta", { text: event.delta.text });
            }
            if (event.type === "message_stop") emit("done", {});
          }
        } catch (err) {
          const e = err as { status?: number; message?: string };
          let msg = e?.message ?? "Unknown error";
          if (e?.status === 401) msg = "Anthropic API key is invalid or expired.";
          else if (e?.status === 429) msg = "Rate-limited — wait and retry.";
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

// Avoid unused type lint
void (null as Platform | null);
