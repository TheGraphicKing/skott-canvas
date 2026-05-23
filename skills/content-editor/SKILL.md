---
name: content-editor
description: Performs targeted simulated edits on page content — adding entities, inserting paragraphs, updating alt-text, placing internal links — and produces a structured diff showing the exact before and after state of every modified section
version: 1.0.0
confidence: 0.94
usageCount: 0
input_schema:
  content:
    type: string
    required: true
    description: The current HTML or text content of the page to edit
  edit_instructions:
    type: array
    required: true
    description: Array of edit instruction objects, each specifying edit_type, location, and the content to add or change
  preserve_voice:
    type: boolean
    required: false
    default: true
    description: When true, new insertions must match the stylistic register and vocabulary of the surrounding content
output_schema:
  modified_content:
    type: string
    description: The full page content after all edits have been applied
  diffs:
    type: array
    description: Array of diff objects, one per edit instruction, each with the original and modified text segment
  edit_summary:
    type: object
    description: Counts of successful edits, failed edits, and skipped edits with reasons
---

## Overview

This skill is the execution layer for all content modifications in the SEO pipeline. Rather than returning editorial suggestions, it returns the actual modified content along with a precise diff for every change. Every agent that needs to make textual changes to a page — adding entities, rewriting headlines, updating alt-text, inserting internal link anchors, refreshing outdated sections — routes those changes through this skill to ensure consistent diff tracking and content integrity.

## When to Use

- In content-refresh-agent when inserting missing entity mentions into existing paragraphs
- In sub-headline-agent when rewriting H1, H2, or H3 text
- In image-alt-text-agent when updating or adding image alt attributes
- In internal-linking-agent when inserting anchor text and hyperlink markup into source page paragraphs
- Any time a page modification needs to produce a reviewable before/after diff for the audit trail

## How to Execute

### Step 1: Parse Edit Instructions

Each edit instruction in the `edit_instructions` array must contain:
- `edit_type`: One of `insert_sentence`, `replace_sentence`, `replace_heading`, `update_alt_text`, `insert_link`, `replace_paragraph`
- `target_location`: A description or text snippet that uniquely identifies where in the content the edit should be applied (e.g., the first sentence of the paragraph to be modified, or the current alt-text value to be replaced)
- `new_content`: The exact text, HTML fragment, or markup to insert or replace with
- `rationale`: Why this edit is being made (required for diff annotation)

Validate all instructions before applying any edits. If an instruction is malformed or the target location cannot be found, mark that instruction as `failed` in `edit_summary` and skip it — do not apply partial edits from a failed instruction.

### Step 2: Apply Edits in Order

Apply edits sequentially in the order they appear in `edit_instructions`. For each edit:

**insert_sentence**: Find the paragraph containing the `target_location` text. Insert the new sentence after the sentence containing the target, or at the start/end of the paragraph if the instruction specifies a position.

**replace_sentence**: Find the exact sentence matching `target_location` text and replace it with `new_content`. If multiple sentences match, apply to the first occurrence and log a note in the diff.

**replace_heading**: Find the heading element (H1, H2, or H3) whose text matches or closely matches `target_location` and replace its inner text with `new_content`. Preserve the heading tag level.

**update_alt_text**: Find the img tag whose `alt` attribute matches or whose `src` filename matches `target_location`; replace the alt attribute value with `new_content`.

**insert_link**: Find the sentence containing the anchor text specified in `target_location`; wrap the anchor text phrase in an `<a href="[url]">` tag.

**replace_paragraph**: Replace the entire paragraph containing `target_location` text with `new_content`.

### Step 3: Voice Preservation Check

If `preserve_voice` is true, after each insertion, compare the Flesch-Kincaid reading level proxy (average words per sentence, average syllables per word) and vocabulary register (formal vs. conversational indicator words) of the inserted text against the two surrounding paragraphs. If the insertion is significantly mismatched (more than 20% divergence on sentence length, or use of vocabulary clearly outside the surrounding register), flag it in the diff with a `voice_mismatch_warning` but do not revert the edit — let the agent reviewer decide.

### Step 4: Produce Diffs

For every successfully applied edit, create a diff object containing:
- `edit_type`: the instruction type
- `location_description`: a human-readable description of where in the document this edit occurred
- `original`: the exact text that was present before the edit
- `modified`: the exact text after the edit
- `rationale`: copied from the edit instruction
- `voice_match`: `pass`, `warn`, or `skipped` (for non-text edits like alt-text)

### Step 5: Assemble and Return

Combine the full modified content (with all edits applied) and the complete diff array into the output. Never return a modified content string without its corresponding diffs — the two are always paired.

## Output Format

```json
{
  "modified_content": "<full page HTML with all edits applied>",
  "diffs": [
    {
      "edit_type": "insert_sentence",
      "location_description": "Paragraph 3 of the 'Technical SEO' section",
      "original": "Crawl errors reduce indexation efficiency.",
      "modified": "Crawl errors reduce indexation efficiency. Proper management of crawl budget ensures that Googlebot prioritizes your most important pages during each crawl cycle.",
      "rationale": "Adding 'crawl budget' entity — critical tier gap from entity-gap-agent",
      "voice_match": "pass"
    }
  ],
  "edit_summary": {
    "successful": 7,
    "failed": 1,
    "skipped": 0,
    "failed_details": [{"instruction_index": 4, "reason": "target_location text not found in content"}]
  }
}
```
