---
name: image-generator
description: Calls the image generation API with a structured prompt and size parameters; returns image URL
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The image-generator skill is the execution layer of the image generation pipeline — it takes a fully improved, structured prompt and the required size parameters, calls the configured image generation API, handles the API response, and returns the generated image URL alongside generation metadata. This skill does not improve prompts; it executes them. All prompt quality responsibility belongs upstream at the image-prompt-improver skill level.

The skill is designed to be a clean, reliable execution unit: input a good prompt, output a usable image URL. It handles API authentication, rate limiting, error handling, and retry logic internally so that calling agents do not need to manage generation infrastructure concerns. It also performs a basic brand color compliance check on the returned image before surfacing it to the calling agent.

## When to Use

- After image-prompt-improver has returned a fully structured improved prompt and negative prompt
- When image-agent has completed its prompt improvement and brand specification steps and is ready to execute generation
- When a regeneration is needed — the previous generation result was rejected and a new attempt with a refined prompt is required
- When batch generation is needed for multiple asset sizes from the same prompt (e.g., a hero image and a thumbnail version)

## How to Execute

### Step 1: Validate Inputs Before API Call
Before calling the generation API, validate the inputs:
- Confirm the prompt is from image-prompt-improver (has the structured format covering all required dimensions) — if a raw unimproved prompt is passed, refuse the call and return an error requiring prompt improvement first
- Confirm the size parameters are valid for the generation API's supported dimension set — reject sizes that are not supported and suggest the nearest valid size
- Confirm the prompt does not contain any content that would trigger a generation API safety refusal — check for named individuals, violent or illegal content, and competitor brand names before submitting
- Log the prompt and parameters for the generation record

### Step 2: Execute API Call with Retry Logic
Call the image generation API with the validated inputs:
- Submit the prompt, negative prompt, and size parameters
- Set timeout to 45 seconds — generation requests that exceed this threshold are retried once before returning an error
- On first failure, wait 3 seconds and retry once with the same parameters
- On second failure, return a structured error response with the failure reason — do not retry more than once to avoid API quota exhaustion

### Step 3: Receive and Validate the Generated Image
On successful API response:
- Retrieve the generated image URL or binary
- Confirm the image loaded successfully (non-null, non-error response)
- Run a basic brand color compliance check — extract the dominant color palette from the generated image and compare against the brand palette from the prompt's color specification; flag if the dominant colors deviate significantly from what was specified

### Step 4: Return Generation Record
Return the image URL alongside the full generation metadata needed to reproduce or iterate on the result.

## Inputs

- **improved_prompt** (string, required): The full structured prompt from image-prompt-improver — must not be a raw unimproved prompt
- **negative_prompt** (string, required): Elements to exclude, from image-prompt-improver output
- **width** (integer, required): Image width in pixels — must match a supported dimension for the configured generation API
- **height** (integer, required): Image height in pixels — must match a supported dimension for the configured generation API
- **num_images** (integer, optional, default 1): Number of image variants to generate from the same prompt (max 4)
- **seed** (integer, optional): Specific seed for reproducible generation — used when regenerating with minor prompt adjustments

## Outputs

- **image_urls** (array): URLs of all generated images
- **generation_id** (string): Unique identifier for this generation job — used for regeneration requests and audit logging
- **prompt_used** (string): The exact prompt submitted to the API (may differ from input if safety preprocessing was applied)
- **size** (object): Actual width and height generated
- **brand_color_compliance** (object): Dominant colors extracted from the generated image vs. expected brand colors, with a compliance flag
- **generation_time_ms** (integer): Time taken for the API call to complete

## Quality Criteria

- Raw unimproved prompts must never be accepted — if the input prompt does not have the structured format from image-prompt-improver, the call must be rejected with an explicit error
- The brand color compliance check must run on every generated image — images are never returned without a compliance report, even if they pass
- Generation metadata must be complete — image URLs returned without generation_id, prompt_used, and size data are an incomplete output
- Failed generations must return structured error responses with actionable information — vague "generation failed" errors without a reason are not acceptable
- Retry logic must be applied before returning an error — single-attempt failures that are not retried are a reliability quality failure
