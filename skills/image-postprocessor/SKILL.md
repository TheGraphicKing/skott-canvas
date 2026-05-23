---
name: image-postprocessor
description: Post-processes generated images: background removal, text removal, quality upscaling, inpainting
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The image-postprocessor skill applies targeted transformations to generated or imported images after the primary generation or selection step. It handles four core post-processing operations: background removal (isolating the subject on a transparent or solid background), text removal (cleaning embedded watermarks or unwanted text from licensed images), quality upscaling (increasing resolution for large-format display without visible quality degradation), and inpainting (replacing or repairing a specified region of an image with generated content that matches the surrounding context).

Each operation is designed to produce a result indistinguishable from a natively correct image — the goal is not to visibly modify an image but to silently fix or prepare it. Post-processing is not a workaround for generation failures; it is the final refinement layer in a well-planned image pipeline.

## When to Use

- When a generated or selected image will be used on a white or solid background and the generated background needs to be removed (product images, person cutouts, icon illustrations)
- When a licensed stock image contains a watermark or embedded text that must be removed before the image can be used in brand content
- When a generated or selected image will be displayed at a larger size than the generation resolution supports — upscale before use, not after
- When a specific region of an image is incorrect (e.g., a distorted hand, an off-brand color zone, a background element that conflicts with the intended scene) and targeted inpainting is more efficient than full regeneration
- When image-agent has completed generation and the use context (determined in Step 1 of image-agent) calls for a post-processing step that was planned from the start

## How to Execute

### Step 1: Identify the Required Operations
Determine which post-processing operations are needed based on the use context:
- **Background removal**: needed when the image will appear on a non-matching background in its final placement; confirm whether the replacement background is transparent, white, or a specific brand color
- **Text removal**: needed for licensed stock images with watermarks or for generated images that contain unintended text artifacts; identify the specific text regions to remove
- **Upscaling**: needed when the source image resolution is below the display resolution requirement; determine the target dimensions and the appropriate upscaling factor
- **Inpainting**: needed when a specific bounded region of the image needs to be replaced; define the region mask and the target content description for the inpainted area

### Step 2: Execute Operations in the Correct Sequence
When multiple operations are needed, apply them in the correct sequence to avoid compounding artifacts:
- Background removal must come before any operations that depend on the clean subject (compositing, edge refinement)
- Text removal should be applied on the original image before upscaling — text removal on an upscaled image is less accurate
- Upscaling must be the last operation applied — it should act on the fully post-processed image, not on intermediate states
- Inpainting can be applied at any point in the sequence depending on the region being repainted; if the region overlaps with a text removal or background zone, coordinate the operation order

### Step 3: Quality Check Each Operation
After each operation completes, validate the result:
- **Background removal**: check for halo artifacts at subject edges and refine the mask if edge quality is below standard; confirm no parts of the subject were removed
- **Text removal**: confirm no visible artifacts remain in the text zone; verify the background reconstruction behind the removed text matches the surrounding area naturally
- **Upscaling**: check for blocky artifacts or over-sharpening at 100% zoom; confirm the output file size and dimensions match the target specification
- **Inpainting**: verify the inpainted region blends seamlessly with the surrounding area in terms of lighting, color, and style

### Step 4: Deliver Processed Image with Operation Log
Return the final post-processed image alongside a log of each operation applied, the parameters used, and the before/after quality assessment.

## Inputs

- **source_image_url** (string, required): URL of the image to be post-processed
- **operations** (array, required): Ordered list of operations to apply — each operation entry specifies: operation type (background_removal / text_removal / upscaling / inpainting), operation-specific parameters, and quality threshold
- **target_dimensions** (object, optional): Required output width and height in pixels — used for upscaling operations
- **background_color** (string, optional): Hex color code or "transparent" for background removal replacement

## Outputs

- **processed_image_url** (string): URL of the fully post-processed image
- **operation_log** (array): Record of each operation applied with parameters, processing time, and quality check result
- **output_dimensions** (object): Actual width and height of the processed image in pixels
- **quality_flags** (array): Any quality issues detected during post-processing that should be reviewed by a human before the image is used in production

## Quality Criteria

- Background removal edges must not show halo artifacts when the image is placed on a contrasting background — a quality check against a white background and a dark background must both pass before delivery
- Text removal zones must not show visible reconstruction artifacts — if the background behind removed text cannot be reconstructed naturally (e.g., highly detailed textures), the operation must flag this and recommend alternative handling
- Upscaling must achieve the target resolution without visible blockiness at normal viewing distance — "normal viewing distance" is defined as the distance from which the image will typically be viewed in its final placement
- Inpainting must be undetectable at normal viewing distance — if the inpainted region has a visible seam, the operation must be retried with a larger mask overlap before delivery
- Operations must be applied in the validated sequence — out-of-sequence operations that produce compounded artifacts are a quality failure
