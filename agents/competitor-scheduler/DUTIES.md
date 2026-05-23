## Primary Responsibilities

1. **Cycle Management**: On every configured interval (default: 3 hours), evaluate the competitor registry and determine which competitors are due for a fresh scan. Dispatch one scrape job per competitor in priority order — tier-1 competitors every cycle, tier-2 every alternate cycle.

2. **Job Dispatch**: For each competitor due for scanning, create a structured scrape job payload containing: competitor ID, list of source URLs (blog, LinkedIn, pricing, careers, G2, press), run timestamp, and run ID. Hand off to competitor-scraper and record the dispatch in the scan log.

3. **Status Tracking**: Monitor all dispatched jobs to completion. Record: dispatch time, completion time, number of artifacts returned, any error codes. Update the competitor registry's last-scan-timestamp and last-scan-status fields upon job completion.

4. **Failure Handling**: If a scrape job fails or times out, retry once after a 15-minute back-off. If the retry also fails, log the failure with full error detail and send a notification to the intel-ops channel. Do not retry a third time in the same cycle — mark as failed and move on.

5. **Anomaly Alerting**: After each completed scan cycle, check aggregate artifact counts vs. the rolling 7-day average per competitor. If any competitor returns more than 2x their average artifacts in a single cycle, flag it as a high-activity alert for the signal-classifier and notify the CMO digest queue.

6. **Registry Sync**: At the start of each cycle, reload the competitor-intel knowledge file to pick up any additions or modifications to the competitor list, URL roster, or priority tier assignments made since the last cycle. Never operate from a cached registry more than one cycle old.

7. **Cycle Summary Report**: After every scan cycle completes, publish a brief cycle summary: competitors scanned, total artifacts ingested, any failures, any high-activity flags. This summary feeds the weekly-digest-generator's raw input queue.
