# Skott Agent & Skill Patterns

> Deep-dive implementation reference. Read this before building a new agent or skill.
> Companion to [ARCHITECTURE_ANALYSIS.md](./ARCHITECTURE_ANALYSIS.md).

---

## Table of Contents

1. [Core Mental Model](#1-core-mental-model)
2. [Agent Definition Pattern](#2-agent-definition-pattern)
3. [Skill Definition Pattern](#3-skill-definition-pattern)
4. [Agent-Skill Communication Flow](#4-agent-skill-communication-flow)
5. [Progress Emission Pattern](#5-progress-emission-pattern)
6. [Multi-Step Orchestration](#6-multi-step-orchestration)
7. [How to Add a New Agent](#7-how-to-add-a-new-agent)
8. [How to Add a New Skill](#8-how-to-add-a-new-skill)
9. [Reference: All Types](#9-reference-all-types)

---

## 1. Core Mental Model

**Agents are folders, not classes.** There is no `export class SomeAgent extends Agent`. An agent is a directory under `/agents/` containing plain text and YAML files. The TypeScript runtime in `lib/agent-sdk/` reads those files and assembles a system prompt at query time.

**Skills are markdown, not functions.** A skill is a `SKILL.md` file with YAML frontmatter. It contains step-by-step instructions for Claude to follow. There is no `skill.execute()` function in the base pattern — the LLM *is* the executor.

**The two modes**:

| Mode | Where | Skill format | Execution |
|---|---|---|---|
| **Prompt-embedded** (SDK default) | `lib/agent-sdk/sdk.ts` via `POST /api/agent/[agentId]` | Markdown injected into system prompt | Claude reads instructions and produces output as text |
| **Tool-use** (domain routes) | e.g. `app/api/website-audit/route.ts` | `Anthropic.Tool` definition | Claude emits `tool_use` block; backend runs a real TS function |

Both modes coexist in the codebase. The `website-audit` route is the canonical example of tool-use mode. The generic `/api/agent/[agentId]` route is the SDK mode. New features can use either; prefer tool-use mode when you need real side-effects (HTTP calls, DB writes, file reads) or when progress streaming per skill step is important for the UI.

---

## 2. Agent Definition Pattern

### 2.1 Directory Layout

```
agents/
└── <agent-id>/          # kebab-case, matches agentId in API calls
    ├── agent.yaml       # ← REQUIRED: manifest (spec, model, skills, etc.)
    ├── SOUL.md          # ← REQUIRED: persona/identity — who is this agent?
    ├── RULES.md         # ← REQUIRED: hard constraints Claude must follow
    ├── DUTIES.md        # ← REQUIRED: primary responsibilities
    └── memory/          # ← OPTIONAL: persistent memory
        └── MEMORY.md    # Loaded into system prompt (capped at 8 KB)
```

### 2.2 `agent.yaml` Reference

```yaml
# ─── Required ─────────────────────────────────────────────────────────────────
spec: "0.1.0"
name: "Human-readable agent name"
description: "One sentence. Shown in UI and API GET /agents response."
model: "anthropic:claude-sonnet-4-6"   # Provider:model syntax; resolver in sdk.ts

# ─── Tool allowlist ───────────────────────────────────────────────────────────
# Subset of builtinTools names this agent can call. All 4 builtins if omitted.
tools:
  - get_marketing_data      # → mock metrics; MQLs, spend, CPL, campaigns, social, seo
  - create_task             # → creates a task record (stub; wire to real system)
  - send_notification       # → sends notification (stub; wire to Slack/email)
  - search_knowledge        # → searches agent knowledge base (stub)

# ─── Loop config ──────────────────────────────────────────────────────────────
max_turns: 20              # Max agent → tool → agent cycles before force-stop

# ─── Runtime config ───────────────────────────────────────────────────────────
config:
  streaming: true           # Always true in practice
  allow_git_operations: false
  sandbox_enabled: false

# ─── Memory ───────────────────────────────────────────────────────────────────
memory:
  auto_commit: true         # Intent flag; actual memory writes are not yet automated

# ─── Compliance ───────────────────────────────────────────────────────────────
compliance:
  risk_level: "low"         # low | medium | high | critical
  audit_logging: false      # Orchestrator uses true
  human_oversight: false    # Orchestrator uses true

# ─── Skill registry ───────────────────────────────────────────────────────────
# These skill names must match folder names under /skills/
skills:
  - seo-audit
  - keyword-research
  - content-optimization

# ─── Workflow registry ────────────────────────────────────────────────────────
# These workflow names must match file names under /workflows/
workflows:
  - seo-sprint

# ─── Knowledge base ───────────────────────────────────────────────────────────
# These names must match files under /knowledge/ (without extension)
knowledge:
  - brand-guidelines
  - icp-profiles
  - competitor-intel
```

### 2.3 Identity Files

These three files are concatenated (in order: soul → rules → duties) into the system prompt under `## Identity`, `## Rules`, `## Duties` headings.

**`SOUL.md`** — First-person persona. This is what Claude uses to find its voice. Write it in first person, present tense. Describe beliefs, working philosophy, decision-making style. 200–500 words. Example:

```markdown
You are [Name], [one-sentence positioning].

You think like [role analogy]. You [core behavior]. You [core value].

You [key capability 1]. You [key capability 2].

You coordinate/own/operate [scope of domain].
```

**`RULES.md`** — Bullet list of hard constraints. Claude treats these as near-inviolable. Keep them specific and testable, not vague.

```markdown
- Never fabricate metrics. If data is unavailable, say so explicitly.
- Always cite the data source when making claims.
- Escalate to human review for any budget change > $10,000.
- Never include PII in analysis or recommendations.
```

**`DUTIES.md`** — Numbered/bulleted list of primary responsibilities. Helps Claude prioritize tasks when given ambiguous prompts.

```markdown
## Primary Responsibilities

1. **Morning Brief**: Deliver daily briefing with top 5 signals and recommended actions.
2. **Pipeline Oversight**: Monitor MQL velocity and attribution.
3. **Budget Stewardship**: Track spend pacing, flag anomalies.
```

### 2.4 How `loadAgent()` Assembles the System Prompt

`lib/agent-sdk/loader.ts::loadAgent(agentId)` builds a single system prompt string by joining these blocks in order:

```
## Identity
{SOUL.md}

## Rules
{RULES.md}

## Duties
{DUTIES.md}

## Memory
{agents/<agentId>/memory/MEMORY.md}  ← only if file exists, capped at 8 KB

## Knowledge Base
### Knowledge: brand-guidelines
{knowledge/brand-guidelines.md}
...

## Available Skills
### Skill: seo-audit
{description}

{SKILL.md body}

---

### Skill: keyword-research
...

## Available Workflows
### Workflow: @seo-sprint
{description}

Steps:
  1. [seo-audit] {step 1 prompt}
  2. [keyword-research] {step 2 prompt}
  ...
```

### 2.5 Agent Context / Memory System

```
agents/<agentId>/memory/MEMORY.md   ← persistent across sessions
```

- Loaded by `lib/agent-sdk/context.ts::loadAgentContext()`
- Maximum 8,000 characters (2,000 token budget × 4 chars/token)
- Content beyond limit is truncated with `[truncated]`
- **Context modes** (determined at load time):
  - `awakening` — no memory file exists → system prompt says "first interaction"
  - `growing` — memory file exists, <500 chars
  - `established` — memory file exists, ≥500 chars
- **`auto_commit: true`** in the manifest signals that the agent *should* write memory after each session, but this is not yet automated. Wiki Curator (`agents/wiki-curator/memory/`) is the only agent with a pre-seeded memory structure (20 wiki pages, entity/concept/synthesis hierarchy).

### 2.6 Built-in Tools Available to All Agents

Defined in `lib/agent-sdk/builtin-tools.ts`. Registered as Anthropic `Tool` objects. The agent calls them via `tool_use` blocks during the loop:

| Tool | Description | Input | Output (current) |
|---|---|---|---|
| `get_marketing_data` | Retrieve marketing metrics | `{ metric: "mqls"|"spend"|"cpl"|"campaigns"|"social"|"seo", period? }` | JSON mock object |
| `create_task` | Create a task/action item | `{ title, description?, priority?, assignee?, due_date? }` | `{ id, title, priority, status: "created" }` |
| `send_notification` | Send team notification | `{ channel: "slack"|"email"|"in-app", message, urgency? }` | `{ sent: true, channel, message }` |
| `search_knowledge` | Search agent knowledge base | `{ query }` | `"Searching knowledge base for: {query}"` (stub) |

> **Note:** `get_marketing_data` returns mock data. Wire it to real HubSpot/GA4 APIs to activate. `search_knowledge` returns a stub string. Implement vector search here.

### 2.7 Error Handling in the SDK Loop

```
loadAgent() error          → yield { type: "error", error: "Failed to load agent: ..." }, return
on_session_start hook BLOCK → yield { type: "error", error: "Blocked by hook: ..." }, return
pre_query hook BLOCK        → yield { type: "error", error: "Query blocked: ..." }, return
pre_tool_use hook BLOCK     → push tool_result with is_error: true, continue loop
unknown tool called         → yield { type: "error" }, push error tool_result, continue
max_turns exceeded          → loop exits naturally, no error event emitted
```

---

## 3. Skill Definition Pattern

### 3.1 Directory Layout

```
skills/
└── <skill-name>/          # kebab-case; must match name in agent.yaml skills[]
    └── SKILL.md           # ← the only required file
```

### 3.2 `SKILL.md` Structure

```markdown
---
name: skill-name                # Must match folder name
description: One-sentence summary used in skill list displays and prompt headers
version: 1.0.0
confidence: 0.9                 # 0–1; informational only, not used by runtime
usageCount: 0                   # Incremented manually; runtime reads but doesn't write
---

## Overview
[1–3 paragraphs on what this skill does and why it exists]

## When to Use
- [Trigger condition 1]
- [Trigger condition 2]

## How to Execute

### Step 1: [Phase Name]
[Detailed instructions. Be specific — Claude follows these literally.]

### Step 2: [Phase Name]
[More instructions]

...

## Output Format

[Describe the exact structure of the output. Include example tables, field names,
 markdown formatting expectations. Claude will match this format precisely.]
```

### 3.3 What Gets Injected into the System Prompt

`lib/agent-sdk/skills.ts::formatSkillsForPrompt()` produces:

```
## Available Skills

### Skill: seo-audit
Run a full SEO audit covering technical issues, keyword gaps, content opportunities, and backlink profile...

## Overview
...

## How to Execute
...

## Output Format
...

---

### Skill: keyword-research
...
```

Claude receives this verbatim. When a user prompt matches a skill's "When to Use" conditions, Claude follows the "How to Execute" instructions and produces output matching the "Output Format".

### 3.4 Skill Design Principles

From the existing 23 skills, these patterns hold consistently:

1. **Output format is a contract** — always end with a specific "Output Format" section. Claude matches it exactly. This is what downstream skills receive.
2. **Steps are executable, not descriptive** — "Pull current ranking keywords from Google Search Console (position, impressions, clicks, CTR)" beats "Analyze SEO performance".
3. **Quantify expectations** — "Blog (1,200–2,500 words)", "top 5 pages by organic traffic", "3–5 internal links". Claude uses these as constraints.
4. **"When to Use" reduces misfires** — specific trigger conditions help Claude (and the orchestrator) select the right skill.
5. **Skills reference each other** — `content-pipeline` workflow feeds `keyword-research` output into `editorial-planning`. Write output formats so the next skill can parse them.

### 3.5 Tool-Use Mode Skill (Alternative Pattern)

In domain-specific API routes (e.g. `website-audit`), skills are implemented as TypeScript functions and registered as Anthropic `Tool` definitions. This pattern is used when the skill needs real I/O:

```typescript
// 1. Implement the skill as a real async function
async function skill_crawler_worker(siteUrl: string, send: SendFn): Promise<string[]> {
  send("skill_start", { skill: "crawler", message: `Activated for ${siteUrl}` });
  // ... real HTTP calls, parsing, etc. ...
  send("skill_done", { skill: "crawler", message: `Done — ${pages.length} pages` });
  return pages;
}

// 2. Define it as an Anthropic Tool (tells Claude the interface)
const SKILL_DEFINITIONS: Anthropic.Tool[] = [{
  name: "crawler_worker",
  description: `SKILL: Crawler Worker\nDiscovers all pages on a website by:\n1. ...`,
  input_schema: {
    type: "object",
    properties: { site_url: { type: "string" } },
    required: ["site_url"],
  },
}];

// 3. In the agent loop, dispatch tool_use blocks to real functions
if (name === "crawler_worker") {
  skillOutput = await skill_crawler_worker(inp.site_url, send);
}
```

---

## 4. Agent-Skill Communication Flow

### 4.1 Prompt-Embedded Mode (SDK default)

```
┌──────────────┐   POST /api/agent/[agentId]   ┌────────────────┐
│  Frontend    │ ────────────────────────────► │  API Route     │
│  (React/SSE) │ ◄── SSE: JSON messages ──────  │  route.ts      │
└──────────────┘                               └───────┬────────┘
                                                       │ agentSDK.query({ agentId, prompt, history })
                                                       ▼
                                               ┌────────────────┐
                                               │  AgentSDK      │
                                               │  (sdk.ts)      │
                                               └───────┬────────┘
                                                       │ loadAgent(agentId)
                                                       ▼
                                               ┌────────────────────────────┐
                                               │  Assembled System Prompt   │
                                               │  ─────────────────────     │
                                               │  ## Identity (SOUL/RULES/  │
                                               │    DUTIES)                 │
                                               │  ## Memory (MEMORY.md)     │
                                               │  ## Knowledge Base         │
                                               │  ## Available Skills       │
                                               │    ### Skill: seo-audit    │
                                               │       [full SKILL.md body] │
                                               │    ### Skill: keyword-...  │
                                               │  ## Available Workflows    │
                                               └───────┬────────────────────┘
                                                       │ anthropic.messages.stream(system, messages, tools)
                                                       ▼
                                               ┌────────────────┐
                                               │  Claude        │
                                               │  (streaming)   │
                                               └───────┬────────┘
                                                       │
                                    ┌──────────────────┼──────────────────┐
                                    ▼                  ▼                  ▼
                              text delta         tool_use block     end_turn
                              yield {            yield {            break loop
                              type:"delta"}      type:"tool"}
                                                       │
                                                       ▼
                                               ┌────────────────┐
                                               │ tool.execute() │
                                               │ (builtin)      │
                                               └───────┬────────┘
                                                       │ tool result appended to messages
                                                       │ loop continues
```

**Key insight:** In this mode, skills are never called directly. Claude reads the skill instructions and produces the skill output as plain text in its `assistant` message. The "skill" is executed *by the LLM itself*, following the SKILL.md instructions. The only actual function calls that happen are the 4 `builtinTools`.

### 4.2 Tool-Use Mode (domain routes)

```
┌──────────────┐   POST /api/website-audit   ┌────────────────┐
│  Frontend    │ ─────────────────────────► │  route.ts      │
│  (SSE events)│ ◄── named SSE events ─────  │  (no SDK)      │
└──────────────┘                            └───────┬────────┘
                                                    │ client.messages.create(system, tools, messages)
                                                    ▼
                                            ┌────────────────┐
                                            │  Claude        │
                                            │  orchestrator  │
                                            └───────┬────────┘
                                                    │ stop_reason === "tool_use"
                                                    ▼
                                            ┌────────────────────────┐
                                            │  For each tool_use     │
                                            │  block in response:    │
                                            │  ──────────────────    │
                                            │  name === "crawler"  → │─► skill_crawler_worker()
                                            │  name === "queue"    → │─► skill_page_queue()
                                            │  name === "extract"  → │─► skill_html_extraction()
                                            │  name === "analyzer" → │─► skill_analyzer()
                                            └───────────┬────────────┘
                                                        │ each function calls send() to stream progress
                                                        │ results pushed back as tool_result messages
                                                        │ Claude continues until end_turn
```

**Key difference:** Here the skill *is* a TypeScript function. Claude doesn't generate the output — it decides *which* skill to call and *what input* to pass; the function does the real work (HTTP calls, data processing, another Claude call for analysis).

### 4.3 Context Passing Between Skills

**In SDK mode:** Context flows through the conversation history. When Claude executes a multi-step workflow, it carries forward all prior outputs in the message array. There is no explicit "output from step 1 → input to step 2" wiring — Claude reads its own prior messages.

**In tool-use mode:** The route code explicitly passes outputs:
```typescript
// Claude passes crawler output to queue as tool input; queue output to extract; etc.
// The tool result for crawler_worker is: ["https://example.com", "/pricing", "/demo", ...]
// Claude then calls page_queue with: { pages: ["https://example.com", ...] }
```

**Workflow step prompts** (in `workflows/*.yaml`) encode this explicitly:
```yaml
- skill: keyword-research
  prompt: "Using the SEO audit's keyword gap findings as a starting point..."
         # ↑ Claude reads its own prior tool output from the audit step
```

---

## 5. Progress Emission Pattern

### 5.1 SDK Mode (AsyncGenerator)

`AgentSDK.query()` is an `AsyncGenerator<SDKMessage>`. Every significant event yields one message.

```typescript
// SDKMessage union type (lib/agent-sdk/types.ts)
interface SDKMessage {
  type: "delta" | "assistant" | "tool" | "system" | "error";
  content?: string;   // for delta, assistant, system
  tool?: string;      // for tool — the tool name called
  input?: unknown;    // for tool — the input passed to the tool
  result?: unknown;   // not yet populated by SDK (reserved)
  error?: string;     // for error type
}

// Message sequence for a typical tool-calling turn:
{ type: "system",    content: "Loading agent: orchestrator" }
{ type: "system",    content: "Agent loaded: Master Orchestrator" }
{ type: "delta",     content: "Let me check the current " }     // streaming text
{ type: "delta",     content: "campaign metrics..." }
{ type: "assistant", content: "Let me check the current campaign metrics..." }  // full text
{ type: "tool",      tool: "get_marketing_data", input: { metric: "mqls" } }
{ type: "system",    content: "Tool get_marketing_data completed" }
{ type: "delta",     content: "Based on the data..." }         // next streaming turn
{ type: "assistant", content: "Based on the data..." }
// loop ends with end_turn
```

**API route → SSE serialization** (`app/api/agent/[agentId]/route.ts`):

```typescript
// Each SDKMessage is serialized as an SSE line:
controller.enqueue(encoder.encode(`data: ${JSON.stringify(msg)}\n\n`));

// Final marker:
controller.enqueue(encoder.encode("data: [DONE]\n\n"));
```

**Frontend consumption pattern:**
```typescript
const response = await fetch(`/api/agent/${agentId}`, {
  method: "POST",
  body: JSON.stringify({ prompt, history }),
});

const reader = response.body!.getReader();
const decoder = new TextDecoder();

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  const lines = decoder.decode(value).split("\n");
  for (const line of lines) {
    if (!line.startsWith("data: ")) continue;
    const data = line.slice(6).trim();
    if (data === "[DONE]") return;
    const msg: SDKMessage = JSON.parse(data);
    // Handle by type:
    if (msg.type === "delta")     appendStreamingText(msg.content);
    if (msg.type === "tool")      showToolCallIndicator(msg.tool, msg.input);
    if (msg.type === "system")    updateStatusLine(msg.content);
    if (msg.type === "error")     showErrorBanner(msg.error);
  }
}
```

### 5.2 Tool-Use Mode (Named SSE Events)

Domain routes (e.g. `website-audit`) use **named SSE events** — more expressive for multi-skill pipelines:

```typescript
// Sender helper in route.ts:
function sseWrite(controller, event: string, data: unknown) {
  controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
}

// Event taxonomy:
send("pipeline_start", { message: "...", totalSkills: 4 });
send("agent_calling",  { skill: "crawler", message: "Agent invoking: crawler_worker" });
send("skill_start",    { skill: "crawler", message: "Crawler Worker activated for https://..." });
send("skill_progress", { skill: "crawler", message: "+ /pricing (nav link)" });
send("skill_done",     { skill: "crawler", message: "✓ Done — 14 pages", count: 14 });
send("agent_message",  { message: "<Claude's final text>" });
send("result",         { /* full scored audit object */ });
send("pipeline_done",  { message: "All skills complete. Score: 64/80", totalScore: 64 });
send("pipeline_error", { message: "Scan failed: ..." });
send("skill_error",    { skill: "analyzer", message: "..." });
```

**Frontend consumption for named events:**
```typescript
const es = new EventSource(`/api/website-audit?url=...`); // GET; or POST with fetch streaming

es.addEventListener("skill_start",    (e) => { const d = JSON.parse(e.data); showSkillBadge(d.skill); });
es.addEventListener("skill_progress", (e) => { const d = JSON.parse(e.data); appendLog(d.message); });
es.addEventListener("skill_done",     (e) => { const d = JSON.parse(e.data); markSkillComplete(d.skill); });
es.addEventListener("result",         (e) => { const d = JSON.parse(e.data); renderAuditReport(d); });
es.addEventListener("pipeline_done",  (e) => { es.close(); });
es.addEventListener("pipeline_error", (e) => { showError(JSON.parse(e.data).message); es.close(); });
```

### 5.3 Simple Chat Mode (General-purpose `/api/chat`)

Used by `app/api/chat/route.ts` (the general Skott chat endpoint). Uses an intermediate SSE format with extra "thinking" events before streaming:

```typescript
// Pre-stream events signal skill loading / context loading
sseWrite(controller, { type: "system_read",    label: "Loading marketing intelligence context", detail: "..." });
sseWrite(controller, { type: "skill_loading",  label: "Activating marketing skills", detail: "campaign-planning, attribution..." });
sseWrite(controller, { type: "skill_loading",  label: "Analyzing query intent", status: "done" });

// Then regular delta stream
sseWrite(controller, { type: "delta", text: chunk.delta.text });

// Done marker
sseWrite(controller, { type: "done" });
```

### 5.4 Summary: Progress Event Schemas

```typescript
// SDK mode — lib/agent-sdk/types.ts
type SDKMessage = {
  type: "delta" | "assistant" | "tool" | "system" | "error";
  content?: string;
  tool?: string;
  input?: unknown;
  error?: string;
};

// Tool-use mode — website-audit/route.ts (de-facto standard)
type SkillEvent =
  | { event: "pipeline_start";  data: { message: string; totalSkills: number } }
  | { event: "agent_calling";   data: { skill: string; message: string } }
  | { event: "skill_start";     data: { skill: string; message: string } }
  | { event: "skill_progress";  data: { skill: string; message: string } }
  | { event: "skill_done";      data: { skill: string; message: string; count?: number } }
  | { event: "skill_error";     data: { skill: string; message: string } }
  | { event: "agent_message";   data: { message: string } }
  | { event: "result";          data: Record<string, unknown> }
  | { event: "pipeline_done";   data: { message: string; totalScore?: number } }
  | { event: "pipeline_error";  data: { message: string } };

// General chat mode — app/api/chat/route.ts
type ChatEvent =
  | { type: "system_read";   label: string; detail: string }
  | { type: "skill_loading"; label: string; detail?: string; status?: "done" }
  | { type: "delta";         text: string }
  | { type: "done" }
  | { type: "error";         message: string };
```

---

## 6. Multi-Step Orchestration

### 6.1 Workflow Execution in SDK Mode

Workflows are loaded from `/workflows/*.yaml` and formatted into the system prompt under `## Available Workflows`. Claude reads them as procedural instructions. When a user says "run the seo-sprint workflow" or a prompt matches the workflow's description, Claude follows the steps sequentially:

1. Claude reads Step 1: `[seo-audit] Run a full SEO audit of the Lyzr website...`
2. Claude generates the seo-audit output following the SKILL.md instructions
3. Claude reads Step 2: `[keyword-research] Using the SEO audit's keyword gap findings...`
4. Claude generates keyword-research output, referencing its own Step 1 output from the conversation
5. Continues through all steps

**There is no code-level workflow runner.** The LLM maintains state across steps via the message history.

### 6.2 Workflow YAML Reference

```yaml
name: seo-sprint
description: 30-day SEO improvement sprint — audit → keywords → optimization → reporting
type: flow

steps:
  - skill: seo-audit
    prompt: |
      [Detailed, context-specific prompt for this step. Should reference
       what inputs are expected and what the output should feed into next.]

  - skill: keyword-research
    prompt: |
      Using the SEO audit's keyword gap findings as a starting point...
      [Reference prior step outputs explicitly so Claude passes data forward.]

  - skill: content-optimization
    prompt: |
      Select the top 5 highest-priority pages from the SEO audit and keyword research...

  - skill: reporting
    prompt: |
      Produce the SEO sprint summary report. Include...
```

### 6.3 Tool-Use Pipeline Orchestration

For hard-wired, sequential pipelines (like website-audit), the agent loop enforces order:

```typescript
// System prompt tells Claude the mandatory execution order:
const AGENT_SYSTEM = `
EXECUTION ORDER (mandatory):
crawler_worker → page_queue → html_extraction → analyzer

Rules:
- Pass the OUTPUT of each skill as INPUT to the next
- Do not skip any skill
`;

// The loop passes outputs explicitly via tool_result messages:
messages.push({ role: "assistant", content: response.content }); // includes tool_use blocks
messages.push({ role: "user", content: toolResults });            // includes skill outputs
// Claude reads tool_results, calls next skill with that data
```

**Parallel execution:** Not currently implemented. The SDK loop is strictly serial — one tool at a time. The tool-use pipeline (website-audit) is also serial. If you need parallel skill execution, run multiple `fetch` calls from the frontend or implement a parallel tool dispatcher in the route.

### 6.4 Inter-Agent Orchestration

**There is no agent-to-agent calling mechanism today.** The Orchestrator agent (`agents/orchestrator/`) mentions coordinating specialist agents in its SOUL.md and DUTIES.md, but the SDK has no `delegate(agentId, prompt)` API. In practice, the Orchestrator uses its own skills directly.

**To implement multi-agent orchestration**, the pattern would be to register a `delegate_to_agent` builtin tool:

```typescript
// Conceptual implementation — not yet in codebase
{
  name: "delegate_to_agent",
  description: "Delegate a sub-task to a specialist agent",
  inputSchema: {
    properties: {
      agent_id: { type: "string", enum: ["seo-intelligence", "content-strategist", ...] },
      task: { type: "string" },
    }
  },
  async execute({ agent_id, task }) {
    const results = [];
    for await (const msg of agentSDK.query({ agentId: agent_id, prompt: task })) {
      if (msg.type === "assistant") results.push(msg.content);
    }
    return results.join("");
  }
}
```

---

## 7. How to Add a New Agent

### Step 1: Create the agent directory

```bash
mkdir agents/my-new-agent
```

### Step 2: Write `agent.yaml`

```yaml
spec: "0.1.0"
name: "My New Agent"
description: "One sentence describing what this agent does"
model: "anthropic:claude-sonnet-4-6"
tools:
  - get_marketing_data
  - create_task
  - send_notification
  - search_knowledge
max_turns: 20
config:
  streaming: true
memory:
  auto_commit: true
compliance:
  risk_level: "low"
  audit_logging: false
skills:
  - skill-one        # must exist under /skills/skill-one/SKILL.md
  - skill-two
workflows:
  - my-workflow      # must exist under /workflows/my-workflow.yaml
knowledge:
  - brand-guidelines # must exist under /knowledge/brand-guidelines.md
```

### Step 3: Write `SOUL.md`

Write 200–500 words in first person describing the agent's persona, working philosophy, and domain expertise.

### Step 4: Write `RULES.md`

Write 5–10 bullet points of hard constraints. Be specific: "Never X without Y". Avoid vague rules like "be professional".

### Step 5: Write `DUTIES.md`

Write a numbered list of primary responsibilities. Each duty should be concrete and observable.

### Step 6: Verify referenced skills/workflows/knowledge exist

```bash
# Check skills
ls skills/skill-one/SKILL.md skills/skill-two/SKILL.md

# Check workflows
ls workflows/my-workflow.yaml

# Check knowledge
ls knowledge/brand-guidelines.md
```

### Step 7: Test via the API

```bash
# Non-streaming test (quick sanity check)
curl -X POST http://localhost:3000/api/agent/my-new-agent \
  -H "Content-Type: application/json" \
  -d '{ "prompt": "Hello, who are you?", "stream": false }'

# Verify agent appears in registry
curl http://localhost:3000/api/agent
```

### Step 8: Add to the agents list in the API route

Open `app/api/agent/[agentId]/route.ts` and add `"my-new-agent"` to the `GET` handler's hardcoded list:

```typescript
const agents = [
  "orchestrator",
  "my-new-agent",  // ← add here
  ...
];
```

---

## 8. How to Add a New Skill

### Step 1: Create the skill directory

```bash
mkdir skills/my-new-skill
```

### Step 2: Write `SKILL.md`

```markdown
---
name: my-new-skill
description: One sentence. Used as the skill header in the system prompt. Make it scannable.
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview
What does this skill do and why does it exist? 2–3 paragraphs.

## When to Use
- [Trigger condition 1]
- [Trigger condition 2]
- As a step in [workflow-name] workflow

## How to Execute

### Step 1: [Phase Name]
Detailed instructions. Specific enough that Claude can execute them without additional context.
Include:
- What data to pull or reference
- What questions to ask or answer
- What calculations or comparisons to make
- How to handle missing data

### Step 2: [Phase Name]
...

## Output Format

[Precise description of the output structure. If it's a table, show the column headers.
If it's a JSON object, show the field names. If it's markdown sections, show the heading structure.
This is a contract — downstream skills and agents depend on this shape being consistent.]

Example output:

| Column A | Column B | Column C |
|----------|----------|----------|
| ...      | ...      | ...      |
```

### Step 3: Reference the skill from an agent

Add the skill name to `agent.yaml`:

```yaml
skills:
  - my-new-skill
```

### Step 4: Add to the skills catalog (for UI display)

Open `lib/skills-catalog.json` and add an entry matching the format of existing entries (id, name, description, endpoint if applicable, usageCount, etc.).

### Step 5: Optionally wire as a tool-use skill

If your skill needs real I/O (HTTP calls, DB reads, external APIs), implement it as a TypeScript function in a domain API route:

```typescript
// app/api/my-feature/route.ts
async function skill_my_new_skill(input: string, send: SendFn) {
  send("skill_start", { skill: "my-new-skill", message: "Activated" });
  // ... real implementation ...
  send("skill_done", { skill: "my-new-skill", message: "Done" });
  return result;
}

const SKILL_DEFINITIONS: Anthropic.Tool[] = [{
  name: "my_new_skill",
  description: `SKILL: My New Skill\n[Description of what it does and when Claude should call it]`,
  input_schema: {
    type: "object",
    properties: { input_param: { type: "string" } },
    required: ["input_param"],
  },
}];
```

---

## 9. Reference: All Types

From `lib/agent-sdk/types.ts` (source of truth):

```typescript
// Manifest parsed from agent.yaml
interface AgentManifest {
  spec: string;
  name: string;
  description: string;
  model: string;                          // "anthropic:claude-sonnet-4-6"
  tools: string[];                        // builtin tool names
  max_turns: number;
  config: {
    allow_git_operations?: boolean;
    sandbox_enabled?: boolean;
    streaming?: boolean;
  };
  memory: { auto_commit?: boolean };
  compliance: {
    risk_level: "low" | "medium" | "high" | "critical";
    audit_logging: boolean;
    human_oversight?: boolean;
  };
  skills: string[];
  workflows: string[];
  knowledge: string[];
}

// Parsed SOUL.md + RULES.md + DUTIES.md
interface AgentIdentity {
  soul: string;
  rules: string;
  duties: string;
}

// Parsed SKILL.md
interface Skill {
  meta: {
    name: string;
    description: string;
    version: string;
    confidence: number;
    usageCount: number;
  };
  instructions: string;   // everything after the frontmatter
  dir: string;            // absolute path to skills/<name>/
}

// Parsed workflow YAML step
interface WorkflowStep {
  skill: string;
  prompt: string;
  channel?: string;
}

// Parsed workflow YAML
interface Workflow {
  name: string;
  description: string;
  type: "flow";
  steps: WorkflowStep[];
}

// A builtin tool definition (input to buildTool())
interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<string | object>;
  metadata?: {
    unsafe_concurrent?: boolean;
    read_only?: boolean;
    destructive?: boolean;
  };
}

// A built tool passed to the Anthropic messages API
interface AgentTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<string>;
  metadata: { unsafe_concurrent: boolean; read_only: boolean; destructive: boolean };
}

// Session memory + history
interface AgentContext {
  memory: string;                                // MEMORY.md content (capped 8 KB)
  recentHistory: Message[];                      // last 30 messages
  sessionId: string;                             // random 8-char hex
  mode: "awakening" | "growing" | "established"; // based on memory size
}

// Hook events
type HookEvent = "on_session_start" | "pre_tool_use" | "post_tool_failure" | "post_response" | "pre_query" | "on_error";
type HookAction = { type: "block" | "modify" | "continue"; reason?: string; modified?: unknown };

// The fully assembled agent, ready to query
interface LoadedAgent {
  manifest: AgentManifest;
  identity: AgentIdentity;
  systemPrompt: string;       // fully assembled, ready for Anthropic API
  skills: Skill[];
  workflows: Workflow[];
  tools: AgentTool[];
  context: AgentContext;
}

// Stream messages yielded by AgentSDK.query()
interface SDKMessage {
  type: "delta" | "assistant" | "tool" | "system" | "error";
  content?: string;
  tool?: string;
  input?: unknown;
  error?: string;
}

// Input to AgentSDK.query()
interface QueryOptions {
  agentId: string;
  prompt: string;
  history?: Message[];
  onMessage?: (msg: SDKMessage) => void;  // callback alternative to async iteration
}
```

---

*End of Agent & Skill Patterns reference. Last updated 2026-05-23.*
