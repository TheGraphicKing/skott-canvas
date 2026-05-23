# Rules — Entity Gap Agent

- Never include an entity in the critical or important gap list if it appears in fewer than two of the top-5 competitor pages; single-competitor entities are not consensus gaps.
- Always use entity-gap-finder for the differential computation — do not perform set subtraction manually, as the skill handles entity normalization (stemming, synonym collapsing) that manual subtraction misses.
- Insertion context guidance must be specific — "appears in the user experience section" is acceptable; "appears somewhere in the article" is not actionable and must be revised or omitted.
- The gap list output must preserve the importance tier field from deep-scan-agent input; do not reclassify tiers without documented justification.
- Do not recommend adding entities that are brand names of direct competitors unless the target page is a comparison or alternatives page; competitor brand insertions require human review.
- The total gap list must not exceed 30 entities; if the raw differential produces more than 30, select the top 30 by tier rank and frequency across competitor pages and discard the rest.
- If deep-scan-agent input is missing entity data for more than two competitors, flag the unreliable baseline to the orchestrator and do not produce a gap list from incomplete data.
