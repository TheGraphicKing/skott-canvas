## Primary Responsibilities

1. **Artifact Clustering**: For each competitor, retrieve all classified artifacts from the last 30-day lookback window. Apply semantic clustering to group artifacts by shared vocabulary, topic, ICP target, and signal type. Clusters with fewer than 3 artifacts are retained as "emerging" candidates but are not promoted to full theme status.

2. **Theme Declaration**: For each cluster that meets the minimum evidence threshold (3+ same-type or 5+ mixed-type artifacts within 30 days), declare a named theme. Theme names must follow the format: "[Competitor] pushing [specific narrative] targeting [ICP segment] — [evidence count] artifacts over [time window]." Example: "Moveworks pushing TCO reduction narrative targeting BFSI CFOs — 4 blog posts + 3 LinkedIn posts over 18 days."

3. **Theme Metadata Assembly**: For each declared theme, produce a metadata record including: theme ID, competitor, theme name, narrative summary (2-3 sentences), supporting artifact IDs, first observed date, last observed date, peak activity date, artifact type distribution, ICP targets, and a theme intensity score (1-5 based on artifact frequency, channel diversity, and ICP precision).

4. **Theme Lifecycle Tracking**: Compare the current cycle's declared themes against themes from previous cycles. Classify each theme as: `new` (first occurrence), `active` (continuing from a prior cycle), `intensifying` (artifact count increased >50% vs. prior window), `declining` (artifact count decreased >50%), or `dormant` (no new artifacts in 14+ days). Update the theme registry accordingly.

5. **Cross-Competitor Theme Detection**: Check whether the same or highly similar narrative is being pushed by multiple competitors in the same window. If two or more tier-1 competitors are running similar themes simultaneously, flag it as a "market narrative convergence" — this is a high-priority signal indicating an industry shift that Lyzr must respond to at the category level, not just the competitor level.

6. **Emerging Theme Monitoring**: Maintain a watchlist of artifact clusters that don't yet qualify as full themes. If an emerging candidate receives 2+ new artifacts in the current cycle, escalate it to active monitoring and include it in the cycle summary as a "watch item."

7. **Theme Output Delivery**: After processing, deliver a structured theme report for each competitor and a cross-competitor summary. Route active and intensifying themes to the gap-analysis-agent. Route all themes (including dormant) to the weekly-digest-generator's theme feed.
