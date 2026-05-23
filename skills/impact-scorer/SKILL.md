---
name: impact-scorer
description: Score a competitor signal's strategic impact on Lyzr based on ICP overlap, signal urgency, competitor tier, and recency — returns a 0-10 impact score with component breakdown
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The impact-scorer skill computes a standardized, traceable impact score for any competitor signal. It is designed to be invoked both within the signal-classifier pipeline (for per-artifact scoring) and as a standalone tool when the gap-analysis-agent, gap-closer-agent, or human operators need to evaluate the strategic weight of a specific signal or group of signals.

The scoring model uses four weighted dimensions: ICP overlap, signal type urgency, competitor tier, and recency. Each dimension is independently computable and contributes a documented sub-score to the final 0-10 result. This transparency is essential — a score without a rationale is untrustworthy and unactionable. The impact-scorer never delivers a bare number; it delivers a score with a component breakdown that makes the score auditable and improvable.

## When to Use

- During signal classification to compute the impact score for every incoming artifact
- When the gap-analysis-agent needs to rank competing gaps by strategic importance
- When the gap-closer-agent is prioritizing which gaps to address in a given cycle
- When a human analyst wants to understand why a specific artifact was routed as urgent vs. standard
- When the scoring model parameters need to be audited or recalibrated against actual outcomes

## How to Execute

### Step 1: Load Required Context
Before computing any score, load:
- The current ICP profiles from icp-profiles (for ICP overlap scoring)
- The current competitor tier assignments from competitor-intel (for tier scoring)
- The signal type urgency weight table (defined below)

### Step 2: ICP Overlap Scoring (Weight: 40%)
For each of the four standard ICP personas (Enterprise BFSI, Enterprise Healthcare, Mid-Market IT Service Desk, Large-Scale Manufacturing), score the signal's relevance from 0-5:

**Scoring guide for ICP overlap:**
- 5: Signal directly targets this ICP by name or addresses their specific regulatory/compliance context (e.g., SOC 2 compliance for BFSI, HIPAA for healthcare, ITSM workflows for IT service desk)
- 4: Signal clearly aligns with this ICP's primary pain point even without explicit naming — inferred from vocabulary, use cases, or buyer language used
- 3: Signal is relevant to this ICP but not specifically oriented toward them — a general enterprise AI capability relevant to all ICPs
- 2: Signal has indirect or peripheral relevance — might appear in a long-tail use case for this ICP
- 1: Minimal relevance — the ICP would encounter this signal only as background noise
- 0: No relevance — signal addresses a segment or use case outside this ICP entirely

Compute the ICP overlap sub-score: (sum of 4 persona scores) / 4, then scale to the 0-4 range: `icp_sub_score = (avg_icp_score / 5) × 4`.

### Step 3: Signal Type Urgency Scoring (Weight: 30%)
Apply the predefined urgency weight for the signal's primary type. Urgency weights reflect how immediately a signal of this type demands a competitive response:

| Signal Type | Urgency Weight |
|---|---|
| product-launch | 3.0 |
| pricing-change | 3.0 |
| negative-coverage | 3.0 |
| customer-win | 2.5 |
| narrative-push | 2.0 |
| analyst-coverage | 2.0 |
| hiring-signal | 1.5 |
| partnership-announcement | 1.5 |
| event-activation | 1.0 |
| content-cadence-shift | 1.0 |
| personnel-change | 1.0 |

`urgency_sub_score = urgency_weight` (already on 0-3 scale).

### Step 4: Competitor Tier Scoring (Weight: 20%)
Assign the tier sub-score based on the competitor's tier classification:
- Tier 1 (direct competitor, same ICP, overlapping product surface): `tier_sub_score = 2`
- Tier 2 (adjacent competitor, partial ICP overlap, differentiated product): `tier_sub_score = 1`

Tier assignments are loaded from competitor-intel and must not be overridden without explicit human instruction.

### Step 5: Recency Scoring (Weight: 10%)
Apply a recency decay factor based on the signal's publication timestamp relative to the current time:
- Published within 24 hours: `recency_sub_score = 1.0`
- Published 24-72 hours ago: `recency_sub_score = 0.75`
- Published 3-7 days ago: `recency_sub_score = 0.5`
- Published 7-14 days ago: `recency_sub_score = 0.25`
- Published more than 14 days ago: `recency_sub_score = 0.1`

### Step 6: Final Score Computation
Compute the weighted sum:

`impact_score = (icp_sub_score × 0.40) + (urgency_sub_score × 0.30) + (tier_sub_score × 0.20) + (recency_sub_score × 0.10)`

The maximum possible score is: (4 × 0.40) + (3 × 0.30) + (2 × 0.20) + (1 × 0.10) = 1.6 + 0.9 + 0.4 + 0.1 = 3.0.

To normalize to 0-10: `impact_score_normalized = (impact_score / 3.0) × 10`.

Round to one decimal place.

### Step 7: Score Interpretation and Routing
- **8.0-10.0 (Urgent)**: High ICP relevance + high urgency signal type + tier-1 competitor + recent. Demands same-day review and likely counter-action.
- **5.0-7.9 (Standard)**: Moderate ICP overlap or moderate urgency. Queue for weekly digest; evaluate for theme pattern.
- **0.0-4.9 (Low Priority)**: Low ICP relevance, low urgency type, or tier-2 competitor with old signal. Archive for trend baseline.

## Inputs

- **signal_type** (string, required): One of the 11 approved signal type values
- **icp_overlap_scores** (object, required): Object with scores per persona — {enterprise_bfsi: int, enterprise_healthcare: int, mid_market_itsm: int, large_scale_manufacturing: int}
- **competitor_id** (string, required): Used to look up tier assignment
- **published_at** (ISO 8601 string, required): Signal publication timestamp for recency calculation
- **override_urgency_weight** (float, optional): Allows manual adjustment of urgency weight in cases where the signal type doesn't capture the strategic context — must include a reason string if supplied

## Outputs

- **impact_score** (float): Normalized score 0-10, rounded to one decimal
- **component_breakdown** (object): {icp_sub_score, urgency_sub_score, tier_sub_score, recency_sub_score, weighted_sum, normalization_factor}
- **routing** (enum): urgent, standard, low-priority
- **score_rationale** (string): One-sentence natural language explanation of the score, e.g., "High score driven by direct BFSI ICP relevance (5/5) and product-launch signal type for a tier-1 competitor published 6 hours ago."

## Quality Criteria

- Component breakdown must always be included — a score without components is not a valid output
- The weighted sum of components must produce the reported impact score within 0.1 rounding tolerance — scores that don't reconcile with their components indicate a computation error
- ICP overlap scores must be provided for all four personas before computing the sub-score — partial ICP scoring introduces systematic bias
- Override urgency weights must include a reason string — undocumented overrides undermine the auditability of the scoring model
- The score_rationale must name the dominant driver — vague rationales like "multiple strong signals" are not acceptable
