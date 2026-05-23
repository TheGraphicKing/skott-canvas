---
name: speed-checker
description: Returns synthetic TTFB (Time to First Byte) and CLS (Cumulative Layout Shift) scores for a given URL, along with resource breakdown data, from the synthetic-seo-data performance dataset
version: 1.0.0
confidence: 0.90
usageCount: 0
input_schema:
  url:
    type: string
    required: true
    description: The full URL of the page to retrieve speed metrics for
  device_type:
    type: string
    required: false
    default: mobile
    description: "Device profile to use: 'mobile' or 'desktop'. Core Web Vitals are primarily assessed on mobile."
output_schema:
  ttfb_ms:
    type: number
    description: Time to First Byte in milliseconds
  cls_score:
    type: number
    description: Cumulative Layout Shift score (unitless, lower is better)
  ttfb_classification:
    type: string
    description: "Threshold classification: 'green', 'amber', or 'red'"
  cls_classification:
    type: string
    description: "Threshold classification: 'green', 'amber', or 'red'"
  resource_breakdown:
    type: object
    description: Breakdown of resource types contributing to load time (HTML, CSS, JS, images, fonts, third-party)
  likely_bottlenecks:
    type: array
    description: Array of identified performance bottleneck strings based on resource breakdown patterns
---

## Overview

This skill retrieves synthetic performance metrics for a URL from the performance data embedded in the synthetic-seo-data corpus. It provides the TTFB and CLS values that the deep-scan-agent and speed-diagnostic-agent use as their primary data points for Core Web Vitals analysis. By keeping performance data synthetic and co-located with the SERP data, this skill enables the SEO pipeline to run comprehensive speed diagnostics without requiring live network access or external API calls.

## When to Use

- In deep-scan-agent during the baseline performance measurement step
- In speed-diagnostic-agent when computing detailed bottleneck analysis
- In rescan-verifier when comparing pre- and post-optimization performance scores
- When any pipeline run needs a quick performance health check without running the full deep scan

## How to Execute

### Step 1: Locate Performance Data

Navigate to `synthetic-seo-data/performance/` relative to the project root. Look for a file named `{url-slug}_{device_type}.json` where the URL slug is derived from the URL path. If no exact match exists, look for `{url-slug}.json` and apply the `device_type` filter from within the data. If no file exists for this URL, look for a domain-level file `{domain}_default.json` as a fallback baseline.

### Step 2: Parse the Performance Record

The performance data file should contain:
- `ttfb_ms`: Integer, TTFB in milliseconds
- `cls_score`: Float, CLS score
- `resource_breakdown`: Object with keys `html_bytes`, `css_bytes`, `js_bytes`, `image_bytes`, `font_bytes`, `third_party_bytes`, and `total_requests`
- `measured_at`: ISO8601 timestamp of when this synthetic data was captured
- `device_profile`: The device configuration used for measurement

If any required fields are missing, fill with null and flag the gap in the output.

### Step 3: Apply Threshold Classification

Apply the fixed threshold rules:

**TTFB**:
- Green: < 200ms
- Amber: 200ms - 599ms
- Red: ≥ 600ms

**CLS**:
- Green: < 0.1
- Amber: 0.1 - 0.249
- Red: ≥ 0.25

Record both the raw score and the classification in the output.

### Step 4: Identify Likely Bottlenecks

Based on the resource breakdown, apply heuristic rules to identify likely performance bottlenecks:

- If `js_bytes` > 500KB: flag "Large JavaScript bundle — consider code splitting or deferred loading"
- If `image_bytes` > 1MB: flag "Unoptimized images — convert to WebP and implement lazy loading"
- If `font_bytes` > 200KB: flag "Heavy web fonts — use font-display: swap and subset fonts"
- If `third_party_bytes` > 300KB: flag "Heavy third-party scripts — audit and defer or remove low-value scripts"
- If `total_requests` > 80: flag "High request count — implement HTTP/2 or combine resources"
- If `ttfb_ms` > 600ms and `js_bytes` < 200KB and `css_bytes` < 100KB: flag "TTFB bottleneck likely server-side — investigate response caching or server infrastructure"
- If `cls_score` ≥ 0.1 and `image_bytes` > 500KB: flag "CLS likely caused by unsized images — add explicit width and height attributes to all img tags"

Return only the bottlenecks that are triggered by the actual data, not all possible bottlenecks.

### Step 5: Return Structured Output

Return the complete performance object. Always include `measured_at` so the consuming agent can assess data freshness and decide whether to flag the data as potentially stale.

## Output Format

```json
{
  "ttfb_ms": 480,
  "cls_score": 0.14,
  "ttfb_classification": "amber",
  "cls_classification": "amber",
  "device_type": "mobile",
  "resource_breakdown": {
    "html_bytes": 48000,
    "css_bytes": 120000,
    "js_bytes": 680000,
    "image_bytes": 1200000,
    "font_bytes": 85000,
    "third_party_bytes": 240000,
    "total_requests": 62
  },
  "likely_bottlenecks": [
    "Large JavaScript bundle — consider code splitting or deferred loading",
    "Unoptimized images — convert to WebP and implement lazy loading",
    "CLS likely caused by unsized images — add explicit width and height attributes to all img tags"
  ],
  "measured_at": "2025-04-15T00:00:00Z"
}
```
