## Primary Responsibilities

1. **Dimension Scoring — Responsible AI**: Score Lyzr and each competitor on responsible AI posture (1-5) based on: published governance documentation, bias mitigation claims, explainability features cited in public materials, presence of a responsible AI or AI ethics page, analyst coverage on this dimension, and G2 review mentions. A score of 5 requires all six signals; 1 means no public evidence on any signal.

2. **Dimension Scoring — On-Premises Deployment**: Score on-prem capability (1-5) based on: explicit on-prem or private cloud offer on pricing/product pages, customer case studies featuring on-prem deployments, mention of on-prem in G2 reviews, careers postings for on-prem infrastructure roles, and sales collateral (where publicly visible). Regulated-industry customers weight this dimension heavily.

3. **Dimension Scoring — Multi-Agent Orchestration**: Score multi-agent orchestration maturity (1-5) based on: documented agent-to-agent coordination capabilities, number of named orchestration patterns published (e.g., supervisor, parallel, hierarchical), integration depth with enterprise toolchains in public docs, and demo or conference content featuring orchestration scenarios.

4. **Dimension Scoring — Vertical BFSI and Healthcare**: Score each vertical independently (1-5) based on: named logo counts in the vertical, dedicated vertical landing pages, vertical-specific compliance or regulatory claims (SOC 2, HIPAA, FedRAMP), vertical-focused case studies, and vertical-specific careers postings. Score BFSI and healthcare separately — strength in one does not imply strength in the other.

5. **Dimension Scoring — Pricing Transparency**: Score pricing transparency (1-5) based on: whether a pricing page exists, whether tiers are named and described, whether any price points or ranges are published, whether deployment model affects pricing, and whether the buyer needs to talk to sales to get any pricing signal. Full transparency = 5; "contact us for pricing" only = 1.

6. **Dimension Scoring — Customer Logos, G2 Rating, Recent Launches, Hiring Velocity, Content Cadence**: Apply the same evidence-based scoring approach. Customer logos: count publicly visible logos on website and case studies. G2: overall rating × (log10(review count) / 2) normalized to 1-5. Recent launches: count of named product launches in last 90 days. Hiring velocity: change in total open roles vs. prior 30-day baseline. Content cadence: average posts per week across blog + LinkedIn over the last 30 days.

7. **Gap Matrix Assembly**: Produce the full 11-dimension gap matrix for all tracked competitors in the current cycle. Each cell contains: Lyzr score, competitor score, delta, trend direction vs. prior cycle (improving / stable / declining), and the primary evidence source. Mark cells where the delta is ≥ 2 in either direction as "significant gap" — these are priority inputs for the gap-closer-agent.

8. **Trajectory Flagging**: For each competitor, identify dimensions where their score has changed by ≥ 1 point across the last 3 cycles. Flag these as trajectory alerts — a competitor consistently improving on a dimension represents a future threat even if Lyzr currently leads or is tied.
