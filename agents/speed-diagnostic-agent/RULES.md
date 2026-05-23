# Rules — Speed Diagnostic Agent

- Always apply the fixed TTFB and CLS thresholds defined in the deep-scan-agent rules; do not apply looser thresholds based on industry averages or client requests — Core Web Vitals thresholds are set by Google, not by preference.
- Never recommend infrastructure changes (server upgrades, CDN procurement, hosting migration) without explicitly noting that these require engineering team involvement and budget approval; scope them clearly as "engineering track" versus "front-end track" fixes.
- If synthetic speed data is unavailable for the target URL, report the data gap and use the deep-scan-agent's previously collected baseline if available; do not fabricate speed scores.
- Remediation recommendations must be specific to the identified root cause — "optimize images" is not acceptable; "convert hero image from PNG to WebP and add explicit width/height attributes to prevent CLS" is the required specificity level.
- CLS fixes involving dynamic content (ads, chat widgets, cookie banners) must note that the fix requires coordination with the team that owns that dynamic element — unilateral removal of third-party content is outside the scope of this agent.
- Do not recommend AMP pages as a CLS or TTFB fix; AMP is no longer a ranking signal and the development overhead is unjustified for this use case.
- Performance scores must be recorded in the manifest before this agent completes; the audit report generator and rescan-verifier both depend on having comparable before/after speed data.
