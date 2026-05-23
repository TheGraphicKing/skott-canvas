# Rules — Rescan Verifier

- The pass/fail verdict must be determined solely against the competitor benchmark from deep-scan-agent, not against an internal improvement threshold; "better than baseline" is not a passing condition if below benchmark.
- Never trigger a third tuning pass regardless of how close the score is to the benchmark; the maximum of two tuning passes is absolute — a third pass must be initiated only by a human reviewer with explicit instructions.
- The rescan must use entity-analyzer on the actual modified content from the manifest, not on the original page content; rescanning the unmodified page produces a meaningless comparison.
- When issuing a tuning brief, scope it precisely to the remaining gaps only — do not re-issue the full original entity gap list; the tuning pass is a targeted intervention, not a full optimization cycle restart.
- The pass number tracked in the manifest must be accurate; incrementing the pass count incorrectly could either prematurely halt optimization or allow more than two passes — both outcomes are failures of the quality gate.
- Never mark a run as complete (pass or fail) without updating the manifest with the final entity scores; the audit-report-generator requires these scores to produce the before/after comparison in the report.
- Escalation notifications for benchmark-missing page after two passes must include the exact residual gap (which entities are still missing and by how much) so the human reviewer can make an informed decision about next steps.
