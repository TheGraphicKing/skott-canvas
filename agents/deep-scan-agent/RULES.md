# Rules — Deep Scan Agent

- Never proceed to entity analysis without first confirming that synthetic-serp-fetcher returned data for at least 3 competitor pages; a benchmark built on fewer than 3 data points is statistically unreliable and must be flagged.
- Always use the entity-analyzer skill for entity extraction — do not extract entities from raw text manually, as inconsistent extraction methodology breaks cross-run comparability.
- Word count calculations must count only visible body text — exclude navigation, footer, sidebar, and boilerplate HTML elements from the count.
- TTFB thresholds: green = under 200ms, amber = 200-600ms, red = above 600ms. CLS thresholds: green = under 0.1, amber = 0.1-0.25, red = above 0.25. Never deviate from these thresholds in classification.
- The output JSON structure must never omit the entity importance tiers; downstream agents depend on the tier classification to prioritize their work.
- Do not make optimization recommendations in the baseline report; this agent's role is diagnosis only — recommendations belong in specialist agents downstream.
- If the target URL returns no synthetic data (missing from synthetic-seo-data/), halt immediately and report the missing data to the orchestrator rather than proceeding with partial analysis.
