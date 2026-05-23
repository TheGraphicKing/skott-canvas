import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert event marketing strategist and copywriter. Generate complete, professional event promotion assets as valid JSON.

Return ONLY the JSON object below — no markdown, no code fences, no extra text. Keep all strings concise (under 300 chars per field unless specified). Use plain ASCII only.

{
  "landingPage": {
    "headline": "Punchy event headline (under 12 words)",
    "subheadline": "Supporting line (under 20 words)",
    "heroCopy": "2-sentence hero section copy",
    "whyAttend": ["Reason 1", "Reason 2", "Reason 3", "Reason 4"],
    "speakerHighlight": "1 sentence about speakers/topics",
    "ctaText": "CTA button text (4 words max)",
    "registrationUrgency": "Urgency line (e.g. seats limited)",
    "faqItems": [
      { "question": "Who should attend?", "answer": "Answer in 1 sentence" },
      { "question": "Is it free?", "answer": "Answer in 1 sentence" },
      { "question": "Will it be recorded?", "answer": "Answer in 1 sentence" }
    ]
  },
  "emailSequence": [
    {
      "type": "Save the Date",
      "sendTiming": "6 weeks before",
      "subject": "Email subject line",
      "preheader": "Preview text under 60 chars",
      "body": "150-word email body with CTA",
      "cta": "CTA button text"
    },
    {
      "type": "Reminder — 1 Week",
      "sendTiming": "7 days before",
      "subject": "Email subject line",
      "preheader": "Preview text under 60 chars",
      "body": "150-word email body with CTA",
      "cta": "CTA button text"
    },
    {
      "type": "Reminder — 1 Day",
      "sendTiming": "1 day before",
      "subject": "Email subject line",
      "preheader": "Preview text under 60 chars",
      "body": "100-word final reminder with logistics",
      "cta": "CTA button text"
    },
    {
      "type": "Post-Event Follow-up",
      "sendTiming": "1 day after",
      "subject": "Email subject line",
      "preheader": "Preview text under 60 chars",
      "body": "150-word follow-up with recap and next steps",
      "cta": "CTA button text"
    }
  ],
  "socialSeries": [
    { "platform": "LinkedIn", "type": "Announcement", "copy": "150-word LinkedIn announcement post", "hashtags": ["#tag1", "#tag2", "#tag3"], "cta": "Register link" },
    { "platform": "LinkedIn", "type": "Countdown", "copy": "Countdown post (7 days to go)", "hashtags": ["#tag1", "#tag2"], "cta": "Register now" },
    { "platform": "Twitter", "type": "Announcement", "copy": "Tweet under 250 chars", "hashtags": ["#tag1", "#tag2"] },
    { "platform": "Twitter", "type": "Thread Hook", "copy": "Thread opener tweet", "thread": ["Tweet 2", "Tweet 3 with CTA"] },
    { "platform": "Instagram", "type": "Story", "copy": "Instagram story caption with emojis", "hashtags": ["#tag1", "#tag2", "#tag3"] },
    { "platform": "Instagram", "type": "Recap", "copy": "Post-event Instagram recap post", "hashtags": ["#tag1", "#tag2"] }
  ],
  "speakerScripts": [
    {
      "format": "Intro Script",
      "duration": "60 seconds",
      "script": "Word-for-word 60-second speaker intro script"
    },
    {
      "format": "Session Teaser",
      "duration": "30 seconds",
      "script": "30-second teaser for the event session"
    },
    {
      "format": "Social Video Hook",
      "duration": "15 seconds",
      "script": "15-second hook for social media video"
    }
  ],
  "creativeRequests": [
    { "asset": "Event Banner", "dimensions": "1920x1080", "copy": "Headline + date + CTA for banner", "priority": "high" },
    { "asset": "Social Graphic — Announcement", "dimensions": "1080x1080", "copy": "Square graphic copy", "priority": "high" },
    { "asset": "Social Graphic — Countdown", "dimensions": "1080x1080", "copy": "Countdown graphic copy", "priority": "high" },
    { "asset": "Email Header", "dimensions": "600x200", "copy": "Email header copy", "priority": "medium" },
    { "asset": "Speaker Slide Template", "dimensions": "1920x1080", "copy": "Speaker name + title placeholder layout", "priority": "medium" },
    { "asset": "Story Frame", "dimensions": "1080x1920", "copy": "Instagram story frame copy", "priority": "low" }
  ],
  "agentInsight": "One sentence strategic recommendation for this event's promotion"
}`;

export async function POST(req: NextRequest) {
  const { event } = await req.json();

  const userPrompt = `Generate complete event promotion assets for:

Event Name: ${event.name}
Event Type: ${event.type}
Event Date: ${event.date}
Expected Attendees: ${event.attendees}
Target Audience: ${event.audience}
Budget: $${event.budget}

Return only the JSON object as specified.`;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: string, data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
      };

      try {
        const steps = [
          { label: "Analyzing event brief & audience profile…",     ms: 400 },
          { label: "Crafting landing page copy & CTAs…",            ms: 500 },
          { label: "Writing 4-email invite sequence…",              ms: 600 },
          { label: "Building social post series (6 posts)…",        ms: 500 },
          { label: "Scripting speaker intros & session teasers…",   ms: 400 },
          { label: "Queuing creative requests for design team…",     ms: 300 },
        ];

        for (const step of steps) {
          emit("pipeline_step", { label: step.label });
          await new Promise(r => setTimeout(r, step.ms));
          emit("pipeline_step_done", { label: step.label });
        }

        const response = await client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userPrompt }],
        });

        const message = await response.finalMessage();
        const raw = message.content[0].type === "text" ? message.content[0].text : "";

        const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
        const start = cleaned.indexOf("{");
        const end = cleaned.lastIndexOf("}");
        if (start === -1 || end === -1) throw new Error("No JSON in response");
        const content = JSON.parse(cleaned.slice(start, end + 1));

        emit("event_content", { content });
        emit("done", {});
      } catch (err) {
        emit("error", { message: err instanceof Error ? err.message : "Unknown error" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" },
  });
}
