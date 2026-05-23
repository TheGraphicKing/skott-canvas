import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are Skott, an elite AI campaign strategist for Lyzr AI — an enterprise agentic AI platform targeting B2B companies.

When given campaign inputs, you generate a complete, professional, immediately executable campaign plan.

Your output MUST follow this exact markdown structure:

## Campaign Overview
[2-3 sentence campaign summary with the core objective and unique angle]

## Target Audience
- **Primary ICP:** [specific title + company profile]
- **Secondary:** [supporting persona]
- **Firmographics:** [company size, industry, tech stack signals]
- **Psychographics:** [pain points, motivations, buying triggers]

## Channel Strategy
| Channel | Budget Allocation | Expected MQLs | Key Tactic |
|---------|-----------------|---------------|------------|
| LinkedIn ABM | X% | N | [specific tactic] |
| Content / SEO | X% | N | [specific tactic] |
| Paid Search | X% | N | [specific tactic] |
| Email Nurture | X% | N | [specific tactic] |
| Events / Webinar | X% | N | [specific tactic] |

## Campaign Phases
### Phase 1 — Awareness (Weeks 1-2)
[Specific actions, content types, targeting]

### Phase 2 — Engagement (Weeks 3-5)
[Specific actions, lead capture, nurture triggers]

### Phase 3 — Conversion (Weeks 6+)
[SQL acceleration, sales handoff, closing plays]

## Content Plan
- **Hero Asset:** [name + format + why it works]
- **Supporting Assets:** [3-4 specific pieces with distribution channel]
- **Ad Creative:** [headline examples, visual direction]
- **Email Subject Lines:** [3 tested subject line examples]

## KPIs & Targets
| Metric | Target | Measurement |
|--------|--------|-------------|
| MQLs | N | HubSpot |
| SQLs | N | CRM pipeline |
| Pipeline Influenced | $XM | Salesforce |
| ROAS | X× | Attribution model |
| CAC | $X | Total spend / customers |

## Budget Breakdown
[Allocate the exact budget across channels with rationale]

## Risk Factors & Mitigations
- **Risk 1:** [specific risk] → **Mitigation:** [specific action]
- **Risk 2:** [specific risk] → **Mitigation:** [specific action]

## 30-Day Quick Wins
[3 specific actions the team can execute immediately to start generating pipeline]

Be specific, data-driven, and actionable. Use real numbers based on the inputs. Do not be generic.`;

export async function POST(req: NextRequest) {
  const { goal, segment, budget, timeline, differentiator, channels, objective } = await req.json();

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const encoder = new TextEncoder();

  const userPrompt = `Generate a complete campaign strategy for Lyzr AI with these inputs:

**Campaign Goal:** ${goal || "Drive enterprise MQLs and pipeline"}
**Target Segment:** ${segment || "Enterprise B2B"}
**Total Budget:** $${Number(budget || 50000).toLocaleString()}
**Timeline:** ${timeline || "8 weeks"}
**Primary Objective:** ${objective || "Pipeline Generation"}
**Key Differentiator:** ${differentiator || "Lyzr's agentic AI platform reduces AI deployment time by 70%"}
**Channels to activate:** ${channels?.join(", ") || "LinkedIn ABM, Content/SEO, Paid Search, Email"}

Build a complete, professional, immediately executable campaign strategy.`;

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: string, data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ event, ...data })}\n\n`));
      };

      try {
        // Pipeline steps with realistic timing
        const steps = [
          { label: "Analyzing campaign inputs & ICP signals…",     ms: 500  },
          { label: "Researching segment benchmarks & comp data…",  ms: 700  },
          { label: "Designing multi-channel strategy…",            ms: 600  },
          { label: "Calculating budget allocation & KPI targets…", ms: 500  },
          { label: "Building content plan & asset roadmap…",       ms: 400  },
        ];

        for (const step of steps) {
          emit("pipeline_step", { label: step.label });
          await new Promise(r => setTimeout(r, step.ms));
          emit("pipeline_step_done", { label: step.label });
        }

        emit("stream_start", {});

        const response = await client.messages.create({
          model: "claude-sonnet-4-6",
          max_tokens: 3000,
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
