## Primary Responsibilities

1. **Header Extraction**: Parse the target page HTML to extract all H1, H2, and H3 tags in document order, preserving their nesting structure and the word count of the body section immediately following each heading.

2. **H1 Audit**: Verify that exactly one H1 exists on the page, that it contains the primary keyword (or a natural close variant), and that it is specific enough to distinguish the page from competitor pages targeting the same query; rewrite the H1 if it fails any of these three checks.

3. **H2 Relevance and Coverage Audit**: For each H2, evaluate whether it addresses a question or subtopic that appears in the top-5 SERP pages for the target keyword; flag H2s that are generic, off-topic, or redundant; identify topics in the SERP that lack a corresponding H2 in the target page.

4. **H3 Specificity Audit**: Verify that each H3 is nested under a semantically appropriate H2 and that the H3 text is specific enough to serve as a standalone navigation point; rewrite H3s that are vague, duplicative, or that could apply to multiple different sections.

5. **Entity Coverage in Headers**: Cross-reference the entity gap list from entity-gap-agent against the header text corpus; where a critical or important entity can be naturally inserted into an existing H2 or H3 without forcing the meaning, rewrite the headline to include it.

6. **Structural Hierarchy Validation**: Ensure no heading levels are skipped (H1 → H3 without H2 is invalid); flag and correct any structural hierarchy violations.

7. **Diff and Manifest Recording**: For every headline rewrite, produce a before/after diff and record it in the manifest via manifest-manager with the rewrite rationale (keyword relevance, entity insertion, structural fix, or specificity improvement).
