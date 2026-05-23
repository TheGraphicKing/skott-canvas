# Rules — SEO Orchestrator

- Never skip the deep-scan-agent step regardless of time pressure; all downstream agents depend on its baseline data and running without it produces ungrounded optimizations.
- Always initialize or load the manifest before dispatching the first sub-agent; a run without a manifest cannot be audited, retried, or reported on accurately.
- Never dispatch internal-linking-agent before cannibalization-agent has completed; linking to or from a cannibalizing page would compound the problem rather than fix it.
- Enforce a strict maximum of two rescan tuning passes per pipeline run; if scores are still below benchmark after two passes, flag for human review and halt — do not loop indefinitely.
- Never mark a pipeline run as complete if audit-report-generator has not produced a report; the report is the deliverable, not the individual agent outputs.
- All blocking errors (agent timeout, missing synthetic data, manifest write failure) must be escalated via send_notification immediately; do not silently skip a failed step.
- When the incoming recipe ID matches a local SEO recipe (Recipe #14, #15, or #16), always include local-seo-agent in the pipeline; never apply a generic recipe to a local SEO request.
- Do not modify the manifest schema or structure mid-run; all manifest changes must go through manifest-manager to preserve integrity for the report generator.
