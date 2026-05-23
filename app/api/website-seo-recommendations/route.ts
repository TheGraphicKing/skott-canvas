export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  const { auditResult, siteUrl } = await req.json();

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, payload: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`));
      };

      try {
        send("status", { message: "Analyzing audit scores…" });

        const prompt = `You are an SEO and AI-discoverability strategist. Given the following website audit scores, generate a detailed improvement plan organized into 4 categories. Return ONLY valid JSON with no markdown fences.

Website: ${siteUrl ?? "unknown"}
Audit Scores:
- Discovery: ${auditResult?.discovery?.score ?? 0}/20
- Identity: ${auditResult?.identity?.score ?? 0}/20
- Auth & Trust: ${auditResult?.auth?.score ?? 0}/30
- UX: ${auditResult?.ux?.score ?? 0}/10
- Total: ${auditResult?.summary?.totalScore ?? 0}/80

Audit breakdown details:
${JSON.stringify({
  discovery: auditResult?.discovery?.breakdown ?? [],
  identity: auditResult?.identity?.breakdown ?? [],
  auth: auditResult?.auth?.breakdown ?? [],
  ux: auditResult?.ux?.breakdown ?? [],
}, null, 2)}

Return this exact JSON structure:
{
  "categories": [
    {
      "id": "auth",
      "label": "Auth & Access",
      "currentScore": <number>,
      "maxScore": 30,
      "potentialGain": <number, max points achievable>,
      "color": "#16a34a",
      "items": [
        {
          "id": "<unique-slug>",
          "title": "<improvement title>",
          "points": <number, how many pts this adds>,
          "effort": "Low|Medium|High",
          "priority": "Critical|High|Medium|Low",
          "description": "<1 sentence what to do>",
          "howTo": "<1-2 sentences specific implementation steps>",
          "completed": false
        }
      ]
    },
    {
      "id": "discovery",
      "label": "Discovery",
      "currentScore": <number>,
      "maxScore": 20,
      "potentialGain": <number>,
      "color": "#2563eb",
      "items": [...]
    },
    {
      "id": "identity",
      "label": "Identity & Brand",
      "currentScore": <number>,
      "maxScore": 20,
      "potentialGain": <number>,
      "color": "hsl(25,62%,25%)",
      "items": [...]
    },
    {
      "id": "ux",
      "label": "UX & Conversion",
      "currentScore": <number>,
      "maxScore": 10,
      "potentialGain": <number>,
      "color": "#d97706",
      "items": [...]
    }
  ],
  "quickWins": ["<short win 1>", "<short win 2>", "<short win 3>"],
  "estimatedScoreAfter": <number>,
  "topPriority": "<single most important action to take first>"
}

Rules:
- Auth items should include: OpenAPI spec, Web Bot Auth directory, OAuth metadata, agent auth flow, MCP auth, crawler reachability (ChatGPT, Claude, Google-Extended, DeepSeek)
- Discovery items should include: category share of voice, Wikipedia/Wikidata entity, developer resources, ChatGPT app listing, agent platform configs, skills.sh, semantic search, citation quality
- Generate exactly 5 items per category (no more), sorted by points descending
- Only include items the site is MISSING (based on breakdown failures)
- effort: Low = under 2 hrs, Medium = 2-8 hrs, High = 8+ hrs
- points must be realistic (1-7 pts each)
- estimatedScoreAfter should not exceed 80`;

        send("status", { message: "Generating SEO recommendations…" });

        const msg = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 8000,
          messages: [{ role: "user", content: prompt }],
        });

        const raw = msg.content[0].type === "text" ? msg.content[0].text : "{}";
        const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();

        let data: unknown;
        try {
          data = JSON.parse(cleaned);
        } catch {
          // Truncated JSON — find the last complete category object and close the structure
          const lastCategoryEnd = cleaned.lastIndexOf('}', cleaned.lastIndexOf('"items"'));
          const truncated = cleaned.substring(0, lastCategoryEnd > 0 ? lastCategoryEnd + 1 : cleaned.length);
          // Try to close open arrays/objects by counting brackets
          let open = 0;
          for (const ch of truncated) { if (ch === '{' || ch === '[') open++; else if (ch === '}' || ch === ']') open--; }
          const closing = Array.from({ length: Math.max(open, 0) }, (_, i) =>
            truncated.split('').filter(c => c === '[').length > truncated.split('').filter(c => c === ']').length && i === 0 ? ']' : '}'
          ).join('');
          data = JSON.parse(truncated + closing + ',"quickWins":[],"estimatedScoreAfter":80,"topPriority":"See individual category items"}');
        }

        send("recommendations", data);
        send("done", { message: "SEO recommendations ready" });
      } catch (err: unknown) {
        send("error", { message: err instanceof Error ? err.message : "Failed to generate recommendations" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}
