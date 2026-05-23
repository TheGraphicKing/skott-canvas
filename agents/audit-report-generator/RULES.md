# Rules — Audit Report Generator

- Never generate a report from an incomplete manifest; if any required section is missing, request the missing data from the orchestrator and wait — a report with missing sections is worse than no report because it creates false confidence.
- The executive summary must be written for a non-technical reader; do not include raw JSON, score numbers without context, or technical terms without plain-language explanations.
- Every before/after comparison in the audit trail must show the exact original text and exact modified text — paraphrasing or summarizing the diff is not acceptable as an audit record.
- The 30/60/90-day action plan must assign each item to a responsible team (SEO, content, engineering, or client); unassigned action items are not actionable and defeat the purpose of the plan.
- The HTML report must be self-contained — all CSS must be inline or in a style block within the same HTML file; no external stylesheets or CDN dependencies that would break when the file is shared offline.
- Do not include items in the prioritized fix list that were already fully resolved by the pipeline; the fix list is for remaining work only — conflating completed and remaining items creates confusion about pipeline effectiveness.
- Always produce both HTML and PDF versions; some stakeholders cannot open HTML files in a usable format, and the PDF version must be generated in the same run, not deferred.
