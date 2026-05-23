---
name: anchor-picker
description: Given a source page, target page topic, and the source page's content, selects the single most natural and SEO-optimal anchor text phrase for an internal link insertion, along with the best sentence context for placing it
version: 1.0.0
confidence: 0.91
usageCount: 0
input_schema:
  source_page_content:
    type: string
    required: true
    description: Full text or HTML content of the source page where the link will be inserted
  target_url:
    type: string
    required: true
    description: The URL that will be linked to
  target_keyword:
    type: string
    required: true
    description: The primary keyword of the target page, to guide anchor text relevance
  target_page_title:
    type: string
    required: true
    description: The title of the target page, used as a fallback anchor candidate
  existing_anchors_on_source:
    type: array
    required: false
    default: []
    description: List of anchor text strings already used on the source page for other links, to avoid duplication
output_schema:
  selected_anchor:
    type: string
    description: The recommended anchor text phrase to use for the link
  insertion_sentence:
    type: string
    description: The specific sentence in the source content where the anchor should be placed, with the anchor text in [brackets]
  anchor_rationale:
    type: string
    description: Explanation of why this anchor text and placement were selected
  alternative_anchors:
    type: array
    description: Up to 3 alternative anchor text options with brief notes on when each might be preferred
---

## Overview

This skill selects the anchor text and insertion location for a single internal link. Good anchor text is specific, descriptive, naturally embedded in its sentence context, not duplicated across the same page, and passes a clear topical signal about the target page's subject matter. This skill applies all of those criteria systematically to produce a recommendation that is ready to hand directly to the content-editor skill.

## When to Use

- In the internal-linking-agent after internal-link-finder has identified a candidate source page
- When determining the best way to work a reference to a target page into existing source content
- When auditing existing anchor text quality and recommending improvements
- When building anchor text diversity across a site's internal linking profile

## How to Execute

### Step 1: Extract Candidate Anchor Phrases from Target Keyword

Generate a set of candidate anchor phrases based on the target keyword and page title:
- The exact target keyword (if 2-5 words)
- A natural plural or verbal variant of the target keyword
- Key noun phrases from the target page title
- A descriptive 3-5 word phrase that explains what the target page covers

Score each candidate: exact keyword phrases score highest for topical relevance, but lose points if they appear forced in the most likely insertion contexts.

### Step 2: Scan Source Content for Natural Insertion Points

Read the source page content and identify paragraphs that:
- Mention the target keyword's topic area, a closely related concept, or a synonymous phrase
- Contain a sentence where a link to the target page would genuinely aid the reader's understanding or curiosity
- Are not already densely linked (max 1 existing link per 100 words is the guideline)

Score each paragraph by how naturally a reference to the target page could be inserted without restructuring the surrounding sentences.

### Step 3: Match Candidate Anchors to Insertion Contexts

For each high-scoring insertion paragraph, test which candidate anchor phrase fits most naturally:
- Can the anchor phrase appear verbatim in an existing sentence, or does it require a new clause?
- Does the anchor phrase match the semantic content of the surrounding sentence?
- Is the anchor phrase already used as link text elsewhere on this source page? (Check against `existing_anchors_on_source` and eliminate duplicates.)

### Step 4: Apply SEO Quality Criteria

For the top candidate anchor/context pair, verify:
- Anchor length is 2-6 words
- Anchor is not a generic phrase ("click here", "this article", "learn more", "here")
- Anchor is not over-optimized exact-match to a degree that looks unnatural in context
- The sentence containing the anchor reads naturally when the anchor is wrapped in a hyperlink

### Step 5: Produce Output

Select the single best anchor/context pair. Format the `insertion_sentence` with the recommended anchor phrase wrapped in square brackets to indicate where the link tag will go. Provide 2-3 alternative anchor options for cases where the primary recommendation doesn't fit after human review.

## Output Format

```json
{
  "selected_anchor": "content optimization pipeline",
  "insertion_sentence": "Teams using a structured [content optimization pipeline] consistently outperform ad-hoc approaches across all measurable SEO metrics.",
  "anchor_rationale": "The phrase 'content optimization pipeline' is a natural 3-word descriptor of the target page's subject, fits grammatically in the identified sentence, and has not been used as anchor text elsewhere on this source page.",
  "alternative_anchors": [
    {"text": "SEO content optimization", "note": "Use if the primary recommendation is rejected for being too process-oriented"},
    {"text": "optimize existing content", "note": "Use if a verbal phrase fits better than a noun phrase in the sentence structure"}
  ]
}
```
