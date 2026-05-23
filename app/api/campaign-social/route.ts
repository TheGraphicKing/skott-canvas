export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  const { brief, existingContent } = await req.json();

  const ctx = `
Campaign: ${brief.name}
Objective: ${brief.objective}
Audience: ${brief.targetAudience}
Key Message: ${brief.keyMessage}
Launch Date: ${brief.launchDate}
${existingContent?.blogPost?.title ? `Blog Title: ${existingContent.blogPost.title}` : ""}
${existingContent?.socialPosts?.linkedin?.copy ? `Existing LinkedIn: ${existingContent.socialPosts.linkedin.copy.slice(0, 200)}` : ""}
`;

  // Run all 5 platform generations in parallel
  const [twitterRes, linkedinRes, emailRes, youtubeRes, instagramRes] = await Promise.all([

    // Twitter/X — full thread
    client.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 1500,
      messages: [{ role: "user", content: `Generate a Twitter/X thread for this campaign. Return ONLY valid JSON (no markdown):
${ctx}
{
  "hook": "First tweet — attention-grabbing hook under 240 chars",
  "thread": [
    "Tweet 1/6 — hook (under 240 chars)",
    "Tweet 2/6 — pain point (under 240 chars)",
    "Tweet 3/6 — solution (under 240 chars)",
    "Tweet 4/6 — proof/stat (under 240 chars)",
    "Tweet 5/6 — key insight (under 240 chars)",
    "Tweet 6/6 — CTA with link placeholder [link] (under 240 chars)"
  ],
  "hashtags": ["#tag1","#tag2","#tag3","#tag4"],
  "bestPostTime": "Tuesday 10am or Thursday 2pm",
  "estimatedReach": "2.4K–8K impressions"
}` }]
    }),

    // LinkedIn — full post
    client.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 1500,
      messages: [{ role: "user", content: `Generate a LinkedIn post for this campaign. Return ONLY valid JSON (no markdown):
${ctx}
{
  "headline": "Bold opening line (hook) — 1 sentence",
  "body": "Full LinkedIn post body — 180-220 words, line breaks between paragraphs, professional tone, storytelling structure: hook → problem → solution → proof → CTA. No hashtags in body.",
  "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5"],
  "cta": "Call to action text",
  "bestPostTime": "Tuesday or Wednesday 8-10am",
  "estimatedReach": "1.2K–4K impressions",
  "postType": "Text + Link"
}` }]
    }),

    // Email newsletter
    client.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 2000,
      messages: [{ role: "user", content: `Generate an email newsletter for this campaign. Return ONLY valid JSON (no markdown):
${ctx}
{
  "subject": "Email subject line (under 55 chars, high open rate)",
  "preheader": "Preview text (under 90 chars)",
  "body": "Full newsletter body — 300-350 words. Start with a personal opener, then the main insight/story, then a clear CTA. Use short paragraphs (2-3 sentences each). Include a PS line at the end.",
  "cta": "CTA button text",
  "estimatedOpenRate": "28-34%",
  "sendTime": "Tuesday 9am or Thursday 11am"
}` }]
    }),

    // YouTube video
    client.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 2500,
      messages: [{ role: "user", content: `Generate a YouTube video brief for this campaign. Return ONLY valid JSON (no markdown):
${ctx}
{
  "videoTitle": "SEO-optimised YouTube title (under 60 chars)",
  "videoDescription": "Full YouTube description — 200 words. First 2 sentences most important (shown in search). Include timestamps placeholder, links section, hashtags at bottom.",
  "thumbnailText": "Large bold text to overlay on thumbnail (max 6 words)",
  "thumbnailConcept": "Visual description of what the thumbnail should look like",
  "tags": ["tag1","tag2","tag3","tag4","tag5","tag6","tag7","tag8"],
  "duration": "8-12 minutes recommended",
  "videoScript": {
    "hook": "First 15 seconds — opening hook script (exactly what to say, attention-grabbing)",
    "intro": "15s-60s — introduce topic and why it matters",
    "section1": { "title": "Section 1 title", "duration": "2-3 min", "script": "What to cover and key talking points" },
    "section2": { "title": "Section 2 title", "duration": "2-3 min", "script": "What to cover and key talking points" },
    "section3": { "title": "Section 3 title", "duration": "2-3 min", "script": "What to cover and key talking points" },
    "outro": "Last 30 seconds — subscribe CTA + next video + end screen"
  },
  "seoKeywords": ["keyword1","keyword2","keyword3"],
  "uploadTime": "Thursday or Friday 2-4pm"
}` }]
    }),

    // Instagram Reel
    client.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 2000,
      messages: [{ role: "user", content: `Generate an Instagram Reel brief for this campaign. Return ONLY valid JSON (no markdown):
${ctx}
{
  "reelTitle": "Reel concept title (internal use)",
  "hook": "First 3 seconds on-screen text — must stop the scroll (under 8 words, punchy)",
  "caption": "Instagram caption — 120-150 words, conversational, includes emojis, line breaks, ends with question to drive comments",
  "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5","#tag6","#tag7","#tag8","#tag9","#tag10"],
  "reelScript": {
    "duration": "30-45 seconds",
    "scene1": { "timeCode": "0-5s", "visual": "What to show on screen", "audio": "Voiceover or text overlay script", "textOverlay": "On-screen text (bold, large)" },
    "scene2": { "timeCode": "5-15s", "visual": "What to show", "audio": "Voiceover/music note", "textOverlay": "Key stat or hook text" },
    "scene3": { "timeCode": "15-25s", "visual": "What to show", "audio": "Main message delivery", "textOverlay": "Core value proposition" },
    "scene4": { "timeCode": "25-35s", "visual": "CTA scene", "audio": "CTA delivery", "textOverlay": "CTA text + account handle" }
  },
  "subtitles": ["Subtitle line 1 (as it would appear auto-captioned)","Subtitle line 2","Subtitle line 3","Subtitle line 4","Subtitle line 5"],
  "audioSuggestion": "Describe the background music vibe (e.g. upbeat corporate, calm inspirational)",
  "coverImage": "Description of what the cover/thumbnail frame should show",
  "bestPostTime": "Tuesday or Wednesday 11am-1pm or 7-9pm"
}` }]
    }),
  ]);

  function parse(msg: Anthropic.Message) {
    const text = msg.content[0].type === "text" ? msg.content[0].text : "";
    const cleaned = text.replace(/^```json\s*/i,"").replace(/^```\s*/i,"").replace(/```\s*$/i,"").trim();
    try { return JSON.parse(cleaned); } catch { return { error: "parse failed", raw: text.slice(0,200) }; }
  }

  return NextResponse.json({
    twitter: parse(twitterRes),
    linkedin: parse(linkedinRes),
    email: parse(emailRes),
    youtube: parse(youtubeRes),
    instagram: parse(instagramRes),
  });
}
