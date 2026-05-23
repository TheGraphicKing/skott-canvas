---
name: synthetic-serp-fetcher
description: Reads from the synthetic-seo-data/ directory and returns SERP data — including target page snapshot, top-5 competitor HTML snapshots, metadata, and keyword context — for a given URL and keyword combination
version: 1.0.0
confidence: 0.95
usageCount: 0
input_schema:
  target_url:
    type: string
    required: true
    description: The full URL of the page being optimized
  keyword:
    type: string
    required: true
    description: The primary target keyword for this optimization run
  include_competitors:
    type: boolean
    required: false
    default: true
    description: Whether to include top-5 competitor page snapshots in the response
output_schema:
  target_page:
    type: object
    description: HTML snapshot, metadata, and current entity data for the target URL
  competitors:
    type: array
    description: Array of up to 5 competitor page objects with HTML snapshots, URLs, and metadata
  keyword_metadata:
    type: object
    description: Search volume, difficulty, and SERP feature data for the keyword
  data_freshness:
    type: string
    description: Timestamp indicating when the synthetic data was last updated
---

## Overview

This skill is the data access layer for the entire SEO pipeline. It reads structured synthetic SERP data from the `synthetic-seo-data/` directory and returns a normalized data object that agents can use without needing to perform live web scraping or API calls. All agents in the pipeline that need page content, competitor HTML, or keyword metadata should call this skill rather than attempting to fetch live data directly.

## When to Use

- At the start of any SEO pipeline run, before entity analysis or content editing begins
- When the deep-scan-agent needs competitor benchmarking data
- When the cannibalization-agent needs to identify same-domain pages from the corpus
- When the rescan-verifier needs the modified content state for post-optimization analysis
- When any agent needs to re-load SERP context mid-pipeline without re-running the full scan

## How to Execute

### Step 1: Locate the Data File

Navigate to `synthetic-seo-data/` relative to the project root. Look for a file matching the pattern `{url-slug}_{keyword-slug}.json` where the URL slug is derived from the target URL's path component (e.g., `my-blog-post` from `https://example.com/blog/my-blog-post`) and the keyword slug replaces spaces with hyphens. If no exact match is found, fall back to a fuzzy match on the URL slug alone.

### Step 2: Parse the JSON Structure

The synthetic data file should contain:
- `target_page`: An object with `html` (full page HTML string), `url`, `title`, `meta_description`, `word_count`, `last_modified`, and `estimated_traffic`
- `competitors`: An array of up to 5 objects each with the same fields as `target_page`, plus `domain_authority` and `ranking_position`
- `keyword`: An object with `primary`, `monthly_volume`, `difficulty`, `serp_features` (list of featured snippet, PAA boxes, local pack indicators), and `intent_classification`

### Step 3: Validate Completeness

Check that:
- `target_page.html` is non-empty
- At least 3 competitor objects are present (warn if fewer, halt if 0)
- `keyword.primary` matches the requested keyword (fuzzy match acceptable)
- Data freshness is within 30 days (warn if stale, do not halt)

### Step 4: Return Normalized Response

Return the full parsed data object. If `include_competitors` is false, return only `target_page` and `keyword_metadata`. Always include `data_freshness` in the response so consuming agents can assess data quality.

### Step 5: Handle Missing Data

If no matching data file exists for the target URL and keyword combination, return a structured error object with:
- `error: "DATA_NOT_FOUND"`
- `searched_path`: the full path that was checked
- `available_files`: a list of the 5 most recently modified files in `synthetic-seo-data/` to help diagnose naming mismatches

Never return partial data as if it were complete — a downstream agent that receives incomplete data silently will produce unreliable analysis.

## Output Format

```json
{
  "target_page": {
    "url": "https://example.com/blog/target-page",
    "html": "<html>...</html>",
    "title": "Page Title",
    "meta_description": "Description text",
    "word_count": 1840,
    "last_modified": "2025-03-12",
    "estimated_traffic": 420
  },
  "competitors": [
    {
      "url": "https://competitor.com/page",
      "html": "<html>...</html>",
      "ranking_position": 1,
      "domain_authority": 72,
      "word_count": 2300
    }
  ],
  "keyword_metadata": {
    "primary": "target keyword phrase",
    "monthly_volume": 1200,
    "difficulty": 38,
    "intent_classification": "informational",
    "serp_features": ["featured_snippet", "paa_box"]
  },
  "data_freshness": "2025-05-01T00:00:00Z"
}
```
