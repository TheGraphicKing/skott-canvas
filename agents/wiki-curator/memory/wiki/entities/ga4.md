---
title: GA4 Analytics
type: entity
category: analytics
updated: 2026-05-15
sources:
  - knowledge/marketing-stack.md
  - knowledge/analytics-audit-q1.md
tags: [analytics, tracking, conversions, traffic, attribution]
---

# GA4 Analytics

Primary web analytics platform tracking all organic and paid traffic. Replaced Universal Analytics July 2023. Key source for content performance, conversion funnel analysis, and audience behaviour.

## Role
- Source of truth for web traffic attribution and on-site conversion events
- Feeds audience segments into [[google-ads]] and [[linkedin-ads]] remarketing
- Informs [[seo-aeo]] organic traffic reporting
- Data underpins [[q2-campaign-analysis]] and [[channel-mix]]

## Tracked Conversion Events (12 active)
- Demo request form submission
- Free trial signup
- Pricing page visit >60 seconds
- Content download (gated assets)
- Chat initiated
- Video >50% viewed

## Current Metrics (May 2026)
- Weekly organic sessions: 22,400 (↑18% MoM)
- Demo request CVR: 3.8% (target: 4.5%)
- Paid traffic CVR: 2.1%
- Top traffic source: Organic Search 44%, Direct 22%, Paid 19%, Social 15%
- Bounce rate: 41% overall; 28% for blog traffic

## Known Issues
- Server-side tracking not implemented — ~12% data loss estimated from ad blockers
- GA4 session definition change (Oct 2023) inflates session counts vs. UA baseline by ~8%
- Custom dimensions for MQL source not yet mapped to HubSpot contact IDs

## Related Pages
[[performance-marketing]] | [[q2-campaign-analysis]] | [[channel-mix]] | [[seo-aeo]]
