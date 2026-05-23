---
title: Email Deliverability Fix
type: synthesis
category: Operations
updated: 2026-05-15
sources:
  - knowledge/hubspot-audit.md
  - knowledge/email-analytics-q2.md
  - knowledge/deliverability-review.md
tags: [email, deliverability, spam, nurture, automation]
---

# Email Deliverability Fix

AI-synthesised diagnosis and remediation plan for declining email deliverability observed in April 2026.

## Problem Statement
Email deliverability dropped from 96.8% to 91.2% in April 2026. Inbox placement rate declined from 89% to 78% (measured via GlockApps). Primarily affecting Gmail and Outlook.

## Root Cause Analysis

### Issue 1: Warm-up Volume Spike (Primary)
Outbound team increased Apollo sequence volume by 180% in March without domain warming. New subdomain (outreach.lyzr.ai) went from 0 to 800 emails/day in 2 weeks — triggering spam filters.

**Fix**: Reduce outreach.lyzr.ai to 100/day, warm up by +50/day weekly over 6 weeks. ETA: June 15.

### Issue 2: List Quality Degradation (Secondary)
March list import from events (1,240 contacts) had 8.4% hard bounce rate. Elevated bounces tank domain reputation.

**Fix**: Run all new imports through NeverBounce verification before upload. Clean March import — remove 104 bounced contacts.

### Issue 3: Content Scoring (Minor)
2 nurture emails triggered spam filters due to phrases: "guaranteed results", "100% free", "act now". 

**Fix**: Remove flagged phrases. Run all emails through mail-tester.com before send. Score target: ≥ 9/10.

## Recovery Plan
| Week | Action | Expected Deliverability |
|------|--------|------------------------|
| W1 (Now) | Reduce outreach volume, clean bounce list | 91% → 93% |
| W2-3 | Domain warm-up ramp, content fixes | 93% → 95% |
| W4-6 | Continue warm-up, monitor | 95% → 97% |
| W7+ | Full volume restoration | 97%+ target |

## Prevention Measures
- Hard bounce threshold: Auto-pause if rate > 3% on any send
- New list protocol: NeverBounce verification before any import
- Domain warm-up policy: Max 50 new emails/day on first week of new subdomain
- Monthly deliverability audit: GlockApps test on 1st of each month

## Related Pages
[[hubspot]] | [[demand-gen]] | [[apollo]]
