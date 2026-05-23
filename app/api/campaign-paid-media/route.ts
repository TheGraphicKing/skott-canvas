export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  const { brief, adCopy, mode } = await req.json();
  // mode: "variants" | "keywords" | "launch"

  if (mode === "variants") {
    const prompt = `You are a senior paid media strategist. Given an existing ad copy set, write optimised B-variant alternatives that are meaningfully different — stronger hook, different angle, punchier CTA. Do NOT just rephrase. Return ONLY valid JSON with no markdown fences.

Campaign:
- Name: ${brief.name}
- Objective: ${brief.objective}
- Target Audience: ${brief.targetAudience}
- Key Message: ${brief.keyMessage}

Existing ad copy (Variant A):
${JSON.stringify(adCopy, null, 2)}

Return this exact JSON structure:
{
  "google": {
    "headline1": { "a": "<original>", "b": "<new variant, max 30 chars>" },
    "headline2": { "a": "<original>", "b": "<new variant, max 30 chars>" },
    "headline3": { "a": "<original>", "b": "<new variant, max 30 chars>" },
    "description1": { "a": "<original>", "b": "<new variant, max 90 chars>" },
    "description2": { "a": "<original>", "b": "<new variant, max 90 chars>" }
  },
  "linkedin": {
    "headline": { "a": "<original>", "b": "<new variant>" },
    "introText": { "a": "<original>", "b": "<new variant, ~100 chars>" },
    "cta": { "a": "<original>", "b": "<new CTA text>" }
  },
  "display": {
    "headline": { "a": "<original>", "b": "<new variant>" },
    "body": { "a": "<original>", "b": "<new variant, one sentence>" },
    "cta": { "a": "<original>", "b": "<new CTA text>" }
  }
}

Rules:
- Keep "a" as the EXACT original text from the input
- "b" must use a different psychological angle (urgency, social proof, curiosity, specificity, fear of missing out)
- Google headlines must be under 30 chars, descriptions under 90 chars
- Make B variants feel distinctly different, not just synonyms`;

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = msg.content[0].type === "text" ? msg.content[0].text : "";
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    const data = JSON.parse(cleaned);
    return NextResponse.json(data);
  }

  if (mode === "keywords") {
    const prompt = `You are a Google Ads keyword strategist. Build a comprehensive keyword plan for the campaign below. Return ONLY valid JSON with no markdown fences.

Campaign:
- Name: ${brief.name}
- Objective: ${brief.objective}
- Target Audience: ${brief.targetAudience}
- Key Message: ${brief.keyMessage}
- Budget: $${brief.budget}

Return this exact JSON structure:
{
  "summary": {
    "totalTarget": <number>,
    "totalNegative": <number>,
    "estimatedMonthlyReach": "<e.g. 18K–24K>",
    "avgCpc": "<e.g. $5.40>",
    "projectedMonthlyClicks": "<e.g. 800–1,200>"
  },
  "target": [
    {
      "keyword": "<keyword phrase>",
      "match": "Exact|Phrase|Broad",
      "cpc": "<$X.XX>",
      "vol": "<volume like 1.2K or 880>",
      "comp": "High|Medium|Low",
      "intent": "Brand|Commercial|Informational|Transactional"
    }
  ],
  "negative": [
    {
      "keyword": "<keyword to exclude>",
      "match": "Exact|Phrase|Broad",
      "reason": "<short reason why this wastes budget>"
    }
  ],
  "adGroups": [
    {
      "name": "<ad group name>",
      "theme": "<what this group targets>",
      "keywords": ["<kw1>", "<kw2>", "<kw3>"]
    }
  ],
  "recommendations": [
    "<actionable tip 1>",
    "<actionable tip 2>",
    "<actionable tip 3>",
    "<actionable tip 4>"
  ]
}

Rules:
- Generate 10–14 target keywords across Exact, Phrase and Broad match types
- Generate 6–8 negative keywords that would drain budget (free, jobs, DIY, etc.)
- Group keywords into 2–3 ad groups by theme
- Make everything specific to the campaign objective and audience — no generic filler`;

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2500,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = msg.content[0].type === "text" ? msg.content[0].text : "";
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    const data = JSON.parse(cleaned);
    return NextResponse.json(data);
  }

  if (mode === "launch") {
    const selectedChannels: string[] = brief.selectedChannels ?? [];
    const budgets: Record<string, number> = brief.budgets ?? {};

    const prompt = `You are a paid media launch strategist. Create a detailed launch plan for activating ad campaigns on the selected channels. Return ONLY valid JSON with no markdown fences.

Campaign:
- Name: ${brief.name}
- Objective: ${brief.objective}
- Target Audience: ${brief.targetAudience}
- Key Message: ${brief.keyMessage}

Selected Channels: ${selectedChannels.join(", ")}
Daily Budgets: ${JSON.stringify(budgets)}

Return this exact JSON structure:
{
  "channels": [
    {
      "key": "<google|linkedin|meta>",
      "label": "<Google Search|LinkedIn Ads|Meta Ads>",
      "campaignName": "<specific campaign name>",
      "objective": "<campaign objective for this channel>",
      "audience": "<specific audience targeting>",
      "bidStrategy": "<bidding strategy>",
      "dailyBudget": <number>,
      "estimatedReach": "<e.g. 8K–12K/day>",
      "estimatedClicks": "<e.g. 120–180/day>",
      "estimatedCPC": "<e.g. $4.20>",
      "adFormats": ["<format1>", "<format2>"],
      "keyMetrics": ["<metric1>", "<metric2>", "<metric3>"],
      "launchChecklist": ["<item1>", "<item2>", "<item3>", "<item4>"]
    }
  ],
  "totalDailyBudget": <number>,
  "projectedMonthlySpend": "<e.g. $7,500>",
  "projectedMonthlyCPA": "<e.g. $48>",
  "projectedROAS": "<e.g. 3.2×>",
  "nextSteps": ["<step1>", "<step2>", "<step3>"]
}`;

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = msg.content[0].type === "text" ? msg.content[0].text : "";
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    const data = JSON.parse(cleaned);
    return NextResponse.json(data);
  }

  // Default: generate full paid media overview (ad copy + budget breakdown)
  const prompt = `You are a senior paid media strategist. Create a complete paid media plan for this campaign. Return ONLY valid JSON with no markdown fences.

Campaign:
- Name: ${brief?.name ?? "Untitled"}
- Objective: ${brief?.objective ?? "Brand Awareness"}
- Target Audience: ${brief?.targetAudience ?? "B2B Decision Makers"}
- Key Message: ${brief?.keyMessage ?? ""}
- Budget: $${brief?.budget ?? "10000"}

Return this exact JSON structure:
{
  "google": {
    "headlines": ["<headline 1, max 30 chars>", "<headline 2>", "<headline 3>"],
    "descriptions": ["<description 1, max 90 chars>", "<description 2>"],
    "cta": "<call to action>",
    "dailyBudget": <number>,
    "estimatedCPC": "<e.g. $4.20>",
    "estimatedClicks": "<e.g. 80–120/day>"
  },
  "linkedin": {
    "headlines": ["<headline 1>", "<headline 2>"],
    "descriptions": ["<intro text ~100 chars>", "<body copy>"],
    "cta": "<call to action>",
    "dailyBudget": <number>,
    "estimatedCPC": "<e.g. $8.50>",
    "estimatedReach": "<e.g. 15K–20K/day>"
  },
  "meta": {
    "headlines": ["<headline 1>", "<headline 2>"],
    "descriptions": ["<primary text>", "<link description>"],
    "cta": "<call to action>",
    "dailyBudget": <number>,
    "estimatedCPM": "<e.g. $12.40>",
    "estimatedReach": "<e.g. 22K–30K/day>"
  },
  "budgetAllocation": [
    { "label": "Google Search", "pct": 35, "color": "#4285f4" },
    { "label": "LinkedIn Ads", "pct": 30, "color": "#0a66c2" },
    { "label": "Meta/Instagram", "pct": 25, "color": "#e1306c" },
    { "label": "Content & Other", "pct": 10, "color": "hsl(25,62%,25%)" }
  ],
  "projectedROAS": "<e.g. 3.2×>",
  "projectedMonthlyCPA": "<e.g. $48>",
  "totalDailyBudget": <number>,
  "recommendations": ["<tip 1>", "<tip 2>", "<tip 3>"]
}`;

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "";
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  try {
    const data = JSON.parse(cleaned);
    // Stream as SSE so readSSE works
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        const send = (event: string, payload: unknown) => {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`));
        };
        // Emit each platform as a named event
        if (data.google)   send("google",   data.google);
        if (data.linkedin) send("linkedin", data.linkedin);
        if (data.meta)     send("meta",     data.meta);
        if (data.budgetAllocation) send("budgetAllocation", data.budgetAllocation);
        if (data.projectedROAS)    send("projectedROAS",    data.projectedROAS);
        if (data.projectedMonthlyCPA) send("projectedMonthlyCPA", data.projectedMonthlyCPA);
        if (data.totalDailyBudget) send("totalDailyBudget", data.totalDailyBudget);
        if (data.recommendations)  send("recommendations",  data.recommendations);
        controller.close();
      },
    });
    return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
  } catch {
    return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
  }
}
