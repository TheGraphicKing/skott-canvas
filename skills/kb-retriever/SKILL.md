---
name: kb-retriever
description: Semantic search over loaded knowledge base documents, returns top-K chunks with citations
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The kb-retriever skill performs semantic search across all documents loaded into the active knowledge base — brand guidelines, ICP profiles, competitive intelligence, product documentation, historical campaign data, customer proof points, and any other KB assets available to the current agent. It returns the top-K most relevant chunks alongside their source citations, relevance scores, and enough surrounding context for downstream skills to use the retrieved content accurately and responsibly.

This skill is the primary mechanism for grounding generated content in organizational knowledge rather than model training data. Any content pipeline that makes factual claims, references customer stories, describes product capabilities, or cites internal performance data must invoke kb-retriever to verify those claims exist in the KB before writing them. Writing from memory alone risks hallucination, brand misrepresentation, and factual inaccuracy.

## When to Use

- At the start of any content pipeline after brief-analyzer, to surface relevant context before outlining or writing begins
- When a section-writer invocation requires specific facts, examples, customer stories, or product details that should be grounded in documented knowledge
- When seo-optimizer or suggestion-generator identifies a content gap that could be filled with existing KB material
- When a text-ops-agent expand operation needs supporting detail to add substance to a passage
- Whenever a claim is about to be written that should be cited — retrieve first, write second

## How to Execute

### Step 1: Construct the Search Query
Formulate 1-3 semantic search queries based on the content need:
- Use the topic and subtopic from the brief as the primary query
- Add a persona-specific query if the content targets a named ICP and person-specific insight is needed (e.g., "CFO pain points around reporting")
- Add a product-specific query if the content describes a capability that should be grounded in product documentation
- Prioritize specificity over breadth — "Lyzr agent builder multi-step workflow" retrieves more useful chunks than "Lyzr product features"

### Step 2: Execute Search and Score Results
Run the semantic search against the loaded KB with the constructed queries:
- Retrieve top-10 candidate chunks per query before filtering
- Score each chunk for relevance (semantic similarity), freshness (prefer more recent documents when dates are available), and specificity (prefer chunks with concrete data over general description)
- De-duplicate chunks that appear across multiple query results
- Filter to top-K final chunks where K is specified by the calling agent (default K=5)

### Step 3: Validate Chunk Quality
Before returning results, validate each chunk:
- Confirm the chunk contains actionable information (not just a heading or navigation text)
- Confirm the source document is identified — anonymous chunks without a document name are returned with a citation flag noting the source is unknown
- Flag any chunk that contains a statistic or claim that appears outdated based on document date metadata

### Step 4: Return Results with Citations
Return the final chunk set with full citation metadata for each chunk, a relevance score, and a summary note on what was and was not found for the query.

## Inputs

- **queries** (array of strings, required): 1-3 semantic search queries derived from the content need
- **k** (integer, optional, default 5): Number of top chunks to return after scoring and deduplication
- **kb_scope** (array of strings, optional): Restrict search to specific KB documents or document categories (e.g., ["brand-guidelines", "icp-profiles"])
- **min_relevance** (float 0-1, optional, default 0.6): Minimum relevance score threshold; chunks below this score are excluded even if they would otherwise be in the top-K

## Outputs

- **chunks** (array): Top-K retrieved chunks, each containing: chunk_text, source_document, page_or_section_reference, relevance_score, date_of_source (if available)
- **citations** (array): Formatted citation strings for each returned chunk, ready to insert inline in generated content
- **coverage_gaps** (array): Topics from the query that were not found or were poorly covered in the KB — these are candidates for human knowledge entry or research
- **retrieval_confidence** (float 0-1): Overall confidence that the returned chunks adequately cover the information need

## Quality Criteria

- Every returned chunk must include a source citation — chunks without identified sources must be flagged, not silently included
- Coverage gaps must be reported honestly — returning partial results without noting what was not found causes downstream content to have unexplained gaps or hallucinated filler
- Relevance scores must reflect semantic similarity, not keyword match frequency — a chunk that addresses the concept without using the exact query words may be more relevant than one that repeats the query words with no substantive content
- The retrieval must complete in under 3 seconds for standard KB sizes to avoid blocking the content pipeline
- Returned chunks must be sufficient in context to be usable standalone — truncated chunks that lack enough surrounding text to understand the claim are a quality failure
