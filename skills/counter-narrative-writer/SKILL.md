---
name: counter-narrative-writer
description: Draft a counter-narrative content asset in Lyzr's authoritative voice in response to a competitor claim or theme — blog post, LinkedIn post, and sales positioning statement, without naming the competitor
version: 1.0.0
confidence: 0.88
usageCount: 0
---

## Overview

The counter-narrative-writer skill produces publish-ready content that enters a competitor's topic space from Lyzr's position of strength. It does not produce rebuttals — it produces authoritative perspective pieces that reframe the conversation around Lyzr's depth of understanding and evidence base, making the competitor's version appear superficial by comparison.

The skill never names competitors in organic content (blog posts, LinkedIn posts). It names them only in sales battlecard material where the explicit format calls for head-to-head comparison. In organic content, the counter-narrative operates by being more specific, more evidence-rich, and more buyer-centric than the competitor's original — the displacement happens through quality and precision, not through argument.

## When to Use

- When the rival-post-generator receives a competitor claim or theme to counter
- When the gap-closer-agent identifies an articulation gap and needs a content draft to address it
- When the weekly-digest-generator flags a competitor narrative that requires a same-week response
- When the CMO requests a direct response to a competitor campaign surfaced in the digest

## How to Execute

### Step 1: Input Intake and Context Loading
Receive the counter-narrative request containing:
- The competitor claim or theme to address (from signal-classifier or theme-extraction-agent output)
- The source artifact IDs
- The ICP persona targeted by the competitor's original content
- Any strategic context from the gap-closer-agent

Load: brand guidelines (for tone, banned vocabulary, and register), the relevant ICP profile, Lyzr's current public content on this topic (to avoid repetition and identify what's already established), and the competitor-intel entry for the named competitor.

### Step 2: Buyer Concern Identification
Before writing, identify the underlying buyer concern the competitor's narrative is addressing. This is the real target — not the competitor's framing, but the fear or aspiration beneath it.

Examples of competitor narrative → underlying buyer concern mapping:
- "TCO reduction for enterprise AI" → CFO fear of being blamed for an overspent AI deployment
- "Responsible AI governance" → CTO or CISO fear of regulatory exposure or reputational damage from AI decisions
- "On-prem deployment for regulated industries" → Procurement/legal concern about data residency and vendor lock-in
- "Multi-agent orchestration at enterprise scale" → IT architect's uncertainty about whether AI platforms can handle complex enterprise workflows reliably

Document the identified buyer concern — it is the anchor of the counter-narrative strategy.

### Step 3: Lyzr Angle Development
Identify Lyzr's specific angle for addressing the same buyer concern from a position of strength. The angle must:
- Connect directly to Lyzr's actual, publicly verifiable capabilities or proof points
- Offer a more sophisticated or more evidence-backed perspective than the competitor's treatment
- Address an aspect of the buyer concern the competitor glossed over or oversimplified

If no Lyzr strength exists to anchor the counter-narrative, return a gap-flagging response (do not draft content) — the gap-closer-agent needs to resolve the capability gap before a credible counter-narrative is possible.

### Step 4: Blog Post Draft (900-1,200 words)
Structure:
- **Hook (1-2 paragraphs)**: Name the real buyer problem — not the competitor's framing, but the underlying operational or strategic challenge. Make the reader feel understood before you've made any product claim.
- **POV Development (4-5 paragraphs across 3-4 H2 sections)**: Build Lyzr's argument with 3-4 supporting points. Each point must be anchored to a specific capability, customer outcome, or data point from the knowledge base. At least one section must address the complexity or nuance the competitor's narrative ignores — this is the section that does the most displacement work.
- **Evidence Section**: Cite 2-3 specific proof points (case study outcomes, G2 review patterns, or third-party data) by name. Flag any proof point that needs internal verification before publication.
- **Close (1 paragraph)**: Establish Lyzr as the reference source for this topic. Single CTA — typically "see how [relevant Lyzr capability] works" or a link to relevant documentation, case study, or demo.
- **Internal Links**: Suggest 2-3 internal link placements to existing Lyzr content.
- **Target Keyword**: Suggest one primary SEO keyword aligned to the topic.

### Step 5: LinkedIn Post Draft (180-250 words)
The LinkedIn post must stand alone without the blog — a reader who never clicks through should still get the full Lyzr POV. Structure:
- **Opening line**: A sharp, practitioner-level observation that earns the scroll-stop. Not a question — a statement of something the buyer recognizes as true from their own experience.
- **Body (3-4 short paragraphs)**: Develop the argument in compressed form. Each paragraph is 1-3 sentences. Concrete and specific — avoid abstractions.
- **Close**: A genuine observation or open question that earns comments from the target buyer persona.

No competitor mentions. No promotional language in the post body — the Lyzr brand earns credibility through what it says, not through product pitching.

### Step 6: Sales Positioning Statement (3 sentences)
Format: "When a prospect raises [the underlying buyer concern or competitor narrative] in a conversation, here is how to respond: [Sentence 1: Validate the concern honestly]. [Sentence 2: Describe Lyzr's specific approach with one concrete differentiator]. [Sentence 3: Name the outcome a customer can expect]."

This statement must be deliverable verbatim by a sales rep without hedging. If it can't be said confidently, it's not ready.

### Step 7: Brand Voice and Compliance Pass
Apply brand-voice-aligner to all three drafts. Flag any vocabulary from the banned list. Flag any claim not verifiable from the knowledge base. Mark flagged claims with [VERIFY] inline so the human editor can action them without hunting through the draft. Return all three assets together with a count of flagged items.

## Inputs

- **competitor_claim** (string, required): The specific claim or theme being countered, as extracted from the signal or theme record
- **source_artifact_ids** (array, required): The artifact IDs providing evidence of the competitor's claim
- **icp_target** (string, required): The ICP persona the competitor's original content addresses
- **lyzr_angle_brief** (string, optional): If the gap-closer-agent has already identified the Lyzr angle, pass it here; otherwise the skill determines it in Step 3

## Outputs

- **buyer_concern** (string): The identified underlying buyer concern
- **lyzr_angle** (string): The specific Lyzr angle for the counter-narrative
- **blog_post_draft** (string): Full 900-1,200 word draft with [VERIFY] flags and internal link suggestions
- **linkedin_post_draft** (string): Standalone 180-250 word post
- **sales_positioning_statement** (string): 3-sentence battlecard statement
- **flag_count** (integer): Total number of [VERIFY] flags across all three assets
- **publication_timing_note** (string): Assessment of how time-sensitive the response is given the competitor artifact's publication date

## Quality Criteria

- No competitor names in blog or LinkedIn drafts — competitor names in organic content fail quality review unconditionally
- Every evidentiary claim must trace to the knowledge base or be flagged [VERIFY] — unverified claims delivered without flags are a compliance failure
- Blog post hook must address the buyer concern before any Lyzr capability is mentioned — opening paragraphs that lead with product are off-brand
- LinkedIn post must stand alone — posts that require clicking the blog link to understand the core argument fail quality review
- Sales positioning statement must be deliverable without hedging — statements requiring the rep to add caveats in delivery are not publish-ready
