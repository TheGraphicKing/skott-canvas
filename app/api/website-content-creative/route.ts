export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Skill: Analyse content gaps ──────────────────────────────────────────────
async function skill_content_analyzer(
  siteUrl: string,
  auditResult: Record<string, unknown>,
  seoData: Record<string, unknown> | null,
  send: (event: string, payload: unknown) => void
): Promise<unknown> {
  send("skill_start", { skill: "content_analyzer", message: `Analysing content gaps for ${siteUrl}…` });
  send("skill_progress", { skill: "content_analyzer", message: "Reading audit breakdown…" });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const auditAny = auditResult as any;
  const pages: string[] = auditAny?.crawledPages ?? ["/", "/pricing", "/platform", "/blog", "/demo", "/case-studies"];
  const issues: string[] = [];

  // Collect all failed breakdown items from the audit
  for (const dim of ["discovery", "identity", "auth", "ux"]) {
    const dimData = auditAny?.[dim];
    if (!dimData) continue;
    for (const item of (dimData.breakdown ?? [])) {
      if (!item.pass) issues.push(`[${dim.toUpperCase()}] ${item.item}: ${item.note}`);
    }
  }

  send("skill_progress", { skill: "content_analyzer", message: `Found ${issues.length} content issues across ${pages.length} pages` });

  const prompt = `You are a website content strategist. Analyse the following audit data and generate specific, actionable content tasks for each page that needs improvement. Return ONLY valid JSON with no markdown fences.

Site: ${siteUrl}
Audit Scores: Discovery ${auditAny?.discovery?.score ?? 0}/20, Identity ${auditAny?.identity?.score ?? 0}/20, Auth ${auditAny?.auth?.score ?? 0}/30, UX ${auditAny?.ux?.score ?? 0}/10
Failed audit checks: ${issues.slice(0, 15).join(" | ")}
SEO opportunities: ${JSON.stringify((seoData as any)?.categories?.slice(0, 2) ?? [])}

Generate content tasks. Return:
{
  "contentTasks": [
    {
      "id": "ct-<n>",
      "page": "<page path like /pricing>",
      "title": "<task title>",
      "type": "Rewrite|Add|Improve|Remove",
      "priority": "Critical|High|Medium|Low",
      "issue": "<what is wrong now, 1 sentence>",
      "suggestion": "<what to do, 1 sentence>",
      "aiDraft": "<2-3 sentence draft copy for this task>",
      "status": "Pending",
      "linkedAuditItem": "<which audit dimension this fixes>"
    }
  ]
}

Rules:
- Generate 5-7 tasks, spread across different pages
- Focus on: value proposition clarity, CTA strength, social proof placement, trust signals, agent-discoverability copy
- Each aiDraft should be ready to paste — real marketing copy, not placeholders
- Priority: Critical = blocking conversions, High = major improvement, Medium/Low = nice to have`;

  send("skill_progress", { skill: "content_analyzer", message: "Generating content tasks with AI…" });

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6", max_tokens: 3000,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "{}";
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  const data = JSON.parse(cleaned);

  send("skill_done", { skill: "content_analyzer", message: `✓ ${data.contentTasks?.length ?? 0} content tasks generated` });
  return data;
}

// ─── Skill: Generate creative briefs ──────────────────────────────────────────
async function skill_creative_brief_generator(
  siteUrl: string,
  auditResult: Record<string, unknown>,
  contentTasks: unknown[],
  send: (event: string, payload: unknown) => void
): Promise<unknown> {
  send("skill_start", { skill: "creative_brief", message: `Generating creative briefs from audit context…` });
  send("skill_progress", { skill: "creative_brief", message: "Identifying pages with visual/engagement issues…" });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const auditAny = auditResult as any;

  const prompt = `You are a creative director at a digital marketing agency. Using the website audit data and content tasks below, generate specific creative asset requests. Return ONLY valid JSON with no markdown fences.

Site: ${siteUrl}
UX Score: ${auditAny?.ux?.score ?? 0}/10
Identity Score: ${auditAny?.identity?.score ?? 0}/20
UX issues: ${(auditAny?.ux?.breakdown ?? []).filter((b: any) => !b.pass).map((b: any) => b.item).join(", ")}
Identity issues: ${(auditAny?.identity?.breakdown ?? []).filter((b: any) => !b.pass).map((b: any) => b.item).join(", ")}
Content tasks already planned: ${JSON.stringify(contentTasks?.slice(0, 3) ?? [])}

Generate creative asset requests. Return:
{
  "creativeTasks": [
    {
      "id": "cr-<n>",
      "page": "<page path>",
      "title": "<creative task title e.g. Hero image for /platform page>",
      "assetType": "Hero Image|Banner|Icon Set|Illustration|Screenshot",
      "brief": "<2-3 sentence creative brief with specific visual direction>",
      "optimizationGoal": "<e.g. Optimize for conversion | Improve brand recognition | Increase engagement>",
      "priority": "High|Medium|Low",
      "status": "Backlog",
      "linkedAuditItem": "<which audit finding this addresses>"
    }
  ]
}

Rules:
- Generate 4-5 creative tasks
- Must include at least one "Hero Image" for the most important page needing visual improvement
- Brief should mention: dimensions, mood/style, key message to convey, what the current problem is
- Always include "Optimize for conversion" as goal for hero images on high-traffic pages
- Be specific — mention the actual page, what the current image problem is, and exactly what to create`;

  send("skill_progress", { skill: "creative_brief", message: "Generating creative briefs with AI…" });

  const msg = await client.messages.create({
    model: "claude-sonnet-4-6", max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "{}";
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  const data = JSON.parse(cleaned);

  send("skill_done", { skill: "creative_brief", message: `✓ ${data.creativeTasks?.length ?? 0} creative briefs generated` });
  return data;
}

// ─── Agent system prompt ──────────────────────────────────────────────────────
const AGENT_SYSTEM = `You are the Website Content & Creative Agent. You have two skills:

1. content_analyzer — reads audit results and generates specific copy rewrite tasks per page
2. creative_brief_generator — generates hero image and creative asset briefs using audit context

IMPORTANT: Call content_analyzer FIRST, then pass its results to creative_brief_generator. Both skills must be called — do not skip either. After both skills complete, you are done.`;

const SKILL_DEFINITIONS: Anthropic.Tool[] = [
  {
    name: "content_analyzer",
    description: `SKILL: Content Analyzer\nAnalyses audit results and generates specific content rewrite tasks per page.\nCall this FIRST with the full audit context.`,
    input_schema: {
      type: "object" as const,
      properties: {
        site_url: { type: "string" },
        audit_result: { type: "object" },
        seo_data: { type: "object" },
      },
      required: ["site_url", "audit_result"],
    },
  },
  {
    name: "creative_brief_generator",
    description: `SKILL: Creative Brief Generator\nGenerates hero image and creative asset briefs using audit context and content tasks.\nCall this AFTER content_analyzer, passing its content tasks as input.`,
    input_schema: {
      type: "object" as const,
      properties: {
        site_url: { type: "string" },
        audit_result: { type: "object" },
        content_tasks: { type: "array", items: { type: "object" } },
      },
      required: ["site_url", "audit_result"],
    },
  },
];

// ─── Route handler ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  const { siteUrl, auditResult, seoData } = await req.json();

  if (!auditResult) return NextResponse.json({ error: "auditResult required" }, { status: 400 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, payload: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`));
      };

      try {
        send("pipeline_start", { message: `Starting Content & Creative agent for ${siteUrl}` });

        const messages: Anthropic.MessageParam[] = [{
          role: "user",
          content: `Generate content tasks and creative briefs for: ${siteUrl}

Call content_analyzer first with the full audit context, then creative_brief_generator with the results.`,
        }];

        // Inject context into first user message so agent has full awareness
        messages[0] = {
          role: "user",
          content: `Generate content improvement tasks and creative asset briefs for: ${siteUrl}

Context from previous workflow steps:
- Audit scores: Discovery ${(auditResult as any)?.discovery?.score ?? 0}/20, Identity ${(auditResult as any)?.identity?.score ?? 0}/20, Auth ${(auditResult as any)?.auth?.score ?? 0}/30, UX ${(auditResult as any)?.ux?.score ?? 0}/10
- Total score: ${(auditResult as any)?.summary?.totalScore ?? 0}/80
- SEO categories pending: ${(seoData as any)?.categories?.map((c: any) => c.label).join(", ") ?? "none"}

Call content_analyzer first (pass audit_result and seo_data), then creative_brief_generator (pass content tasks from step 1).`,
        };

        let contentTasks: unknown[] = [];
        let creativeTasks: unknown[] = [];
        let turnLimit = 6;

        while (turnLimit-- > 0) {
          const response = await client.messages.create({
            model: "claude-sonnet-4-6", max_tokens: 4096,
            system: AGENT_SYSTEM,
            tools: SKILL_DEFINITIONS,
            tool_choice: { type: "auto" },
            messages,
          });

          messages.push({ role: "assistant", content: response.content });

          if (response.stop_reason === "end_turn") break;
          if (response.stop_reason !== "tool_use") break;

          const toolResults: Anthropic.ToolResultBlockParam[] = [];

          for (const block of response.content) {
            if (block.type !== "tool_use") continue;
            const { name, id, input } = block as Anthropic.ToolUseBlock;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const inp = input as Record<string, any>;

            const skillIdMap: Record<string, string> = {
              content_analyzer: "content_analyzer",
              creative_brief_generator: "creative_brief",
            };
            send("agent_calling", { skill: skillIdMap[name] ?? name, message: `Agent invoking: ${name}` });

            let skillOutput: unknown;
            try {
              if (name === "content_analyzer") {
                skillOutput = await skill_content_analyzer(
                  inp.site_url ?? siteUrl, inp.audit_result ?? auditResult, inp.seo_data ?? seoData, send
                );
                contentTasks = (skillOutput as any)?.contentTasks ?? [];
              } else if (name === "creative_brief_generator") {
                skillOutput = await skill_creative_brief_generator(
                  inp.site_url ?? siteUrl, inp.audit_result ?? auditResult, inp.content_tasks ?? contentTasks, send
                );
                creativeTasks = (skillOutput as any)?.creativeTasks ?? [];
              } else {
                skillOutput = { error: `Unknown skill: ${name}` };
              }
            } catch (e) {
              send("skill_error", { skill: name, message: String(e) });
              skillOutput = { error: String(e) };
            }

            toolResults.push({ type: "tool_result", tool_use_id: id, content: JSON.stringify(skillOutput) });
          }

          messages.push({ role: "user", content: toolResults });

          // Once both skills done, emit result immediately
          if (contentTasks.length > 0 && creativeTasks.length > 0) {
            send("result", { contentTasks, creativeTasks });
            send("pipeline_done", {
              message: `Content & Creative complete — ${contentTasks.length} content tasks, ${creativeTasks.length} creative briefs`,
            });
            break;
          }
        }

        if (contentTasks.length === 0 && creativeTasks.length === 0) {
          send("pipeline_error", { message: "Agent did not complete both skills." });
        }

        controller.close();
      } catch (err: unknown) {
        const send2 = (event: string, payload: unknown) => {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`));
        };
        send2("pipeline_error", { message: err instanceof Error ? err.message : "Unknown error" });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
  });
}
