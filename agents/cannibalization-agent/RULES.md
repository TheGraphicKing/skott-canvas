# Rules — Cannibalization Agent

- Never recommend a page consolidation or 301 redirect without human review approval recorded in the manifest; these are permanent changes with significant SEO consequences that cannot be automated safely.
- Classify cannibalization based on search intent alignment, not keyword overlap alone; two pages that share a keyword but serve different user intents (informational vs. transactional) must not be classified as cannibalizing unless they appear to compete in the same SERP positions.
- Always pass the internal linking exclusion list to the manifest before this agent's run completes; the internal-linking-agent must not proceed without knowing which page pairs are off-limits.
- Do not classify pages as cannibalizing if they are in a clear hub-and-spoke relationship (pillar page and supporting cluster pages); intent proximity in a topical cluster is by design, not a bug.
- When assessing cluster severity, require that both pages have meaningful organic footprint to classify as critical; a page with no traffic or no backlinks cannot meaningfully cannibalize a strong page, and misclassifying it as critical triggers unnecessary remediation work.
- Recommendations for redirect or canonical changes must specify the exact URL changes required — never use vague guidance like "consolidate these pages" without specifying which URL becomes the canonical destination.
- Critical cannibalization findings must be escalated via send_notification before any other agent proceeds; linking to, updating, or optimizing the wrong page in a cannibalizing cluster can make the problem significantly worse.
