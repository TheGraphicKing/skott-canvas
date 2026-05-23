---
name: internal-link-finder
description: Given a target URL and its primary keyword, scans the same-domain page corpus in the synthetic dataset to identify candidate source pages that are topically related, already indexed, and do not currently link to the target page
version: 1.0.0
confidence: 0.90
usageCount: 0
input_schema:
  target_url:
    type: string
    required: true
    description: The URL of the page that needs to receive more internal links
  target_keyword:
    type: string
    required: true
    description: The primary keyword the target page is optimized for, used to assess topical alignment of candidate pages
  domain:
    type: string
    required: true
    description: The root domain to scope the search to (e.g., example.com)
  max_candidates:
    type: number
    required: false
    default: 15
    description: Maximum number of candidate source pages to return
output_schema:
  candidates:
    type: array
    description: Array of candidate source page objects sorted by topical relevance and link equity potential
  excluded_pages:
    type: array
    description: Pages that were considered but excluded, with the exclusion reason
  total_pages_scanned:
    type: number
    description: Total number of same-domain pages examined before returning results
---

## Overview

This skill queries the synthetic page corpus to identify the best source pages for adding internal links pointing to the target URL. A strong internal link comes from a page that is already authoritative (established, linked-to, indexed), topically adjacent to the target page's subject matter, and does not currently link to the target URL. This skill finds those pages and scores them so the internal-linking-agent can prioritize the highest-value insertions.

## When to Use

- In the internal-linking-agent to discover link source candidates before anchor selection
- When auditing a site's internal link structure to find orphaned or under-linked pages
- When identifying which pages in a topical cluster should link to a newly published or refreshed piece
- When building a hub-and-spoke internal link architecture for a new content pillar

## How to Execute

### Step 1: Load the Domain Page Corpus

From the synthetic SERP data, load all pages associated with the specified `domain`. This constitutes the internal page corpus. Extract each page's URL, title, meta description, word count, estimated traffic, entity list (if available), and current outbound internal links.

### Step 2: Pre-Filter Ineligible Pages

Remove from consideration any page that:
- Is the target URL itself
- Currently contains a link to the target URL (already linked — no action needed)
- Has a noindex tag or is marked as non-canonical in the synthetic data
- Is a navigation page, tag/category page, or archive page (low content authority)
- Has zero estimated traffic and zero inbound links (orphan page with no equity to pass)

Record all removed pages in `excluded_pages` with their exclusion reason.

### Step 3: Score Remaining Candidates

For each remaining candidate page, compute a `candidate_score` from three components:

**Topical relevance score (0-50)**: The percentage of the candidate page's top-10 entities that overlap with the target page's top-10 entities or synonyms of the target keyword. High overlap = high topical relevance = strong contextual signal when linking.

**Link equity potential score (0-30)**: Composite of estimated traffic (normalized 0-15) and number of inbound links the candidate page receives from other site pages (normalized 0-15). Pages with more traffic and more inbound links pass more equity.

**Context availability score (0-20)**: Whether the candidate page content contains natural sentence-level contexts where the target keyword or a close variant could fit as anchor text without forcing. Scan for paragraphs that mention the target topic area — each such paragraph adds 5 points up to the cap.

**Final score** = topical relevance + link equity potential + context availability.

### Step 4: Sort and Cap Results

Sort candidates by `candidate_score` descending. Return the top `max_candidates` results (default 15). Include in each candidate object: URL, page title, candidate score, topical relevance score, link equity potential score, and a snippet of the most promising linking context paragraph (the paragraph most likely to contain a natural anchor text opportunity).

### Step 5: Flag High-Priority Candidates

Mark any candidate with a `candidate_score` above 70 as `high_priority: true`. These are the pages the internal-linking-agent should process first.

## Output Format

```json
{
  "candidates": [
    {
      "url": "https://example.com/blog/related-post",
      "title": "Related Topic Guide",
      "candidate_score": 82,
      "topical_relevance_score": 42,
      "link_equity_potential_score": 24,
      "context_availability_score": 16,
      "high_priority": true,
      "best_context_snippet": "When discussing [topic], teams often need to understand [target keyword context]..."
    }
  ],
  "excluded_pages": [
    {"url": "https://example.com/blog/already-linked", "reason": "already_links_to_target"}
  ],
  "total_pages_scanned": 47
}
```
