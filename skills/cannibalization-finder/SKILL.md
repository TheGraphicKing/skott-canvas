---
name: cannibalization-finder
description: Clusters same-domain pages by search intent overlap, identifies pages competing for the same primary intent as the target URL, and returns ranked cannibalization clusters with severity scores
version: 1.0.0
confidence: 0.88
usageCount: 0
input_schema:
  target_url:
    type: string
    required: true
    description: The URL of the page being optimized, treated as the reference for intent comparison
  target_keyword:
    type: string
    required: true
    description: The primary keyword for the target page
  domain:
    type: string
    required: true
    description: The domain to scan for cannibalizing pages
  intent_similarity_threshold:
    type: number
    required: false
    default: 0.65
    description: Similarity score above which two pages are considered to be competing for the same intent (0-1 scale)
output_schema:
  cannibalization_clusters:
    type: array
    description: Array of cluster objects, each containing a list of competing pages and a severity classification
  total_competing_pages:
    type: number
    description: Total number of same-domain pages found to compete with the target URL's intent
  highest_severity:
    type: string
    description: "The highest severity level found: 'none', 'low', 'moderate', or 'critical'"
  internal_link_exclusions:
    type: array
    description: Array of URL pairs that must not receive mutual internal links until cannibalization is resolved
---

## Overview

This skill analyzes the synthetic page corpus for a given domain to identify pages that compete with the target URL for the same search intent. It uses intent clustering — grouping pages by what user query they're designed to answer — rather than simple keyword matching, so it correctly identifies cannibalization even between pages that use different keyword variants for the same underlying question.

## When to Use

- In cannibalization-agent as the core detection mechanism
- Before any internal link planning to pre-identify exclusions
- During a site-wide SEO audit to map the full cannibalization landscape
- When a page's ranking has plateaued despite strong content and backlinks, as a diagnostic check

## How to Execute

### Step 1: Build the Domain Page Corpus

Load all same-domain pages from the synthetic dataset for the specified `domain`. For each page, extract: URL, title, meta description, H1 text, primary entities (from entity-analyzer output if available, otherwise from title+H1+meta), and estimated traffic.

### Step 2: Classify Target Page Intent

Determine the target page's intent classification across four dimensions:
- **Intent type**: informational, commercial, transactional, or navigational
- **Topic cluster**: the primary topical category (e.g., "on-page SEO", "link building", "technical SEO")
- **Specificity level**: broad (covers a wide topic area), focused (covers a specific process), or niche (covers a very specific subtopic)
- **Query form**: the type of query the page is designed to answer (definition, how-to, comparison, list, tool/resource)

### Step 3: Score Every Domain Page Against Target Intent

For each page in the corpus, compute an `intent_overlap_score` (0-1) by comparing its intent classification across all four dimensions to the target page's classification:
- Matching intent type: +0.35
- Matching topic cluster: +0.35
- Matching specificity level: +0.20
- Matching query form: +0.10

Pages scoring above `intent_similarity_threshold` (default 0.65) are considered candidates for the target page's cannibalization cluster.

### Step 4: Apply Organic Footprint Filter

For each candidate page above the similarity threshold, check its estimated traffic and inbound link count. Pages with zero estimated traffic and zero inbound links are downgraded to `low` severity — they cannot meaningfully cannibalize a page with an established traffic footprint. Pages with significant traffic or multiple inbound links are classified by the intent overlap score as follows:
- Score 0.65-0.79: `low` severity
- Score 0.80-0.89: `moderate` severity
- Score ≥ 0.90: `critical` severity

### Step 5: Build Cannibalization Clusters

Group all cannibalizing pages (above threshold) together with the target page into a cluster object. Each cluster contains: the target page as the reference, all competing pages sorted by intent overlap score, the highest severity in the cluster, a recommended resolution strategy, and the recommended canonical page within the cluster.

### Step 6: Generate Internal Link Exclusion List

For every `critical` and `moderate` severity pair within clusters, add both URL orderings to the `internal_link_exclusions` array. This list prevents the internal-linking-agent from reinforcing cannibalization by linking between competing pages.

### Step 7: Handle Multiple Clusters

A target page may belong to more than one cannibalization cluster if it overlaps with multiple different intent groups. Return all clusters separately, sorted by highest severity first.

## Output Format

```json
{
  "cannibalization_clusters": [
    {
      "severity": "critical",
      "intent_type": "informational",
      "topic_cluster": "on-page SEO",
      "competing_pages": [
        {
          "url": "https://example.com/blog/on-page-seo-guide",
          "intent_overlap_score": 0.92,
          "estimated_traffic": 1200,
          "recommended_role": "canonical — highest traffic and link equity"
        },
        {
          "url": "https://example.com/blog/on-page-optimization-tips",
          "intent_overlap_score": 0.91,
          "estimated_traffic": 340,
          "recommended_role": "consolidate into canonical or differentiate to transactional intent"
        }
      ],
      "resolution": "Consolidate on-page-optimization-tips content into on-page-seo-guide, then 301 redirect"
    }
  ],
  "total_competing_pages": 2,
  "highest_severity": "critical",
  "internal_link_exclusions": [
    ["https://example.com/blog/on-page-seo-guide", "https://example.com/blog/on-page-optimization-tips"],
    ["https://example.com/blog/on-page-optimization-tips", "https://example.com/blog/on-page-seo-guide"]
  ]
}
```
