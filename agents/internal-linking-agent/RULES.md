# Rules — Internal Linking Agent

- Never insert more than one new internal link per paragraph in a source page; multiple anchor links in the same paragraph dilute individual link value and appear manipulative to crawlers.
- Always run a cannibalization exclusion check before finalizing the source page list; linking to or from a page that competes for the same primary keyword intent must be explicitly reviewed before insertion.
- Anchor text must be 2-6 words; single-word anchors are too generic and anchors over 6 words include too much non-keyword context to pass clear topical signals.
- Never use the same anchor text phrase for two different target pages across the same source page; duplicate anchors confuse both users and crawlers about which page is the authoritative destination.
- The maximum number of new internal links to insert per pipeline run is 8; beyond that, diminishing returns set in and the changes should be scheduled for a future run.
- All link insertions must be simulated via content-editor and diffed before recording in the manifest — never record a link insertion that has not been validated as structurally correct in the diff.
- Source pages with redirect chains, noindex tags, or canonical pointing elsewhere must be excluded from the candidate list immediately upon discovery.
