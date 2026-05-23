---
name: entity-gap-finder
description: Compares a target page's entity set against the merged competitor entity set and returns a ranked gap list with tier classification, importance score, and competitor presence count for each missing or under-weighted entity
version: 1.0.0
confidence: 0.93
usageCount: 0
input_schema:
  target_entities:
    type: array
    required: true
    description: Entity objects from entity-analyzer run on the target page, each with text, type, score, and frequency
  competitor_entity_sets:
    type: array
    required: true
    description: Array of entity arrays, one per competitor page, from entity-analyzer runs on competitor pages
  importance_threshold:
    type: number
    required: false
    default: 2
    description: Minimum number of competitor pages an entity must appear in to be included in the gap list
output_schema:
  gap_list:
    type: array
    description: Array of gap entity objects sorted by tier and importance score
  critical_count:
    type: number
    description: Number of entities in the critical tier (missing from target, present in 4-5 competitors)
  important_count:
    type: number
    description: Number of entities in the important tier (missing from target, present in 2-3 competitors)
  target_coverage_percentile:
    type: number
    description: Target page's entity coverage percentile relative to the competitor set (0-100)
---

## Overview

This skill performs a systematic semantic gap analysis between the target page's entity footprint and the consensus entity landscape defined by the top-5 competitor pages. It identifies the specific concepts, terms, and named entities that appear consistently across competitive content but are absent from or under-weighted in the target page — these are the entities whose addition will most directly improve topical authority signals.

## When to Use

- In the entity-gap-agent after receiving deep-scan-agent output with entity sets for both the target page and competitors
- When comparing entity coverage between a draft and a set of reference pages
- When determining which content sections need to be expanded or added to reach competitive entity parity
- After a content-refresh-agent pass, to verify which gaps were successfully closed before the rescan-verifier is invoked

## How to Execute

### Step 1: Build the Competitor Entity Union

Merge all competitor entity arrays into a single corpus. Normalize entity text by converting to lowercase, stripping punctuation, and applying basic stemming (e.g., "crawling" → "crawl", "rankings" → "ranking"). Record how many distinct competitor pages each entity appears in — this is the `competitor_presence_count`.

### Step 2: Filter by Importance Threshold

Discard any entity that appears in fewer competitor pages than the `importance_threshold` (default 2). These entities are competitive idiosyncrasies, not consensus topical signals. Maintain the full unfiltered list in a `excluded_entities` field for reference.

### Step 3: Match Against Target Entity Set

For each entity in the filtered competitor union, check whether a matching entity exists in the target page's entity set (using the same normalization rules from Step 1). An entity is considered present in the target if its normalized form appears in the target entity set with a score above 20. Below that threshold, treat it as effectively absent or under-weighted.

### Step 4: Compute Gap and Tier Classification

Entities absent from or under-weighted in the target page constitute the gap list. Classify each gap entity into a tier:

- **Critical**: Absent from target, present in 4 or 5 competitor pages. These represent severe topical blind spots.
- **Important**: Absent from target, present in 2 or 3 competitor pages. These represent moderate coverage gaps.
- **Supplementary**: Present in target below threshold score AND present in 3+ competitor pages at high score. These represent under-emphasis rather than true absence.

### Step 5: Score and Sort the Gap List

For each gap entity, compute a `gap_priority_score` = (`competitor_presence_count` × 20) + (median competitor entity score for this entity × 0.5). Sort the gap list by tier first (critical → important → supplementary), then by `gap_priority_score` descending within each tier.

### Step 6: Compute Coverage Percentile

Calculate `target_coverage_percentile` as the percentage of competitor entities (above importance threshold) that the target page covers above the score threshold. This is the primary metric the rescan-verifier uses to evaluate optimization success.

### Step 7: Cap and Return

Cap the gap list at 30 entities maximum. If more exist, include the top 30 by priority score. Record `total_gaps_found` in metadata even if the returned list is capped.

## Output Format

```json
{
  "gap_list": [
    {
      "entity": "crawl budget",
      "type": "conceptual",
      "tier": "critical",
      "competitor_presence_count": 5,
      "gap_priority_score": 112,
      "suggested_insertion_context": "introduce in section discussing technical SEO or Googlebot behavior"
    }
  ],
  "critical_count": 4,
  "important_count": 9,
  "target_coverage_percentile": 42,
  "total_gaps_found": 18
}
```
