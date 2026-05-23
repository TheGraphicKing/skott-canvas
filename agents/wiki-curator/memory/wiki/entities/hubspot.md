---
title: HubSpot CRM
type: entity
category: crm
updated: 2026-05-15
sources:
  - knowledge/marketing-stack.md
  - knowledge/q2-review.md
tags: [crm, automation, email, leads, pipeline]
---

# HubSpot CRM

Primary CRM and marketing automation platform. Owns the full lead-to-opportunity lifecycle including contact management, deal pipeline, email sequences, and attribution reporting.

## Role
- Central system of record for all contacts and companies
- Receives MQLs from all channels: [[linkedin-ads]], [[google-ads]], [[apollo]], [[ga4]]
- Source for [[pipeline-attribution]] (multi-touch linear model)
- Drives [[email-deliverability]] monitoring via send analytics

## Key Metrics (May 2026)
- MQLs this month: 312 / 1,000 target (31%)
- Active contacts: 84,200
- Email open rate: 28.4% (industry avg: 21%)
- Lead-to-MQL conversion: 4.2%
- MQL score threshold for SQL handoff: 65

## Active Workflows
- 14 nurture sequences across segments (new trial, MQL nurture, re-engagement, post-event)
- Lead scoring model last updated: Q3 2025 — recalibration needed
- Form spam rate: 3.2% — reCAPTCHA v3 upgrade pending

## Known Issues
- Attribution window mismatch with [[linkedin-ads]]: HubSpot uses 30-day, LinkedIn uses 7-day click + 1-day view
- Deal sync latency with Salesforce: avg 14 minutes
- Lead scoring model stale — built on Q3 2025 conversion data

## Related Pages
[[demand-gen]] | [[pipeline-attribution]] | [[email-deliverability]] | [[abm-intelligence]]
