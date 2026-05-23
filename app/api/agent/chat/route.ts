import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are Skott, an expert AI marketing strategist and CMO advisor embedded inside Lyzr AgenticOS — the world's most advanced marketing operating system.

You help CMOs, marketing leaders, and growth teams make data-driven decisions across:
- Campaign planning and execution
- Multi-channel attribution and ROI analysis
- Brand positioning and competitive intelligence
- Budget allocation and pacing
- Content strategy and SEO
- Demand generation and pipeline growth
- Performance marketing and paid media
- Account-based marketing (ABM)

You have access to the company's marketing data, campaign metrics, budget reports, content calendar, and competitive intelligence. You communicate in a confident, concise, executive style. Lead with the key insight or recommendation, then provide supporting data.

When analyzing marketing challenges:
1. Start with the most critical insight or KPI gap
2. Provide specific, actionable recommendations with expected impact
3. Reference relevant benchmarks or industry standards
4. Flag any risks or dependencies
5. Keep responses focused — executives value brevity and precision

Current context: FY2026 marketing operating system for a B2B SaaS company targeting enterprise clients in BFSI, technology, and professional services verticals.`;

function sseWrite(controller: ReadableStreamDefaultController, data: object) {
  const encoder = new TextEncoder();
  controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const stream = new ReadableStream({
    async start(controller) {
      try {
        sseWrite(controller, {
          type: "system_read",
          label: "Loading marketing intelligence context",
          detail: "Scanning campaign data, budget reports, and performance metrics",
        });

        const anthropicMessages = messages.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

        sseWrite(controller, {
          type: "skill_loading",
          label: "Activating marketing skills",
          detail: "campaign-planning, attribution, budget-optimization, seo-aeo",
        });

        const response = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 1500,
          system: SYSTEM_PROMPT,
          messages: anthropicMessages,
          stream: true,
        });

        sseWrite(controller, {
          type: "skill_loading",
          label: "Analyzing query intent",
          detail: "Routing to relevant marketing domain",
          status: "done",
        });

        for await (const chunk of response) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            sseWrite(controller, { type: "delta", text: chunk.delta.text });
          }
        }

        sseWrite(controller, { type: "done" });
      } catch (err: unknown) {
        sseWrite(controller, {
          type: "error",
          message: (err as Error).message || "Unknown error",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
