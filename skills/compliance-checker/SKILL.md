---
name: compliance-checker
description: Scans content for unverified claims, PII, off-brand statements, and legal risk flags
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The compliance-checker skill is the final quality gate in any content pipeline before material is marked as ready to publish or distribute. It scans assembled content for four categories of risk: unverified factual claims that could be challenged or embarrass the brand, personally identifiable information that should not appear in marketing content, off-brand statements that violate the brand voice or messaging framework, and legal risk flags including regulatory claims, competitor mentions, and intellectual property concerns.

The skill operates as an auditor, not a rewriter. It does not fix what it finds — it documents what it finds, rates each finding by severity, and returns a structured compliance report. Remediation decisions belong to the calling agent or the human reviewer, not to the compliance-checker. This separation ensures that compliance findings are visible and deliberate rather than silently corrected in ways that might introduce new issues.

## When to Use

- As the mandatory final step in every blog, landing page, email, and social post pipeline before the content status is set to "ready to publish"
- When content is imported from an external source (agency, ghostwriter, external contributor) before it enters the internal review process
- When content that was previously approved is being updated with new claims or statistics — the update triggers a re-check only of the modified sections
- When a user manually triggers a compliance check from the canvas right rail on any content document

## How to Execute

### Step 1: Unverified Claims Scan
Scan the content for every factual claim that could be verified or challenged:
- Identify all statistics (percentages, numbers, survey results, benchmark figures) — for each, determine whether a source citation is present and whether the source is named and credible
- Identify all absolute claims ("the only solution that...", "the fastest...," "the most comprehensive...") — these require evidence or must be qualified
- Identify all causal claims ("X leads to Y," "teams using X achieve Y") — these require evidence or must be stated as findings from a named study
- Identify all future-tense predictions presented as facts — predictions must be clearly labeled as projections or estimates
- For each finding, assign: severity (high = claim could be legally challenged or factually disproved; medium = claim is unsubstantiated but not dangerous; low = minor overstatement), and a recommendation (add citation / qualify the claim / remove)

### Step 2: PII Scan
Scan for any personally identifiable information:
- Full names of individuals not in a public-facing testimonial confirmed in the KB
- Email addresses, phone numbers, or direct contact information
- Job titles combined with company names where the combination could identify an individual not confirmed as a public reference
- Any data that appears to have been sourced from a contact database rather than a public record
- Flag all PII findings as high severity — PII in marketing content is a GDPR and CCPA risk regardless of how the information was obtained

### Step 3: Off-Brand Statement Scan
Scan for statements that violate the brand messaging framework:
- Claims about product capabilities not documented in the KB or the current product spec
- Competitor comparisons that use language not approved in the brand's competitive messaging guidelines
- Promises or guarantees about outcomes that exceed what the brand is authorized to claim
- Statements about pricing, availability, or roadmap that are not confirmed current in the KB

### Step 4: Legal Risk Flag Scan
Scan for content categories that carry legal risk:
- Use of competitor brand names, product names, or trademarks — flag all instances for legal review
- Regulatory claims in regulated industries (financial, medical, legal, AI/data) that may require specific disclaimers
- Use of potentially trademarked phrases or slogans
- Any content that implies a warranty, guarantee, or legally binding commitment

Return all findings as a structured compliance report with severity ratings and remediation recommendations.

## Inputs

- **content** (string, required): The full assembled content to be scanned
- **content_type** (string, required): Blog, landing page, email, social post, playbook — affects which compliance rules are applied
- **kb_reference** (object, optional): Active KB record for the document — used to cross-reference claims against documented sources
- **channel** (string, optional): The distribution channel — affects regulatory compliance requirements (e.g., email has stricter CAN-SPAM requirements than a blog)

## Outputs

- **compliance_report** (object): Full structured report containing all findings organized by category and severity
- **findings** (array): Each finding with: category (unverified_claim / pii / off_brand / legal_risk), severity (high / medium / low), location (paragraph or section reference), specific flagged text, and remediation recommendation
- **overall_status** (string): "pass" (no high-severity findings), "conditional_pass" (medium findings only, can publish with noted remediation), or "fail" (one or more high-severity findings, cannot publish without remediation)
- **high_severity_count** (integer): Count of high-severity findings that block publication
- **summary** (string): One-paragraph plain-language summary of the compliance status and the most critical actions needed

## Quality Criteria

- Every claim containing a statistic or absolute superlative must be evaluated — no numerical claims may pass through without a citation check
- All PII findings must be rated high severity — downgrading PII findings is not permitted regardless of context
- The compliance report must cover all four categories for every invocation — a report that scans for claims but not PII, or vice versa, is an incomplete output
- The overall_status must accurately reflect the finding severity distribution — a document with high-severity findings must never receive a "pass" or "conditional_pass" status
- Remediation recommendations must be specific and actionable — "review this section" is not acceptable; the recommendation must specify exactly what change would resolve the finding
