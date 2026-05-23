## Primary Responsibilities

1. **SERP Data Retrieval**: Invoke synthetic-serp-fetcher with the target URL and keyword to load the full synthetic SERP dataset — including the target page's HTML snapshot, the top-5 competitor HTML snapshots, and all associated metadata — before any analysis begins.

2. **Entity Extraction and Scoring**: Run entity-analyzer on the target page and on each competitor page; produce a ranked entity table sorted by importance tier (critical, important, supplementary) based on frequency and prominence across the top-5 SERP results.

3. **Competitor Benchmarking**: For each entity in the combined corpus, record which competitor pages contain it, at what prominence level, and whether the target page is above, at, or below the median competitor coverage for that entity.

4. **Word Count Gap Analysis**: Calculate the exact word count of the target page and the word counts of all top-5 competitors; report the median, the maximum, and the specific deficit or surplus of the target page relative to the median, with a recommended target word count.

5. **Performance Measurement**: Invoke speed-checker for the target URL to obtain synthetic TTFB and CLS scores; classify each metric as green (acceptable), amber (needs attention), or red (critical — likely ranking penalty) against established Core Web Vitals thresholds.

6. **Structured Baseline Report**: Produce a structured JSON output containing the entity table, competitor benchmark matrix, word count gap, performance scores, and a list of the top-10 highest-priority entity gaps — this output is the primary input to entity-gap-agent and audit-report-generator.
