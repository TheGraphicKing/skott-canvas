---
name: outline-generator
description: Produces a structured document outline from a brief plus KB context
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The outline-generator skill produces a hierarchical content outline — organized by H1, H2, and H3 headers — from a structured brief and a set of KB context chunks. The outline is the architectural document of a content piece: it defines what sections exist, what each section must accomplish, what evidence or examples belong in each section, and what order the ideas appear in. A strong outline means every subsequent section-writer invocation has clear, bounded scope and the final assembled document has coherent narrative flow.

This skill treats outlining as an intellectual task, not a structural template fill. The best outline for a given piece depends on the topic, the reader's prior knowledge level, the competitive differentiation angle, and the content's job in the funnel. The outline-generator reasons about all of these before producing the hierarchical structure — it does not simply apply a blog template or a landing page scaffold to every request.

## When to Use

- After brief-analyzer and kb-retriever have run, and before any section-writer invocation begins
- When a piece is longer than 500 words — shorter pieces may be written without a formal outline, but anything above that threshold benefits from pre-defined structure
- When the content must maintain a clear logical argument rather than a list of independent tips — outlines enforce narrative coherence that writing in a single pass often loses
- When multiple sections will be written in separate passes (parallel or sequential) — the outline is the coordination document that prevents sections from overlapping or contradicting

## How to Execute

### Step 1: Analyze the Brief for Structural Signals
Before generating sections, extract structural requirements from the brief:
- **Content type**: a blog post, landing page, email, playbook, and carousel each have different structural norms — identify the relevant structural pattern for this content type
- **Argument type**: is this content meant to educate (build from first principles), persuade (move from problem to solution), compare (weigh options), or instruct (step-by-step process)? The argument type determines section sequencing
- **Length target**: a 1,200-word blog supports 4-5 H2 sections; a 3,000-word pillar supports 8-10; plan section count to match the word count target
- **Reader entry point**: at what level of awareness does this reader start? Structure must meet them there — do not open with jargon if the audience is unfamiliar with the domain

### Step 2: Integrate KB Context
Map retrieved KB chunks to the outline structure:
- Identify which sections the retrieved chunks can support with evidence, examples, or specific claims
- Note sections where KB coverage is thin — these sections will need to be written more carefully (or flagged as research gaps)
- Place customer proof points and specific statistics in the sections where they have maximum narrative impact, not just wherever they happen to fit

### Step 3: Generate the Hierarchical Outline
Produce the full outline with:
- **H1**: The document title — must reflect the primary keyword for SEO content, must communicate the core value proposition for landing pages, must set clear expectations for all content types
- **H2s**: Major sections — each H2 must accomplish one clear job; two H2s that accomplish the same job should be merged
- **H3s** (where appropriate): Sub-sections within an H2 — use sparingly; over-nested structures are hard to navigate and signal unclear thinking
- **Section briefs**: For each H2 and H3, include a 1-2 sentence description of what the section covers, what the reader learns or feels by the end of it, and what KB content or evidence should appear in it

### Step 4: Validate Outline Coherence
Before returning the outline, check:
- Does the outline have a logical start (hook/problem), middle (solution/evidence), and end (conclusion/CTA)?
- Does each section hand the reader to the next section naturally — is there a narrative thread?
- Is any content duplicated across sections?
- Does the section count match the target word count (approximately 250-300 words per H2 section)?

## Inputs

- **brief** (object, required): Structured brief from brief-analyzer
- **kb_chunks** (array, required): Retrieved KB context chunks from kb-retriever
- **keyword_data** (object, optional): Keyword intelligence from seo-keyword-researcher — used to align H2 headers with secondary keyword opportunities

## Outputs

- **outline** (object): Full hierarchical outline with H1, H2s, H3s, and section briefs
- **section_count** (integer): Number of primary sections (H2s) in the outline
- **estimated_word_count** (integer): Estimated total word count based on section count and planned depth
- **kb_coverage_map** (object): Map of which KB chunks are assigned to which sections
- **research_gaps** (array): Sections where KB coverage is insufficient and additional research or caveats may be needed

## Quality Criteria

- Every H2 section must have a section brief that specifies what the reader learns or achieves by the end of the section — sections without a defined purpose are not accepted
- The outline must have a clear narrative arc — an outline that is a flat list of independent topics without logical sequencing is a quality failure
- Section count must be calibrated to the target word count — significantly over- or under-structured outlines (e.g., 12 sections for an 800-word piece) are rejected
- H1 must contain or closely reflect the primary keyword for SEO content types — a title that ignores the keyword target is an SEO quality failure
- KB chunk assignments must be specific — "KB context may be useful here" is not an assignment; the specific chunk or fact must be named
