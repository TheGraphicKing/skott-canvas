---
name: section-writer
description: Writes a single document section given an outline node, brand voice spec, and KB context
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The section-writer skill writes one document section at a time — bounded by the H2 or H3 node provided from the outline, informed by the brand voice specification, and grounded in the KB context chunks assigned to that section. It produces publish-ready prose for the specified section without overstepping into adjacent sections, without padding to hit word count targets, and without inventing facts not present in the inputs.

The deliberate single-section scope is the skill's core design principle. Writing an entire document in a single pass produces structural inconsistencies, scope drift between sections, and uneven depth across the document. Section-by-section writing allows each section to be reviewed, iterated, and approved independently, and ensures the outline structure is respected as the architectural document.

## When to Use

- For every section of a multi-section document after the outline has been approved or finalized
- When a specific section of an existing document needs to be rewritten (e.g., the hero section of a landing page, the conclusion of a blog post, a specific step in a playbook)
- As a sub-invocation from text-ops-agent's expand operation when a passage needs to be grown into a full section
- When a custom rewrite covers section-scale content (400+ words) rather than paragraph-scale

## How to Execute

### Step 1: Internalize the Section Brief
Before writing any prose, fully internalize the section's brief from the outline:
- What is the one job this section must do?
- What does the reader know at the start of this section (from the preceding section)?
- What must the reader know or feel by the end of this section?
- What KB evidence or examples are assigned to this section?
- What is the approximate word count target for this section?

### Step 2: Apply Brand Voice Specification
Load the brand voice spec from brand-guidelines before writing the first sentence:
- Identify the active tone modifiers (e.g., "direct and authoritative," "confident but not arrogant," "practitioner-to-practitioner")
- Load the banned vocabulary list and internalize it before writing begins — not as a filter applied after, but as an active constraint during generation
- Note the preferred sentence structure patterns (short punchy sentences for high-impact moments, longer sentences for explanatory passages, consistent active voice)
- Apply persona-specific tone adjustments if the section targets a specific ICP persona

### Step 3: Write the Section
Compose the section prose with the following discipline:
- Open with a sentence that acknowledges where the reader is coming from and previews what they are about to learn — do not open with a throat-clearing sentence that restates what the heading already says
- Weave KB evidence into the prose naturally — do not list facts in sequence; integrate them into the argument as it builds
- Use specific language throughout: concrete numbers, named examples, vivid analogies — replace vague claims ("many companies struggle") with specific ones ("teams of 10-30 marketers managing more than 5 active campaigns face the highest coordination cost")
- End the section with a sentence that either delivers the payoff promised at the opening or sets up the next section — do not end mid-thought

### Step 4: Self-Review Before Delivery
Before returning the written section, review it against three criteria:
- Does it fulfill the section brief exactly — one job, completed?
- Are there any banned vocabulary words, passive voice constructions, or tone violations that need to be fixed?
- Does it start and end in a way that connects naturally to the surrounding sections in the outline?

## Inputs

- **outline_node** (object, required): The H2 or H3 node from the outline including the header text, section brief, and word count target
- **brand_voice_spec** (object, required): Brand voice specification including tone description, banned vocabulary, preferred structures — loaded from brand-guidelines
- **kb_chunks** (array, required): KB context chunks assigned to this section from the outline's coverage map
- **preceding_section_summary** (string, optional): One-sentence summary of what the preceding section covered — used to ensure a smooth handoff
- **funnel_stage** (string, optional): Awareness / Consideration / Decision — modulates the depth of explanation and the assertiveness of the claims

## Outputs

- **section_text** (string): The complete, publish-ready prose for the section
- **word_count** (integer): Actual word count of the written section
- **citations_used** (array): List of KB chunks that were incorporated, with their citation references
- **brand_voice_flags** (array): Any brand voice issues detected during self-review that were corrected — surfaced for transparency, not as a blocker

## Quality Criteria

- The written section must fulfill the section brief's stated job — a section that drifts to a different topic or accomplishes multiple jobs is a quality failure
- No facts or statistics may appear in the output that are not traceable to the provided KB chunks or the brand-guidelines — invented specifics are a critical quality failure
- Banned vocabulary from the brand voice spec must not appear in the output — a post-generation scan is required before delivery
- The section must begin and end in a way that connects to the surrounding outline structure — orphaned sections that do not flow from or into adjacent sections are rejected
- Word count must be within 15% of the target specified in the outline node — significant over- or under-writing signals a scope problem that must be resolved
