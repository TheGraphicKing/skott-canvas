---
name: html-report-generator
description: Assembles a styled, self-contained HTML audit report from pipeline manifest data, including an executive summary, score dashboard with before/after indicators, complete change audit trail, prioritized fix list, and a 30/60/90-day action plan
version: 1.0.0
confidence: 0.93
usageCount: 0
input_schema:
  manifest:
    type: object
    required: true
    description: The complete run manifest from manifest-manager, containing all scores, diffs, agent results, and findings
  client_name:
    type: string
    required: false
    description: Optional client or project name to include in the report header
  include_raw_diffs:
    type: boolean
    required: false
    default: true
    description: Whether to include the full before/after content diffs or only the summary table
output_schema:
  html_content:
    type: string
    description: The complete self-contained HTML document string, ready to write to a file
  output_filename:
    type: string
    description: Suggested filename for the report (e.g., seo-audit-report-2025-05-23.html)
  section_count:
    type: number
    description: Number of sections included in the report
---

## Overview

This skill transforms the raw data in a pipeline manifest into a professionally formatted, human-readable HTML report. The report is designed to serve two audiences simultaneously: the SEO practitioner who needs to review every change the pipeline made and verify its correctness, and the executive or client stakeholder who needs to understand what was accomplished and what actions remain without wading through technical details. The report structure accommodates both by leading with executive-level summaries and progressively revealing technical detail for those who want it.

## When to Use

- In audit-report-generator as the primary step for producing the HTML deliverable
- When generating interim progress reports mid-pipeline (optional, requested explicitly)
- When recreating a report from an existing manifest without re-running the pipeline

## How to Execute

### Step 1: Validate Manifest Completeness

Check that the manifest contains at minimum: `baseline_scores`, `content_diffs` (may be empty), `speed_metrics`, and `pipeline_status`. If critical sections are absent, proceed with a partial report and flag the missing sections prominently in the report header.

### Step 2: Assemble the Document Structure

Build the HTML document with the following sections in order:

1. **Report Header**: Lyzr-branded header with project name, target URL, target keyword, run ID, run date, and pipeline status badge (Complete / Awaiting Review / Partial).

2. **Executive Summary**: A concise 150-200 word narrative summarizing the optimization run — what the page's starting state was, what the three most impactful changes were, and what the current state is. Written for a non-technical reader.

3. **Score Dashboard**: A table showing before/after values for: critical entity coverage %, important entity coverage %, overall entity coverage percentile, TTFB, CLS, word count vs. competitor median. Each metric gets a color-coded indicator (green = improved to target, amber = improved but not at target, red = not improved or worsened).

4. **Changes Made**: For each diff in `content_diffs`, a collapsible section showing: the agent that made the change, the change type, the rationale, and a side-by-side before/after comparison. Group changes by type (entity insertions, headline rewrites, alt-text updates, internal link insertions).

5. **Cannibalization Findings**: If cannibalization_findings is non-empty, a dedicated section listing clusters found, severity, and recommended resolutions.

6. **Remaining Actions**: A prioritized table of all items from `human_review_flags` and any fixes noted in the manifest as requiring manual or engineering work.

7. **30/60/90-Day Action Plan**: Three-column layout showing immediate (30-day), medium-term (60-day), and strategic (90-day) actions, each with a responsible team tag and estimated effort level.

### Step 3: Apply Inline Styling

All CSS must be inline or within a `<style>` block in the document `<head>`. The report must render correctly when opened from the filesystem without any internet connection. Use a clean, professional design: white background, dark gray body text, a muted teal or blue accent color for section headers, and red/amber/green for status indicators. Include the Lyzr brand colors from brand-guidelines if available.

### Step 4: Build the Before/After Diff View

For each diff object with `include_raw_diffs` enabled, render a two-column div: left column shows the original text with a light red background on removed or changed text, right column shows the modified text with a light green background on added or changed text. Use `<pre>` tags for code-like content.

### Step 5: Generate Filename and Return

Generate a suggested filename in the format `seo-audit-{domain}-{date}.html`. Return the full HTML string, the suggested filename, and the section count.

## Output Format

The output is a complete, valid HTML5 document string beginning with `<!DOCTYPE html>` and ending with `</html>`. It must pass basic HTML validation, be self-contained (no external dependencies), and be at least 3,000 words of content for a typical pipeline run with 6+ agents completing successfully.
