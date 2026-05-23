# Skott Marketing OS — Architecture Analysis

> Generated: 2026-05-23
> Scope: Comprehensive codebase audit covering tech stack, directory layout, GitAgent framework, agent/skill registry, data flow, integrations, and environment configuration.

---

## 1. Tech Stack Summary

| Layer | Technology | Version | Notes |
|---|---|---|---|
| Framework | **Next.js** | **16.2.6** | App Router (NOT Pages Router). Per `AGENTS.md`, this is a *breaking-changes* release — APIs differ from typical training data; always consult `node_modules/next/dist/docs/`. |
| UI Runtime | **React** | 19.2.4 | React Server Components + Client Components |
| Language | **TypeScript** | ^5 | `strict: true`, target ES2017, path alias `@/*` → repo root |
| Styling | **Tailwind CSS** | ^4 | PostCSS plugin pipeline (`@tailwindcss/postcss`) |
| UI Primitives | **Radix UI** | latest | Dialog, Popover, Dropdown, Tabs, Select, Tooltip, etc. |
| State (client) | **Zustand** | 5.0.13 | ~12 stores under `/lib/*-store.ts` |
| Database | **MongoDB** | 7.2.0 | Single client in `lib/mongodb.ts`, db name `marketing_os` |
| LLM SDK | **`@anthropic-ai/sdk`** | 0.96.0 | Claude Sonnet 4.6 across agents and API routes |
| Graphs/Charts | Recharts 3.8, D3 7.9, Mermaid 11.15 | — | Plus `@xyflow/react` 12.10 for agent/workflow graphs |
| Motion | Framer Motion | 12.38.0 | — |
| Markdown | react-markdown + remark-gfm | — | Rendering blog/wiki content |
| Lint | ESLint | ^9 (flat config: `eslint.config.mjs`) | `eslint-config-next` |
| Build config | `next.config.ts` | — | `devIndicators: false`; `optimizePackageImports` for lucide, framer-motion, recharts, xyflow |

**Notable absences:** No Prisma, no Drizzle, no tRPC, no auth library (NextAuth/Clerk), no testing framework, no Composio SDK as a direct dep (referenced by name but accessed via REST through `/app/api/integrations/*`).

---

## 2. Information Architecture (7-Tab Navigation)

> **Updated 2026-05-23.** The app was consolidated from ~60+ route segments to exactly **7 top-level tabs**. The CMO/Employee view toggle was removed entirely. Settings is now a gear-icon slide-out drawer — not a page.

| # | Tab | Route | Description |
|---|-----|-------|-------------|
| 1 | **Command Centre** | `/command-centre` | Morning brief, pipeline health, agent status, decisions inbox |
| 2 | **Canvas** | `/canvas` | Creation hub — blog, landing pages, social, email, playbooks, images |
| 3 | **Campaigns** | `/campaigns` | End-to-end 24-step campaign orchestration |
| 4 | **SEO** | `/seo` | SEO · AEO · GEO — keywords, backlinks, website ops, AEO scans |
| 5 | **Competitor Intel** | `/competitor-intelligence` | Competitor score cards, activity feed, counter-post drafting, gap analysis |
| 6 | **Brand & Reputation** | `/brand-reputation` | Brand monitoring, crisis alerts, sentiment tracking |
| 7 | **Workflows** | `/workflows` | AI-orchestrated marketing pipelines — 11 total |

### Settings Drawer

Opened via the gear icon (⚙) in the TopBar. Implemented in `components/layout/SettingsDrawer.tsx`. Four CRUD panels:

| Panel | Contents |
|-------|----------|
| Brand Voice | List of brand voices with name + description; add/delete |
| Audiences | Audience definitions; add/delete |
| Knowledge Base | Document list with file-upload and delete |
| Integrations | Connect/disconnect Composio + direct integrations |

### 301 Redirects

All ~50 old routes redirect permanently to the matching tab via `next.config.ts → async redirects()`. Examples:

| Old route(s) | Redirects to |
|---|---|
| `/analytics`, `/dashboards`, `/chief-of-staff`, `/decision-inbox`, `/observe/*` | `/command-centre` |
| `/content`, `/content-studio`, `/creative-hub`, `/email-crm`, `/social` | `/canvas` |
| `/campaign-planning`, `/events`, `/lead-ops`, `/performance-marketing` | `/campaigns` |
| `/digital/website-ops`, `/seo/backlinks`, `/seo/keywords` | `/seo` |
| `/intelligence` | `/competitor-intelligence` |
| `/brand-brain`, `/brand-design` | `/brand-reputation` |
| `/build/agent-studio`, `/build/skills`, `/workflows/builder` | `/workflows` |

---

## 3. Directory Tree (Annotated)

```
skott-main/
├── AGENTS.md                       # Important: Next.js 16 has breaking changes — read /node_modules docs first
├── CLAUDE.md                       # Re-imports AGENTS.md
├── DESIGN_SYSTEM.md                # 24KB design system reference
├── README.md
├── next.config.ts                  # devIndicators off, optimizePackageImports, 301 redirects
├── tsconfig.json                   # strict TS, @/* path alias
├── eslint.config.mjs               # ESLint flat config
├── postcss.config.mjs              # Tailwind v4 via PostCSS
│
├── app/                            # Next.js App Router root
│   ├── layout.tsx                  # Root layout (only one)
│   ├── globals.css                 # Tailwind entry
│   ├── page.tsx                    # Redirects → /command-centre
│   ├── api/                        # 47 API route folders (see §8)
│   │   ├── agent/                  # GitAgent SDK runtime endpoint
│   │   ├── campaigns/              # Campaign CRUD
│   │   ├── website-audit/          # Tool-use orchestrator (canonical GitAgent pattern)
│   │   ├── wiki/                   # Knowledge wiki + streaming chat
│   │   └── ... (43 more)
│   │
│   ├── command-centre/             # Tab 1 — Dashboard
│   ├── canvas/                     # Tab 2 — Creation hub
│   ├── campaigns/                  # Tab 3 — Campaign orchestration
│   ├── seo/                        # Tab 4 — SEO · AEO · GEO
│   ├── competitor-intelligence/    # Tab 5 — Competitor monitoring
│   ├── brand-reputation/           # Tab 6 — Brand & reputation
│   ├── workflows/                  # Tab 7 — Workflow library
│   └── ... (legacy routes — all 301-redirected in next.config.ts)
│
├── agents/                         # 10 GitAgent definitions (folder-per-agent)
│   ├── orchestrator/               # Master CMO agent
│   ├── brand-qc/  campaign-optimizer/  chief-of-staff/  content-strategist/
│   ├── events-manager/  partnership-agent/  seo-intelligence/
│   ├── social-media-agent/  wiki-curator/
│   └── (each: agent.yaml + SOUL.md + RULES.md + DUTIES.md [+ memory/])
│
├── skills/                         # 23 skill definitions (folder-per-skill)
│   └── <skill-name>/SKILL.md       # Frontmatter (name, version, confidence, usageCount) + instructions
│
├── workflows/                      # 6 workflow YAMLs (composing skills)
│   ├── brand-audit.yaml  campaign-launch.yaml  content-pipeline.yaml
│   ├── event-launch.yaml  performance-review.yaml  seo-sprint.yaml
│
├── lib/                            # Shared TS modules (24 files + agent-sdk/)
│   ├── agent-sdk/                  # ⭐ GitAgent runtime (see §4)
│   │   ├── sdk.ts                  # AgentSDK class — query loop, streaming, tool exec
│   │   ├── loader.ts               # loadAgent / loadManifest / loadIdentity (YAML+FS)
│   │   ├── skills.ts               # loadSkill, formatSkillsForPrompt (parses SKILL.md)
│   │   ├── workflows.ts            # loadWorkflows, formatWorkflowsForPrompt
│   │   ├── context.ts              # AgentContext (memory, session)
│   │   ├── builtin-tools.ts        # get_marketing_data, create_task, send_notification, search_knowledge
│   │   ├── tool-factory.ts         # AgentTool → Anthropic.Tool conversion
│   │   ├── hooks.ts                # pre_tool_use, post_tool_failure, post_response
│   │   ├── types.ts                # Manifest, Identity, Skill, Workflow, HookEvent
│   │   └── index.ts
│   ├── mongodb.ts                  # MongoDB singleton (hot-reload safe)
│   ├── *-store.ts                  # Zustand stores (campaign, nurture, event, cmo-agent, decisions, aeo-scan, seo-scan, website-builder, website-ops, studio-cache, studio-jobs, view)
│   ├── skills-catalog.json         # 40+ skills with metadata + endpoints
│   ├── integrations-catalog.ts     # Composio platform metadata
│   ├── lyzr-kb.ts  analytics-kb.ts # Brand/product/metric knowledge
│   ├── wiki-loader.ts              # Wiki/KB doc loader
│   └── utils.ts
│
├── components/                     # ~16 feature-domain component bundles
│   ├── layout/ shared/             # Layout chrome + shared atoms
│   ├── campaign/ email/ social/    # Domain composites
│   ├── cmo-agent/ chief-of-staff/  # Agent-side UI
│   ├── intelligence/ aeo-scan/ seo-scan/ website-audit/ website-builder/
│   ├── event-workflow/ leadops/
│
├── hooks/                          # Custom React hooks
├── knowledge/                      # Markdown KB (brand-guidelines, icp-profiles, competitor-intel, etc.)
├── data/                           # mock.ts, trend-radar-workflow.ts (mock/seed data)
├── public/                         # Static assets
└── docs/                           # ← This document
```

---

## 4. GitAgent Architecture

> **GitAgent pattern** (referenced literally in `app/api/website-audit/route.ts`): agents are **folders on disk** with a YAML manifest + identity markdown; skills are presented to the LLM as reference docs embedded in the system prompt; Claude autonomously decides which to invoke. There is no separate `gitagent` npm package — the framework is implemented in `lib/agent-sdk/`.

### 3.1 Mermaid Diagram

```mermaid
flowchart TD
    UI[Next.js page<br/>app/.../page.tsx] -->|fetch| API[API route<br/>app/api/agent/route.ts]
    API -->|agentSDK.query| SDK[AgentSDK<br/>lib/agent-sdk/sdk.ts]

    subgraph Loader[Agent Loader — lib/agent-sdk/loader.ts]
        AY[agent.yaml<br/>manifest]
        SO[SOUL.md]
        RU[RULES.md]
        DU[DUTIES.md]
    end

    SDK -->|loadAgent| Loader
    Loader -->|references| SkillsLoader[loadSkill x N<br/>lib/agent-sdk/skills.ts]
    Loader -->|references| WfLoader[loadWorkflows<br/>lib/agent-sdk/workflows.ts]
    Loader -->|references| KB[knowledge/*.md]

    SkillsLoader --> SK[skills/<name>/SKILL.md]
    WfLoader --> WF[workflows/*.yaml]

    SDK -->|formatted system prompt:<br/>identity + skills + workflows + KB| Claude[Anthropic Claude<br/>claude-sonnet-4-6]

    Claude -->|streams response,<br/>mentions skill or<br/>calls registered tool| SDK
    SDK -->|execute tool| Tools[Built-in tools<br/>builtin-tools.ts<br/>+ skill executors]
    Tools -->|results| SDK
    SDK -->|loop until done| Claude

    SDK -->|persistence| Mongo[(MongoDB<br/>marketing_os)]
    SDK -.->|hooks: pre_tool_use,<br/>post_tool_failure,<br/>post_response| Hooks[HookRegistry<br/>hooks.ts]
```

### 3.2 Execution Flow (text)

```
1. UI POSTs to /api/agent (or /api/website-audit, /api/cmo-agent, etc.) with { agentId, prompt }
2. AgentSDK.loadAgent(agentId)
     - reads agents/<agentId>/agent.yaml → manifest
     - reads SOUL.md + RULES.md + DUTIES.md → identity
     - resolves manifest.skills[] → loads skills/<name>/SKILL.md for each
     - resolves manifest.workflows[] → loads workflows/<name>.yaml for each
     - resolves manifest.knowledge[] → loads knowledge/<name>.md
3. SDK composes the system prompt:
     [Identity + Rules + Duties]
     [Available Skills (markdown reference)]
     [Workflows (step-by-step)]
     [Knowledge base excerpts]
4. SDK opens a streaming Claude query with:
     - system prompt above
     - registered tools (built-in + any tools listed in manifest.tools)
5. Loop:
     - Claude streams text + tool_use blocks
     - On tool_use: SDK runs the tool, returns result, continues loop
     - On skill mention in text: relevant API routes (e.g. website-audit) extract and execute
     - Continues until stop or max_turns (manifest default: 30)
6. Hooks fire (pre_tool_use, post_tool_failure, post_response)
7. Final result + audit trail persisted to MongoDB
```

### 3.3 Two Coexisting Orchestration Modes

| Mode | Where | How skills are surfaced |
|---|---|---|
| **Reference-in-prompt** (canonical GitAgent) | `lib/agent-sdk/sdk.ts` via `/api/agent` | Skills formatted into system prompt; Claude mentions a skill name in its narrative output; backend matches and executes |
| **Anthropic tool-use** | Domain API routes (e.g. `/api/website-audit/route.ts`) | Skills registered as `Anthropic.Tool` definitions; Claude emits structured `tool_use` blocks; backend executes and streams progress to UI |

Both modes coexist and read from the **same** skill folders.

---

## 5. Agent Registry

All agents live as folders under `/agents/`. Each contains `agent.yaml` (manifest) + `SOUL.md` + `RULES.md` + `DUTIES.md`. Sample manifest (orchestrator) declares `spec`, `model: anthropic:claude-sonnet-4-6`, `tools[]`, `max_turns: 30`, `skills[]`, `workflows[]`, `knowledge[]`, `compliance.{risk_level,audit_logging,human_oversight}`.

| # | Agent | Purpose | Skills Used | Workflows | Path |
|---|---|---|---|---|---|
| 1 | **Master Orchestrator** | Top-level CMO agent; delegates to specialists; executive insights | campaign-analysis, performance-reporting, budget-optimization | campaign-launch, brand-audit, performance-review | `agents/orchestrator/` |
| 2 | **Brand QC** | Reviews content for voice, visual, messaging before publication | brand-review, messaging-audit | brand-audit | `agents/brand-qc/` |
| 3 | **Campaign Optimizer** | Paid-media specialist (Google, LinkedIn, Meta); ROAS optimization | campaign-analysis, budget-optimization, audience-analysis | campaign-launch, performance-review | `agents/campaign-optimizer/` |
| 4 | **Chief of Staff** | Marketing ops, calendar, vendor mgmt, team reporting | ops-planning, vendor-management*, reporting | performance-review | `agents/chief-of-staff/` |
| 5 | **Content Strategist** | Blog, case studies, playbooks, landing pages, editorial calendar | content-generation, editorial-planning, seo-writing | content-pipeline | `agents/content-strategist/` |
| 6 | **Events Manager** | Conferences, webinars, lead tracking, attribution | event-planning, lead-capture, post-event-nurture | event-launch | `agents/events-manager/` |
| 7 | **Partnership Agent** | Co-marketing, technology partners, affiliates | partner-outreach, co-marketing, integration-marketing* | partner-launch* | `agents/partnership-agent/` |
| 8 | **SEO Intelligence** | Rankings, backlinks, technical SEO, AEO | seo-audit, keyword-research, content-optimization | seo-sprint | `agents/seo-intelligence/` |
| 9 | **Social Media Agent** | Scheduling, engagement, growth across LI/X/IG/Reddit | social-content-creation, audience-analysis, engagement-optimization | content-pipeline | `agents/social-media-agent/` |
| 10 | **Wiki Curator** | Knowledge base, playbooks, competitive intel | knowledge-synthesis, documentation | brand-audit | `agents/wiki-curator/` (has `memory/` subdir) |

`*` Referenced in manifests but no matching folder under `/skills/` or `/workflows/` — likely planned, not yet implemented (vendor-management, integration-marketing, partner-launch).

---

## 6. Skill Registry

All skills live as folders under `/skills/`. Each contains `SKILL.md` with YAML frontmatter (`name`, `description`, `version`, `confidence`, `usageCount`) followed by markdown sections: **Overview**, **When to Use**, **How to Execute** (step-by-step), and expected output format.

| # | Skill | Purpose | Output Shape | Path |
|---|---|---|---|---|
| 1 | audience-analysis | Segmentation, CRM data, behavioral targeting, look-alikes | Segment table w/ parameters | `skills/audience-analysis/SKILL.md` |
| 2 | brand-review | Content audit vs brand guidelines | Pass/fail report per criterion | `skills/brand-review/SKILL.md` |
| 3 | budget-optimization | Channel budget reallocation (conservative/aggressive) | Reallocation table w/ projections | `skills/budget-optimization/SKILL.md` |
| 4 | campaign-analysis | Performance baseline (CTR/CPC/CPA/ROAS) | Ranked performance table | `skills/campaign-analysis/SKILL.md` |
| 5 | co-marketing | Partner campaign co-dev + joint GTM | Co-marketing brief + roadmap | `skills/co-marketing/SKILL.md` |
| 6 | content-generation | Blog/case study/playbook (1,200–2,500 words) | Streaming markdown | `skills/content-generation/SKILL.md` |
| 7 | content-optimization | On-page SEO, keyword tuning, AEO edits | Specific edit list (before/after) | `skills/content-optimization/SKILL.md` |
| 8 | documentation | KB authoring, process docs, SOPs | Wiki-formatted markdown | `skills/documentation/SKILL.md` |
| 9 | editorial-planning | Content calendar, topics, schedule | Editorial calendar | `skills/editorial-planning/SKILL.md` |
| 10 | engagement-optimization | Social engagement + community growth | Engagement plan + KPIs | `skills/engagement-optimization/SKILL.md` |
| 11 | event-planning | Logistics, landing, emails, social copy | Event brief + multi-channel content | `skills/event-planning/SKILL.md` |
| 12 | keyword-research | Gap analysis, intent clustering, quick wins | Keyword cluster table w/ scores | `skills/keyword-research/SKILL.md` |
| 13 | knowledge-synthesis | Extraction, entity linking, wiki nodes | Wiki nodes w/ cross-links | `skills/knowledge-synthesis/SKILL.md` |
| 14 | lead-capture | Post-event nurture, MQL scoring, SQL routing | Nurture workflow doc | `skills/lead-capture/SKILL.md` |
| 15 | messaging-audit | Multi-channel messaging consistency | Messaging matrix w/ inconsistencies | `skills/messaging-audit/SKILL.md` |
| 16 | ops-planning | Marketing ops roadmap, tech stack, resources | Ops roadmap w/ quarters + owners | `skills/ops-planning/SKILL.md` |
| 17 | partner-outreach | Partner identification + outreach sequencing | Prospect list + outreach plan | `skills/partner-outreach/SKILL.md` |
| 18 | performance-reporting | Campaign metrics snapshot, ROI, 2-wk check-in | Exec summary + detail tables | `skills/performance-reporting/SKILL.md` |
| 19 | post-event-nurture | Post-event sequences, segmentation, attribution | Nurture workflow + attribution model | `skills/post-event-nurture/SKILL.md` |
| 20 | reporting | Marketing performance dashboards | Markdown tables + chart specs | `skills/reporting/SKILL.md` |
| 21 | seo-audit | Technical + keyword + content + backlinks | Audit report prioritized by impact | `skills/seo-audit/SKILL.md` |
| 22 | seo-writing | SEO blog (title, H1, meta, schema hints) | Markdown + schema recommendations | `skills/seo-writing/SKILL.md` |
| 23 | social-content-creation | Per-platform copy (LI/X/IG/YT) + hashtags | Per-platform output | `skills/social-content-creation/SKILL.md` |

In addition, `lib/skills-catalog.json` registers a **broader catalog of 40+ skill IDs** (with API endpoints + usage metrics) — this is the catalog shown in the `/build/skills` UI. Folder-based SKILL.md files are a subset that agents currently load directly.

---

## 7. Workflows

Composed under `/workflows/*.yaml`. Each lists ordered steps that name a skill + a context-specific prompt.

| Workflow | Composed Skills |
|---|---|
| `brand-audit.yaml` | brand-review → messaging-audit |
| `campaign-launch.yaml` | audience-analysis → campaign-analysis → budget-optimization → performance-reporting |
| `content-pipeline.yaml` | content-generation → editorial-planning → brand-review → seo-writing |
| `event-launch.yaml` | event-planning → lead-capture → post-event-nurture → reporting |
| `performance-review.yaml` | performance-reporting → campaign-analysis → reporting |
| `seo-sprint.yaml` | seo-audit → keyword-research → content-optimization → reporting |

> **Discrepancy with product spec:** Product describes "11 pre-built workflows"; only **6 YAML files** exist. The remaining 5 are referenced in agent manifests (partner-launch, etc.) or in the `app/workflows/` UI but not yet defined as files.

---

## 8. API Routes Inventory

App Router routes under `/app/api/`. ~47 route groups. Methods inferred from `route.ts` exports.

### By Domain

| Domain | Routes |
|---|---|
| **GitAgent runtime** | `agent`, `agent/[agentId]`, `agent/chat` |
| **Specialized agent endpoints** | `cmo-agent`, `campaign-agent`, `content-agent`, `employee-chat` |
| **Campaigns** | `campaigns`, `campaigns/[id]`, `campaign-content`, `campaign-social`, `campaign-creative`, `campaign-paid-media`, `competitor-counter-post` |
| **Content** | `content-studio`, `content-studios`, `blog-generate` |
| **Creative** | `creative-studio`, `creative-studios`, `event-creative`, `website-content-creative` |
| **Email** | `email-studio`, `email-studios` |
| **Social** | `social-studio`, `social-studios` |
| **Events** | `event-content`, `event-plan`, `event-workflows` |
| **SEO / Website** | `website-audit`, `website-builder`, `website-seo-recommendations`, `website-ops-workflows`, `aeo-scan`, `aeo-scans` |
| **Workflows** | `nurture-workflows`, `event-workflows`, `website-ops-workflows` |
| **Knowledge / Wiki** | `wiki`, `wiki/pages`, `wiki/page/[slug]`, `wiki/chat/stream`, `wiki/graph` |
| **Integrations** | `integrations`, `integrations/status`, `integrations/connect` |
| **Other** | `chat`, `recommendations`, `decisions`, `decisions/backfill`, `analytics-query` |

---

## 9. Data Architecture & Flow

### 8.1 Persistence layer

- **MongoDB** — single client at `lib/mongodb.ts`, db `marketing_os`, hot-reload safe via globalThis singleton.
- **Collections (observed via store/route usage):** `campaigns`, `nurture_workflows`, `event_workflows`, `social_studios`, `content_studios`, `email_studios`, `creative_studios`, `decisions`, `website_ops_workflows`, `aeo_scans`, `integrations`.
- **No ORM** — direct `mongodb` driver usage.
- **No migrations / no schema files** — TypeScript types in `lib/*-types.ts` act as informal schemas.
- **Filesystem state:**
  - `agents/<name>/memory/` — agent long-term memory (only wiki-curator has it scaffolded so far)
  - `knowledge/*.md` — knowledge-base reference docs loaded into prompts
  - `data/mock.ts`, `data/trend-radar-workflow.ts` — seed/mock data

### 8.2 Frontend state (Zustand)

| Store | Domain |
|---|---|
| `campaign-store.ts` | Campaign creation, metadata, objectives, status |
| `nurture-store.ts` | Nurture workflow state |
| `event-store.ts` | Event planning data |
| `cmo-agent-store.ts` | CMO agent conversation/results |
| `decisions-store.ts` | Strategic decision inbox |
| `aeo-scan-store.ts`, `seo-scan-store.ts` | Scan results |
| `website-builder-store.ts`, `website-ops-store.ts` | Website ops |
| `studio-cache-store.ts`, `studio-jobs.ts` | Studio output cache + async jobs |
| `view-store.ts` | UI view/navigation |

### 8.3 End-to-end Data Flow

```
┌──────────────────┐    fetch     ┌──────────────────┐   loadAgent    ┌─────────────────┐
│  Next.js page    │ ───────────► │  /api/* route    │ ──────────────►│  agent-sdk/sdk  │
│  (RSC + client)  │              │  (route.ts)      │                │  (sdk.ts)       │
└──────────────────┘              └──────────────────┘                └─────────────────┘
        ▲                                  │                                   │
        │                                  │                                   ▼
        │ Zustand store                    │                          ┌─────────────────┐
        │ (lib/*-store.ts)                 │                          │  Build prompt:  │
        │                                  │                          │  identity +     │
        │                                  │                          │  skills + wf +  │
        │                                  ▼                          │  knowledge      │
        │                          ┌──────────────────┐               └─────────────────┘
        │                          │  MongoDB         │                       │
        │                          │  (lib/mongodb)   │ ◄─── persist          ▼
        │                          └──────────────────┘                ┌─────────────────┐
        │                                                              │  Anthropic API  │
        │ ◄──────── stream / json response ────────────────────────────│  claude-sonnet  │
                                                                       │  -4-6 (stream)  │
                                                                       └─────────────────┘
                                                                               │
                                                                               ▼
                                                                       tool_use / skill
                                                                        execution loop
```

---

## 10. Key Files Inventory

| File Path | Purpose | Critical? | Dependencies |
|---|---|---|---|
| `app/layout.tsx` | Root layout (only one) | Yes | Tailwind globals, fonts |
| `next.config.ts` | Next build/runtime config | Yes | — |
| `tsconfig.json` | TS config + `@/*` path alias | Yes | — |
| `lib/agent-sdk/sdk.ts` | AgentSDK class — main query loop, streaming, tool exec | **Critical** | @anthropic-ai/sdk, loader, hooks, tool-factory |
| `lib/agent-sdk/loader.ts` | Loads agent.yaml + identity files + skills + workflows | **Critical** | fs, yaml parser, skills.ts, workflows.ts |
| `lib/agent-sdk/skills.ts` | Parse SKILL.md frontmatter, format for prompt | **Critical** | fs |
| `lib/agent-sdk/workflows.ts` | Parse workflow YAML, format for prompt | Critical | fs, yaml |
| `lib/agent-sdk/builtin-tools.ts` | get_marketing_data, create_task, send_notification, search_knowledge | Critical | mongodb, wiki-loader |
| `lib/agent-sdk/tool-factory.ts` | AgentTool → Anthropic.Tool conversion | Critical | @anthropic-ai/sdk |
| `lib/agent-sdk/hooks.ts` | Hook registry (pre/post tool events) | Critical | — |
| `lib/agent-sdk/types.ts` | AgentManifest, Identity, Skill, Workflow types | Critical | — |
| `lib/mongodb.ts` | MongoDB singleton client | **Critical** | mongodb |
| `lib/skills-catalog.json` | UI-facing catalog of all skill IDs + endpoints + metrics | Yes | — |
| `lib/integrations-catalog.ts` | Composio + direct integration metadata | Yes | — |
| `lib/wiki-loader.ts` | Knowledge base doc loader | Yes | fs |
| `lib/lyzr-kb.ts` | Lyzr brand/product/customer knowledge | Yes | — |
| `lib/analytics-kb.ts` | Metrics/figures knowledge | Yes | — |
| `app/api/agent/route.ts` | Primary GitAgent runtime endpoint | **Critical** | agent-sdk |
| `app/api/website-audit/route.ts` | Canonical tool-use orchestrator (explicit GitAgent comment) | Critical | @anthropic-ai/sdk |
| `app/api/cmo-agent/route.ts` | CMO agent endpoint | Critical | agent-sdk |
| `app/api/wiki/chat/stream/route.ts` | Wiki streaming chat | Yes | @anthropic-ai/sdk, wiki-loader |
| `app/api/integrations/connect/route.ts` | Composio OAuth connect | Yes | Composio REST |
| `agents/orchestrator/agent.yaml` | Master CMO manifest | Critical | — |
| `agents/*/SOUL.md` `RULES.md` `DUTIES.md` | Per-agent identity | Yes | — |
| `skills/*/SKILL.md` (×23) | Skill definitions | Yes | — |
| `workflows/*.yaml` (×6) | Workflow compositions | Yes | — |

---

## 11. External Integrations

| Service | SDK / Method | Used in | Env var |
|---|---|---|---|
| **Anthropic Claude** | `@anthropic-ai/sdk` v0.96 (npm) | `lib/agent-sdk/sdk.ts` + 10+ API routes | `ANTHROPIC_API_KEY` |
| **MongoDB** | `mongodb` v7.2 (npm) | `lib/mongodb.ts` | `MONGODB_URI` |
| **Composio** | REST (no SDK dep) | `app/api/integrations/connect`, `integrations-catalog.ts` | `COMPOSIO_API_KEY` |
| **Perplexity** | REST | Search/research (referenced) | `PERPLEXITY_API_KEY` |
| **OpenAI / DALL-E** | *Not currently wired.* Spec mentions DALL-E image generation but no `openai` package in dependencies; image generation appears to flow through Anthropic or is unimplemented. | — | (none yet) |
| **CRM/Comms via Composio** | Gmail, Google Calendar, Slack, HubSpot, Salesforce, LinkedIn, Twitter, Stripe, Google Drive, Zapier, GitHub, Jira, Notion, Airtable, Typeform | `lib/integrations-catalog.ts` | Per-platform OAuth via Composio |

---

## 12. Environment Variables Required

Minimum to boot:

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...        # Claude API
MONGODB_URI=mongodb+srv://...       # Mongo connection
NODE_ENV=development|production

# Likely required (referenced in code)
COMPOSIO_API_KEY=...                # Third-party integration hub
PERPLEXITY_API_KEY=...              # Real-time search

# Not yet observed but implied by spec (likely TODO)
# OPENAI_API_KEY=...                # DALL-E image generation (spec) — not wired
```

> No `.env.example` exists in the repo. Recommend creating one to formalize the required keys.

---

## 13. Key Integration Points

1. **Agent loading entry point** — `lib/agent-sdk/loader.ts::loadAgent(agentId)` — every API route that runs an agent funnels through here.
2. **Skill registry split** — `skills/` folders (loaded into prompts) vs. `lib/skills-catalog.json` (UI catalog with 40+ entries). The two are **not in sync**; reconciling them is a likely next step.
3. **Tool/skill duality** — Some API routes (e.g. `website-audit`) register skills as Anthropic tools; the SDK loop in `sdk.ts` treats skills as prompt content. New endpoints should pick one mode deliberately.
4. **MongoDB collections are schemaless** — fields drift across stores; introducing a thin schema or Zod validator at `lib/mongodb.ts` boundaries would harden the data layer.
5. **Hooks** — `lib/agent-sdk/hooks.ts` defines `pre_tool_use`, `post_tool_failure`, `post_response`. Compliance/audit-trail features (`app/compliance/`, `app/observe/audit-trail/`) should consume these.
6. **Knowledge base** — flat markdown in `/knowledge/`, surfaced via `lib/wiki-loader.ts` + agent manifest `knowledge:` field. No vector index — purely prompt-stuffed.
7. **Workflows under-defined** — only 6/11 expected workflow YAMLs exist; agent manifests reference missing workflows (`partner-launch`).
8. **Missing skills referenced in manifests** — `vendor-management`, `integration-marketing` are referenced but have no `skills/<name>/SKILL.md` file.

---

## 14. Observations & Open Items

- **Spec → code gaps**
  - 11 workflows promised, 6 exist
  - DALL-E image generation in spec, no OpenAI dep
  - Crisis-word brand monitoring (§6) and competitor scraping every 3h (§5) have UI pages but no scheduled job runner observed (no cron / no Vercel cron config)
  - Some manifest-referenced skills/workflows missing on disk
- **No tests** — no `__tests__/`, no jest/vitest config; risky for the orchestration loop.
- **No auth** — no NextAuth/Clerk/Auth0; all API routes are public.
- **No vector DB** — knowledge retrieval is full-prompt-stuffing; will struggle as `/knowledge/` grows.
- **Two orchestration styles** — both work but increase cognitive load; consider consolidating on Anthropic tool-use mode (which `website-audit/route.ts` already does cleanly).
- **CLAUDE.md / AGENTS.md** — both warn that Next.js 16 has breaking changes. Verify before relying on training-data assumptions about App Router, server actions, etc.

---

*End of analysis. Last updated 2026-05-23.*
