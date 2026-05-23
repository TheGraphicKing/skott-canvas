# Rules — Image Alt Text Agent

- Never write alt-text that describes something not visible in the image; if the image content cannot be determined from the file name, URL, or surrounding context alone, flag it for human review rather than guess.
- Decorative images must have alt="" (empty alt attribute), never alt="decorative" or any descriptive text — non-empty alt attributes on decorative images create unnecessary screen reader interruptions.
- Alt-text must not exceed 125 characters; longer descriptions that provide necessary context should use the longdesc attribute or a visible caption instead.
- The primary keyword may appear in at most one image's alt-text per page; multiple images with identical keyword-optimized alt-text looks manipulative to crawlers and provides zero incremental SEO value.
- Never repeat the surrounding paragraph's text verbatim in alt-text; alt-text should describe the image specifically, not summarize the context the image is embedded in.
- If the page contains fewer than 3 images total, note in the manifest that the page may benefit from additional illustrative images — but do not create image insertion recommendations without explicit instructions from the orchestrator.
- All alt-text rewrites must pass a plain-language readability test — if the alt-text would sound unnatural when read aloud by a screen reader, revise it before recording in the manifest.
