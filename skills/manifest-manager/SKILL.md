---
name: manifest-manager
description: Creates, loads, updates, and saves per-run manifest JSON files that track every agent invocation, skill call, content diff, score, and decision made during a pipeline run — providing the complete audit trail for the final report
version: 1.0.0
confidence: 0.97
usageCount: 0
input_schema:
  operation:
    type: string
    required: true
    description: "One of: 'create', 'load', 'update', 'save', 'append_diff', 'append_agent_result', 'get_section'"
  run_id:
    type: string
    required: true
    description: Unique identifier for this pipeline run, used as the manifest filename
  payload:
    type: object
    required: false
    description: Data to write (required for 'update', 'append_diff', 'append_agent_result')
  section_key:
    type: string
    required: false
    description: "Required for 'get_section' and 'update' operations — identifies which manifest section to read or write"
output_schema:
  manifest:
    type: object
    description: The full current manifest object (returned for 'load', 'create', 'save' operations)
  section_data:
    type: object
    description: The requested section data (returned for 'get_section' operation)
  success:
    type: boolean
    description: Whether the operation completed successfully
  manifest_path:
    type: string
    description: The filesystem path where the manifest is stored
---

## Overview

The manifest is the central state object for an SEO pipeline run. It records every decision, every score, every diff, and every agent output from start to finish. Without the manifest, the pipeline cannot be audited, restarted from a checkpoint, or reported on accurately. This skill provides the single interface through which all agents read from and write to the manifest, ensuring that concurrent writes are handled safely and that the manifest schema is maintained consistently across all operations.

## When to Use

- At the very start of every pipeline run to create a new manifest (seo-orchestrator, before dispatching any sub-agent)
- At the start of any sub-agent run to load the current manifest state
- After every significant agent action — deep scan, entity gap analysis, content edit, alt-text update, link insertion — to record the result
- When the rescan-verifier needs to check pass count or record a new score
- When audit-report-generator needs the complete run history to generate the report
- When any agent needs to check what has already been completed in the current run

## How to Execute

### Step 1: Manifest File Location

Manifest files are stored in `manifests/` relative to the project root. The filename is `{run_id}.json` where `run_id` is provided by the orchestrator at pipeline start. On `create` operations, generate a new manifest with the standard schema. On `load` operations, read the existing file. If the file doesn't exist on a `load`, return an error — never auto-create on load, as this masks pipeline state errors.

### Step 2: Standard Manifest Schema

A newly created manifest must contain these top-level sections:
```json
{
  "run_id": "string",
  "created_at": "ISO8601 timestamp",
  "updated_at": "ISO8601 timestamp",
  "target_url": "string",
  "target_keyword": "string",
  "recipe_id": "string or null",
  "pipeline_status": "running | complete | failed | awaiting_review",
  "agents_completed": [],
  "baseline_scores": {},
  "post_optimization_scores": {},
  "entity_gaps": {},
  "content_diffs": [],
  "internal_link_changes": [],
  "speed_metrics": {},
  "cannibalization_findings": {},
  "local_seo_findings": {},
  "rescan_results": [],
  "tuning_pass_count": 0,
  "human_review_flags": [],
  "report_paths": {}
}
```

### Step 3: Operation Handling

**create**: Initialize a new manifest with the standard schema, populate `run_id`, `created_at`, `target_url`, `target_keyword`, and `recipe_id` from the payload. Write to disk. Return the full manifest.

**load**: Read the manifest file from disk. Parse JSON. Validate that required top-level keys exist. Return the full manifest object.

**update**: Merge the payload object into the specified `section_key` of the manifest. Update `updated_at` timestamp. Write to disk. Return success.

**append_diff**: Push a new diff object onto the `content_diffs` array. Each diff must include `agent_name`, `timestamp`, `diff_type`, `original`, `modified`, and `rationale`. Update `updated_at`. Write to disk.

**append_agent_result**: Push a result summary onto the `agents_completed` array. Each result must include `agent_name`, `completed_at`, `status` (success/failed/partial), and a `summary` string. Update `updated_at`. Write to disk.

**get_section**: Return only the specified `section_key` from the manifest without loading the full object into context.

**save**: Write the current in-memory manifest to disk and return the manifest path. Use this after batch updates to ensure persistence.

### Step 4: Concurrency Safety

Before every write operation, check the manifest file's `updated_at` timestamp against the in-memory value. If the file on disk has a newer timestamp (another process updated it since this agent loaded it), re-load the file, merge the in-memory changes, and then write — never overwrite newer data with older data.

### Step 5: Validation

Before every save operation, validate that required fields are present and that arrays are well-formed. If validation fails, write to a `.draft` file and alert the calling agent rather than writing a corrupted manifest.

## Output Format

```json
{
  "success": true,
  "manifest_path": "manifests/run_20250523_abc123.json",
  "manifest": { "...full manifest object..." }
}
```
