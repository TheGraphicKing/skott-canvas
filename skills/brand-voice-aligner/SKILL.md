---
name: brand-voice-aligner
description: Rewrites text to match a specific brand voice — adjusts tone, vocabulary, sentence structure
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The brand-voice-aligner skill takes any text input and transforms its style, tone, and vocabulary to match a specified brand voice profile while preserving all factual content, logical structure, and meaning. It is a precision rewriting tool — not a content generation tool. The skill operates on the assumption that the input contains the right information but the wrong presentation, and its job is to fix the presentation without touching the information.

The skill is used throughout the content pipeline as both a gate (catching violations in generated content before delivery) and a transformation (actively rewriting off-brand text to meet the brand standard). It reads the brand-guidelines knowledge file as its operating specification — not as a general stylistic reference but as a binding constraint set that every output must satisfy.

## When to Use

- After any section-writer invocation, as a quality gate before the section is added to the assembled document
- When user-written text is submitted for "humanize" or "improve to brand voice" text operations
- When content is imported from an external source (agency drafts, ghostwritten content, repurposed content from other channels) that needs to be aligned before publication
- When ai-suggestions-agent identifies a brand voice violation in the right rail and the user triggers a one-click fix
- At the end of any content pipeline as a final-pass quality gate before compliance-checker runs

## How to Execute

### Step 1: Load and Parse the Brand Voice Specification
Before analyzing any text, retrieve the full brand voice specification from brand-guidelines:
- **Tone descriptors**: the precise adjectives used to describe the brand voice (e.g., "direct," "evidence-based," "practitioner-level," "confident without arrogance") — internalize these as active filters during rewriting
- **Banned vocabulary**: the specific words and phrases that must never appear in brand content — include common AI-generated filler phrases, superlatives, and marketing buzzwords that the brand has explicitly rejected
- **Preferred structures**: sentence length guidance, active vs. passive voice policy, list formatting preferences, how and when to use rhetorical questions
- **Register**: the formality level and how it shifts across content types — a LinkedIn post and a technical whitepaper operate at different registers within the same brand voice

### Step 2: Annotate the Source Text for Violations
Before rewriting, annotate every violation in the source text:
- Mark each banned vocabulary word or phrase
- Mark passive voice constructions that violate the active voice policy
- Mark sentences that are too long or too short based on the brand's structure guidance
- Mark tone deviations — text that is too casual, too formal, too hedged, or too aggressive relative to the brand voice spec
- Mark any marketing superlatives or unsubstantiated claims that the brand does not support

### Step 3: Rewrite for Brand Alignment
Apply the rewrite with surgical precision:
- Replace banned vocabulary with approved equivalents — the replacement must preserve the meaning of the original phrase
- Convert passive voice to active voice — identify the true subject of each passive construction and rewrite accordingly
- Adjust sentence length and rhythm — break overly long compound sentences; combine excessively choppy short sentences into appropriately balanced pairs
- Shift tone without shifting meaning — confident language replaces hedged language; specific language replaces vague claims; practitioner register replaces both over-formal and over-casual register

### Step 4: Deliver with Change Log
Return the rewritten text alongside a brief annotation that lists the 3-5 most significant changes made and the brand-voice rule each change implements.

## Inputs

- **source_text** (string, required): The text to be rewritten for brand voice alignment
- **brand_voice_spec** (object, required): Loaded brand voice specification from brand-guidelines — must be retrieved fresh, not assumed from memory
- **content_type** (string, optional): Blog, landing page, email, social post — informs register adjustments within the brand voice
- **preserve_elements** (array, optional): Specific phrases, sentences, or quoted text that must not be altered regardless of brand voice alignment

## Outputs

- **aligned_text** (string): The fully rewritten, brand-voice-aligned version of the input text
- **change_log** (array): Annotated list of the significant changes made, each entry containing: original phrase, rewritten phrase, brand voice rule applied
- **violations_found** (integer): Count of brand voice violations identified in the source text
- **alignment_score** (float 0-1): Estimated brand voice alignment score of the output (should be above 0.9 for all outputs from this skill)

## Quality Criteria

- The output must preserve 100% of the factual content from the source — any fact, statistic, name, or claim that appears in the input must appear in the output; meaning drift is the primary quality failure mode
- No banned vocabulary from the brand-guidelines spec may appear in the output — post-rewrite scan against the banned list is required before delivery
- The alignment score must be above 0.9 for standard invocations — outputs below this threshold must be flagged for human review rather than silently delivered
- The change log must cover every significant structural change — the log is not optional; it is part of the deliverable
- Preserve elements listed in the input must appear in the output exactly as specified — no modifications to protected phrases are permitted regardless of brand voice conflicts
