---
name: entity-analyzer
description: Extracts named entities, concepts, and topical terms from a page's text content and scores them by prominence, frequency, and semantic importance relative to the target keyword
version: 1.0.0
confidence: 0.92
usageCount: 0
input_schema:
  content:
    type: string
    required: true
    description: The full text or HTML content of the page to analyze
  target_keyword:
    type: string
    required: true
    description: The primary keyword this page is optimized for, used to score entity relevance
  content_format:
    type: string
    required: false
    default: html
    description: "Format of the content field: 'html' or 'text'. If html, strip tags before analysis."
output_schema:
  entities:
    type: array
    description: Array of entity objects each containing entity text, type, prominence score, frequency count, and first-occurrence position
  entity_coverage_score:
    type: number
    description: Composite score 0-100 representing the breadth and depth of topical entity coverage
  top_entities:
    type: array
    description: The 10 highest-scoring entities for quick reference
  word_count:
    type: number
    description: Total word count of the analyzed content after tag stripping
---

## Overview

This skill performs semantic entity extraction on page content, producing a structured inventory of the topical concepts the page covers and how prominently it covers each one. Unlike simple keyword frequency analysis, entity analysis identifies the conceptual building blocks of the page's topical authority — the named things, processes, attributes, and relationships that together define whether a page is genuinely comprehensive on its subject.

## When to Use

- In the deep-scan-agent when establishing the baseline entity fingerprint of the target page
- In the deep-scan-agent when extracting entities from competitor pages for benchmarking
- In the content-refresh-agent after editing to verify that entity gaps have been closed
- In the rescan-verifier when re-measuring entity coverage post-optimization
- In the sub-headline-agent when checking entity representation in header text specifically
- Any time a before/after entity coverage comparison is needed to measure editing impact

## How to Execute

### Step 1: Content Preprocessing

If `content_format` is `html`, strip all HTML tags while preserving whitespace structure. Remove navigation, footer, sidebar, and script content by stripping common wrapper element classes and tag types (nav, footer, aside, script, style). Count the remaining words and record as `word_count`.

### Step 2: Entity Identification

Scan the clean text for three categories of entities:

**Named Entities**: Proper nouns, product names, brand names, person names, organization names, location names, and tool names. These are specific, identifiable things.

**Conceptual Entities**: Key processes, methodologies, metrics, and domain concepts central to the topic (e.g., for an SEO article: "dwell time," "crawl budget," "topical authority," "E-E-A-T"). These are the vocabulary of the domain.

**Semantic Modifiers**: Important qualifying terms that provide context for named and conceptual entities (e.g., "enterprise-grade," "real-time," "mobile-first"). These contribute to topical depth signals.

### Step 3: Scoring Each Entity

For each identified entity, compute three sub-scores:

- **Frequency score**: Raw count of mentions normalized by content length (mentions per 500 words, capped at 5)
- **Prominence score**: Position weighting — entities in the first 100 words, in headings, or in the first sentence of paragraphs receive a 1.5x multiplier
- **Relevance score**: Semantic similarity to the target keyword on a 0-1 scale (use embedding similarity or synonym matching heuristics)

**Final entity score** = (Frequency score × 0.3) + (Prominence score × 0.4) + (Relevance score × 0.3), normalized to 0-100.

### Step 4: Entity Coverage Score

Compute the overall `entity_coverage_score` as the sum of the top-20 individual entity scores, normalized to 0-100 based on a theoretical maximum for well-optimized content on this topic type.

### Step 5: Structure the Output

Sort all entities by score descending. Flag the top 10 as `top_entities`. Include each entity's text, type (named/conceptual/modifier), score, frequency, and the position (word index) of its first occurrence.

## Output Format

```json
{
  "entities": [
    {
      "text": "topical authority",
      "type": "conceptual",
      "score": 87,
      "frequency": 4,
      "first_occurrence_position": 124
    },
    {
      "text": "Google Search Console",
      "type": "named",
      "score": 74,
      "frequency": 3,
      "first_occurrence_position": 340
    }
  ],
  "top_entities": ["topical authority", "Google Search Console", "..."],
  "entity_coverage_score": 68,
  "word_count": 1840
}
```
