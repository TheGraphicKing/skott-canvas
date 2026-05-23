---
name: signal-classifier
description: Categorize a scraped competitor artifact into one of 11 approved signal types, with ICP overlap scoring and urgency flagging
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The signal-classifier skill transforms raw competitor artifacts into classified intelligence records. It applies a fixed taxonomy of 11 signal types, cross-references each artifact against active ICP profiles to score relevance, and assigns an urgency flag that routes the artifact through the appropriate downstream pipeline. Consistency of classification is paramount — the value of this skill compounds over time as classified records accumulate into trend-detectable datasets. Ad-hoc or inconsistent classification destroys that value.

## When to Use

- Immediately after competitor-scraper returns a batch of net-new artifacts in a scan cycle
- When a one-off artifact is submitted for classification outside the normal scan cycle
- When a human-submitted competitive signal (e.g., a prospect mentioning a competitor claim on a sales call) needs to be formally ingested into the intelligence pipeline
- When the theme-extraction-agent needs a re-classification pass on a historical artifact set due to taxonomy updates

## How to Execute

### Step 1: Load Active Taxonomy and ICP Profiles
Before classifying any artifact, retrieve the current signal type taxonomy from the competitor-intel knowledge file and the current ICP profiles from icp-profiles. Do not classify from memory — taxonomy definitions and ICP segments may have been updated since the last invocation.

The 11 approved signal types are:
1. **narrative-push** — Competitor deliberately amplifying a specific message or framing across multiple content channels
2. **product-launch** — Named new feature, product, or capability announcement
3. **pricing-change** — Any detectable modification to the pricing page or pricing model
4. **partnership-announcement** — New integration, reseller, or strategic alliance made public
5. **hiring-signal** — Significant change in open role count or role composition (>15% change or new vertical-specific roles)
6. **customer-win** — New named customer or case study published
7. **analyst-coverage** — Inclusion in a named analyst report, Gartner Magic Quadrant, Forrester Wave, or peer editorial
8. **negative-coverage** — Critical press coverage, negative G2 trend, or public customer complaint gaining visibility
9. **event-activation** — Competitor sponsoring, speaking at, or anchoring around a named industry event
10. **content-cadence-shift** — Publishing frequency increased or decreased by >40% vs. prior 30-day baseline
11. **personnel-change** — Executive hire, departure, or significant reorganization made public

### Step 2: Primary Signal Type Assignment
Read the artifact's body_text and structured fields. Apply the taxonomy to assign exactly one primary signal type. Decision rules:
- If the artifact clearly fits multiple types, assign the type that best captures the strategic intent of the artifact (e.g., a blog post that is also promoting an event gets `narrative-push` if the blog content is the primary signal, or `event-activation` if the event is the primary signal)
- List secondary types as a supporting array (up to 3)
- If classification confidence is below 0.75, set the confidence field accordingly and add an ambiguity_note

### Step 3: ICP Overlap Scoring
For each of the four standard ICP personas, score the artifact's ICP relevance on a 0-5 scale:
- **5**: Artifact directly names the ICP segment, addresses their specific pain point, or references their compliance/regulatory context
- **4**: Artifact is clearly oriented toward the ICP segment even without explicit naming
- **3**: Artifact is relevant to the ICP but not specifically targeted
- **2**: Artifact has tangential relevance to the ICP
- **1**: Artifact is in a broadly adjacent category but does not address ICP priorities
- **0**: Artifact has no relevance to this ICP

The four standard ICP personas are: Enterprise BFSI, Enterprise Healthcare, Mid-Market IT Service Desk, Large-Scale Manufacturing. Load ICP definitions from icp-profiles before scoring.

### Step 4: Impact Score Computation
Compute the impact score (0-10) using the following weighted formula:
- **ICP overlap** (40%): Average of the four ICP overlap scores, normalized to 0-4
- **Signal type urgency** (30%): Predefined urgency weight per signal type (product-launch=3, pricing-change=3, customer-win=2.5, narrative-push=2, analyst-coverage=2, hiring-signal=1.5, partnership-announcement=1.5, negative-coverage=3, event-activation=1, content-cadence-shift=1, personnel-change=1), normalized to 0-3
- **Competitor tier** (20%): Tier-1 competitor = 2, Tier-2 = 1, normalized to 0-2
- **Recency** (10%): Published within 24h=1, 24-72h=0.75, 3-7 days=0.5, 7-14 days=0.25, >14 days=0.1, normalized to 0-1

Sum the weighted components to get the final impact score (0-10). Document each component score alongside the final score.

### Step 5: Urgency Flag Assignment
Apply urgency flags based on impact score:
- **urgent** (score 8-10): Route to gap-analysis-agent priority queue; send notification to intel-ops channel
- **standard** (score 5-7): Route to theme-extraction-agent batch queue; include in next weekly digest
- **low-priority** (score 0-4): Route to archive; include only in appendix artifact counts

### Step 6: Competitive Context Annotation
For the artifact's primary signal type and the competitor's relevant dimension in the gap matrix, retrieve the current Lyzr position and competitor position. Add a one-sentence competitive context annotation: e.g., "Lyzr currently scores 3 vs. competitor's 4 on responsible AI dimension — this artifact reinforces competitor's lead on this dimension."

### Step 7: Classification Record Assembly
Produce the structured classification record:
- `artifact_id`: from input artifact
- `competitor_id`: from input artifact
- `run_id`: from input artifact
- `signal_type_primary`: enum value
- `signal_type_secondary`: array (up to 3)
- `icp_overlap`: object with score per persona
- `impact_score`: float
- `impact_score_components`: object with weighted component values
- `urgency_flag`: enum (urgent/standard/low-priority)
- `competitive_context`: string annotation
- `confidence`: float 0-1
- `ambiguity_note`: string (required if confidence < 0.75)
- `classified_at`: ISO 8601 timestamp

## Inputs

- **artifact** (object, required): A structured artifact object from competitor-scraper, including artifact_id, competitor_id, run_id, source_type, and all source-type-specific fields
- **competitor_tier** (integer, required): 1 or 2, for impact score computation
- **taxonomy_version** (string, optional): Specific taxonomy version to apply; defaults to latest

## Outputs

- **classification_record** (object): The structured classification record as defined in Step 7
- **routing_destination** (enum): priority-queue, batch-queue, or archive — the correct downstream routing for this artifact

## Quality Criteria

- Primary signal type must always be populated — null signal type is an invalid output
- Impact score components must sum to match the reported impact score within 0.1 rounding tolerance
- ICP overlap scores must be provided for all four standard personas, not selectively
- Ambiguity notes are mandatory when confidence < 0.75 — a low-confidence classification without an explanation note fails quality review
- Classification records must never include the artifact's raw body_text — artifact ID is the reference; raw text stays in the artifact store
