---
name: suggestion-generator
description: Analyses a document and produces a list of specific, actionable improvement suggestions
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The suggestion-generator skill analyzes a content document and produces a prioritized list of specific, actionable improvement suggestions that can be surfaced in the canvas right rail or included in an SEO score report. Each suggestion specifies what to change, where in the document, and why — vague feedback is not an acceptable output from this skill. The skill is designed to make the gap between the current document and a higher-quality version concrete and navigable, not abstract and overwhelming.

The skill is the backbone of the ai-suggestions-agent's continuous monitoring loop and the formatting layer for seo-score-agent's recommendation output. It applies a consistent suggestion format regardless of the category of issue — structural, SEO, brand voice, readability, or conversion — so that the canvas right rail presents a unified, scannable list rather than a patchwork of format-inconsistent notes.

## When to Use

- When ai-suggestions-agent is running a continuous scan on the active canvas document and needs to convert raw analysis findings into surfaceable suggestions
- When seo-score-agent has completed its analysis and needs to format its recommendations as right-rail suggestions rather than a flat report
- When a user requests an "overall review" of their document from the canvas and expects a structured improvement list
- When compliance-checker has flagged issues and those issues need to be converted into actionable suggestions the writer can resolve one at a time

## How to Execute

### Step 1: Document Analysis
Analyze the full document across all suggestion categories:
- **Structural gaps**: missing sections expected for the content type (missing CTA, missing social proof, no hook paragraph, no summary), section ordering problems, abrupt transitions between sections
- **SEO quality**: missing entities, thin sections with low word count relative to competitors, missing internal links, weak title for keyword alignment, missing meta description
- **Brand voice violations**: specific passages with banned vocabulary, passive voice constructions, tone deviations from the brand voice spec
- **Readability**: paragraphs exceeding 150 words, sections without subheadings that go beyond 400 words, sentence complexity that exceeds the target reading level
- **Conversion**: CTA weakness, missing urgency or value statement in CTA copy, multiple competing CTAs, CTA placement issues

### Step 2: Score and Prioritize Findings
Assign each finding a priority and impact score:
- **High priority**: issues that materially affect document effectiveness — missing CTA, a factual claim without citation (from compliance-checker), a major structural gap, or a high-importance missing entity (from SEO analysis)
- **Medium priority**: issues that reduce quality without breaking the document — brand voice violations, readability problems in key sections, secondary keyword gaps
- **Low priority**: minor improvements — single-sentence passive voice constructions, minor formatting inconsistencies, weak word choices that are not brand violations

Filter to the top 5-7 suggestions by priority and impact — suppress low-priority suggestions if high or medium priority findings are unresolved.

### Step 3: Format Each Suggestion
Format each finding as a structured suggestion object with all required fields:
- **priority**: high / medium / low badge
- **category**: structural / seo / brand-voice / readability / conversion
- **summary**: one sentence that names the specific issue — not "this section needs work" but "the CTA in the conclusion asks the reader to do two things, which reduces conversion likelihood"
- **location**: specific section, paragraph, or passage reference so the writer can navigate directly to the issue
- **recommendation**: the specific change to make — quote the problem text and provide the suggested replacement or the suggested action, not just a direction
- **impact**: one sentence on why making this change improves the document

### Step 4: Validate Suggestion Set
Before returning the suggestion list, validate:
- No two suggestions address the same issue at the same location (deduplicate)
- Suggestions are ordered by priority descending — high priority items appear first
- Every suggestion has a location reference — suggestions without a location anchor are removed
- The total suggestion count does not exceed the maximum for the context (5 for right rail, unlimited for full review reports)

## Inputs

- **document** (string, required): The full content document to be analyzed
- **content_type** (string, required): Blog, landing page, email, social post, playbook — determines which analysis categories apply and which structural patterns to check against
- **analysis_findings** (object, optional): Pre-computed findings from other skills (compliance-checker findings, seo-score-agent entity gaps) to be formatted as suggestions rather than re-derived
- **max_suggestions** (integer, optional, default 5): Maximum number of suggestions to return — used by the right rail to cap the displayed count
- **brand_voice_spec** (object, optional): Loaded brand voice spec for brand-voice category analysis — if not provided, brand-voice suggestions are skipped

## Outputs

- **suggestions** (array): Prioritized list of suggestion objects, each with: priority, category, summary, location, recommendation, impact
- **suggestion_count** (integer): Total number of suggestions returned
- **suppressed_count** (integer): Number of low-priority findings that were identified but suppressed due to higher-priority unresolved issues or the max_suggestions limit
- **document_health_score** (float 0-100): An overall document quality score derived from the number and severity of findings — higher scores mean fewer and less severe issues

## Quality Criteria

- Every suggestion must have a specific location reference — a suggestion without a location anchor is not a valid output from this skill
- Every suggestion must include a recommendation that specifies exactly what to change — directional advice without a concrete action is not acceptable
- The priority assignment must reflect actual document impact — a missing CTA must always be high priority; it cannot be downgraded because the rest of the document is well-written
- Duplicate suggestions (two entries for the same issue at the same location) must be detected and removed before delivery
- The document_health_score must correlate with the suggestion severity distribution — a document with three high-priority findings must score below 70; a clean document with no high-priority findings must score above 85
