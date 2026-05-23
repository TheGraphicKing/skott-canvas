export interface PipelineStep {
  id: string;
  agentName: string;
  title: string;
  what: string;
  why: string;
  skills: string[];
  humanTimeMin: number;
  conditional?: string;
  parallel?: boolean;
}

export interface AssetPipeline {
  assetTypeId: string;
  pipelineName: string;
  steps: PipelineStep[];
}

const BLOG_PIPELINE: AssetPipeline = {
  assetTypeId: "blog",
  pipelineName: "Blog Generation Pipeline",
  steps: [
    {
      id: "brief-analyzer",
      agentName: "Brief Analyzer",
      title: "Step 1 — Brief Analyzer",
      what: "Parses the user's Key Message and form context into a structured brief: topic, audience, primary CTA, secondary CTAs, target reading time, tone constraints, and format requirements.",
      why: "A structured brief prevents downstream agents from making assumptions about intent. Without this step, the writer agent picks a generic angle that may not match the user's actual goal.",
      skills: ["brief-analyzer", "audience-profiler", "intent-classifier"],
      humanTimeMin: 30,
    },
    {
      id: "kb-retrieval",
      agentName: "KB Retrieval Agent",
      title: "Step 2 — Knowledge Base Retrieval",
      what: "Searches the selected KB documents using semantic search over chunked text. Retrieves the top-K most relevant passages with citations, ranked by cosine similarity to the brief.",
      why: "Grounds every claim in the user's actual product reality. Without this step, the writer agent will hallucinate product features, statistics, and capabilities.",
      skills: ["kb-retriever", "semantic-search", "chunk-ranker"],
      humanTimeMin: 45,
    },
    {
      id: "seo-research",
      agentName: "SEO Keyword Researcher",
      title: "Step 3 — SEO Keyword Research",
      what: "Looks up the primary keyword's search volume, difficulty, related terms, entities, and competitor content coverage from the synthetic SERP data store.",
      why: "Anchors the piece in real search demand so it has a chance to rank. Without this step, the piece optimizes for the writer's instinct rather than actual SERP patterns.",
      skills: ["keyword-research", "entity-extractor", "serp-analyzer"],
      humanTimeMin: 40,
    },
    {
      id: "outline-generator",
      agentName: "Outline Generator",
      title: "Step 4 — Outline Generator",
      what: "Constructs a section-by-section outline using the structured brief, KB chunks, and SEO entities. Plans the argument arc to ensure the piece has a beginning, a turning point, and a clear conclusion.",
      why: "A planned outline produces a coherent argument. Without this step, the writer produces flowing prose with no destination — readers finish without a clear takeaway.",
      skills: ["outline-generator", "argument-structurer", "entity-planner"],
      humanTimeMin: 35,
    },
    {
      id: "section-writer",
      agentName: "Section Writer",
      title: "Step 5 — Section Writer (all sections)",
      what: "Writes each section in sequence, with awareness of preceding sections and the overall arc. Each section is streamed live into the document as it's drafted.",
      why: "Section-at-a-time writing produces tighter, more coherent prose than one-shot full-document generation, and allows the user to intervene if a section goes wrong.",
      skills: ["content-generation", "section-writer", "continuity-checker"],
      humanTimeMin: 180,
    },
    {
      id: "brand-voice-aligner",
      agentName: "Brand Voice Aligner",
      title: "Step 6 — Brand Voice Aligner",
      what: "Reads the full draft and rewrites sentences to match the chosen brand voice specification. Removes AI-generated clichés, over-hedged phrasing, and generic filler.",
      why: "AI-generated content has a recognizable 'AI voice' that experienced buyers can detect. The voice aligner corrects this — without it, the piece reads as generic and untrustworthy.",
      skills: ["brand-voice-checker", "tone-rewriter", "cliche-detector"],
      humanTimeMin: 30,
    },
    {
      id: "seo-optimizer",
      agentName: "SEO Optimizer",
      title: "Step 7 — SEO Optimizer",
      what: "Inserts missing important entities and related terms naturally throughout the draft. Adds internal links to other relevant workspace content. Optimizes headings for search intent.",
      why: "Closes the entity gap vs. competitors so the piece achieves at least parity for ranking. Without this step, the piece has the right content but will rank below competitors who've covered the same entity space.",
      skills: ["seo-writing", "entity-inserter", "internal-linker"],
      humanTimeMin: 25,
    },
    {
      id: "image-generation",
      agentName: "Image Generator",
      title: "Step 8 — Image Generation",
      what: "Generates hero image and any mid-article images based on document content and brand settings. Applies brand colors, selected style, and ensures dimensions match the asset type.",
      why: "Visual content increases share rate and engagement significantly. Without it, the piece is text-only and underperforms in social distribution.",
      skills: ["image-generator", "brand-palette-enforcer", "image-post-processor"],
      humanTimeMin: 45,
      conditional: "image-generation-enabled",
    },
    {
      id: "compliance-checker",
      agentName: "Compliance Checker",
      title: "Step 9 — Compliance Checker",
      what: "Scans the full draft for unverified claims, PII risks, off-brand statements, and regulatory red flags relevant to BFSI and Healthcare verticals. Flags items for human review.",
      why: "Surfaces issues before publication. Without this step, legal review becomes a second round-trip that slows publication and frustrates the author.",
      skills: ["brand-qc", "pii-scanner", "regulatory-flag-checker"],
      humanTimeMin: 60,
    },
    {
      id: "final-quality-pass",
      agentName: "Quality Pass Agent",
      title: "Step 10 — Final Quality Pass",
      what: "Reads the full document end-to-end and checks for: section transitions, redundancy, broken arguments, missing CTAs, and image placement quality. Smooths any seams between sections.",
      why: "A final pass catches the seams between sections that section-at-a-time writing can produce. Without this, the piece reads like six stapled essays rather than one coherent article.",
      skills: ["quality-checker", "transition-smoother", "cta-validator"],
      humanTimeMin: 20,
    },
  ],
};

const LANDING_PAGE_PIPELINE: AssetPipeline = {
  assetTypeId: "landing-page",
  pipelineName: "Landing Page Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Parses conversion goal, primary CTA, audience, value prop, and section structure from the user's brief.", why: "A landing page without a clear conversion goal produces an informational page — which doesn't convert. The brief locks in the CTA hierarchy before writing begins.", skills: ["brief-analyzer", "conversion-intent-classifier"], humanTimeMin: 20 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 2 — Knowledge Base Retrieval", what: "Retrieves product claims, customer proof points, and differentiators from selected KB docs.", why: "Landing page claims must be verifiable and consistent with your product reality. KB retrieval prevents fabrication of statistics.", skills: ["kb-retriever", "claim-extractor"], humanTimeMin: 30 },
    { id: "section-planner", agentName: "Section Planner", title: "Step 3 — Section Planner", what: "Designs the section structure: hero, problem, solution, features, social proof, CTA — with a word budget per section.", why: "Planned sections prevent a bloated hero and a thin proof section, which is the most common landing page failure mode.", skills: ["section-planner", "conversion-optimizer"], humanTimeMin: 25 },
    { id: "hero-writer", agentName: "Hero Writer", title: "Step 4 — Hero Section Writer", what: "Writes the headline, subheadline, and hero CTA copy.", why: "The hero determines whether the user reads further. 80% of visitors never scroll past it.", skills: ["content-generation", "headline-optimizer"], humanTimeMin: 20, parallel: true },
    { id: "problem-writer", agentName: "Problem Writer", title: "Step 5 — Problem Section Writer", what: "Writes the problem statement, amplifying the pain the user already has.", why: "Problem amplification increases urgency. Without it, visitors feel no pressure to read the solution.", skills: ["content-generation", "pain-amplifier"], humanTimeMin: 15, parallel: true },
    { id: "solution-writer", agentName: "Solution Writer", title: "Step 6 — Solution Section Writer", what: "Writes the solution positioning, features list, and how-it-works section.", why: "The solution must speak to the problem just introduced. Misaligned solutions are the second most common landing page failure.", skills: ["content-generation", "feature-writer"], humanTimeMin: 20, parallel: true },
    { id: "proof-writer", agentName: "Proof Writer", title: "Step 7 — Social Proof Section Writer", what: "Writes testimonials, case study excerpts, and logos section using KB-retrieved proof points.", why: "Social proof is the highest-converting section type. It converts skeptics — who are the only visitors worth converting.", skills: ["content-generation", "proof-point-extractor"], humanTimeMin: 20, parallel: true },
    { id: "cta-writer", agentName: "CTA Writer", title: "Step 8 — CTA Section Writer", what: "Writes the closing CTA section with primary and secondary conversion paths.", why: "A weak close wastes the persuasion built in previous sections. The CTA section needs to be the most confident writing on the page.", skills: ["content-generation", "cta-optimizer"], humanTimeMin: 15, parallel: true },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 9 — Brand Voice Aligner", what: "Rewrites the full page to match the brand voice specification, removing AI voice and marketing clichés.", why: "Landing pages with generic AI voice feel untrustworthy. Voice alignment makes the page feel authored, not generated.", skills: ["brand-voice-checker", "tone-rewriter"], humanTimeMin: 25 },
    { id: "image-generation", agentName: "Image Generator", title: "Step 10 — Hero Image Generation", what: "Generates the hero section image and any section illustrations based on the landing page content.", why: "The hero image is the first visual impression. A relevant, brand-aligned image doubles time-on-page.", skills: ["image-generator", "brand-palette-enforcer"], humanTimeMin: 40, conditional: "image-generation-enabled" },
    { id: "conversion-optimizer", agentName: "Conversion Optimizer", title: "Step 11 — Conversion Optimizer", what: "Audits the full page for conversion best practices: CTA prominence, form field count, trust signals, social proof placement.", why: "Conversion optimization is a discipline separate from copywriting. This step applies the checklist that copywriters often forget under deadline.", skills: ["conversion-optimizer", "cta-validator", "trust-signal-checker"], humanTimeMin: 20 },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 12 — Compliance Checker", what: "Scans for unverified claims, missing disclosures, and regulatory red flags.", why: "Landing pages make explicit product claims. Without this check, a single unverifiable claim can block legal sign-off.", skills: ["brand-qc", "claim-verifier"], humanTimeMin: 30 },
  ],
};

const LINKEDIN_SINGLE_POST_PIPELINE: AssetPipeline = {
  assetTypeId: "linkedin-single-post",
  pipelineName: "LinkedIn Post Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Classifies the post type (contrarian take, story, list, announcement) and extracts the core message and CTA.", why: "LinkedIn's algorithm rewards completion rate — which depends on the post type matching the audience's reading mode.", skills: ["brief-analyzer", "post-type-classifier"], humanTimeMin: 10 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 2 — Knowledge Base Retrieval", what: "Retrieves 2-3 specific data points, case study facts, or product claims to ground the post.", why: "Vague LinkedIn posts get ignored. Specific, verifiable claims generate comments and saves.", skills: ["kb-retriever", "fact-extractor"], humanTimeMin: 15 },
    { id: "post-writer", agentName: "Post Writer", title: "Step 3 — Post Writer", what: "Drafts the full LinkedIn post with hook, body, and CTA — optimized for LinkedIn's line-break reading format.", why: "LinkedIn posts require a specific rhythm: hook that stops the scroll, body that builds, CTA that earns the click.", skills: ["content-generation", "linkedin-format-optimizer"], humanTimeMin: 20 },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 4 — Brand Voice Aligner", what: "Rewrites to match brand voice, removes AI clichés, tightens the hook.", why: "The hook is the most important sentence. If it sounds AI-generated, the user scrolls past.", skills: ["brand-voice-checker", "hook-optimizer"], humanTimeMin: 15 },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 5 — Compliance Checker", what: "Scans for unverified claims, competitor mentions that need legal review, and off-brand statements.", why: "A single unverified stat on LinkedIn can go viral for the wrong reason.", skills: ["brand-qc", "claim-verifier"], humanTimeMin: 10 },
  ],
};

const LINKEDIN_CAROUSEL_PIPELINE: AssetPipeline = {
  assetTypeId: "linkedin-carousel",
  pipelineName: "LinkedIn Carousel Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Determines the carousel structure: hook slide, content slides, CTA slide. Defines the slide count and the progression arc.", why: "Carousel performance is determined by swipe rate on slide 1. The arc must reward swiping with a new payoff every slide.", skills: ["brief-analyzer", "carousel-structure-planner"], humanTimeMin: 15 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 2 — Knowledge Base Retrieval", what: "Retrieves facts, stats, and proof points for the carousel content slides.", why: "Each carousel slide needs one specific, surprising fact. Generic content doesn't earn swipes.", skills: ["kb-retriever", "fact-extractor"], humanTimeMin: 20 },
    { id: "slide-planner", agentName: "Slide Planner", title: "Step 3 — Slide Planner", what: "Maps each slide: headline, body text, and visual description — ensuring each slide delivers a discrete payoff.", why: "A slide planner prevents the common failure of slides 3-5 feeling like repetition of slides 1-2.", skills: ["slide-planner", "payoff-planner"], humanTimeMin: 20 },
    { id: "slide-writer", agentName: "Slide Writer", title: "Step 4 — Slide Writers (all slides, parallel)", what: "Writes the headline and body text for all slides in parallel, with character count constraints for each platform.", why: "Parallel writing speeds up production while the slide planner's structure ensures coherence.", skills: ["content-generation", "carousel-slide-writer"], humanTimeMin: 30, parallel: true },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 5 — Brand Voice Aligner", what: "Rewrites slide copy to match brand voice, ensures consistent tone across all slides.", why: "Tone inconsistency between slides breaks the reading flow and signals AI generation to experienced readers.", skills: ["brand-voice-checker", "tone-rewriter"], humanTimeMin: 20 },
    { id: "visual-coherence", agentName: "Visual Coherence Checker", title: "Step 6 — Visual Coherence Checker", what: "Reviews the visual description of each slide to ensure consistent style, color, and layout across the carousel.", why: "Visual coherence across slides is the difference between a professional-looking carousel and an amateur one.", skills: ["visual-coherence-checker", "brand-palette-enforcer"], humanTimeMin: 15 },
    { id: "image-generation", agentName: "Image Generator", title: "Step 7 — Carousel Image Generation", what: "Generates slide visuals for each content slide based on the visual description and brand settings.", why: "Image carousels get 3× more engagement than text carousels on LinkedIn. Relevant, brand-aligned slide graphics are the differentiator.", skills: ["image-generator", "carousel-slide-renderer"], humanTimeMin: 60, conditional: "image-generation-enabled" },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 8 — Compliance Checker", what: "Scans all slide copy for unverified claims, competitor mentions, and off-brand statements.", why: "A carousel that goes viral with a bad stat causes more damage than a post — it's saved and re-shared.", skills: ["brand-qc", "claim-verifier"], humanTimeMin: 15 },
  ],
};

const X_THREAD_PIPELINE: AssetPipeline = {
  assetTypeId: "x-thread",
  pipelineName: "X/Twitter Thread Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Classifies the thread type and determines the optimal tweet count, progression arc, and hook strategy.", why: "Thread length is one of the strongest predictors of completion rate. The brief analysis calibrates this to the audience and topic.", skills: ["brief-analyzer", "thread-structure-planner"], humanTimeMin: 10 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 2 — Knowledge Base Retrieval", what: "Retrieves 3-5 specific facts, statistics, or examples that will anchor the thread's content tweets.", why: "Threads with specific, sourced facts consistently outperform opinion threads in saves and reposts.", skills: ["kb-retriever", "fact-extractor"], humanTimeMin: 15 },
    { id: "thread-writer", agentName: "Thread Writer", title: "Step 3 — Thread Writer", what: "Writes all tweets in the thread, with the hook tweet optimized for stops-the-scroll, content tweets with discrete value, and a closing tweet with CTA.", why: "Each tweet must earn the next click — without momentum across tweets, the thread loses readers between tweets 2 and 3.", skills: ["content-generation", "x-thread-writer"], humanTimeMin: 25 },
    { id: "momentum-optimizer", agentName: "Momentum Optimizer", title: "Step 4 — Momentum Optimizer", what: "Reads the full thread and rewrites transitions between tweets to maximize the pull toward the next tweet. Tightens hooks within each tweet.", why: "Thread momentum is the number-one predictor of completion rate. This step prevents readers from stopping mid-thread.", skills: ["momentum-optimizer", "hook-optimizer", "continuation-enforcer"], humanTimeMin: 20 },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 5 — Brand Voice Aligner", what: "Rewrites tweets to match brand voice, removes AI tone, tightens language to Twitter's expected register.", why: "Twitter/X is the highest-context platform — the AI voice is most detectable here. Voice alignment is critical.", skills: ["brand-voice-checker", "tone-rewriter"], humanTimeMin: 10 },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 6 — Compliance Checker", what: "Scans for unverified claims, competitor mentions that need legal review, and off-brand statements within the 280-char constraints.", why: "Viral tweets with bad facts are impossible to walk back. Pre-publication compliance catches issues when editing is still easy.", skills: ["brand-qc", "claim-verifier"], humanTimeMin: 10 },
  ],
};

const EMAIL_SEQUENCE_PIPELINE: AssetPipeline = {
  assetTypeId: "email",
  pipelineName: "Email Sequence Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Determines the sequence type (nurture, cold outbound, re-engagement, event), email count, cadence, and the conversion goal of the final email.", why: "Email sequence architecture determines whether recipients stay through email 5 or unsubscribe at email 2.", skills: ["brief-analyzer", "sequence-type-classifier"], humanTimeMin: 15 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 2 — Knowledge Base Retrieval", what: "Retrieves proof points, case study data, and product claims relevant to the sequence's audience and goal.", why: "Sequences with specific, verifiable claims outperform generic sequences in open rates and click rates.", skills: ["kb-retriever", "proof-point-extractor"], humanTimeMin: 20 },
    { id: "sequence-planner", agentName: "Sequence Planner", title: "Step 3 — Sequence Planner", what: "Designs the full sequence: email count, send days, the angle of each email, subject line strategy, and the escalating CTA hierarchy.", why: "Each email in the sequence must earn the next open. Without a deliberate arc, sequences feel repetitive — and recipients unsubscribe.", skills: ["sequence-planner", "cadence-optimizer"], humanTimeMin: 30 },
    { id: "email-writer-1", agentName: "Email Writer", title: "Step 4 — Email 1 Writer (hook)", what: "Writes the first email with a high-open subject line, hook opener, single focused message, and soft CTA.", why: "Email 1 sets the relationship tone. If it feels like marketing, the sequence is over before it starts.", skills: ["content-generation", "email-writer", "subject-line-optimizer"], humanTimeMin: 20 },
    { id: "email-writer-2", agentName: "Email Writer", title: "Step 5 — Email 2 Writer (value)", what: "Writes the second email building on email 1's promise, delivering a specific piece of value (case study, insight, tool).", why: "Email 2 is the validation email — if it delivers on email 1's promise, the reader stays for the sequence.", skills: ["content-generation", "email-writer", "continuity-checker"], humanTimeMin: 20 },
    { id: "email-writer-remaining", agentName: "Email Writer", title: "Step 6 — Remaining Emails Writer", what: "Writes emails 3-N with increasing specificity and urgency toward the conversion goal.", why: "Later emails should narrow the ask and increase urgency. Without deliberate escalation, sequences plateau.", skills: ["content-generation", "email-writer", "urgency-optimizer"], humanTimeMin: 40 },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 7 — Brand Voice Aligner", what: "Rewrites the full sequence to match brand voice and ensure consistent tone across all emails.", why: "Voice consistency across a sequence is what makes it feel authored rather than automated.", skills: ["brand-voice-checker", "tone-rewriter"], humanTimeMin: 25 },
    { id: "deliverability-optimizer", agentName: "Deliverability Optimizer", title: "Step 8 — Deliverability Optimizer", what: "Checks for spam trigger words, subject line length, text-to-link ratio, and other deliverability factors.", why: "A perfectly written email that lands in spam has zero impact.", skills: ["deliverability-checker", "spam-word-scanner"], humanTimeMin: 15 },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 9 — Compliance Checker", what: "Scans for unverified claims, required CAN-SPAM/GDPR elements (unsubscribe link, sender address), and off-brand content.", why: "Email sequences have legal requirements. Missing an unsubscribe link is a regulatory violation.", skills: ["brand-qc", "legal-compliance-checker"], humanTimeMin: 20 },
  ],
};

const PLAYBOOK_PIPELINE: AssetPipeline = {
  assetTypeId: "playbook",
  pipelineName: "Playbook Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Determines the playbook type (GTM, sales, ABM, event), audience, scope, and the core process or strategy to document.", why: "A playbook that doesn't match the intended audience's expertise level produces either a manual that insults experts or instructions that confuse beginners.", skills: ["brief-analyzer", "playbook-type-classifier"], humanTimeMin: 25 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 2 — Knowledge Base Retrieval", what: "Retrieves relevant process documentation, metrics benchmarks, and product/service details from KB.", why: "Playbooks grounded in actual product and customer data are more credible and more used.", skills: ["kb-retriever", "process-extractor"], humanTimeMin: 35 },
    { id: "section-structurer", agentName: "Section Structurer", title: "Step 3 — Section Structurer", what: "Designs the playbook's table of contents: executive summary, section headers, subsection depth, and appendices.", why: "Playbook structure determines usability. A poorly structured playbook gets read once and ignored.", skills: ["section-structurer", "toc-generator"], humanTimeMin: 30 },
    { id: "executive-summary", agentName: "Executive Summary Writer", title: "Step 4 — Executive Summary Writer", what: "Writes the executive summary that captures the playbook's purpose, scope, and expected outcomes in one page.", why: "The executive is the only person who reads the executive summary. Getting it right determines whether the playbook gets funded.", skills: ["content-generation", "exec-summary-writer"], humanTimeMin: 20 },
    { id: "section-writers", agentName: "Section Writer", title: "Step 5 — Section Writers (all sections)", what: "Writes all main sections of the playbook with instructional clarity, step-by-step where needed, and concrete examples.", why: "Playbooks must be executable by the intended audience without the author in the room.", skills: ["content-generation", "instructional-writer", "step-writer"], humanTimeMin: 120 },
    { id: "checklist-generator", agentName: "Checklist Generator", title: "Step 6 — Checklist Generator", what: "Converts actionable sections into printable checklists and templates that the practitioner can use directly.", why: "Checklists are the most-used artifact from any playbook. Converting prose to checklists increases adoption by 3×.", skills: ["checklist-generator", "template-creator"], humanTimeMin: 30 },
    { id: "metrics-section", agentName: "Metrics Definer", title: "Step 7 — Metrics & Success Criteria Writer", what: "Defines the KPIs, measurement cadence, and success criteria for each phase of the playbook.", why: "Without explicit success metrics, playbooks are implemented inconsistently and never iterated on.", skills: ["content-generation", "metrics-definer"], humanTimeMin: 25 },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 8 — Brand Voice Aligner", what: "Rewrites the full playbook to match brand voice and ensures technical sections are accessible to the audience.", why: "A playbook written in academic language won't be used by practitioners who prefer direct, actionable instructions.", skills: ["brand-voice-checker", "readability-optimizer"], humanTimeMin: 35 },
    { id: "image-generation", agentName: "Image Generator", title: "Step 9 — Diagram Generation", what: "Generates process flow diagrams, org charts, and timeline visuals described in the playbook sections.", why: "Visual process diagrams are read 3× more often than prose descriptions of the same process.", skills: ["image-generator", "diagram-generator"], humanTimeMin: 45, conditional: "image-generation-enabled" },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 10 — Compliance Checker", what: "Scans for unverified claims, confidential information that shouldn't be in a widely-distributed playbook, and off-brand content.", why: "Playbooks are often distributed broadly. A compliance check prevents internal information from being included in externally-shared versions.", skills: ["brand-qc", "confidentiality-scanner"], humanTimeMin: 30 },
    { id: "final-quality-pass", agentName: "Quality Pass Agent", title: "Step 11 — Final Quality Pass", what: "Reviews the full playbook for structural coherence, missing sections, broken cross-references, and executive summary alignment with section content.", why: "Long-form documents drift between sections. The final quality pass catches misalignments that section-level review misses.", skills: ["quality-checker", "cross-reference-validator"], humanTimeMin: 25 },
  ],
};

const ABM_ONEPAGER_PIPELINE: AssetPipeline = {
  assetTypeId: "abm-one-pager",
  pipelineName: "ABM One-Pager Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Extracts the target account, stakeholder role, specific use case, and desired next action from the brief.", why: "An ABM one-pager that addresses the wrong stakeholder is worse than no one-pager — it confirms the prospect that you don't understand them.", skills: ["brief-analyzer", "account-context-extractor"], humanTimeMin: 20 },
    { id: "account-research", agentName: "Account Research Agent", title: "Step 2 — Account Research Agent", what: "Retrieves firmographic data, recent news, regulatory context, and public statements from the target account that are relevant to Lyzr's positioning.", why: "Account-specific one-pagers require account-specific data. Generic one-pagers don't win enterprise deals.", skills: ["account-researcher", "news-fetcher", "regulatory-context-reader"], humanTimeMin: 45 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 3 — Knowledge Base Retrieval", what: "Retrieves product claims, case study proof points, and pricing information most relevant to this account's industry and use case.", why: "The proof section of an ABM one-pager must reference an account in the same vertical. Generic proof doesn't move enterprise buyers.", skills: ["kb-retriever", "vertical-proof-selector"], humanTimeMin: 25 },
    { id: "stakeholder-mapper", agentName: "Stakeholder Mapper", title: "Step 4 — Stakeholder Mapper", what: "Maps the buying committee for this account type: economic buyer, technical buyer, user buyer, and coach. Identifies the primary reader's likely concerns.", why: "ABM one-pagers are read by multiple stakeholders. A one-pager that speaks only to the economic buyer loses the technical evaluator.", skills: ["stakeholder-mapper", "persona-profiler"], humanTimeMin: 20 },
    { id: "pain-validator", agentName: "Pain Validator", title: "Step 5 — Pain Validator", what: "Validates that the pain points in the brief match the account's actual regulatory context, recent earnings calls, or public statements.", why: "Prospects immediately dismiss one-pagers that reference a pain they don't have. Validation prevents this failure.", skills: ["pain-validator", "regulatory-context-checker"], humanTimeMin: 20 },
    { id: "one-pager-writer", agentName: "One-Pager Writer", title: "Step 6 — One-Pager Writer", what: "Writes the full one-pager: account-specific problem statement, positioned solution, proof point from the relevant vertical, and specific next step CTA.", why: "The one-pager must fit on one page and communicate in 30 seconds. Every word must earn its place.", skills: ["content-generation", "one-pager-writer", "density-optimizer"], humanTimeMin: 30 },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 7 — Brand Voice Aligner", what: "Rewrites to match brand voice while maintaining the account-specific personalization that makes ABM work.", why: "ABM one-pagers need to feel written for this account — generic brand language destroys that perception.", skills: ["brand-voice-checker", "personalization-preservor"], humanTimeMin: 15 },
    { id: "image-generation", agentName: "Image Generator", title: "Step 8 — Account Header Generation", what: "Generates a header visual with the account's industry context and Lyzr brand styling.", why: "A personalized header makes the one-pager visually unmistakable as written for that account.", skills: ["image-generator", "brand-palette-enforcer"], humanTimeMin: 20, conditional: "image-generation-enabled" },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 9 — Compliance Checker", what: "Verifies that account-specific claims are accurate, competitor comparisons are fair, and pricing references are approved for external use.", why: "ABM one-pagers often include pricing ranges and competitor references — both require compliance review before sending.", skills: ["brand-qc", "claim-verifier", "pricing-approver"], humanTimeMin: 20 },
    { id: "final-quality-pass", agentName: "Quality Pass Agent", title: "Step 10 — Final Quality Pass", what: "Reviews the one-pager for one-page fit, readability at a skim, and alignment between the problem statement and the solution.", why: "ABM one-pagers are read in 30 seconds. If they don't work at a skim, they don't work.", skills: ["quality-checker", "skim-readability-tester"], humanTimeMin: 15 },
  ],
};

const BATTLE_CARD_PIPELINE: AssetPipeline = {
  assetTypeId: "battle-card",
  pipelineName: "Battle Card Generation Pipeline",
  steps: [
    { id: "brief-analyzer", agentName: "Brief Analyzer", title: "Step 1 — Brief Analyzer", what: "Identifies the competitor, the sales context, the audience (AE, SDR, SE), and the key objection or win scenario this card addresses.", why: "Battle cards written for the wrong audience fail in the field — an AE battle card is different from a technical SE battle card.", skills: ["brief-analyzer", "competitive-context-classifier"], humanTimeMin: 15 },
    { id: "competitor-research", agentName: "Competitor Stance Refresher", title: "Step 2 — Competitor Stance Refresher", what: "Retrieves the competitor's latest messaging, product announcements, pricing changes, and customer reviews from the intelligence database.", why: "Battle cards built on stale competitive data get reps into trouble. The competitor may have shipped the feature or changed their pricing.", skills: ["competitor-intelligence", "competitor-stance-refresher", "review-scanner"], humanTimeMin: 30 },
    { id: "kb-retrieval", agentName: "KB Retrieval Agent", title: "Step 3 — Knowledge Base Retrieval", what: "Retrieves Lyzr's differentiators, proof points, and product capabilities most relevant to this specific competitive comparison.", why: "Battle cards that reference outdated Lyzr capabilities create support tickets. KB retrieval uses current product truth.", skills: ["kb-retriever", "capability-matcher"], humanTimeMin: 20 },
    { id: "positioning-writer", agentName: "Positioning Writer", title: "Step 4 — 30-Second Positioning Writer", what: "Writes the one-paragraph elevator pitch for why Lyzr wins in this specific competitive situation.", why: "Reps must be able to recite the positioning in 30 seconds without looking at the card. A long positioning paragraph fails in the field.", skills: ["content-generation", "positioning-writer", "brevity-enforcer"], humanTimeMin: 20 },
    { id: "comparison-table-writer", agentName: "Comparison Writer", title: "Step 5 — Head-to-Head Comparison Table", what: "Writes the feature/capability comparison table with factual, defensible entries for both Lyzr and the competitor.", why: "The comparison table is the most-referenced section of any battle card. Every entry must be factual and legally defensible.", skills: ["content-generation", "comparison-table-writer", "fact-validator"], humanTimeMin: 25 },
    { id: "objection-handler", agentName: "Objection Handler", title: "Step 6 — Objection Handling Writer", what: "Writes 3-5 specific objection-response pairs for the most common objections in this competitive situation.", why: "Objection handling is why reps lose deals they should win. This section is the highest-ROI part of the battle card.", skills: ["content-generation", "objection-handler-writer", "evidence-includer"], humanTimeMin: 30 },
    { id: "brand-voice-aligner", agentName: "Brand Voice Aligner", title: "Step 7 — Brand Voice Aligner", what: "Rewrites the battle card to match brand voice while keeping the direct, confident register that makes battle cards usable in the field.", why: "Battle cards need to be direct without being aggressive. The brand voice aligner finds the right balance.", skills: ["brand-voice-checker", "confidence-calibrator"], humanTimeMin: 15 },
    { id: "compliance-checker", agentName: "Compliance Checker", title: "Step 8 — Compliance Checker", what: "Verifies all competitor claims are factual and sourced, pricing comparisons are approved, and no defamatory statements are included.", why: "Battle cards with inaccurate competitor claims create legal exposure. Compliance review is mandatory before field distribution.", skills: ["brand-qc", "competitor-claim-verifier", "legal-checker"], humanTimeMin: 25 },
  ],
};

const IMAGE_PIPELINE: AssetPipeline = {
  assetTypeId: "image",
  pipelineName: "Image Generation Pipeline",
  steps: [
    { id: "prompt-improver", agentName: "Prompt Improver", title: "Step 1 — Prompt Improver", what: "Expands and refines the user's image description into a detailed, optimized generation prompt with style, lighting, composition, and negative prompt specifications.", why: "The quality of the generated image is almost entirely determined by the prompt. A vague prompt produces a generic image.", skills: ["prompt-expander", "style-specialist", "negative-prompt-generator"], humanTimeMin: 20 },
    { id: "brand-palette", agentName: "Brand Palette Enforcer", title: "Step 2 — Brand Palette Enforcer", what: "Injects brand color specifications, style constraints, and visual guidelines into the generation prompt.", why: "Brand-consistent imagery immediately reads as professional. Off-brand images require post-production work that erases the time savings.", skills: ["brand-palette-enforcer", "color-specification-injector"], humanTimeMin: 10 },
    { id: "generator", agentName: "Image Generator", title: "Step 3 — Primary Generation", what: "Runs the optimized prompt through the image generation model at the requested dimensions and quality settings.", why: "Primary generation is the compute-intensive step. All preceding steps exist to make this step produce the right output on the first try.", skills: ["image-generator", "diffusion-runner"], humanTimeMin: 30 },
    { id: "post-processor", agentName: "Post-Processor", title: "Step 4 — Post-Processing", what: "Applies post-processing to correct common generation artifacts: color correction, sharpening, brand color grading, and resolution upscaling.", why: "Raw generated images often have color or sharpness artifacts. Post-processing closes the gap between 'AI image' and 'production image'.", skills: ["image-post-processor", "color-corrector", "upscaler"], humanTimeMin: 15 },
    { id: "variant-picker", agentName: "Variant Picker", title: "Step 5 — Variant Generator & Picker", what: "Generates 2-3 additional variants with slight prompt variations. Scores variants on brand alignment, composition quality, and topic relevance.", why: "The first image is rarely the best. Variant generation with scoring gives the user the best output without requiring manual regeneration.", skills: ["variant-generator", "image-scorer", "brand-alignment-checker"], humanTimeMin: 45 },
    { id: "final-render", agentName: "Final Renderer", title: "Step 6 — Final Render & Format Export", what: "Renders the selected (or best-scored) variant at full resolution in the requested format (PNG, JPEG, WebP) and dimensions.", why: "The final render step ensures the output matches the exact technical specifications of the destination (landing page, LinkedIn, email header).", skills: ["final-renderer", "format-exporter", "dimension-enforcer"], humanTimeMin: 10 },
  ],
};

export const ASSET_PIPELINE_REGISTRY: AssetPipeline[] = [
  BLOG_PIPELINE,
  LANDING_PAGE_PIPELINE,
  LINKEDIN_SINGLE_POST_PIPELINE,
  LINKEDIN_CAROUSEL_PIPELINE,
  X_THREAD_PIPELINE,
  EMAIL_SEQUENCE_PIPELINE,
  PLAYBOOK_PIPELINE,
  ABM_ONEPAGER_PIPELINE,
  BATTLE_CARD_PIPELINE,
  IMAGE_PIPELINE,
];

// Maps assetId → pipeline
const ASSET_TO_PIPELINE: Record<string, string> = {
  "blog-post": "blog", "thought-leadership-article": "blog", "listicle": "blog",
  "how-to-guide": "blog", "comparison-page": "blog", "pillar-page": "blog",
  "case-study": "blog", "whitepaper-chapter": "blog",
  "landing-lead-capture": "landing-page", "landing-demo-signup": "landing-page",
  "landing-product-launch": "landing-page", "pricing-page": "landing-page",
  "about-page": "landing-page", "faq-page": "landing-page", "glossary-entry": "landing-page",
  "linkedin-single-post": "linkedin-single-post",
  "linkedin-carousel": "linkedin-carousel",
  "linkedin-article": "linkedin-single-post", "linkedin-newsletter": "linkedin-single-post",
  "x-thread": "x-thread", "x-single-post": "linkedin-single-post",
  "instagram-post": "linkedin-single-post", "instagram-carousel": "linkedin-carousel",
  "facebook-post": "linkedin-single-post", "youtube-description": "linkedin-single-post",
  "tiktok-script": "linkedin-single-post",
  "oneoff-email": "email", "cold-outbound": "email", "nurture-sequence": "email",
  "newsletter": "email", "reengagement-sequence": "email", "drip-campaign": "email",
  "event-invite": "email",
  "gtm-playbook": "playbook", "sales-playbook": "playbook", "abm-playbook": "playbook",
  "event-playbook": "playbook", "product-launch-playbook": "playbook",
  "crisis-response-playbook": "playbook",
  "abm-one-pager": "abm-one-pager",
  "battle-card": "battle-card",
  "sales-email-sequence": "email", "cold-outbound-email": "email",
  "sales-talk-track": "playbook", "customer-reference-one-pager": "abm-one-pager",
  "google-ads-copy": "linkedin-single-post", "linkedin-ad-copy": "linkedin-single-post",
  "meta-ad-copy": "linkedin-single-post", "display-ad-copy": "linkedin-single-post",
  "youtube-ad-script": "linkedin-single-post",
  "youtube-short-script": "linkedin-single-post", "youtube-longform-script": "blog",
  "webinar-deck-outline": "playbook", "conference-talk-outline": "playbook",
  "podcast-guest-pitch": "linkedin-single-post", "podcast-solo-episode": "blog",
  "press-release": "landing-page", "investor-update": "blog",
  "analyst-briefing": "abm-one-pager", "internal-announcement": "linkedin-single-post",
  "hero-image": "image", "social-image": "image", "blog-banner": "image",
  "ad-creative": "image", "carousel-slide": "image", "email-header": "image",
};

export function getPipeline(assetId: string): AssetPipeline | undefined {
  const pipelineId = ASSET_TO_PIPELINE[assetId];
  return ASSET_PIPELINE_REGISTRY.find((p) => p.assetTypeId === pipelineId);
}

export function getPipelineForCreationType(creationType: string): AssetPipeline {
  return ASSET_PIPELINE_REGISTRY.find((p) => p.assetTypeId === creationType)
    ?? BLOG_PIPELINE;
}
