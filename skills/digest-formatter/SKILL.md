---
name: digest-formatter
description: Assemble the weekly CMO competitor intelligence digest from synthesized signals, themes, gap matrix updates, and recommended actions into a structured, scannable executive-ready format
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The digest-formatter skill takes synthesized intelligence inputs from the weekly-digest-generator and formats them into the standard weekly CMO digest structure. It enforces a consistent, scannable format designed for an executive reader on a time constraint — ensuring the most important signals appear first, the volume of content is proportional to the volume of genuine activity (no padding), and every insight is connected to an action.

The skill does not generate intelligence — it shapes it. By the time this skill is invoked, the weekly-digest-generator has already completed signal triage, theme summarization, gap matrix extraction, and action ranking. The digest-formatter's job is presentation architecture: hierarchy, length, language register, and delivery format.

## When to Use

- As the final step of every weekly-digest-generator run, before delivery to the CMO notification channel
- When a human requests a re-formatted version of a prior week's digest for a different audience (e.g., sales leadership, board summary)
- When the digest template needs to be applied to a mid-week flash briefing triggered by an urgent competitor signal

## How to Execute

### Step 1: Input Validation
Confirm that all required inputs are present before formatting:
- Executive summary bullets (3-5 pre-written by weekly-digest-generator)
- Competitor sections (at minimum, one section per tier-1 competitor with active signals)
- Gap matrix highlights (changed dimensions only)
- Recommended actions (maximum 5, pre-ranked by urgency)
- Digest metadata (period covered, scan cycle count, artifact count, date generated)

If any required input is missing, return a validation error specifying which input is absent rather than attempting to format with incomplete data.

### Step 2: Executive Summary Formatting
The executive summary is the first section and the highest-value real estate in the digest. Format it as a tight list of 3-5 bullets using the following rules:

**Bullet structure**: `[Competitor or Dimension]: [What changed] — [What it implies for Lyzr]`

**Tone**: Present tense, declarative, no hedging. Executives read summaries to know if anything is on fire, not to understand nuance — save nuance for the competitor sections.

**Length**: Each bullet is exactly one sentence. If a bullet requires two sentences to make sense, it means the insight wasn't distilled enough — rewrite it into one sentence or split into two separate bullets.

**Visual formatting**: Bold the competitor name or dimension at the start of each bullet. Use an em dash (—) to separate the observation from the implication.

Example bullet format:
- **Moveworks**: Published 4th TCO-framing blog post in 18 days, now the most active narrative in our competitive landscape — brief counter-narrative blog is ready for CMO review.
- **Glean**: Multi-agent orchestration G2 reviews up 23% this cycle — their score on this dimension has reached parity with Lyzr; update battlecard language.

### Step 3: Competitor Intelligence Sections
For each competitor with a section in the digest, apply the following structure:

**Section header**: Competitor name (formatted as H2 or bold header depending on delivery channel)

**Content (150-250 words per section)**:
1. **Active Theme** (1-2 sentences): The competitor's dominant narrative this week with evidence count. If no active theme, state "No dominant narrative detected this cycle."
2. **Significant Signal** (1-2 sentences): The single most important artifact from this competitor this week, with signal type, source, and strategic implication.
3. **Product/Pricing Update** (1 sentence or "No change detected"): Any pricing or product page change detected in this cycle.
4. **Hiring Velocity** (1 sentence): Net role change vs. prior cycle and any notable new senior roles.
5. **G2 Update** (1 sentence or "No change"): Any rating or review volume change.

Apply consistent section order across all competitor sections — do not customize the structure per competitor.

Tier-1 direct competitors always receive a section. Tier-2 competitors receive a section only if they had tier-1 or tier-2 impact signals this cycle; otherwise list them in a compact "Tier-2 Status" table at the end of the competitor intelligence block showing: name, last active signal type, last active signal date.

### Step 4: Gap Matrix Highlights Section
Title: **Positioning Changes This Week**

Format as a table with four columns: Dimension | Lyzr Score (prev → current) | Competitor Score (prev → current) | Implication

Include only dimensions where at least one score changed this cycle. If no scores changed, the section body reads: "No dimension score changes this cycle — full matrix snapshot available in the archive."

Trajectory alerts appear below the table as a short bulleted list: "**Trajectory Alert**: [Competitor] has improved on [Dimension] for 3 consecutive cycles — currently tied with Lyzr; monitor closely."

### Step 5: Recommended Actions Section
Title: **Actions for This Week**

Format as a numbered list, 1-5 items, sorted by urgency (most urgent first). Each action item must follow this template:

```
[N]. [Action title] — [Owner role] — Due [date]
     Why: [One sentence connecting the action to the underlying signal or gap]
     Success metric: [Specific, measurable outcome]
```

If there are more than 5 eligible actions, the excess actions are placed in a separate section titled "**Additional Actions (Marketing Ops Queue)**" — this section is present in the full archive but is collapsed or omitted from the executive-facing delivery depending on the delivery channel.

### Step 6: Digest Metadata Footer
Append a compact metadata block at the end:
- Period covered (e.g., "May 16-23, 2026")
- Scan cycles completed this week (integer)
- Total artifacts ingested this week (integer)
- Total artifacts classified as urgent/standard/low-priority (breakdown)
- Date and time of digest generation
- Link to full archive (if applicable)

### Step 7: Delivery Channel Formatting
Apply channel-appropriate formatting:
- **Slack/Teams**: Use markdown formatting (bold, bullets, code blocks for tables). Keep total length under 2,000 characters for the executive summary + highlights; link to full digest for the complete version.
- **Email**: Use HTML table formatting for the gap matrix section. Include the full digest in body; no truncation.
- **Notion/Knowledge Base**: Full document format with H2/H3 headers; append full archive links inline.

## Inputs

- **executive_summary_bullets** (array, required): Pre-written bullets from weekly-digest-generator
- **competitor_sections** (array, required): Per-competitor content objects with theme, signal, product update, hiring, and G2 fields
- **gap_matrix_highlights** (array, required): Changed dimension records from the current cycle
- **recommended_actions** (array, required): Ranked action objects with title, owner, deadline, rationale, and success metric
- **digest_metadata** (object, required): Period, cycle count, artifact counts, generation timestamp
- **delivery_channel** (enum, required): slack, email, notion — determines formatting rules
- **overflow_actions** (array, optional): Actions beyond the top 5 for the marketing ops queue section

## Outputs

- **formatted_digest** (string): The complete formatted digest in the appropriate channel format
- **executive_summary_only** (string): The executive summary section extracted for standalone sharing
- **word_count** (integer): Total word count of the formatted digest
- **section_count** (integer): Number of competitor sections included

## Quality Criteria

- Executive summary bullets must follow the exact format [Competitor/Dimension]: [observation] — [implication] with bold competitor name — bullets that deviate from this structure fail quality review
- Each competitor section must stay within the 150-250 word limit — sections over 250 words indicate insufficient synthesis upstream, not insufficient formatting
- The gap matrix highlights section must include only changed dimensions — including unchanged dimensions inflates the digest and dilutes the signal
- Recommended actions must appear in the exact numbered template format — freeform action descriptions without owner, deadline, and success metric fail quality review
- Delivery channel formatting must match the specified channel — markdown formatting delivered to an email client degrades readability and fails the executive audience standard
