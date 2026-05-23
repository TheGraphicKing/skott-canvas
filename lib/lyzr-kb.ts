// Lyzr AI — Company knowledge base used to ground the Website Builder agent.
// Grounds blog posts, landing pages, and playbooks so output always uses
// real Lyzr products, customers, positioning, and brand voice.

export const LYZR_KB = `
# Lyzr AI — Company Knowledge Base

## What Lyzr is
Lyzr is the agentic AI platform for the enterprise. We give companies a full-stack
operating system to build, deploy, govern, and scale autonomous AI agents that
run inside business workflows — sales, marketing, customer support, finance,
legal, HR, and engineering — without giving up control, observability, or
compliance.

Tagline: "The agentic AI platform built for the enterprise."

## Vision
Every knowledge worker partners with a team of trusted AI agents. Every workflow
in the enterprise has an agent — built by the business, owned by the business,
governed by the business.

## Mission
Make agentic AI safe, sovereign, and production-ready for regulated enterprises —
banks, insurers, healthcare, manufacturing, public sector — so they can deploy
agents in weeks, not quarters.

## Core product modules
- **Lyzr Agent Studio** — Visual builder to design multi-agent workflows with
  memory, tools, RAG, and guardrails. Drag-drop + code-mode.
- **Lyzr Agent Framework (open source)** — Python SDK for developers to build
  agents with full control over prompts, tools, memory, and orchestration.
- **Lyzr Automata** — Workflow engine for stateful, multi-step agent execution
  with retry, branching, and human-in-the-loop checkpoints.
- **Lyzr Safe AI** — Built-in guardrails: hallucination detection, PII redaction,
  toxicity filters, prompt injection defense, fairness scoring, and bias audit.
- **Lyzr Agent OS (private deployment)** — Full platform deployable in customer
  VPC, on-prem, or air-gapped environments. SOC 2 Type II, HIPAA, ISO 27001.
- **Lyzr Hub** — Marketplace of pre-built vertical agents (BFSI, healthcare,
  manufacturing) you can install and customize.

## Differentiation (why Lyzr vs. CrewAI / LangGraph / Microsoft Copilot Studio)
1. **Private by default.** Agents run inside your VPC. Your data never leaves.
2. **Enterprise-grade guardrails out of the box.** Safe AI is not a bolt-on.
3. **Multi-cloud, multi-LLM.** OpenAI, Anthropic, Bedrock, Azure OpenAI,
   Vertex, on-prem Llama 3 / Mistral / DeepSeek — all swappable.
4. **Workflow-first, not chatbot-first.** Agents that *do work*, not just chat.
5. **Vertical accelerators** for BFSI, insurance, healthcare, RCM, manufacturing.
6. **Sub-quarter time-to-value.** Customers go live in 4–8 weeks, not 6 months.

## Top use cases
- **Sales SDR Agent** — Researches accounts, drafts outbound, books meetings.
- **Customer Support Agent** — L1/L2 triage with full CRM + KB grounding.
- **Compliance Agent** — KYC, AML, transaction monitoring for BFSI.
- **Underwriting Agent** — Insurance underwriting copilot with risk scoring.
- **RCM Agent (healthcare)** — Claims, denials management, prior auth.
- **Marketing Ops Agent** — Campaign briefs, content production, ad copy.
- **HR Agent** — Resume screening, candidate scoring, onboarding workflows.
- **Finance Agent** — Invoice processing, AP automation, variance analysis.
- **DevOps Agent** — Incident triage, RCA generation, runbook execution.

## Industries we serve
- **BFSI** — primary segment. Compliance, fraud, KYC, customer service,
  underwriting. Customers: Goldman Sachs, JPMorgan, BNY Mellon, ICICI Bank.
- **Insurance** — underwriting, claims, customer service.
- **Healthcare & Life Sciences** — RCM, prior auth, clinical documentation.
- **Manufacturing** — predictive maintenance, supplier ops, quality.
- **Enterprise SaaS** — internal automation, dev productivity.
- **Public sector** — citizen services, document processing.

## Marquee customers
Hitachi, Goldman Sachs, Accenture, JPMorgan, Snowflake, Stripe, Salesforce, IBM,
ICICI Bank, BNY Mellon, Tata Steel, Mahindra, Aditya Birla, Wells Fargo.
Over 1,820 active customers across 38 countries.

## Pricing model
- **Cloud Free Tier** — up to 1,000 agent runs/month, community support.
- **Cloud Pro** — $499/month, 25k runs, 5 seats.
- **Cloud Scale** — $2,499/month, 250k runs, unlimited seats, SSO.
- **Enterprise (Private)** — custom, deployed in customer cloud, dedicated
  success team, 99.95% SLA, SOC2/HIPAA/ISO.

## Key proof points / numbers
- 1,820+ active enterprise customers
- $42K average customer LTV
- 132% net revenue retention
- 96% gross revenue retention
- 47-day median sales cycle
- 6.2-week median time-to-production for first agent
- NPS 62, G2 4.7 (48 reviews), Capterra 4.6
- $19.6M net new ARR in FY26
- 410M+ agent runs processed in the last 12 months
- Sub-200ms median guardrail latency

## Brand voice & tone
- **Confident, numerate, never marketing-fluff.**
- We sound like a senior engineer who happens to be a great storyteller.
- Use concrete numbers, customer names, and outcomes — never vague claims.
- Prefer "agents that do work" over "AI-powered solutions".
- We don't say "revolutionary", "cutting-edge", "game-changing", "synergies",
  "leverage", "unlock potential", or "in today's fast-paced world".
- We say: built, deployed, governed, shipped, ran, measured, scored, audited.
- Sentences are direct. Active voice. No throat-clearing intros.

## House style for blog posts
- Hook in first 2 sentences with a concrete number or a sharp claim.
- One H1, structured H2 sections, occasional H3.
- 1,200–2,500 words for thought leadership; 800–1,200 for tactical guides.
- Use real customer examples (anonymized if needed: "a Tier-1 US bank").
- Include at least one table or comparison when relevant.
- Close with a "What this means for you" or "Next step" paragraph.
- Always include a CTA: book a demo, try the free tier, talk to sales.

## House style for landing pages
- Hero: one-line value prop + one-line sub + primary CTA + screenshot.
- Trust strip: 6–8 customer logos.
- Three-column "what you get" benefits, each ≤25 words.
- Problem section: 3 pains the buyer feels today, in their language.
- Solution section: how Lyzr fixes it, with one product screenshot per point.
- Social proof: 2 customer quotes with name + title + logo.
- Pricing teaser or "see it live" demo CTA.
- FAQ: 6–8 questions.

## House style for playbooks
- Practical, step-by-step, opinionated.
- Audience: ops leader or practitioner who needs to ship something on Monday.
- Format: numbered steps, sample prompts, sample agent configs (JSON or YAML),
  rollout checklist, success metrics, common pitfalls.
- Length: 1,500–3,000 words, heavily formatted (lists, code blocks, tables).

## Compliance posture
SOC 2 Type II, HIPAA, ISO 27001, GDPR, India DPDP, Singapore PDPA.
Data residency in US, EU, India, Singapore, UAE.
EU AI Act ready — full audit trail on every agent action.

## Competitor mention rules
- We benchmark openly against CrewAI, LangGraph, AutoGen, and OpenAI Assistants.
- We position Microsoft Copilot Studio as "great for M365, limited beyond".
- We do **not** disparage competitors. State facts, let the buyer decide.

## CTAs we use
- "Book a 30-minute demo" — primary for enterprise pages.
- "Start free — no credit card" — for self-serve / developer-facing content.
- "Talk to a solutions engineer" — for technical / vertical pages.
- "Download the playbook" — for gated content.
`.trim();
