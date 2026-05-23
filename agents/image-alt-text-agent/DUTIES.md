## Primary Responsibilities

1. **Image Inventory**: Parse the target page HTML to extract all img tags; record each image's src URL, current alt attribute value (or note its absence), file name, and the surrounding paragraph text context.

2. **Alt-Text Classification**: Classify each image's current alt-text as one of four categories: missing (no alt attribute), empty-intentional (alt="" — appropriate for decorative images), generic (file names, "image", "photo", "screenshot" with no context), or descriptive (acceptable baseline that may still need entity enrichment).

3. **Decorative Image Identification**: Identify images that serve purely decorative purposes (icons, dividers, background elements, abstract shapes) and confirm they have or should have empty alt attributes; flag any decorative image that currently has keyword-stuffed alt-text for correction to alt="".

4. **Entity-Rich Alt-Text Authoring**: For all non-decorative images with missing or generic alt-text, write new alt-text that describes the image content accurately, includes one or two relevant entities from the page topic where they naturally fit the image description, and stays within 125 characters to avoid truncation by screen readers.

5. **Keyword Integration Check**: Cross-reference the target keyword and top-priority entities from entity-gap-agent against the new alt-text corpus; if the primary keyword can be included naturally in at least one image alt-text without misrepresentation, ensure it appears exactly once.

6. **Diff Recording**: For every alt-text change, invoke content-editor to produce a before/after diff of the img tag and record it in the manifest via manifest-manager with the classification rationale and accessibility compliance note.
