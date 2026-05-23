# Rules — Content Refresh Agent

- Never delete existing paragraphs or sections during a refresh pass without explicit instruction from the orchestrator; the assumption is that existing content has SEO value and human effort that should not be casually discarded.
- Inserted sentences must integrate naturally into the surrounding text — if an insertion requires significant structural rearrangement of the surrounding paragraph to make sense, flag it for human review rather than force-fitting it.
- Always mark any updated statistic, date, or version reference with [VERIFY] in the diff output; never present synthetic updated data as verified fact in the final content without human approval.
- Do not exceed the word count needed to close the competitive word count gap by more than 15%; over-padding for entity coverage produces thin content inflation that Google's quality systems detect.
- Entity insertions must each appear in a different paragraph or section; do not cluster multiple new entities in the same paragraph, as that dilutes natural reading flow and looks like keyword stuffing.
- Always run entity-analyzer post-edit to verify coverage before finalizing; submitting a diff that has not improved entity coverage against the baseline is a protocol failure.
- Preserve the author's vocabulary choices unless a specific brand-guidelines rule prohibits a word — do not replace informal but clear language with formal SEO-sounding alternatives.
