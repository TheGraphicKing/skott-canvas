---
name: seo-keyword-researcher
description: Looks up keyword volume, difficulty, and related terms for a given topic (uses synthetic data for demo)
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The seo-keyword-researcher skill produces a structured keyword intelligence report for a given topic — covering primary keyword recommendations, search volume estimates, keyword difficulty scores, related and semantic terms, and entity lists that should be covered in the content. In demo and development environments, it generates plausible synthetic data that mirrors the structure and magnitude of real keyword research output. In production environments with live integrations, it queries the configured SEO data source (SEMrush, Ahrefs, Google Search Console, or equivalent).

The skill is designed to be the SEO foundation for any content piece that is intended to rank in organic search. It moves the conversation from "what keywords should we use" to "what search intent are we serving and what topical entities does our content need to cover to be competitive." Keyword frequency is a secondary concern; intent alignment and entity coverage are primary.

## When to Use

- At the start of any blog post or landing page generation pipeline to establish the keyword and entity target before outlining
- When seo-optimizer needs a list of target entities and related terms to check coverage against
- When seo-score-agent is running a competitive benchmark and needs the top 5 SERP results for the primary keyword
- When a brief identifies a topic but does not specify a target keyword — this skill confirms the best keyword variant for the intended audience and funnel stage
- When a content team is planning a topic cluster and needs to map keyword relationships across a set of planned articles

## How to Execute

### Step 1: Topic Normalization and Keyword Variant Generation
Convert the raw topic from the brief into 3-5 keyword variant candidates:
- Include the head term (shortest, highest-volume variant)
- Include 2-3 long-tail variants that are more specific to the intended audience or use case
- Include at least one question-format variant (e.g., "how to..." or "what is...") if search intent could be informational
- Weight variants toward the funnel stage specified in the brief — awareness-stage content targets broader informational keywords; decision-stage content targets narrower commercial or navigational keywords

### Step 2: Volume and Difficulty Lookup
For each keyword variant candidate, retrieve or synthesize:
- **Monthly search volume** (global and region-specific if region is specified in the brief)
- **Keyword difficulty score** (0-100 scale, where 0 is uncontested and 100 requires very high domain authority to rank)
- **Cost-per-click** (as a proxy for commercial intent — high CPC indicates searchers who take financial action)
- **SERP feature presence** (featured snippet, People Also Ask, image pack, video carousel) — these features affect click-through rate and should influence content format choices

### Step 3: Primary Keyword Selection
Select the recommended primary keyword from the candidate list based on:
- Best balance of volume and difficulty for the organization's current domain authority
- Strongest intent alignment with the content goal from the brief
- Highest likelihood of achieving a SERP feature (featured snippet opportunity = structured content requirement)
- Differentiation potential from what already ranks — prefer keywords where existing top results are generic and the organization can publish a more authoritative or specific piece

### Step 4: Entity and Related Term Extraction
For the selected primary keyword, extract the semantic entity and related term lists:
- **Must-cover entities**: named concepts, organizations, technologies, and topics that appear consistently across the top-ranking pages for this keyword — absence of these entities signals incomplete topical coverage to search engines
- **Related importance scores**: for each must-cover entity, assign a weight (high / medium / low) based on how prominently it appears in competitive content
- **Secondary keywords**: 4-6 related terms with moderate volume that can be incorporated naturally throughout the content to broaden topical coverage

## Inputs

- **topic** (string, required): The content topic from the brief
- **funnel_stage** (string, required): Awareness / Consideration / Decision — determines keyword variant weighting
- **target_audience** (string, optional): Persona name or role — used to weight keyword variants toward audience-specific phrasing
- **region** (string, optional, default "global"): Geographic region for localized volume data
- **domain_authority** (integer 0-100, optional): The organization's estimated domain authority — influences difficulty threshold recommendations

## Outputs

- **primary_keyword** (object): Selected keyword with volume, difficulty, CPC, and SERP features
- **keyword_variants** (array): All candidate variants with their metrics, ranked by recommendation score
- **secondary_keywords** (array): 4-6 related terms with volume and relevance scores
- **must_cover_entities** (array): Topically required entities with related importance scores (high / medium / low)
- **competitor_pages** (array): Top 5 SERP result URLs and titles for the primary keyword with estimated word counts
- **serp_feature_opportunities** (array): SERP features present for this keyword and the content format requirements to target each

## Quality Criteria

- The primary keyword recommendation must align with the funnel stage — a keyword with purely informational intent should not be recommended for a decision-stage landing page
- Must-cover entities must be grounded in competitive analysis, not brainstormed generically — entities that do not appear in top-ranking competitor content should not be in the must-cover list
- Difficulty scores must be calibrated to the organization's domain authority — a score of 70 means something different for a DA-20 site versus a DA-60 site; the output must include a competitive viability assessment given the organization's authority level
- All synthetic data in demo mode must be plausible in structure and magnitude — volume numbers, difficulty scores, and CPC values must fall within realistic ranges for the topic category
