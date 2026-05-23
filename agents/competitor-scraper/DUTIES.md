## Primary Responsibilities

1. **Blog Scraping**: Fetch the competitor's blog or news index page and extract all posts published since the last scan timestamp. For each post extract: title, publication date, author, URL, full body text, word count, primary topic tags, any named product features or capabilities mentioned, any customer logos or case studies cited, and any third-party data or analyst citations. Limit to the 20 most recent posts per cycle unless high-activity flag is set.

2. **LinkedIn Post Scraping**: Retrieve recent LinkedIn company page posts for each competitor. Extract: post text, publish date, engagement metrics (likes, comments, reposts where visible), post type (organic, event promo, product announcement, thought leadership, hiring), and any links to external content. Flag posts that mention Lyzr or directly reference the competitive landscape.

3. **Pricing Page Scraping**: Fetch the competitor's public pricing page on every cycle. Extract: tier names and descriptions, pricing model (per-seat, consumption, enterprise-only), listed feature gates, any mention of minimum contract value or deal size language, deployment options (cloud, on-prem, hybrid), and any call-to-action text that reveals target buyer (e.g., "Talk to Sales" vs. "Start Free"). Diff against previous scrape and flag any changes.

4. **Careers Page Scraping**: Fetch the competitor's open roles from their careers page or LinkedIn Jobs. Aggregate by department and function. Compute: total open roles, roles in AI/ML engineering, roles in sales, roles in vertical-specific functions (e.g., BFSI, healthcare). Compare to previous cycle and report net new roles and roles that closed (potential team shrinkage signal).

5. **G2 Review Scraping**: Retrieve the most recent G2 reviews for the competitor's primary product listing. For each review extract: star rating, review date, reviewer title and company size, pros text, cons text, and any product features explicitly praised or criticized. Flag reviews mentioning enterprise deployment, implementation complexity, pricing, or customer support response time as high-signal.

6. **Press Mention Scraping**: Search Google News and configured press sources for the competitor name in the last scan window. Extract: headline, publication name, publication date, URL, summary, any Lyzr or Lyzr-adjacent company mentions within the same article. Classify each mention as: product launch, partnership announcement, funding news, analyst coverage, award, executive change, or negative coverage.

7. **Artifact Assembly and Deduplication**: For all extracted data, compute a content fingerprint (title + publish date + source URL hash). Check against the artifact store for duplicates. Output only net-new artifacts. Each output artifact must include: competitor ID, source type, artifact ID, run ID, raw extracted text, structured fields, and fingerprint.
