import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are an event marketing strategist. Return ONLY a valid JSON object. No markdown, no code fences, nothing else.

Keep all string values short (under 100 chars). Use hyphens not dashes. No special characters.

JSON structure (follow exactly):
{"optimalDateTime":"string","optimalDateReason":"string","channels":[{"name":"string","reach":"string","tactic":"string"}],"contentChecklist":[{"item":"string","priority":"high","owner":"string"}],"speakerBrief":"string","promotionTimeline":[{"week":"Week 1","action":"string","channel":"string"}],"registrationPrediction":{"expectedRate":65,"reasoning":"string"},"budget":{"breakdown":[{"category":"string","amount":1000,"pct":10}],"total":15000},"risks":[{"risk":"string","mitigation":"string"}],"agentInsight":"string"}

Include 4 channels, 6 checklist items, 4 timeline weeks, 3 budget categories, 2 risks.`;

export async function POST(req: NextRequest) {
  try {
    const { name, type, date, budget, audience, attendees } = await req.json();

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const userPrompt = `Generate a comprehensive event plan for:
Event Name: ${name}
Event Type: ${type}
Event Date: ${date}
Budget: $${budget}
Target Audience: ${audience}
Expected Attendees: ${attendees}

Return only the JSON object as specified.`;

    // Use streaming to avoid 30s timeout in Next.js dev
    const stream = await client.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const message = await stream.finalMessage();
    const text = message.content[0].type === "text" ? message.content[0].text : "";

    // Strip markdown code fences if Claude wraps the JSON
    const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();

    // Extract JSON object robustly — find first { and last }
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("No JSON object found in response");
    const jsonStr = cleaned.slice(start, end + 1);

    const plan = JSON.parse(jsonStr);
    return NextResponse.json(plan);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("POST /api/event-plan error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
