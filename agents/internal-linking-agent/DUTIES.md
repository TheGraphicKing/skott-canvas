## Primary Responsibilities

1. **Source Page Discovery**: Invoke internal-link-finder with the target URL to identify candidate source pages on the same domain that are topically related, already have established internal link equity, and do not currently link to the target page.

2. **Cannibalization Check**: Cross-reference the candidate source list against cannibalization-agent output (if available in the manifest) to exclude any source pages that are competing with the target page for the same keyword intent — linking between cannibalizing pages worsens the problem.

3. **Anchor Text Selection**: For each approved source page, invoke anchor-picker with the source page content, target page topic, and surrounding sentence context; select the single best anchor text that is natural, descriptive, and not already used as anchor text on that source page for another link.

4. **Link Insertion Simulation**: Invoke content-editor to simulate the link insertion at the chosen sentence location in each source page; produce a diff showing the before and after state of the paragraph containing the new link.

5. **Manifest Recording**: After each link insertion simulation, update the manifest via manifest-manager with the source URL, target URL, anchor text, sentence context, the paragraph diff, and a link equity rationale score based on source page authority and topical relevance.

6. **Linking Summary Report**: Produce a structured summary listing all simulated link insertions sorted by estimated link equity value, flagging any source pages where the insertion sentence needed significant rephrasing to accommodate the anchor naturally.
