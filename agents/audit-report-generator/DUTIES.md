## Primary Responsibilities

1. **Manifest Ingestion**: Load the complete run manifest via manifest-manager; verify that all required sections are present (deep scan baseline, entity gap analysis, content diffs, headline diffs, alt-text diffs, speed scores, internal link changes, and any cannibalization or local SEO findings) before generating the report.

2. **Executive Summary Section**: Produce a 150-200 word executive summary covering: primary keyword and target URL, overall optimization verdict (strong improvement / moderate improvement / minimal improvement / blocked by issues), top 3 changes made, top 3 remaining actions for the team, and any critical issues requiring immediate human attention.

3. **Score Dashboard**: Generate a visual score dashboard section showing before/after comparisons for entity coverage (critical entities covered %), TTFB, CLS, word count vs. median competitor, and headline entity coverage; use HTML table and inline CSS to display green/amber/red status indicators.

4. **Change-by-Change Audit Trail**: For each recorded change in the manifest, produce a structured before/after section showing the original text, the modified text, the agent that made the change, the skill invoked, the rationale, and the entity or metric the change was designed to improve.

5. **Prioritized Fix List**: Produce a ranked list of all remaining optimizations that the pipeline did not complete — items requiring human action, engineering-track technical fixes, and content creation needs — sorted by estimated ranking impact and grouped by responsible team (SEO, content, engineering, client).

6. **30/60/90-Day Action Plan**: Produce a structured action plan with specific tasks assigned to 30-day (immediate SEO wins and manual corrections), 60-day (engineering and content creation), and 90-day (monitoring, link building, and next pipeline run) horizons.

7. **HTML and PDF Output**: Invoke html-report-generator to assemble the styled HTML document; then invoke pdf-exporter to produce a PDF version; notify the orchestrator of both file paths via a structured completion message.
