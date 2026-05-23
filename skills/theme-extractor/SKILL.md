---
name: theme-extractor
description: Cluster a set of classified competitor artifacts into named narrative themes — identifies deliberate campaigns vs. isolated signals and tracks theme lifecycle over time
version: 1.0.0
confidence: 0.88
usageCount: 0
---

## Overview

The theme-extractor skill analyzes a window of classified competitor artifacts and identifies recurring narrative patterns that rise above the level of isolated events. A theme represents a deliberate, sustained message campaign — a competitor consistently pushing the same framing, vocabulary, ICP target, or product claim across multiple artifacts and channels within a defined time window.

The skill is the bridge between raw signal classification (what happened) and strategic interpretation (what they're doing). A single product launch is news. Four blog posts, two LinkedIn posts, and a sponsored session at an industry conference all amplifying the same "responsible AI governance" message within 21 days is a campaign. The theme-extractor makes that distinction visible and formally records it in a format the gap-analysis-agent and weekly-digest-generator can act on.

## When to Use

- After each scan cycle's classification batch completes, to identify new themes and update existing theme lifecycle status
- When the gap-analysis-agent requests a theme summary for a specific competitor to contextualize a gap matrix update
- When the weekly-digest-generator needs the current active theme roster to populate the competitor sections of the digest
- When a human analyst requests a retrospective theme analysis for a defined historical window

## How to Execute

### Step 1: Define the Analysis Window
Set the lookback window to 30 days by default. Retrieve all classification records for the target competitor(s) within that window. Minimum dataset requirements: at least 10 classified artifacts for any meaningful theme analysis. If fewer than 10 artifacts exist for a competitor in the window, produce a "data insufficient" note and return an empty theme set for that competitor.

### Step 2: Semantic Clustering
Group artifacts by semantic similarity across the following dimensions:
- **Vocabulary overlap**: shared key terms, framing phrases, or brand language across artifact body texts
- **Topic alignment**: overlapping topic tags or product claim categories assigned during classification
- **ICP targeting**: artifacts consistently addressing the same ICP persona
- **Signal type coherence**: clusters of the same signal type within a short time span (e.g., 4 blog posts in 18 days)
- **Channel diversity**: whether the same message appears across multiple source types (blog + LinkedIn + press) — cross-channel appearance is a strong theme indicator

For each cluster, compute a cluster cohesion score (0-1): the proportion of the cluster's artifacts that share at least 3 of the 5 dimensions above.

### Step 3: Theme Qualification Gate
Apply the minimum evidence threshold before declaring a theme:
- **Same-type threshold**: 3 or more artifacts of the same source type in the window
- **Mixed-type threshold**: 5 or more artifacts across at least 2 source types in the window
- **Cohesion threshold**: cluster cohesion score must be ≥ 0.6

Clusters that meet cohesion scoring but not the artifact count threshold are classified as "emerging candidates" and placed on the watchlist. Do not promote watchlist items to full theme status.

### Step 4: Theme Naming
For each qualified cluster, produce a theme name in the required format:
`"[Competitor] pushing [specific narrative in 5-10 words] targeting [ICP segment] — [X] artifacts over [Y] days"`

Examples of valid theme names:
- "Moveworks pushing TCO reduction narrative targeting BFSI CFOs — 4 blog posts + 3 LinkedIn posts over 18 days"
- "Glean pushing private data architecture as enterprise AI foundation targeting enterprise IT security buyers — 5 mixed artifacts over 24 days"

Examples of invalid theme names (too vague):
- "Moveworks talking about AI cost" (missing ICP, missing channel breakdown, missing timeframe)
- "Competitor content on responsible AI" (no competitor name, no specificity)

### Step 5: Theme Metadata Assembly
For each declared theme, produce the full metadata record:
- **theme_id** (UUID)
- **competitor_id** (string)
- **theme_name** (string, following the required format)
- **narrative_summary** (string, 2-3 sentences: what the competitor is arguing, which ICP they're targeting, and what their call to action appears to be)
- **supporting_artifact_ids** (array, minimum 2, maximum 20)
- **first_observed_at** (ISO 8601 date of earliest artifact in cluster)
- **last_observed_at** (ISO 8601 date of most recent artifact in cluster)
- **peak_activity_date** (ISO 8601 date of highest artifact density within the cluster)
- **artifact_type_distribution** (object: source type → count)
- **icp_targets** (array: ICP persona names)
- **theme_intensity_score** (integer 1-5, computed below)
- **lifecycle_status** (enum: new, active, intensifying, declining, dormant)

### Step 6: Theme Intensity Scoring
Score theme intensity (1-5) using three equally weighted sub-dimensions:
- **Frequency** (1-5): number of artifacts in cluster — 3=1, 4-5=2, 6-8=3, 9-12=4, 13+=5
- **Channel diversity** (1-5): number of distinct source types — 1=1, 2=3, 3=4, 4+=5
- **ICP precision** (1-5): how specifically the theme targets an ICP — generic enterprise=1, named vertical=3, named vertical + named role=5

`theme_intensity_score = round((frequency_score + channel_diversity_score + icp_precision_score) / 3)`

### Step 7: Lifecycle Classification
Compare the current theme to the theme registry from prior cycles:
- **new**: No prior cycle record for this theme cluster
- **active**: Theme exists in prior cycle; artifact count is within 50% of the prior window count
- **intensifying**: Artifact count increased by >50% vs. the prior 30-day window
- **declining**: Artifact count decreased by >50% vs. the prior 30-day window; or no new artifacts in the last 14 days but theme had activity in the window
- **dormant**: No new artifacts in 14+ days; theme was active in a prior cycle

### Step 8: Cross-Competitor Convergence Detection
After processing all competitors, check whether two or more tier-1 competitors have active or intensifying themes in the same narrative space (same topic cluster, similar ICP target). If detected, produce a "market narrative convergence" alert with: the shared narrative, the competitors involved, the combined artifact count, and a strategic implication note for Lyzr.

## Inputs

- **artifact_ids** (array, required): IDs of classified artifacts to analyze — skill fetches classification records from the artifact store
- **competitor_id** (string, optional): Scope analysis to a single competitor; if omitted, analyzes all competitors in the artifact set
- **lookback_days** (integer, optional): Override the default 30-day window; must be between 14 and 90

## Outputs

- **themes** (array): Array of fully populated theme metadata records for all declared themes
- **emerging_candidates** (array): Clusters that don't yet meet the threshold — each with artifact count and estimated days to threshold
- **convergence_alerts** (array): Cross-competitor convergence detections, if any
- **competitor_summary** (object): Per-competitor artifact count, theme count, and intensity summary

## Quality Criteria

- Theme names must follow the required format — free-form theme descriptions that don't include competitor name, specific narrative, ICP target, and evidence count fail quality review
- Every declared theme must have at least 2 supporting artifact IDs — themes without traceable evidence are not valid outputs
- Lifecycle status must compare against the theme registry from the immediately preceding cycle — lifecycle classifications made without a registry lookup default to "new" even when the theme is ongoing, which corrupts trend analysis
- Cross-competitor convergence checks must run for every invocation covering multiple competitors — this check cannot be skipped, even when the primary request is single-competitor focused
