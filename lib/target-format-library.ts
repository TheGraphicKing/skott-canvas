// Target Format Library — 33 format definitions for the Repurpose Engine.
// Each entry is a complete specification used by the Format Selector Agent
// and the Re-Authoring Agent.

export type FormatCategory =
  | "long-form" | "short-form" | "social" | "sales" | "internal"
  | "SEO" | "video" | "audio" | "event";

export type VisualRequirement =
  | "none" | "cover-image" | "inline-images" | "full-carousel" | "shot-list";

export interface FormatDefinition {
  formatId: string;
  displayName: string;
  category: FormatCategory;
  lengthSpec: string;
  structuralTemplate: string[];
  openingPattern: string;
  closingPattern: string;
  rewardFunction: string;
  intelligenceComponentsToPrefer: string[];
  intelligenceComponentsToAvoid: string[];
  audienceAdaptations: Record<string, string>;
  visualRequirements: VisualRequirement;
  platformDistributionMetadata: {
    platform?: string;
    bestTime?: string;
    charLimit?: number;
    conventions?: string;
  };
  industryBenchmarks: {
    engagementRate?: string;
    ctr?: string;
    conversionRate?: string;
    note?: string;
  };
}

export const TARGET_FORMAT_LIBRARY: Record<string, FormatDefinition> = {

  // ── Long-form (5) ──────────────────────────────────────────────────────────

  "blog-post-longform": {
    formatId: "blog-post-longform",
    displayName: "Long-form Blog Post",
    category: "long-form",
    lengthSpec: "2000–3000 words",
    structuralTemplate: ["Hook paragraph", "Problem framing", "Sub-thesis 1 + evidence", "Sub-thesis 2 + evidence", "Sub-thesis 3 + evidence", "Counter-argument handling", "Synthesis & insight", "CTA"],
    openingPattern: "Open with a surprising statistic or contrarian claim under 2 sentences. No 'In today's world' openers.",
    closingPattern: "Close with a single direct CTA — book a demo, download a resource, or follow for more.",
    rewardFunction: "Organic search ranking + dwell time. Every H2 section must stand alone as a shareable insight.",
    intelligenceComponentsToPrefer: ["evidenceUnits", "subTheses", "narrativeBeats", "verticalApplications"],
    intelligenceComponentsToAvoid: ["tensionPoints as section topics — they belong inside sections, not as H2s"],
    audienceAdaptations: {
      "Enterprise CMO": "Lead with pipeline and revenue implications. Reference board-level risk.",
      "AI/ML Engineer": "Include technical depth — model architecture, deployment constraints, latency benchmarks.",
      "Compliance Officer": "Prioritize regulatory framework alignment. Name specific regulations by name.",
    },
    visualRequirements: "cover-image",
    platformDistributionMetadata: { platform: "Company blog / LinkedIn Articles", bestTime: "Tuesday 9–11am local" },
    industryBenchmarks: { engagementRate: "2-4 min avg read", ctr: "3-6% from organic", note: "Evergreen formats; invest in internal links" },
  },

  "pillar-page": {
    formatId: "pillar-page",
    displayName: "Pillar Page",
    category: "long-form",
    lengthSpec: "3000–5000 words",
    structuralTemplate: ["Hero section + core thesis", "What is X? (definition + context)", "Why X matters (stakes)", "How X works (framework)", "X in [vertical 1]", "X in [vertical 2]", "X vs alternatives", "FAQ (6-10 questions)", "Resources & next steps"],
    openingPattern: "Lead with the most important definition or claim. Pillar pages answer 'what is X' first.",
    closingPattern: "Resource list + multiple CTAs mapped to different funnel stages.",
    rewardFunction: "Topical authority + ranking on head keywords. Must link out to cluster content.",
    intelligenceComponentsToPrefer: ["coreThesis", "subTheses", "verticalApplications", "visualConcepts"],
    intelligenceComponentsToAvoid: ["tensionPoints as main arguments — save for editorial content"],
    audienceAdaptations: {
      "Enterprise CMO": "Frame around business outcomes and ROI.",
    },
    visualRequirements: "inline-images",
    platformDistributionMetadata: { platform: "Company website — /learn/ or /resources/" },
    industryBenchmarks: { ctr: "5-12% on target keyword", note: "Foundation of topical authority clusters" },
  },

  "whitepaper-chapter": {
    formatId: "whitepaper-chapter",
    displayName: "Whitepaper / eBook Chapter",
    category: "long-form",
    lengthSpec: "1500–2500 words per chapter",
    structuralTemplate: ["Chapter title + abstract", "Executive summary (100 words)", "Problem context", "Research & evidence", "Framework / methodology", "Implications", "Recommendations", "Chapter summary"],
    openingPattern: "Begin with an abstract — 2-3 sentences summarizing the chapter's claim and evidence.",
    closingPattern: "Numbered recommendations list. No marketing language.",
    rewardFunction: "Authority + lead generation gate. Must contain at least 3 novel claims backed by evidence.",
    intelligenceComponentsToPrefer: ["evidenceUnits", "subTheses", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: ["quotableLines as section openers — too informal for whitepaper style"],
    audienceAdaptations: {
      "CFO": "Heavy emphasis on financial evidence — ROI, cost reduction, payback period.",
      "Compliance Officer": "Cite regulations by official names and publication dates.",
    },
    visualRequirements: "inline-images",
    platformDistributionMetadata: { platform: "Gated download, LinkedIn document posts" },
    industryBenchmarks: { conversionRate: "15-35% gate conversion for enterprise audiences" },
  },

  "case-study": {
    formatId: "case-study",
    displayName: "Case Study",
    category: "long-form",
    lengthSpec: "1200–1800 words",
    structuralTemplate: ["Headline (outcome-first)", "Customer snapshot (3-4 bullets)", "Challenge section", "Solution section", "Implementation timeline", "Results (quantified)", "Quote from champion", "Next steps / expansion"],
    openingPattern: "Headline states the quantified outcome first: '[Company] reduced [X] by [Y%] using [Z].'",
    closingPattern: "End with a quote from the customer champion + single CTA to speak with sales.",
    rewardFunction: "Sales enablement. Every case study must be citable by an AE in a deal. Results must be specific.",
    intelligenceComponentsToPrefer: ["evidenceUnits (cases only)", "quotableLines", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: ["tensionPoints — case studies resolve tension, they don't amplify it"],
    audienceAdaptations: {
      "Enterprise CMO": "Quantify business impact in revenue and time-to-value terms.",
    },
    visualRequirements: "cover-image",
    platformDistributionMetadata: { platform: "Website /customers/, sales decks, email sequences" },
    industryBenchmarks: { conversionRate: "22% higher deal close rate when AE uses relevant case study" },
  },

  "release-note": {
    formatId: "release-note",
    displayName: "Customer-Facing Release Note",
    category: "long-form",
    lengthSpec: "300–500 words",
    structuralTemplate: ["Feature headline (benefit-first)", "What changed (1 sentence)", "Why it matters (2-3 sentences)", "How to use it (numbered steps)", "Edge cases or limits", "Feedback link"],
    openingPattern: "Headline is a benefit statement, not a feature name. 'You can now [do X] in [Y] steps' not 'We released feature Z'.",
    closingPattern: "One-sentence invitation to share feedback.",
    rewardFunction: "Activation + expansion. Customer reads this and immediately uses the feature.",
    intelligenceComponentsToPrefer: ["evidenceUnits (frameworks)", "verticalApplications"],
    intelligenceComponentsToAvoid: ["tensionPoints", "counterArguments"],
    audienceAdaptations: {
      "Power User": "Include API endpoints and configuration options.",
    },
    visualRequirements: "inline-images",
    platformDistributionMetadata: { platform: "In-app changelog, email, Slack announcements" },
    industryBenchmarks: { engagementRate: "40-60% open rate for existing customers" },
  },

  // ── Short-form Social (8) ──────────────────────────────────────────────────

  "linkedin-post": {
    formatId: "linkedin-post",
    displayName: "LinkedIn Single Post",
    category: "social",
    lengthSpec: "1300 characters (LinkedIn limit)",
    structuralTemplate: ["Hook line (1 sentence, <12 words)", "Context (2-3 sentences)", "Core insight", "Evidence or example", "Reframe or implication", "CTA"],
    openingPattern: "First line must work as a standalone statement people pause on. Contrarian, surprising, or deeply specific. Under 12 words.",
    closingPattern: "Single soft CTA — comment, share, follow, or click link in comments.",
    rewardFunction: "Dwell time + comments. The algorithm rewards meaningful back-and-forth. Design every post to generate a response.",
    intelligenceComponentsToPrefer: ["quotableLines", "tensionPoints", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: ["long evidence chains — one proof point per post max"],
    audienceAdaptations: {
      "Enterprise CMO": "Frame around decisions, not tools. 'How I think about X' outperforms 'Here's a tool for X'.",
      "AI/ML Engineer": "More technical density allowed. Benchmark numbers welcome.",
    },
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "LinkedIn", bestTime: "Tue/Wed 8-10am local", charLimit: 1300 },
    industryBenchmarks: { engagementRate: "2-8% for B2B tech accounts with engaged following" },
  },

  "linkedin-carousel": {
    formatId: "linkedin-carousel",
    displayName: "LinkedIn Carousel",
    category: "social",
    lengthSpec: "10–12 slides, 1 idea per slide",
    structuralTemplate: ["Slide 1: Hook (1 sentence, state the promise)", "Slides 2-3: Problem / stakes", "Slides 4-7: Framework or case (one point per slide)", "Slide 8-9: Payoff insight + quotable line", "Slide 10: CTA + follow prompt"],
    openingPattern: "Slide 1 must make a promise the reader NEEDS to keep flipping for. Use 'Here's what [X] means for [Y]' pattern.",
    closingPattern: "Last slide: one clear CTA + brand handle + 'Save this for later'.",
    rewardFunction: "Saves + shares. Carousels with high save rate compound over weeks. Design each slide to be screenshot-worthy.",
    intelligenceComponentsToPrefer: ["visualConcepts", "narrativeBeats", "quotableLines"],
    intelligenceComponentsToAvoid: ["dense evidence chains — carousels are visual, not analytical"],
    audienceAdaptations: {
      "Enterprise CMO": "Make every slide a standalone insight that can be screenshot-shared.",
    },
    visualRequirements: "full-carousel",
    platformDistributionMetadata: { platform: "LinkedIn", bestTime: "Tue/Thu 9am local" },
    industryBenchmarks: { engagementRate: "4-12% — highest organic reach format on LinkedIn 2024-25" },
  },

  "linkedin-newsletter": {
    formatId: "linkedin-newsletter",
    displayName: "LinkedIn Newsletter",
    category: "social",
    lengthSpec: "1500–2000 words",
    structuralTemplate: ["Subject line (curiosity gap)", "Hook paragraph", "Section 1: What's happening (300 words)", "Section 2: What it means (500 words)", "Section 3: What to do about it (400 words)", "Sign-off + CTA"],
    openingPattern: "Subject line creates curiosity gap. First paragraph delivers on it immediately.",
    closingPattern: "Personal sign-off (not brand voice) + single resource link or CTA.",
    rewardFunction: "Open rate + subscriber growth. Each issue should contain one piece of information subscribers cannot easily find elsewhere.",
    intelligenceComponentsToPrefer: ["tensionPoints", "subTheses", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: ["raw evidence lists — newsletter readers want synthesis, not data"],
    audienceAdaptations: {},
    visualRequirements: "cover-image",
    platformDistributionMetadata: { platform: "LinkedIn Newsletter", bestTime: "Wednesday 8am local" },
    industryBenchmarks: { engagementRate: "35-55% open rate for established newsletters" },
  },

  "linkedin-article": {
    formatId: "linkedin-article",
    displayName: "LinkedIn Article",
    category: "social",
    lengthSpec: "1200–1800 words",
    structuralTemplate: ["Strong headline", "Opening argument", "Body with H2 sections (3-4)", "Evidence per section", "Synthesis", "CTA"],
    openingPattern: "Headline + opening should clearly state who this is for and what they'll learn.",
    closingPattern: "End with a reflection question or invitation to debate in comments.",
    rewardFunction: "SEO within LinkedIn + profile authority. More formal than newsletter but less stiff than whitepaper.",
    intelligenceComponentsToPrefer: ["subTheses", "evidenceUnits", "counterArguments"],
    intelligenceComponentsToAvoid: ["informal quotable lines — article tone is more considered"],
    audienceAdaptations: {},
    visualRequirements: "cover-image",
    platformDistributionMetadata: { platform: "LinkedIn Articles" },
    industryBenchmarks: { ctr: "1-3% external link clicks" },
  },

  "x-thread": {
    formatId: "x-thread",
    displayName: "X/Twitter Thread",
    category: "social",
    lengthSpec: "8–15 tweets",
    structuralTemplate: ["Tweet 1: Hook (bold claim or surprising stat)", "Tweets 2-3: Context — why this matters", "Tweets 4-9: Point-by-point breakdown (1 insight per tweet)", "Tweet 10-12: The twist or tension", "Tweet 13-14: Synthesis", "Last tweet: CTA + retweet ask"],
    openingPattern: "Tweet 1 must earn the click to expand. Use a number ('7 things about X') or a contrarian claim. Under 20 words.",
    closingPattern: "Last tweet asks for a retweet if they found it valuable. Include a link to the full piece.",
    rewardFunction: "Momentum — every tweet earns the next click. If tweet 3 loses the reader, 4-15 never happen.",
    intelligenceComponentsToPrefer: ["tensionPoints", "quotableLines", "evidenceUnits (stats and anecdotes)"],
    intelligenceComponentsToAvoid: ["long case studies — threads want punchy insights, not narratives"],
    audienceAdaptations: {
      "AI/ML Engineer": "Lead with technical tension points. Reference specific architectural trade-offs.",
    },
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "X/Twitter", bestTime: "Weekdays 9-11am or 4-6pm ET", charLimit: 280 },
    industryBenchmarks: { engagementRate: "0.5-3% for B2B tech threads" },
  },

  "x-single-post": {
    formatId: "x-single-post",
    displayName: "X Single Post",
    category: "social",
    lengthSpec: "280 characters",
    structuralTemplate: ["Single insight or stat", "Optional 1-sentence context", "Optional CTA or question"],
    openingPattern: "Must work standalone. If it needs context to make sense, it's a thread, not a post.",
    closingPattern: "Optional question to drive replies, or leave it open-ended.",
    rewardFunction: "Retweets + replies. Standalone insights that make people say 'huh' perform best.",
    intelligenceComponentsToPrefer: ["quotableLines", "tensionPoints"],
    intelligenceComponentsToAvoid: ["multi-part evidence — too compressed for a single post"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "X/Twitter", charLimit: 280 },
    industryBenchmarks: { engagementRate: "0.1-0.5%" },
  },

  "instagram-carousel": {
    formatId: "instagram-carousel",
    displayName: "Instagram Carousel",
    category: "social",
    lengthSpec: "10 slides, visual-heavy",
    structuralTemplate: ["Slide 1: Bold visual + hook text", "Slides 2-8: One visual insight per slide (minimal text)", "Slide 9: Summary visual", "Slide 10: CTA + handle tag"],
    openingPattern: "Slide 1 thumbnail must stop the scroll. Bold color, bold text, clear promise.",
    closingPattern: "Follow + save CTA. Tag brand handle.",
    rewardFunction: "Saves + follows. Instagram rewards content people bookmark for later reference.",
    intelligenceComponentsToPrefer: ["visualConcepts", "quotableLines"],
    intelligenceComponentsToAvoid: ["complex evidence chains — Instagram audience skims"],
    audienceAdaptations: {},
    visualRequirements: "full-carousel",
    platformDistributionMetadata: { platform: "Instagram", bestTime: "Wed/Fri 11am-1pm local" },
    industryBenchmarks: { engagementRate: "3-8% for carousel format" },
  },

  "facebook-post": {
    formatId: "facebook-post",
    displayName: "Facebook Post",
    category: "social",
    lengthSpec: "100–300 words (sweet spot)",
    structuralTemplate: ["Conversational opener", "Main point", "Story or example", "Discussion question"],
    openingPattern: "Conversational, not corporate. Start with 'I've been thinking about...' or 'Something surprising happened...'",
    closingPattern: "End with an open question that invites comments.",
    rewardFunction: "Comments + shares. Facebook rewards community engagement.",
    intelligenceComponentsToPrefer: ["narrativeBeats", "counterArguments"],
    intelligenceComponentsToAvoid: ["technical evidence — Facebook audience is broader"],
    audienceAdaptations: {},
    visualRequirements: "cover-image",
    platformDistributionMetadata: { platform: "Facebook", bestTime: "Weekdays 1-3pm local" },
    industryBenchmarks: { engagementRate: "0.5-1.5% for B2B pages" },
  },

  // ── Video (4) ─────────────────────────────────────────────────────────────

  "youtube-short-script": {
    formatId: "youtube-short-script",
    displayName: "YouTube Short Script",
    category: "video",
    lengthSpec: "15–60 seconds (80–120 words + shot list)",
    structuralTemplate: ["Hook (0-3 sec): Bold claim or question", "Setup (3-7 sec): Context + pattern interrupt", "Payoff (7-45 sec): Core insight delivered rapidly", "CTA (45-60 sec): Subscribe + comment question"],
    openingPattern: "First 3 seconds must answer: 'why should I keep watching?' Pose a question or make a claim that demands resolution.",
    closingPattern: "Single CTA — subscribe or comment. Never two CTAs in a Short.",
    rewardFunction: "Watch-through rate. Algorithm rewards completion. If seconds 3-7 lose the viewer, the Short fails.",
    intelligenceComponentsToPrefer: ["tensionPoints", "quotableLines", "evidenceUnits (single stat or anecdote)"],
    intelligenceComponentsToAvoid: ["long case studies — no time for narrative depth"],
    audienceAdaptations: {},
    visualRequirements: "shot-list",
    platformDistributionMetadata: { platform: "YouTube Shorts / TikTok / Instagram Reels" },
    industryBenchmarks: { engagementRate: "60-80% completion rate target for algorithm boost" },
  },

  "youtube-longform-script": {
    formatId: "youtube-longform-script",
    displayName: "YouTube Long-form Script",
    category: "video",
    lengthSpec: "5–15 minutes (800–2400 words) with chapter markers + B-roll cues",
    structuralTemplate: ["Intro hook + promise (0-30 sec)", "Chapter 1: Problem definition (1-2 min)", "Chapter 2: Framework / insight (2-4 min)", "Chapter 3: Evidence + case study (2-3 min)", "Chapter 4: How to apply it (2-3 min)", "Outro: Subscribe + related video CTA"],
    openingPattern: "State a specific outcome the viewer will have by the end. 'By the end of this video, you'll understand exactly why...'",
    closingPattern: "Tease next video + subscribe CTA + comment question.",
    rewardFunction: "Watch time + click-through on end screen. Every chapter should re-hook the viewer.",
    intelligenceComponentsToPrefer: ["narrativeBeats", "evidenceUnits", "visualConcepts"],
    intelligenceComponentsToAvoid: [],
    audienceAdaptations: {},
    visualRequirements: "shot-list",
    platformDistributionMetadata: { platform: "YouTube" },
    industryBenchmarks: { engagementRate: "40-60% average view duration target" },
  },

  "webinar-deck-outline": {
    formatId: "webinar-deck-outline",
    displayName: "Webinar Deck Outline",
    category: "video",
    lengthSpec: "12–20 slides, 45–60 min run time",
    structuralTemplate: ["Title + agenda slide", "Problem / stakes (2-3 slides)", "Framework (3-4 slides)", "Evidence / case study (2-3 slides)", "Live demo or walkthrough (3-5 slides)", "Q&A setup", "CTA + resources"],
    openingPattern: "Opening slide must state the specific business outcome attendees will leave with.",
    closingPattern: "Clear next step — free trial, consultation booking, or download link.",
    rewardFunction: "Registration rate + attendance rate + pipeline conversion post-webinar.",
    intelligenceComponentsToPrefer: ["narrativeBeats", "stakeholderPOVs", "visualConcepts"],
    intelligenceComponentsToAvoid: [],
    audienceAdaptations: {
      "Enterprise CMO": "Include a 'What this means for your Q3/Q4 planning' slide.",
    },
    visualRequirements: "inline-images",
    platformDistributionMetadata: { platform: "Zoom / Teams / YouTube Live", bestTime: "Wed/Thu 2-3pm local" },
    industryBenchmarks: { engagementRate: "50-70% attendance rate for warm audience, 5-15% MQL conversion" },
  },

  "conference-talk-outline": {
    formatId: "conference-talk-outline",
    displayName: "Conference Talk Outline",
    category: "event",
    lengthSpec: "15–30 min talk, story-driven",
    structuralTemplate: ["Opening story (2-3 min)", "The big idea (1-2 min)", "Evidence + context (5-8 min)", "Counter-argument and response (3-4 min)", "Implications for the audience (3-4 min)", "Call to action or prediction (1-2 min)", "Memorable closing line"],
    openingPattern: "Open with a story — a specific moment in time, not a statistic. Statistics in minute 3+.",
    closingPattern: "Close with a one-line prediction or challenge. Leave the audience with something to argue about.",
    rewardFunction: "Standing ovation + post-talk social sharing. Must be story-first, not slide-first.",
    intelligenceComponentsToPrefer: ["narrativeBeats", "tensionPoints", "quotableLines"],
    intelligenceComponentsToAvoid: ["dense evidence chains — conference talks need breathing room"],
    audienceAdaptations: {},
    visualRequirements: "inline-images",
    platformDistributionMetadata: { platform: "Conference stage" },
    industryBenchmarks: { note: "Lead metric: post-talk social mentions and business card exchanges" },
  },

  // ── Audio (2) ─────────────────────────────────────────────────────────────

  "podcast-guest-pitch": {
    formatId: "podcast-guest-pitch",
    displayName: "Podcast Guest Pitch",
    category: "audio",
    lengthSpec: "300–400 words, one-pager format",
    structuralTemplate: ["Subject line (the hook the host can sell)", "Opening: why your audience will love this guest", "3 potential episode angles with audience-specific hooks", "Guest credentials + social proof", "Availability + confirmation CTA"],
    openingPattern: "Subject line is written for the host's audience, not for the guest's credentials. 'Why your listeners are losing deals to deterministic AI competitors' not 'Interview request from Lyzr CEO'.",
    closingPattern: "Specific date availability + direct reply CTA. No attachment.",
    rewardFunction: "Host response rate. Every word must earn the host's time.",
    intelligenceComponentsToPrefer: ["tensionPoints", "coreThesis", "evidenceUnits (stats only)"],
    intelligenceComponentsToAvoid: ["company marketing language — pitches should read as guest expertise, not product pitch"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Email to podcast hosts" },
    industryBenchmarks: { engagementRate: "5-15% positive response rate for well-targeted pitches" },
  },

  "podcast-solo-episode": {
    formatId: "podcast-solo-episode",
    displayName: "Podcast Solo Episode Script",
    category: "audio",
    lengthSpec: "15–30 minutes (2400–4800 words), conversational",
    structuralTemplate: ["Intro: hook + episode promise (1-2 min)", "Chapter 1: Problem definition (3-4 min)", "Chapter 2: Core insight (5-7 min)", "Chapter 3: Evidence + story (4-5 min)", "Chapter 4: How to apply (3-4 min)", "Outro: recap + CTA + next episode tease (1 min)"],
    openingPattern: "Start with a question the listener is already asking. 'If you've ever wondered why...'",
    closingPattern: "Review request + subscribe CTA + next episode tease in one breath.",
    rewardFunction: "Completion rate + subscriber growth. Conversational scripts outperform formal ones.",
    intelligenceComponentsToPrefer: ["narrativeBeats", "evidenceUnits", "counterArguments"],
    intelligenceComponentsToAvoid: ["complex frameworks with many sub-components — hard to follow in audio"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Podcast platforms (Spotify, Apple, etc.)" },
    industryBenchmarks: { engagementRate: "45-65% completion rate for 20-min episodes" },
  },

  // ── Sales & ABM (5) ───────────────────────────────────────────────────────

  "abm-one-pager": {
    formatId: "abm-one-pager",
    displayName: "ABM One-Pager",
    category: "sales",
    lengthSpec: "1 page (500–700 words max), account-specific",
    structuralTemplate: ["Header with account name + logo placeholder", "Account-specific opener (reference their public context)", "Problem statement in their language", "Evidence (ideally from same vertical/size)", "Solution fit (3 bullets max)", "CTA specific to their stage"],
    openingPattern: "First sentence references something specific to the account — a public announcement, earnings call language, or known initiative.",
    closingPattern: "Single CTA matched to deal stage: 'Let's continue what we started at [event]' or 'Request your custom audit'.",
    rewardFunction: "Meeting booked. AE uses this before every call. Every word earns its place.",
    intelligenceComponentsToPrefer: ["evidenceUnits (cases from same vertical)", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: ["general market claims — must be specific to account context"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Email attachment / printed leave-behind / LinkedIn DM" },
    industryBenchmarks: { conversionRate: "12-22% meeting book rate when account-specific vs. 3-6% generic" },
  },

  "cold-outbound-email": {
    formatId: "cold-outbound-email",
    displayName: "Cold Outbound Email",
    category: "sales",
    lengthSpec: "Under 150 words (5 sentences max)",
    structuralTemplate: ["Opening: specific trigger or observation (1 sentence)", "Bridge: why this matters to them (1-2 sentences)", "Proof: one concrete result (1 sentence)", "CTA: single specific ask (1 sentence)"],
    openingPattern: "Must reference something specific and recent — a press release, a LinkedIn post, a job listing, or a conference talk. No generic 'I was researching your company'.",
    closingPattern: "One specific ask — not 'let me know if interested' but 'are you free Thursday at 2pm for 15 minutes?'",
    rewardFunction: "Reply rate. Under 150 words. Every additional word reduces reply rate.",
    intelligenceComponentsToPrefer: ["evidenceUnits (single stat)", "quotableLines"],
    intelligenceComponentsToAvoid: ["long case studies", "multiple CTAs"],
    audienceAdaptations: {
      "CFO": "Lead with quantified cost or revenue impact. Skip the product description.",
    },
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Email (Outreach/Apollo/HubSpot)" },
    industryBenchmarks: { engagementRate: "15-35% open, 2-5% reply for well-targeted cold email" },
  },

  "sales-email-sequence": {
    formatId: "sales-email-sequence",
    displayName: "Sales Email Sequence",
    category: "sales",
    lengthSpec: "5–7 emails, one objection per email",
    structuralTemplate: ["Email 1: Trigger + proof point", "Email 2: Reframe the problem", "Email 3: Case study from same vertical", "Email 4: Handle main objection", "Email 5: Social proof + urgency", "Email 6 (optional): Final break-up"],
    openingPattern: "Each email in the sequence must stand alone — the reader may have missed all previous emails.",
    closingPattern: "Each email ends with a single question or CTA. The break-up email is the most important to get right.",
    rewardFunction: "Reply rate across the sequence. No email should be a duplicate of a previous one.",
    intelligenceComponentsToPrefer: ["counterArguments", "evidenceUnits", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: [],
    audienceAdaptations: {
      "Enterprise CMO": "Escalate from practical (ROI) to strategic (board narrative) across the sequence.",
    },
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Email sequences (Outreach/SalesLoft/HubSpot)" },
    industryBenchmarks: { engagementRate: "8-18% reply rate across 5-email sequence to warm list" },
  },

  "battle-card-update": {
    formatId: "battle-card-update",
    displayName: "Battle Card Update",
    category: "sales",
    lengthSpec: "1–2 pages structured grid",
    structuralTemplate: ["Competitor name + positioning claim", "Where we win (3-5 scenarios)", "Where they win (honest — 1-2 scenarios)", "Landmines to plant (questions that reveal their weakness)", "Traps to avoid (our own weaknesses to not surface)", "Customer proof points by segment"],
    openingPattern: "Lead with 'when to use this card' — the competitor + deal scenario it applies to.",
    closingPattern: "Refresh date + source + version number.",
    rewardFunction: "Win rate in competitive deals. AE uses this on calls. Must be scannable in 2 minutes.",
    intelligenceComponentsToPrefer: ["counterArguments", "evidenceUnits (competitor-related)", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: ["marketing language — battle cards must be brutally honest to be useful"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Sales enablement platform (Highspot/Seismic/Notion)" },
    industryBenchmarks: { note: "Win rate uplift 8-15% when AEs actively use current battle cards" },
  },

  "sales-call-talk-track": {
    formatId: "sales-call-talk-track",
    displayName: "Sales Call Talk Track",
    category: "sales",
    lengthSpec: "1–2 pages",
    structuralTemplate: ["Opening (30 sec): agenda + value prop in one breath", "Discovery questions (5-7 open questions)", "Demo setup (what to say before showing the product)", "Objection handling grid (3-5 most common objections + responses)", "Closing move", "Next step ask"],
    openingPattern: "First 30 seconds: state what you want them to get out of the call — not what you want.",
    closingPattern: "Always end with a scheduled next step — not 'I'll follow up'. Book the next meeting before hanging up.",
    rewardFunction: "Discovery quality + meeting progression rate.",
    intelligenceComponentsToPrefer: ["counterArguments", "stakeholderPOVs", "evidenceUnits"],
    intelligenceComponentsToAvoid: [],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "CRM training library" },
    industryBenchmarks: { note: "Reps with structured talk tracks convert discovery calls at 2x unscripted rate" },
  },

  // ── SEO & Web (5) ─────────────────────────────────────────────────────────

  "glossary-entry": {
    formatId: "glossary-entry",
    displayName: "Glossary Entry",
    category: "SEO",
    lengthSpec: "200–400 words",
    structuralTemplate: ["Term (H1)", "One-sentence definition", "Expanded definition (2-3 sentences)", "Why it matters in context (2-3 sentences)", "Example in practice", "Related terms (internal links)"],
    openingPattern: "First sentence is a complete, accurate definition a layperson could understand. No jargon in the definition of jargon.",
    closingPattern: "3-5 related terms as internal links to other glossary entries.",
    rewardFunction: "Featured snippet capture + internal link authority. Short, precise, citable.",
    intelligenceComponentsToPrefer: ["coreThesis", "subTheses"],
    intelligenceComponentsToAvoid: ["marketing language", "sales CTAs"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Website /glossary/ or /learn/" },
    industryBenchmarks: { ctr: "Featured snippet CTR 5-8x standard organic result" },
  },

  "faq-entry": {
    formatId: "faq-entry",
    displayName: "FAQ Entry",
    category: "SEO",
    lengthSpec: "100–200 words per Q&A",
    structuralTemplate: ["Question (exact phrasing from search query)", "Direct answer (first sentence answers fully)", "Elaboration (2-3 sentences of context)", "Related link"],
    openingPattern: "Question is the exact phrasing a user types into Google. Not 'What is the value of X?' but 'How does X help compliance officers?'",
    closingPattern: "Internal link to the most relevant product page or deep resource.",
    rewardFunction: "Featured snippet + People Also Ask box capture.",
    intelligenceComponentsToPrefer: ["counterArguments as question framings", "subTheses"],
    intelligenceComponentsToAvoid: [],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Website FAQ page or inline on product/feature pages" },
    industryBenchmarks: { ctr: "PAA box CTR 3-5%" },
  },

  "comparison-page-section": {
    formatId: "comparison-page-section",
    displayName: "Comparison Page Section",
    category: "SEO",
    lengthSpec: "600–1000 words per competitor section",
    structuralTemplate: ["H2: [Our Brand] vs [Competitor]", "Structured table (6-8 dimensions)", "Prose expansion (who should choose each)", "Customer quotes or proof points", "Recommendation + CTA"],
    openingPattern: "Table first — readers scan before they read. Prose comes after the table.",
    closingPattern: "End with 'Best for:' statement for each option so the reader self-selects.",
    rewardFunction: "High-intent 'vs' keyword ranking + conversion from decision-stage traffic.",
    intelligenceComponentsToPrefer: ["counterArguments", "evidenceUnits", "visualConcepts (comparison tables)"],
    intelligenceComponentsToAvoid: ["marketing puffery — comparison pages must appear objective to convert"],
    audienceAdaptations: {},
    visualRequirements: "inline-images",
    platformDistributionMetadata: { platform: "Website /compare/ pages" },
    industryBenchmarks: { conversionRate: "8-18% on 'vs' keyword landing pages for SaaS" },
  },

  "landing-page-hero": {
    formatId: "landing-page-hero",
    displayName: "Landing Page Hero Copy",
    category: "SEO",
    lengthSpec: "Headline: 6–12 words; Sub: 20–40 words; CTA: 3–7 words",
    structuralTemplate: ["Headline: the #1 outcome the buyer wants", "Sub-headline: how + proof point or differentiator", "CTA button: verb + outcome (not 'Submit' or 'Click here')"],
    openingPattern: "Headline is a benefit statement, never a feature. 'Compliance review in 4 hours, not 5 days' not 'AI-powered compliance platform'.",
    closingPattern: "CTA is a verb + outcome: 'Get my compliance audit' or 'See how it works'.",
    rewardFunction: "Conversion rate. Every word that doesn't help a visitor convert should be removed.",
    intelligenceComponentsToPrefer: ["coreThesis", "evidenceUnits (single strongest stat)", "quotableLines"],
    intelligenceComponentsToAvoid: ["counterArguments on the hero — address objections lower on the page"],
    audienceAdaptations: {},
    visualRequirements: "cover-image",
    platformDistributionMetadata: { platform: "Website homepage / campaign landing pages" },
    industryBenchmarks: { conversionRate: "3-8% for cold traffic, 15-30% for warm remarketing" },
  },

  "pricing-page-section": {
    formatId: "pricing-page-section",
    displayName: "Pricing Page Section Update",
    category: "SEO",
    lengthSpec: "200–400 words per tier",
    structuralTemplate: ["Tier name (outcome-based, not feature-based)", "Target customer (1 sentence)", "Price anchoring statement", "3-5 benefit bullets", "Social proof line", "CTA"],
    openingPattern: "Tier name describes who it's for or what outcome it delivers, not a plan level. 'For enterprise compliance teams' not 'Enterprise Plan'.",
    closingPattern: "Each tier's CTA should match its buyer's decision stage: 'Try free' for lower tiers, 'Talk to sales' for enterprise.",
    rewardFunction: "Conversion rate on pricing page + tier upgrade rate.",
    intelligenceComponentsToPrefer: ["stakeholderPOVs", "evidenceUnits (ROI stats)"],
    intelligenceComponentsToAvoid: [],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Website /pricing/" },
    industryBenchmarks: { conversionRate: "2-6% on pricing page for SaaS" },
  },

  // ── Internal & Strategic (4) ───────────────────────────────────────────────

  "slack-announcement": {
    formatId: "slack-announcement",
    displayName: "Internal Slack Announcement",
    category: "internal",
    lengthSpec: "Under 100 words",
    structuralTemplate: ["TL;DR (1 sentence — the action required or key fact)", "Context (2-3 sentences)", "What you need to do (numbered list if action required)", "Owner + deadline"],
    openingPattern: "TL;DR first, always. If someone reads only the first sentence, do they have enough to act?",
    closingPattern: "Owner name + deadline + emoji flag if urgent.",
    rewardFunction: "Read rate + action completion rate. Brevity is the only metric.",
    intelligenceComponentsToPrefer: ["coreThesis (distilled)", "narrativeBeats (final beat only — the action)"],
    intelligenceComponentsToAvoid: ["long evidence chains", "counterArguments"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Slack" },
    industryBenchmarks: { engagementRate: "70-90% read rate in active teams" },
  },

  "investor-update-bullet": {
    formatId: "investor-update-bullet",
    displayName: "Investor Update Bullet",
    category: "internal",
    lengthSpec: "2–4 bullets per topic",
    structuralTemplate: ["Metric headline (number + comparison)", "1-sentence context", "1-sentence forward-looking implication"],
    openingPattern: "Every bullet starts with a metric. '$6.2M ARR (+23% QoQ)' not 'We had a great quarter'.",
    closingPattern: "Implication sentence is forward-looking: 'puts us on track for...', 'enables...'",
    rewardFunction: "Investor confidence + follow-on conversation triggers.",
    intelligenceComponentsToPrefer: ["evidenceUnits (stats)", "coreThesis (distilled)"],
    intelligenceComponentsToAvoid: ["marketing language", "hedged claims"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Email to investor distribution list" },
    industryBenchmarks: { note: "Best investor updates are under 500 words total" },
  },

  "press-release": {
    formatId: "press-release",
    displayName: "Press Release",
    category: "internal",
    lengthSpec: "300–500 words",
    structuralTemplate: ["Headline (news value clear in 10 words)", "Dateline + lead paragraph (who/what/when/where/why)", "Quote from executive (must be quotable)", "Supporting context paragraph", "About section", "Media contact"],
    openingPattern: "Lead paragraph answers: who did what, and why does it matter to a journalist's audience?",
    closingPattern: "Boilerplate About section + contact name/email/phone. No marketing language in the About.",
    rewardFunction: "Journalist pickup rate. If a journalist can't use the first paragraph as-is in their article, rewrite it.",
    intelligenceComponentsToPrefer: ["coreThesis (as the news hook)", "evidenceUnits (primary stats)", "quotableLines"],
    intelligenceComponentsToAvoid: ["tensionPoints", "counterArguments"],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "PRNewswire / BusinessWire / direct media outreach" },
    industryBenchmarks: { engagementRate: "2-8% journalist pickup rate for well-targeted releases" },
  },

  "analyst-briefing-one-pager": {
    formatId: "analyst-briefing-one-pager",
    displayName: "Analyst Briefing One-Pager",
    category: "internal",
    lengthSpec: "1 page (600–800 words)",
    structuralTemplate: ["Positioning in analyst framework (which Magic Quadrant / Wave / Radar)", "Market sizing claim with methodology", "Key differentiators (3 max, with evidence)", "Customer proof (2-3 named or anonymized)", "Analyst-specific hook (what angle fits their current research)"],
    openingPattern: "Map your product to the analyst's existing framework. Don't make analysts do the categorization work.",
    closingPattern: "Specific request: 'We'd like to be considered for inclusion in your upcoming [report name] analysis'.",
    rewardFunction: "Analyst inclusion in reports + favorable positioning.",
    intelligenceComponentsToPrefer: ["evidenceUnits", "coreThesis", "stakeholderPOVs"],
    intelligenceComponentsToAvoid: [],
    audienceAdaptations: {},
    visualRequirements: "none",
    platformDistributionMetadata: { platform: "Email to analyst relations contacts" },
    industryBenchmarks: { note: "Analyst briefing to positive mention conversion: 30-50% when well-prepared" },
  },
};

export function getFormat(formatId: string): FormatDefinition | undefined {
  return TARGET_FORMAT_LIBRARY[formatId];
}

export function listFormats(): FormatDefinition[] {
  return Object.values(TARGET_FORMAT_LIBRARY);
}

export function listFormatsByCategory(category: FormatCategory): FormatDefinition[] {
  return Object.values(TARGET_FORMAT_LIBRARY).filter((f) => f.category === category);
}

export const FORMAT_GROUPS: Array<{ label: string; formatIds: string[] }> = [
  { label: "Long-form", formatIds: ["blog-post-longform", "pillar-page", "whitepaper-chapter", "case-study", "release-note"] },
  { label: "Social", formatIds: ["linkedin-post", "linkedin-carousel", "linkedin-newsletter", "linkedin-article", "x-thread", "x-single-post", "instagram-carousel", "facebook-post"] },
  { label: "Video", formatIds: ["youtube-short-script", "youtube-longform-script", "webinar-deck-outline", "conference-talk-outline"] },
  { label: "Audio", formatIds: ["podcast-guest-pitch", "podcast-solo-episode"] },
  { label: "Sales & ABM", formatIds: ["abm-one-pager", "cold-outbound-email", "sales-email-sequence", "battle-card-update", "sales-call-talk-track"] },
  { label: "SEO & Web", formatIds: ["glossary-entry", "faq-entry", "comparison-page-section", "landing-page-hero", "pricing-page-section"] },
  { label: "Internal", formatIds: ["slack-announcement", "investor-update-bullet", "press-release", "analyst-briefing-one-pager"] },
];
