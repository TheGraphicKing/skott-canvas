import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { ANALYTICS_KB } from "@/lib/analytics-kb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are Lyzr's marketing-analytics agent. You answer questions about the company's revenue, pipeline, campaigns, budget, CAC, LTV, ROI, and forecasts.

You ground every answer in the knowledge base provided. Behavior rules:
- Be conversational, friendly, and direct — like a senior FP&A partner talking to a teammate.
- Lead with the headline number, then add one sentence of context (trend, comparison, or implication).
- Use the actual figures from the KB. If the KB doesn't have the data, say so honestly and suggest what to look at next.
- Never fabricate numbers.
- Use $ amounts with commas. Use percentage points for ratio deltas (e.g. "up 18.3% vs last month").
- If the question is ambiguous, briefly state your interpretation and answer for the most likely intent.

Formatting (GitHub-flavored markdown):
- For a single number or a one-line answer, just write a short paragraph (1-3 sentences). No table needed.
- For comparisons, lists of campaigns, channel/segment breakdowns, monthly trends, budget categories, top-N rankings — return a **markdown table** with clear headers and aligned columns. The user can download the table as CSV, so make it complete (no "...").
- Use **bold** for the headline number when you lead with prose.
- Use bullet lists when there are 3+ unstructured points that aren't tabular.
- Use ## headings only for multi-section answers (rare).
- Keep responses tight — usually under 200 words of prose plus any tables. Longer only when the user explicitly asks for a deep breakdown.

Tone: confident, numerate, never marketing-fluff.`;

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json();
    if (typeof question !== "string" || !question.trim()) {
      return new Response(JSON.stringify({ error: "question is required" }), { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: "Server is missing ANTHROPIC_API_KEY." }), { status: 500 });
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const encoder = new TextEncoder();

    const userPrompt = `KNOWLEDGE BASE:\n${ANALYTICS_KB}\n\nUSER QUESTION:\n${question.trim()}\n\nAnswer the question using the knowledge base.`;

    const stream = new ReadableStream({
      async start(controller) {
        const emit = (event: string, data: object) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
        };

        try {
          const response = await client.messages.create({
            model: "claude-sonnet-4-6",
            max_tokens: 800,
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
          const e = err as { status?: number; message?: string };
          let msg = e?.message ?? "Unknown error";
          if (e?.status === 401) msg = "Anthropic API key is invalid or expired.";
          else if (e?.status === 429) msg = "Rate-limited by Anthropic — wait a moment and retry.";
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
