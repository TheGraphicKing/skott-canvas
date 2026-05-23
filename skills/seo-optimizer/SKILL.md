---
name: seo-optimizer
description: Adds missing entities and related terms naturally into copy; inserts internal links; reports entity coverage improvement
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The seo-optimizer skill takes a complete or near-complete content draft and improves its organic search performance by addressing entity coverage gaps, related term distribution, and internal link placement — all within the constraint that the additions must read naturally and must not degrade the writing quality. It does not rewrite the content; it surgically adds and adjusts specific elements to close the gap between the current draft's SEO profile and the target entity coverage set identified by seo-keyword-researcher.

The skill operates on the principle that modern SEO is primarily a question of topical authority: search engines assess whether a page comprehensively covers the topic it claims to address, as measured by the presence of expected entities and related concepts. Adding entities is not keyword stuffing — it is ensuring the content speaks the full vocabulary of the topic so that both search engines and human readers recognize it as a thorough resource.

## When to Use

- After a full content draft has been assembled and brand-voice-aligner has run, as the final SEO pass before compliance-checker
- When seo-score-agent identifies specific entity coverage gaps that can be addressed with targeted insertions
- When an existing published piece needs an SEO refresh without a full rewrite — entities can be added to existing paragraphs or new sub-sections can be inserted
- When an outline-level decision is needed about whether to add a section to cover a high-importance entity (vs. adding the entity inline)

## How to Execute

### Step 1: Entity Coverage Audit
Compare the draft content against the must-cover entity list from seo-keyword-researcher:
- Scan for the presence of each entity — mark as present (with context), present (without meaningful context), or absent
- For entities present without meaningful context (e.g., the word appears once in passing but is not explained or integrated), flag them as partial coverage
- Score the current entity coverage as: (fully-covered entities + 0.5 × partially-covered entities) / total required entities × 100

### Step 2: Prioritize Missing Entities
Rank missing and partially-covered entities by their related importance score:
- High importance entities that are completely absent are the highest priority
- High importance entities with partial coverage are the second priority
- Medium importance entities follow in order of their related importance score
- Low importance entities are addressed only if they can be inserted with zero friction — do not force low-importance entities into the text

### Step 3: Natural Entity Insertion
For each priority entity, identify the optimal insertion point:
- Find the section where the entity is most topically relevant based on the section brief from the outline
- Insert the entity as a natural extension of the existing prose — prefer adding a sentence that uses the entity meaningfully over inserting the entity word alone
- Never insert an entity as a standalone mention without context — "This approach also involves [entity]." is not acceptable; the entity must be introduced with enough explanation to be useful to the reader
- After each insertion, re-read the surrounding paragraph to confirm it still flows naturally — insertions that degrade readability are removed and flagged as an entity that cannot be naturally incorporated

### Step 4: Internal Link Insertion and Coverage Report
Identify 3-5 optimal internal link placement opportunities:
- Match anchor text to relevant internal pages based on the KB's content inventory
- Place links at natural editorial moments — when the content references a concept that is covered more deeply in another piece
- Do not place more than one internal link per 200 words or the text becomes link-heavy and difficult to read

Return the optimized draft alongside the entity coverage report.

## Inputs

- **draft** (string, required): The assembled content draft to be optimized
- **entity_list** (array, required): Must-cover entities with related importance scores from seo-keyword-researcher
- **secondary_keywords** (array, required): Related secondary keywords to verify distribution across the draft
- **internal_link_inventory** (array, optional): Available internal pages with URLs and topics for link insertion

## Outputs

- **optimized_draft** (string): The draft with entity insertions, secondary keyword adjustments, and internal link placements applied
- **entity_coverage_report** (object): Before and after entity coverage scores with a list of entities added, partially covered, and still missing
- **insertions_made** (array): List of each insertion made with the entity name, insertion point (section/paragraph), and the sentence added or modified
- **entities_not_insertable** (array): Entities that could not be incorporated naturally — flagged for potential new section creation or KB gap notation
- **internal_links_inserted** (integer): Count and list of internal links added

## Quality Criteria

- Every entity insertion must be verified to read naturally in context — a post-insertion readability check on the surrounding paragraph is required before the insertion is accepted
- Entity coverage score after optimization must be higher than before — an optimization pass that does not improve coverage is a quality failure
- No entity may be inserted more than twice in the document, regardless of its importance score — repetition beyond two instances crosses into keyword stuffing territory
- Internal links must use descriptive anchor text that matches the target page topic — generic anchor text like "click here" or "this article" is not accepted
- The optimized draft must pass through brand-voice-aligner standards — entity insertions that introduce banned vocabulary or passive voice must be rewritten
