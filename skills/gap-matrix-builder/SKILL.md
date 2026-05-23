---
name: gap-matrix-builder
description: Produce a side-by-side positioning matrix comparing Lyzr vs. each tracked competitor across 11 strategic dimensions, with evidence-backed scores, delta tracking, and trajectory flags
version: 1.0.0
confidence: 0.87
usageCount: 0
---

## Overview

The gap-matrix-builder skill produces the core competitive intelligence artifact: a structured, evidence-backed positioning matrix that shows where Lyzr leads, matches, or trails each tracked competitor across the 11 dimensions that enterprise buyers evaluate when selecting an AI platform. The matrix is updated every scan cycle to reflect new signal evidence, and it maintains a history of prior scores so trajectory analysis is always available.

The matrix is not an opinion document. Every score must trace to specific evidence from classified artifacts, the competitor-intel knowledge file, or G2 data. The matrix's value is its objectivity — it must be as willing to show Lyzr trailing on a dimension as it is to show Lyzr leading.

## When to Use

- At the end of every scan cycle, after the signal-classifier has processed all new artifacts
- When the gap-analysis-agent needs an updated full matrix to identify priority gaps
- When the gap-closer-agent needs the current score state for a specific dimension before drafting action plans
- When the weekly-digest-generator needs the cycle-over-cycle delta to populate the gap matrix highlights section
- When a human analyst or CMO requests the current competitive positioning snapshot

## How to Execute

### Step 1: Load Prior Cycle Matrix
Retrieve the most recent prior cycle matrix from the competitor-intel knowledge file. This establishes the baseline for delta computation. If no prior matrix exists (first-ever run), proceed without a baseline and note that delta fields will be null for this cycle.

### Step 2: Score All 11 Dimensions for Lyzr
Compute Lyzr's current score (1-5) on each dimension based on discoverable public evidence. Apply the same standard used for competitor scoring — internal knowledge that is not reflected in public content does not count.

**Dimension scoring rules (apply identically to Lyzr and all competitors):**

**1. Responsible AI**: Count active governance signals: dedicated responsible AI / AI ethics webpage (1pt), published bias mitigation or explainability documentation (1pt), third-party certification or audit (1pt), analyst report mention on this topic (1pt), G2 review mentions of governance or transparency (1pt). Score = total points, max 5.

**2. On-Premises Deployment**: Scoring: no public mention=1, mentioned in FAQ but no detail=2, deployment option listed on pricing/product page=3, customer case study featuring on-prem=4, on-prem prominently featured with architectural documentation=5.

**3. Multi-Agent Orchestration**: Scoring: no mention=1, mentioned in blog/docs but vague=2, named orchestration patterns documented=3, public demo or conference content showing orchestration in action=4, multiple orchestration patterns with integration documentation and customer references=5.

**4. Vertical BFSI Depth**: Score based on: 0 named BFSI logos=1, 1-2 logos=2, 3-4 logos or BFSI landing page=3, 5+ logos or published BFSI case study with metrics=4, BFSI-specific product offering, regulatory documentation, and multiple case studies=5.

**5. Vertical Healthcare Depth**: Apply the same scale as BFSI, evaluated independently. HIPAA compliance mention adds 1 point to the score up to max 5.

**6. Pricing Transparency**: Score: no pricing page=1, pricing page exists but contact-sales-only=2, tier names and descriptions visible=3, tier names + feature gates published=4, tier names + feature gates + price ranges or starting prices published=5.

**7. Customer Logos**: Score: 0-2 publicly visible logos=1, 3-5=2, 6-10=3, 11-20=4, 21+=5. Count only logos on public website or published case studies — do not count logos mentioned in private sales materials.

**8. G2 Rating**: Compute composite: `(overall_rating × log10(review_count + 1)) / normalization_factor`. Normalize to 1-5 across all competitors in the matrix so relative standing is preserved.

**9. Recent Launches**: Count named product or feature launches in the last 90 days from blog, press, and LinkedIn. 0=1, 1=2, 2-3=3, 4-5=4, 6+=5.

**10. Hiring Velocity**: Compute the percentage change in total open roles vs. 30-day prior baseline. Score: declining (>20% decrease)=1, flat (±5%)=2, moderate growth (5-20%)=3, strong growth (20-50%)=4, very strong growth (>50%)=5.

**11. Content Cadence**: Compute average posts per week across blog + LinkedIn over 30 days. Score: <0.5 posts/week=1, 0.5-1=2, 1-2=3, 2-4=4, >4=5.

### Step 3: Score All Tracked Competitors
Apply the identical scoring criteria from Step 2 to each tracked competitor. Every score must cite its primary evidence source (artifact ID or knowledge file reference). Do not estimate or extrapolate — if evidence for a dimension is unavailable, assign a score of 1 (minimum evidence) and annotate as "insufficient public evidence."

### Step 4: Compute Deltas and Flag Significant Gaps
For each dimension and each competitor, compute:
- **delta** = Lyzr score − competitor score (positive = Lyzr leads, negative = Lyzr trails)
- **cycle_delta_lyzr** = Lyzr's current score − Lyzr's prior cycle score
- **cycle_delta_competitor** = competitor's current score − competitor's prior cycle score

Flag cells where `abs(delta) ≥ 2` as **significant gaps**. These require immediate routing to the gap-analysis-agent's priority queue.

### Step 5: Trajectory Analysis
For each competitor, identify dimensions where their score has changed by ≥ 1 point across the last 3 cycles. Flag these as trajectory alerts. Classify each trajectory as:
- **improving**: Score increased in each of the last 3 cycles
- **volatile**: Score changed but not in a consistent direction
- **declining**: Score decreased in each of the last 3 cycles

Trajectory alerts for competitor improvements on dimensions where Lyzr currently leads are early-warning flags — Lyzr's lead may erode.

### Step 6: Matrix Assembly
Produce the full matrix as a structured object. For each cell include:
- `lyzr_score` (integer 1-5)
- `competitor_score` (integer 1-5)
- `delta` (integer, signed)
- `significant_gap` (boolean)
- `lyzr_evidence_source` (string: artifact ID or knowledge reference)
- `competitor_evidence_source` (string: artifact ID or knowledge reference)
- `cycle_delta_lyzr` (integer or null if no prior cycle)
- `cycle_delta_competitor` (integer or null)
- `trajectory_alert` (string or null: "improving", "volatile", "declining")
- `trend_direction` (enum: improving, stable, declining — Lyzr's position relative to this competitor on this dimension)

## Inputs

- **competitor_ids** (array, required): List of competitor IDs to include in the matrix
- **prior_matrix_reference** (string, optional): Reference to the prior cycle matrix; if omitted, skill attempts to load from competitor-intel
- **override_evidence_sources** (object, optional): Manual evidence overrides for specific cells — must include rationale string

## Outputs

- **gap_matrix** (object): Full matrix with all dimension scores, deltas, and metadata per competitor
- **significant_gap_list** (array): List of all cells where abs(delta) ≥ 2, sorted by abs(delta) descending
- **trajectory_alerts** (array): All trajectory flags across the matrix
- **matrix_timestamp** (ISO 8601): When this matrix was computed

## Quality Criteria

- Every score must have a cited evidence source — scores with null evidence sources are invalid
- Lyzr must be scored on the same evidentiary standard as competitors — no asymmetric credit for internal knowledge
- Prior cycle delta computation requires loading the actual prior matrix — estimated or remembered prior scores are not acceptable
- Significant gap flagging must apply the abs(delta) ≥ 2 rule uniformly — manual overrides to suppress significant gap flags are not permitted
