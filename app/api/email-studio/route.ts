export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export type EmailOutput =
  | {
      kind: "sequence";
      emails: {
        day: string;
        subject: string;
        preheader: string;
        body: string;
        cta: string;
      }[];
    }
  | {
      kind: "campaign";
      subject: string;
      preheader: string;
      body: string;
      cta: string;
      estimatedSendTime: string;
    }
  | {
      kind: "automation";
      flowName: string;
      trigger: { type: string; condition: string };
      steps: {
        stepType: "Email" | "Wait" | "Branch";
        label: string;
        detail: string;
        waitDays?: number;
      }[];
      mermaid?: string;
    }
  | {
      kind: "cold-outreach";
      emails: {
        stage: string;
        subject: string;
        body: string;
        followupTiming: string;
      }[];
    }
  | {
      kind: "newsletter";
      subject: string;
      preheader: string;
      intro: string;
      sections: { heading: string; body: string; linkLabel: string }[];
      signOff: string;
    }
  | { kind: "raw"; text: string };

const PROMPTS: Record<string, (brief: string, tone: string) => string> = {
  "Email Sequence": (brief, tone) => `You are writing a 4-5 email nurture sequence in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "sequence",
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
- "day" labels like "Day 1", "Day 3", "Day 7" — natural cadence.
- Plain text body, no markdown.
- Return ONLY the JSON object.`,

  "Single Campaign": (brief, tone) => `You are writing a single broadcast campaign email in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "campaign",
  "subject": "<<= 60 char subject line>",
  "preheader": "<<= 90 char preheader>",
  "body": "<full email body, 160-280 words, plain text with \\n\\n between paragraphs>",
  "cta": "<button label, 2-4 words>",
  "estimatedSendTime": "<e.g. 'Tuesday 10:00 AM local time'>"
}

Rules:
- Plain text body, no markdown.
- Return ONLY the JSON object.`,

  "Automation Flow": (brief, tone) => `You are designing a marketing automation flow in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "automation",
  "flowName": "<short flow name>",
  "trigger": { "type": "<e.g. 'Form submission' / 'Tag added' / 'Page visit'>", "condition": "<short condition string>" },
  "steps": [
    { "stepType": "Email", "label": "<short email label>", "detail": "<one-line description of email goal>" },
    { "stepType": "Wait", "label": "Wait 2 days", "detail": "<why we wait>", "waitDays": 2 },
    { "stepType": "Branch", "label": "<branch decision>", "detail": "<branch criteria, e.g. 'If opened email, continue. Else send re-engagement.'>" }
  ],
  "mermaid": "<a valid Mermaid 'flowchart TD' (or 'flowchart LR') source string that mirrors the trigger + steps>"
}

Rules:
- 5 to 8 steps total. Mix Email, Wait, and at least one Branch step.
- For "Wait" steps, include a "waitDays" integer (1-14).
- "stepType" must be exactly "Email", "Wait", or "Branch".
- The "mermaid" field MUST be a valid Mermaid diagram source string:
  - Start with "flowchart TD" or "flowchart LR".
  - One node per step plus a trigger node, labeled with the step's label.
  - Trigger node: rounded rectangle, e.g. T(Trigger label).
  - Email steps: rectangle, e.g. A[Email label].
  - Wait steps: stadium shape, e.g. W([Wait 2 days]).
  - Branch steps: diamond, e.g. B{Branch decision}.
  - Use arrows between sequential nodes: A --> B.
  - For Branch nodes, label outgoing arrows describing the path, e.g. B -->|opened| C and B -->|no open| D.
  - Escape any double-quote characters inside node labels using #quot; to keep syntax valid.
  - Keep labels short (<=40 chars).
- Return ONLY the JSON object.`,

  "Cold Outreach": (brief, tone) => `You are writing a cold outreach sequence in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "cold-outreach",
  "emails": [
    {
      "stage": "Initial",
      "subject": "<<= 55 char subject line, casual>",
      "body": "<70-130 word email body, plain text, paragraphs separated by \\n\\n>",
      "followupTiming": "Send first"
    },
    { "stage": "Follow-up 1", ... },
    { "stage": "Follow-up 2", ... },
    { "stage": "Bump", ... },
    { "stage": "Breakup", ... }
  ]
}

Rules:
- 3 to 5 stages, in this order: Initial, Follow-up 1, Follow-up 2, Bump, Breakup (you may stop early but keep order).
- "followupTiming" describes when to send after previous (e.g. "Send 3 days after previous").
- Plain text body, no markdown.
- Return ONLY the JSON object.`,

  "Newsletter": (brief, tone) => `You are writing a newsletter issue in a ${tone} tone.

Brief from user:
${brief}

Respond with STRICT JSON only — no prose, no markdown fences. Shape:
{
  "kind": "newsletter",
  "subject": "<<= 60 char subject line>",
  "preheader": "<<= 90 char preheader>",
  "intro": "<2-3 sentence opening paragraph>",
  "sections": [
    { "heading": "<short section heading>", "body": "<60-110 word section body, plain text>", "linkLabel": "<2-4 word link label>" }
  ],
  "signOff": "<1-2 sentence sign-off line>"
}

Rules:
- Exactly 3 to 5 sections.
- Plain text bodies, no markdown.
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

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function validate(emailType: string, parsed: unknown): EmailOutput | null {
  if (!parsed || typeof parsed !== "object") return null;
  const p = parsed as Record<string, unknown>;

  if (emailType === "Email Sequence") {
    if (Array.isArray(p.emails)) {
      return {
        kind: "sequence",
        emails: (p.emails as unknown[])
          .filter(
            (e): e is Record<string, unknown> =>
              !!e && typeof e === "object" &&
              typeof (e as { subject?: unknown }).subject === "string" &&
              typeof (e as { body?: unknown }).body === "string",
          )
          .map((e) => ({
            day: asString(e.day, "Day 1"),
            subject: asString(e.subject),
            preheader: asString(e.preheader),
            body: asString(e.body),
            cta: asString(e.cta),
          })),
      };
    }
  } else if (emailType === "Single Campaign") {
    if (typeof p.subject === "string" && typeof p.body === "string") {
      return {
        kind: "campaign",
        subject: p.subject,
        preheader: asString(p.preheader),
        body: p.body,
        cta: asString(p.cta),
        estimatedSendTime: asString(p.estimatedSendTime),
      };
    }
  } else if (emailType === "Automation Flow") {
    if (Array.isArray(p.steps) && p.trigger && typeof p.trigger === "object") {
      const t = p.trigger as Record<string, unknown>;
      const mermaid = typeof p.mermaid === "string" ? p.mermaid : undefined;
      return {
        kind: "automation",
        flowName: asString(p.flowName, "Automation Flow"),
        trigger: {
          type: asString(t.type, "Trigger"),
          condition: asString(t.condition),
        },
        ...(mermaid ? { mermaid } : {}),
        steps: (p.steps as unknown[])
          .filter(
            (s): s is Record<string, unknown> =>
              !!s && typeof s === "object" &&
              typeof (s as { stepType?: unknown }).stepType === "string" &&
              typeof (s as { label?: unknown }).label === "string",
          )
          .map((s) => {
            const raw = asString(s.stepType, "Email");
            const stepType: "Email" | "Wait" | "Branch" =
              raw === "Wait" ? "Wait" : raw === "Branch" ? "Branch" : "Email";
            const wd = s.waitDays;
            return {
              stepType,
              label: asString(s.label),
              detail: asString(s.detail),
              waitDays: typeof wd === "number" ? wd : undefined,
            };
          }),
      };
    }
  } else if (emailType === "Cold Outreach") {
    if (Array.isArray(p.emails)) {
      return {
        kind: "cold-outreach",
        emails: (p.emails as unknown[])
          .filter(
            (e): e is Record<string, unknown> =>
              !!e && typeof e === "object" &&
              typeof (e as { subject?: unknown }).subject === "string" &&
              typeof (e as { body?: unknown }).body === "string",
          )
          .map((e) => ({
            stage: asString(e.stage, "Initial"),
            subject: asString(e.subject),
            body: asString(e.body),
            followupTiming: asString(e.followupTiming),
          })),
      };
    }
  } else if (emailType === "Newsletter") {
    if (Array.isArray(p.sections) && typeof p.subject === "string") {
      return {
        kind: "newsletter",
        subject: p.subject,
        preheader: asString(p.preheader),
        intro: asString(p.intro),
        sections: (p.sections as unknown[])
          .filter(
            (s): s is Record<string, unknown> =>
              !!s && typeof s === "object" &&
              typeof (s as { heading?: unknown }).heading === "string" &&
              typeof (s as { body?: unknown }).body === "string",
          )
          .map((s) => ({
            heading: asString(s.heading),
            body: asString(s.body),
            linkLabel: asString(s.linkLabel, "Read more"),
          })),
        signOff: asString(p.signOff),
      };
    }
  }
  return null;
}

async function generateOne(
  emailType: string,
  prompt: string,
  tone: string,
): Promise<EmailOutput> {
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2200,
    messages: [
      {
        role: "user",
        content: PROMPTS[emailType](prompt, tone || "Professional"),
      },
    ],
  });

  const raw = extractText(msg);
  try {
    const parsed = JSON.parse(stripFences(raw));
    const out = validate(emailType, parsed);
    if (out) return out;
    return { kind: "raw", text: raw };
  } catch {
    return { kind: "raw", text: raw };
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, tone } = body ?? {};
    let emailTypes: unknown = body?.emailTypes;
    if (!Array.isArray(emailTypes) && typeof body?.emailType === "string") {
      emailTypes = [body.emailType];
    }

    if (
      !Array.isArray(emailTypes) ||
      emailTypes.length === 0 ||
      !emailTypes.every((t) => typeof t === "string" && !!PROMPTS[t]) ||
      typeof prompt !== "string" ||
      !prompt.trim()
    ) {
      return NextResponse.json(
        { error: "emailTypes (non-empty array of known types) and prompt required" },
        { status: 400 },
      );
    }

    const types = emailTypes as string[];
    const toneStr = typeof tone === "string" && tone ? tone : "Professional";

    const outs = await Promise.all(
      types.map((t) => generateOne(t, prompt, toneStr)),
    );

    const results: Record<string, EmailOutput> = {};
    types.forEach((t, i) => {
      results[t] = outs[i];
    });

    return NextResponse.json({ results });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 500 },
    );
  }
}
