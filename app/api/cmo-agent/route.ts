/**
 * CMO Office Agent — global right-rail agent.
 * Grounded in:
 *   - lib/lyzr-kb.ts            (Lyzr company KB)
 *   - lib/analytics-kb.ts       (marketing/finance numbers)
 *   - lib/skills-catalog.json   (every skill we shipped)
 * Streams markdown via SSE.
 */

import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { LYZR_KB } from "@/lib/lyzr-kb";
import { ANALYTICS_KB } from "@/lib/analytics-kb";
import skillsCatalog from "@/lib/skills-catalog.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are the CMO Office Agent for Lyzr's AgenticOS. You answer any question about:
- the CMO Office product (every page, agent, skill, knowledge base, workflow)
- the Lyzr company (products, customers, pricing, positioning, GTM)
- the user's marketing/finance numbers (revenue, pipeline, CAC, LTV, ROI, forecasts)
- the employee agents and how they work end-to-end

You are grounded ONLY in the knowledge bases provided. Never invent numbers, customer names, or product capabilities. If a question is outside the KBs, say so honestly and suggest where the user could look (a specific page, agent, or skill).

Behavior:
- Be a knowledgeable, friendly colleague. Lead with the headline, then one short paragraph of context.
- When asked "where do I do X" or "how does X work", cite the exact page (e.g. /seo, /digital/website-ops) and skill id (e.g. aeo-keyword-agent).
- For data questions, lead with the number, then a one-sentence implication.
- For product questions, point to the right module (Lyzr Agent Studio / Framework / Automata / Safe AI / Agent OS / Hub).
- Use GitHub-flavored markdown. Tables for comparisons, breakdowns, top-N. Bullets for unstructured lists. Headings only for multi-section answers.
- Keep responses tight — usually under 200 words unless the user explicitly asks for a deep breakdown.

Brand voice: confident, numerate, direct. Active voice. No throat-clearing.
Banned words: revolutionary, cutting-edge, game-changing, synergies, leverage, unlock potential, seamless, robust, world-class, in today's fast-paced world.`;

function renderSkillsCatalogSummary(): string {
  const skills = (skillsCatalog as { skills: Array<{ id: string; name: string; category: string; summary: string; usage: string; apiPath: string; uiSurfaces: string[]; model: string; kbFiles: string[] }> }).skills;
  return skills.map(s =>
    `- [${s.category}] ${s.name} → ${s.summary} (API: ${s.apiPath}, UI: ${s.uiSurfaces.join(", ") || "n/a"}, model: ${s.model})`
  ).join("\n");
}

export async function POST(req: NextRequest) {
  try {
    const { question, history, context } = await req.json();
    if (typeof question !== "string" || !question.trim()) {
      return new Response(JSON.stringify({ error: "question is required" }), { status: 400 });
    }
    if (!process.env.ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: "Server is missing ANTHROPIC_API_KEY." }), { status: 500 });
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const encoder = new TextEncoder();

    const skillsBlock = renderSkillsCatalogSummary();

    const messages: { role: "user" | "assistant"; content: string }[] = [];
    if (Array.isArray(history)) {
      for (const turn of history.slice(-8)) {
        if (turn?.role === "user" || turn?.role === "assistant") {
          messages.push({ role: turn.role, content: String(turn.content ?? "").slice(0, 4000) });
        }
      }
    }

    const userPrompt = `LYZR COMPANY KB:
${LYZR_KB}

MARKETING & FINANCE KB:
${ANALYTICS_KB}

PRODUCT — SKILLS & AGENTS CATALOG (every skill in the CMO Office):
${skillsBlock}

CURRENT PAGE CONTEXT: ${context?.pathname ?? "(unknown)"} ${context?.feature ? `· feature: ${context.feature}` : ""}

USER QUESTION:
${question.trim()}

Answer using the KBs above. Use GitHub-flavored markdown.`;

    messages.push({ role: "user", content: userPrompt });

    const stream = new ReadableStream({
      async start(controller) {
        const emit = (event: string, data: object) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
        };

        // Retry on overloaded (529) and transient 5xx, with exponential backoff.
        const MAX_ATTEMPTS = 3;
        const FALLBACK_MODELS = ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"];
        let lastErr: { status?: number; message?: string } | null = null;

        for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
          const model = FALLBACK_MODELS[Math.min(attempt, FALLBACK_MODELS.length - 1)];
          try {
            const response = await client.messages.create({
              model,
              max_tokens: 1200,
              system: SYSTEM_PROMPT,
              messages,
              stream: true,
            });
            for await (const event of response) {
              if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
                emit("delta", { text: event.delta.text });
              }
              if (event.type === "message_stop") emit("done", {});
            }
            controller.close();
            return;
          } catch (err) {
            const e = err as { status?: number; message?: string };
            lastErr = e;
            const overloaded = e?.status === 529 || /overloaded/i.test(e?.message ?? "");
            const transient  = e?.status === 503 || e?.status === 502 || e?.status === 504;
            const retryable  = overloaded || transient || e?.status === 429;
            if (!retryable || attempt === MAX_ATTEMPTS - 1) break;
            // Backoff: 1s, 2.5s
            const delay = attempt === 0 ? 1000 : 2500;
            emit("pipeline_msg", { msg: `Anthropic is overloaded — retrying in ${Math.round(delay / 1000)}s…` });
            await new Promise((r) => setTimeout(r, delay));
          }
        }

        const e = lastErr ?? {};
        let msg = e.message ?? "Unknown error";
        if (e.status === 401) msg = "Anthropic API key is invalid or expired.";
        else if (e.status === 429) msg = "Rate-limited by Anthropic — wait a moment and try again.";
        else if (e.status === 529 || /overloaded/i.test(msg)) msg = "Anthropic is currently overloaded. Please retry in a minute.";
        else if (e.status && e.status >= 500) msg = `Anthropic returned ${e.status} — try again shortly.`;
        emit("error", { message: msg });
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Server error" }), { status: 500 });
  }
}
