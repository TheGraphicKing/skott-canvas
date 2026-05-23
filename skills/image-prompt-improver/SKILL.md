---
name: image-prompt-improver
description: Takes rough text or a selection and returns a detailed, structured image generation prompt
version: 1.0.0
confidence: 0.9
usageCount: 0
---

## Overview

The image-prompt-improver skill transforms a rough image description — which may be as sparse as a single phrase or as specific as a paragraph of directional notes — into a comprehensive, structured image generation prompt that covers all dimensions a modern image generation model needs to produce a high-quality, brand-aligned, use-case-appropriate result. The skill bridges the gap between what a marketer or content creator imagines and what a generation model can reliably reproduce.

The improvement is not cosmetic elaboration — it is a systematic filling of the specification dimensions that determine output quality. A rough prompt like "professional team collaboration" produces generic stock-photo-aesthetic results. An improved prompt that specifies composition, lighting quality, subject expression, background treatment, color palette, style reference, and use-context constraints produces results that are distinctive, usable, and brand-consistent.

## When to Use

- As a mandatory pre-step before every image-generator invocation — raw prompts must not be passed to generation without improvement
- When a user submits a rough visual idea through the canvas image generation interface and wants a production-quality result
- When prompt-improver agent is invoked directly by a user who wants to see the improved prompt before triggering generation
- When a previously generated image needs to be regenerated with a refined prompt — improvement identifies what structural change will address the generation issue

## How to Execute

### Step 1: Establish Use Context
Before improving the prompt, determine the use context:
- **Placement**: where will the image appear? (hero section, in-article, social post, email header, carousel slide, thumbnail)
- **Dimensions**: what are the required aspect ratio and approximate display size? (1:1 for Instagram, 16:9 for hero, 4:5 for LinkedIn, etc.)
- **Text overlay**: will text be overlaid on the image? If yes, the composition must include a text-safe zone with low visual complexity
- **Surrounding content**: what is the headline or section content adjacent to this image? The image must complement, not compete with or duplicate, the surrounding text

### Step 2: Load Brand Visual Specification
Retrieve the visual style requirements from brand-guidelines:
- Primary and secondary brand colors — these should inform the dominant color palette in the prompt
- Brand aesthetic keywords (e.g., "clean and minimal," "bold and energetic," "warm and human," "precise and technical") — these translate into style and mood descriptors
- Subjects or scenes that are approved for brand imagery vs. those that are off-limits
- Any photography or illustration style preferences (e.g., "photorealistic," "flat illustration," "isometric diagram," "cinematic photography")

### Step 3: Construct the Structured Prompt
Build the improved prompt across all required specification dimensions:
- **Subject and action**: who or what is in the image and what are they doing — be specific about role, expression, and body language
- **Composition and framing**: camera angle, shot type (wide, medium, close), foreground/background relationship, rule-of-thirds placement
- **Lighting**: quality (soft/harsh), direction (front-lit, side-lit, backlit), source (natural window light, studio, ambient), mood (warm, cool, dramatic, flat)
- **Color palette**: dominant colors and accent colors with reference to brand palette; overall warmth or coolness of the image
- **Style and medium**: photorealistic, illustrated, 3D render, abstract, isometric — reference a specific aesthetic style if applicable (e.g., "editorial photography," "Bauhaus-inspired illustration")
- **Background treatment**: detailed or blurred, solid color, gradient, environmental, architectural
- **Mood and emotional register**: what should the viewer feel in the first 200ms? (confident, calm, energized, curious, reassured)
- **Negative prompts**: elements to actively exclude (text in image, stock photo aesthetic, generic poses, low-lighting, distorted hands)

### Step 4: Validate and Return
Review the completed prompt for internal consistency — lighting must match mood, color palette must match style reference, composition must match use context. Return the improved prompt plus a brief explanation of the key structural decisions.

## Inputs

- **rough_prompt** (string, required): The original rough description or idea
- **use_context** (string, required): Where the image will appear and at what dimensions
- **brand_visual_spec** (object, required): Brand visual requirements from brand-guidelines
- **surrounding_content** (string, optional): The adjacent headline or section content that the image should complement

## Outputs

- **improved_prompt** (string): The full, structured, generation-ready prompt
- **negative_prompt** (string): Elements to exclude, formatted for generation models that accept negative prompts
- **dimensions** (object): Recommended width and height in pixels for the use context
- **prompt_explanation** (string): Brief explanation of the 3-5 key structural decisions in the prompt and why they were made

## Quality Criteria

- Every improved prompt must cover all eight specification dimensions — subject, composition, lighting, color, style, background, mood, and negative space/exclusions — prompts missing more than two dimensions are not accepted
- The improved prompt must incorporate brand color palette information — generic palette descriptions ("vibrant colors," "natural tones") are not sufficient if the brand has specific hex-referenced colors
- Text-safe zones must be specified in the composition description for any use context where text will be overlaid — this is a non-negotiable requirement for hero images, email headers, and social post visuals
- The prompt must not describe real named individuals — all human subject descriptions must use role, demographic, and expression descriptors only
- The prompt explanation must be included with every output — improved prompts without explanations deprive the requester of the learning value
