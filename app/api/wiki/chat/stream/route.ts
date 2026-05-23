export const dynamic = "force-dynamic";
import Anthropic from "@anthropic-ai/sdk";
import fs from "fs";
import path from "path";
import { WIKI_DIR, loadAllPages, findPage, writeWikiPage } from "@/lib/wiki-loader";

const client = new Anthropic();
const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{0,80}$/;

function sseChunk(event: string, data: object): Uint8Array {
  return new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

const WIKI_TOOLS: Anthropic.Tool[] = [
  {
    name: "read_wiki_index",
    description: "Read the marketing wiki index to see all available pages",
    input_schema: { type: "object" as const, properties: {}, required: [] },
  },
  {
    name: "read_wiki_page",
    description: "Read a specific wiki page by slug",
    input_schema: {
      type: "object" as const,
      properties: {
        slug: {
          type: "string",
          description: "The page slug, e.g. 'hubspot', 'pipeline-attribution', 'abm-intelligence'",
        },
      },
      required: ["slug"],
    },
  },
  {
    name: "list_wiki_pages",
    description: "List all wiki pages with titles, types, and categories",
    input_schema: { type: "object" as const, properties: {}, required: [] },
  },
  {
    name: "write_wiki_page",
    description: "Create or update a synthesis wiki page with new AI-generated insights",
    input_schema: {
      type: "object" as const,
      properties: {
        slug: {
          type: "string",
          description: "Kebab-case slug, e.g. 'linkedin-cpl-analysis'",
        },
        folder: {
          type: "string",
          enum: ["entities", "concepts", "synthesis"],
          description: "Use 'synthesis' for AI-generated cross-domain insights",
        },
        content: {
          type: "string",
          description: "Full markdown with YAML frontmatter (title, type, category, updated, sources list, tags)",
        },
      },
      required: ["slug", "folder", "content"],
    },
  },
];

function execTool(name: string, input: Record<string, unknown>): { result: string; filePath?: string } {
  if (name === "read_wiki_index") {
    const fp = path.join(WIKI_DIR, "index.md");
    const content = fs.existsSync(fp) ? fs.readFileSync(fp, "utf-8") : "No index found.";
    return { result: content, filePath: "agents/wiki-curator/memory/wiki/index.md" };
  }

  if (name === "list_wiki_pages") {
    const pages = loadAllPages();
    const lines = pages.map((p) => `- [[${p.slug}]] — ${p.title} (${p.type}, ${p.category})`);
    return { result: lines.join("\n") };
  }

  if (name === "read_wiki_page") {
    const slug = input.slug as string;
    if (!SLUG_REGEX.test(slug)) return { result: `Invalid slug: ${slug}` };
    const found = findPage(slug);
    if (!found) return { result: `Page not found: ${slug}` };
    return {
      result: `# ${found.page.title}\nType: ${found.page.type} | Category: ${found.page.category} | Updated: ${found.page.updated}\n\n${found.body}`,
      filePath: found.page.filePath,
    };
  }

  if (name === "write_wiki_page") {
    const slug = input.slug as string;
    const folder = input.folder as "entities" | "concepts" | "synthesis";
    const content = input.content as string;
    if (!SLUG_REGEX.test(slug)) return { result: `Invalid slug: ${slug}` };
    const filePath = writeWikiPage(slug, folder, content);
    return { result: `Written: ${filePath}`, filePath };
  }

  return { result: `Unknown tool: ${name}` };
}

const SYSTEM_PROMPT = `You are the Marketing OS Wiki Agent for Lyzr. You answer questions about marketing operations by reading from the knowledge wiki and filing new synthesis pages when you generate substantive insights.

The wiki lives at agents/wiki-curator/memory/wiki/ with:
- entities/  — concrete tools and systems (HubSpot, GA4, LinkedIn Ads, SEMrush, Apollo, Google Ads, budget-q2)
- concepts/  — strategies and frameworks (demand-gen, abm-intelligence, seo-aeo, content-strategy, performance-marketing, brand-voice, competitive-intel)
- synthesis/ — AI-generated cross-domain analyses (pipeline-attribution, q2-campaign-analysis, channel-mix, content-calendar-q3, competitor-response, email-deliverability)

## How to respond
1. Call read_wiki_index first to orient yourself
2. Read 2–5 relevant pages with read_wiki_page
3. Synthesise a specific, metric-backed answer using [[wiki-link]] citations
4. If the answer is novel and substantive, call write_wiki_page to file it as a new synthesis page

## Writing synthesis pages — use this exact frontmatter format:
\`\`\`
---
title: Page Title Here
type: synthesis
category: category-name
updated: 2026-05-15
sources:
  - slug-of-source-1
  - slug-of-source-2
tags: [tag1, tag2, tag3]
---
\`\`\`

## Style rules
- Cite exact numbers from the wiki (CPL, MQLs, ROAS, etc.)
- Use markdown tables for comparisons
- Flag issues: 🔴 critical, ⚠ warning, ✓ on track
- Answers are for a CMO audience — be direct and action-oriented
- Add a ## Trail section at the bottom of new synthesis pages noting the query that triggered them`;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(JSON.stringify({ error: "ANTHROPIC_API_KEY not configured" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { question, mode } = (await req.json()) as {
    question?: string;
    mode?: "query" | "lint";
  };

  const safeMode = mode === "lint" ? "lint" : "query";
  if (!question && safeMode !== "lint") {
    return new Response(JSON.stringify({ error: "question is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const prompt =
    safeMode === "lint"
      ? `Health-check the marketing wiki. Call list_wiki_pages first, then scan for: orphan pages (no cross-links), broken [[wiki-link]] references, outdated data, contradictions between pages, and content gaps. Report sections: ORPHANS, BROKEN LINKS, GAPS, RECOMMENDATIONS.`
      : `Answer this marketing question using the wiki: "${question}"\n\nStart with read_wiki_index, read the 2–5 most relevant pages, then synthesise a specific data-backed answer with [[wiki-link]] citations. If the answer is novel, file it as a new synthesis page.`;

  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(
          sseChunk("system_read", {
            file: "agents/wiki-curator/agent.yaml",
            action: "Loading wiki agent...",
          })
        );

        const messages: Anthropic.MessageParam[] = [{ role: "user", content: prompt }];
        const MAX_TURNS = 12;

        for (let turn = 0; turn < MAX_TURNS; turn++) {
          const anthropicStream = client.messages.stream({
            model: "claude-sonnet-4-6",
            max_tokens: 4096,
            system: SYSTEM_PROMPT,
            messages,
            tools: WIKI_TOOLS,
          });

          for await (const event of anthropicStream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta" &&
              event.delta.text
            ) {
              controller.enqueue(sseChunk("delta", { text: event.delta.text }));
            }
          }

          const finalMsg = await anthropicStream.finalMessage();

          if (finalMsg.stop_reason === "end_turn") break;

          const toolUses = finalMsg.content.filter(
            (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
          );
          if (!toolUses.length) break;

          messages.push({ role: "assistant", content: finalMsg.content });

          const toolResults: Anthropic.ToolResultBlockParam[] = [];

          for (const tu of toolUses) {
            const inp = tu.input as Record<string, unknown>;
            const isWrite = tu.name === "write_wiki_page";

            // Emit pre-execution event for writes (we know the path upfront)
            if (isWrite) {
              controller.enqueue(
                sseChunk("wiki_write", {
                  tool: tu.name,
                  file: `agents/wiki-curator/memory/wiki/${inp.folder}/${inp.slug}.md`,
                  args: inp,
                })
              );
            }

            const { result, filePath } = execTool(tu.name, inp);

            // For reads, emit wiki_read with the *actual* resolved file path
            if (!isWrite) {
              controller.enqueue(
                sseChunk("wiki_read", {
                  tool: tu.name,
                  file: filePath || "agents/wiki-curator/memory/wiki/index.md",
                  args: inp,
                })
              );
            }

            controller.enqueue(
              sseChunk("tool_result", {
                tool: tu.name,
                status: "ok",
                preview: result.slice(0, 240),
                file: filePath,
              })
            );

            toolResults.push({
              type: "tool_result",
              tool_use_id: tu.id,
              content: result,
            });
          }

          messages.push({ role: "user", content: toolResults });
        }

        controller.enqueue(sseChunk("done", { finished: true }));
      } catch (err) {
        controller.enqueue(
          sseChunk("error", { error: err instanceof Error ? err.message : "Stream error" })
        );
        controller.enqueue(sseChunk("done", { finished: true }));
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
