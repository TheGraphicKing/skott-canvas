---
name: brief-analyzer
description: Parses a creation request into structured intent — topic, audience, format, constraints, CTA
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The brief-analyzer skill converts a raw content creation request — which may be a single sentence, a paragraph of notes, or a detailed spec — into a structured intent object that downstream skills can consume without ambiguity. It surfaces unstated assumptions, resolves conflicting signals in the input, and returns a canonical brief that every other skill in the pipeline can trust as the authoritative source of truth for a given content job. This skill is the mandatory first step in every content pipeline that processes a human-authored request.

The brief-analyzer is designed to handle a wide spectrum of input quality. A well-formed brief might arrive as a structured form submission; a poorly formed brief might arrive as "write something about our new integration for the LinkedIn audience." The skill performs equally well on both by extracting what is explicit, inferring what is implicit from context, and flagging what is genuinely unknown and needs clarification.

## When to Use

- At the start of any blog, landing page, social post, email, or playbook generation workflow before any content writing begins
- When a request contains ambiguous signals about audience, format, tone, or goal that would cause downstream skills to make inconsistent assumptions
- When a single request needs to branch into multiple content assets (e.g., a blog + social posts + email) and each branch needs a format-specific brief variant
- When a user's request is unusually short or unusually long and needs to be normalized before it enters the pipeline

## How to Execute

### Step 1: Parse Explicit Fields
Extract every piece of information that is directly stated in the request:
- **Topic**: the subject matter the content will cover
- **Format**: blog post, landing page section, email, social post, playbook, carousel, etc.
- **Target Audience**: persona name, role, industry, or company size — use icp-profiles knowledge if a named persona is referenced
- **Primary Goal**: what the content is meant to achieve (educate, convert, nurture, retain, generate social engagement)
- **CTA**: the specific action the reader should take at the end
- **Constraints**: word count, tone requirements, deadline, brand voice notes, topics to avoid

### Step 2: Infer Implicit Fields
For any field not explicitly stated, apply contextual inference:
- If the format is not stated, infer from the channel mentioned (e.g., "for LinkedIn" implies a social post, not a long-form essay)
- If the CTA is not stated, infer from the goal (a demo request CTA for decision-stage content; a content download CTA for awareness-stage)
- If the audience is not stated, default to the primary ICP from icp-profiles and note the assumption explicitly in the output
- If funnel stage is not stated, infer from vocabulary in the request (e.g., "explains what we do" implies awareness; "compares us to competitors" implies consideration)

### Step 3: Flag Ambiguities
Before returning the structured brief, identify fields where the inference is uncertain and flag them:
- Produce a `clarifications_needed` list with specific questions that would resolve the uncertainty
- Rank clarifications by how much they would change the output — high-impact ambiguities (audience is completely unclear) rank above low-impact ones (preferred tone within an already-defined voice spec)
- For time-sensitive pipelines, proceed with best-inference and note it as an assumption that should be confirmed

### Step 4: Return Structured Brief
Output the canonical brief as a structured object with all fields populated (inferred or explicit, labeled accordingly) plus the clarifications list and a one-line confidence note.

## Inputs

- **request** (string, required): The raw content creation request from the user — any length, any format
- **channel_context** (string, optional): The platform or channel if known ahead of parsing (e.g., "LinkedIn", "email nurture sequence")
- **icp_profile** (object, optional): The loaded ICP profile object from icp-profiles knowledge if a named persona was referenced

## Outputs

- **brief** (object): Structured intent object with fields: topic, format, audience, funnel_stage, primary_goal, cta, word_count_target, tone_notes, constraints, content_type_specific_notes
- **assumptions** (array): List of fields that were inferred rather than explicitly stated, with the inference reasoning
- **clarifications_needed** (array): Ranked list of questions that would resolve genuine ambiguities
- **confidence** (float 0-1): Overall confidence in the parsed brief based on completeness of the input

## Quality Criteria

- Every field in the output brief must be populated — no empty or null fields; use explicit "not specified, inferred as X" notation when inferring
- Assumptions must be labeled as assumptions in the output; unlabeled inferences are a quality failure
- The clarifications list must be specific and answerable — questions like "Can you tell me more?" are not acceptable
- The output brief must be directly consumable by downstream skills without further human clarification in the happy path (when confidence is above 0.75)
- Inferred funnel stage must align with the inferred or stated CTA — a mismatch between the two is a signal of a parsing error that must be resolved before outputting
