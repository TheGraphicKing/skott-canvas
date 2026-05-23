---
name: gap-recommender
description: Given a specific positioning gap from the gap matrix, suggest a prioritized action plan — diagnosing root cause and recommending content, product, or distribution actions to close the gap within 90 days
version: 1.0.0
confidence: 0.88
usageCount: 0
---

## Overview

The gap-recommender skill transforms a positioning gap from an observed state into a structured action plan. It diagnoses whether the gap is a capability problem, an articulation problem, or a visibility problem, then produces a prioritized set of actions matched to the root cause. Every recommendation includes an owner role, a deadline, and a success metric — making the output directly executable rather than a list of vague suggestions.

This skill is invoked primarily by the gap-closer-agent but can also be called directly by the orchestrator or human operators when a specific gap requires immediate strategic attention.

## When to Use

- When the gap-analysis-agent identifies a significant gap (delta ≥ 2) and routes it to the gap-closer-agent
- When a high-impact competitor signal (urgency flag = urgent) points to a dimension where Lyzr is already trailing
- When the CMO requests a rapid action plan for a specific competitive weakness surfaced in the weekly digest
- When a sales team escalates a competitive loss attributed to a specific positioning dimension

## How to Execute

### Step 1: Gap Context Loading
Receive the gap record and load all necessary context:
- The full gap matrix cell: Lyzr score, competitor score, delta, evidence sources, trend direction
- The ICP profiles most affected by this dimension
- Lyzr's current publicly visible content on this dimension (retrieve from competitor-intel or search_knowledge)
- The competitor's recent artifacts related to this dimension (by artifact ID from the gap matrix evidence)
- The brand guidelines for tone and positioning constraints

### Step 2: Root Cause Diagnosis
Determine the primary root cause of the gap. Apply the following decision logic:

**Capability Gap**: Lyzr genuinely does not have the product feature, customer proof point, or certification that the competitor has and the buyer evaluates. Indicators: the competitor's evidence source is a specific product feature, certification, or customer logo that has no corresponding entry in Lyzr's knowledge base.
- Recommended action type: Escalate to product with a competitive brief; do not produce content that overclaims.

**Articulation Gap**: Lyzr has the capability but has not communicated it clearly or prominently in public-facing content. Indicators: the Lyzr knowledge base contains relevant capability information, but the competitor-intel knowledge file and gap matrix evidence show no corresponding public content.
- Recommended action type: Content production — blog post, landing page update, case study, or product page revision.

**Visibility Gap**: The content exists but is not reaching the right buyers. Indicators: Lyzr has published on this dimension but ranks below the competitor in search, has fewer G2 reviews mentioning the capability, or has not briefed analysts on it.
- Recommended action type: Distribution and amplification — SEO optimization, LinkedIn promotion, analyst briefing, G2 review ask.

Document the diagnosed root cause and the reasoning explicitly — a recommendation without a documented root cause diagnosis is not a valid output.

### Step 3: Action Plan Construction
Based on the root cause, construct a prioritized action plan with a maximum of 5 actions. For each action include:

- **action_title** (string: imperative phrase, e.g., "Publish responsible AI governance white paper")
- **action_type** (enum: content-production, product-escalation, distribution-amplification, analyst-briefing, g2-review-campaign, sales-enablement)
- **rationale** (string: why this action closes the gap — must reference the root cause diagnosis)
- **owner_role** (string: the team or role responsible — e.g., "Content Marketing", "Product Marketing", "SEO", "Sales Enablement")
- **deadline_days** (integer: number of days from today to complete the action — must be ≤ 90)
- **success_metric** (string: specific, measurable, time-bound — see quality criteria)
- **estimated_gap_reduction** (string: qualitative estimate of how much this action reduces the delta — "full close," "partial close (est. +1 score point)," "visibility improvement only")
- **dependencies** (array: any prior actions or prerequisites that must complete first)

### Step 4: Competitive Displacement Narrative
Produce a 2-3 sentence displacement narrative for the sales team: a precise, honest argument for why Lyzr is the better choice for the affected ICP on this specific dimension. This narrative:
- Does not claim capabilities Lyzr doesn't have
- Acknowledges the competitive context honestly while anchoring on a Lyzr strength
- Is written in language a sales rep can deliver verbatim to a prospect without needing to hedge

If the root cause is a capability gap with no existing Lyzr strength to anchor on, the displacement narrative should instead acknowledge the gap candidly and redirect to a dimension where Lyzr leads.

### Step 5: Content Brief (Articulation and Visibility Gaps Only)
For articulation or visibility gaps, produce a brief for one primary content asset:
- **asset_type** (enum: blog-post, landing-page, case-study, white-paper, comparison-page, linkedin-post)
- **headline** (string: proposed H1 or LinkedIn opening line)
- **target_keyword** (string: primary SEO keyword or LinkedIn search term)
- **target_persona** (string: ICP persona this piece addresses)
- **core_argument** (string: the 2-3 sentence central claim the piece makes)
- **proof_points** (array: 3-5 specific evidence items from the knowledge base that anchor the argument)
- **claims_requiring_verification** (array: any claim in the brief that needs internal confirmation before production begins)

### Step 6: Action Plan Summary
Produce a one-paragraph executive summary of the action plan: the gap, the root cause, the primary action, the expected outcome, and the 90-day success metric. This summary feeds directly into the gap-closer-agent's output package and the weekly-digest-generator's recommended actions section.

## Inputs

- **gap_record** (object, required): The full gap matrix cell record including dimension, Lyzr score, competitor score, delta, evidence sources, and trend
- **competitor_id** (string, required): The competitor being addressed
- **cycle_context** (object, optional): Recent themes and signals from the current scan cycle that provide additional context for the recommendation

## Outputs

- **root_cause** (enum): capability-gap, articulation-gap, visibility-gap
- **root_cause_rationale** (string): Documented reasoning for the root cause diagnosis
- **action_plan** (array): Ordered list of up to 5 action objects as defined in Step 3
- **displacement_narrative** (string): Sales team positioning statement
- **content_brief** (object or null): Asset brief for articulation/visibility gaps; null for capability gaps
- **executive_summary** (string): One-paragraph plan summary

## Quality Criteria

- Root cause diagnosis is mandatory — a recommendation plan without a documented root cause will be rejected by the gap-closer-agent
- Success metrics must be specific and time-bound — "improve awareness" is not a success metric; "achieve top-5 search ranking for '[keyword]' within 90 days" is
- Never recommend content that overclaims a capability identified as a capability gap — if the capability doesn't exist, the recommendation must be to escalate to product, not to publish aspirational content
- Displacement narratives must be honest — they may redirect but may not misrepresent Lyzr's position; claims that sales reps would need to hedge in a live conversation fail quality review
- Action deadlines must all be ≤ 90 days — gap-closing plans with longer horizons are strategic plans, not executable action plans, and exceed this skill's scope
