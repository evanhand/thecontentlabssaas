/*
  # Add FAQ Questions
  
  1. Changes
    - Add new FAQ questions for Video Production, Content Creation, Platform Usage & Strategy, 
      Repurposing & Content Systems, Analytics & Performance, and Strategy & Funnel Placement
    - Maintain existing FAQ structure
    - Ensure proper categorization
*/

-- Insert new FAQ questions
INSERT INTO faqs (question, answer, category)
VALUES
  -- Video Production
  ('What frame rate should I use for social content?', '30fps is standard and totally fine. Want it to feel smoother? Use 60fps. Just know it’s overkill for most content and makes files bigger. Don’t overthink it.', 'Video Production'),
  
  ('Should I shoot in 4K or 1080p?', ' 1080p is all you need for short-form. 4K gives you more wiggle room in editing, but if your computer hates it or your drive’s full—stick to 1080. Nobody’s scrolling thinking, “Wow this isn’t in 4K.” If storage and processing power aren''t concerns, 4K future-proofs your content, but it''s not essential for social media success.', 'Video Production'),
  
  ('What''s the best lighting setup for short-form videos?', 'Doesn’t have to be fancy. Window + ring light = good. Want to level up? Add a soft fill light and a backlight to pop you from the background. Most people just need decent light on their face. Don’t sit in the dark like you’re recording a ransom video.', 'Video Production'),
  
  ('What microphone should I use for better audio?', 'Bad video is forgivable—bad audio isn’t. A lavalier (clip-on) microphone like the Rode Wireless Go II or DJI mics are great. If you''re stationary, a podcasting microphone like the Blue Yeti or the Shure SM7B can provide studio-quality sound. Remember that good audio is often more important than video quality for viewer retention.', 'Video Production'),
  
  ('How do I record high-quality screen recordings?', 'Use OBS if you want pro-level and free. QuickTime works if you’re on Mac. Record in 1080p minimum. Close your 57 tabs and clean your desktop. Look into Streamlabs OBS for this.', 'Video Production'),
  
  ('How do I fix echo or reverb in my videos?', 'Talk in a room that doesn’t sound like a cave. Add pillows, rugs, blankets—anything soft. If you’ve already recorded the echo, clean it up in post with noise reduction tools. If echo exists in your recording, go to Adobe Podcast (FREE), or you can reduce it in post-production using noise reduction plugins in editing software like Adobe Premiere Pro or DaVinci Resolve. But it’s way easier to prevent than fix.', 'Video Production'),
  
  ('What''s the ideal aspect ratio for short form content?', 'The ideal aspect ratio is 9:16 // 1080x1920 pixels (vertical), it''s the same across all platforms. This format takes up the maximum screen space on mobile devices. While these platorms do support other ratios, vertical 9:16 performs best for engagement and provides the most immersive viewing experience.', 'Video Production'),
  
  ('Should I shoot vertically or horizontally?', ' Short-form = vertical. Long-form = horizontal. Simple. Don’t be the guy posting wide shots with black bars on TikTok.', 'Video Production'),
  
  ('How do I color correct my videos?', 'Start with basic adjustments: fix white balance first, then adjust exposure, contrast, and saturation. Most editing software offers auto-correction features that work well as starting points. For consistency, create and save presets that match your brand''s visual style. If you''re new to color correction, start with simple adjustments and gradually learn more advanced techniques.', 'Video Production'),
  
  ('What''s the best editing software for beginners?', 'CapCut if you want easy and free. DaVinci if you want powerful but free. iMovie is fine on Mac. Don’t jump into Premiere until you actually need it. That’s like buying a Ferrari to learn how to drive.', 'Video Production'),

  -- Content Creation
  ('How do I plan a month of content in one day?', 'Absolutely batch record! Sit down, brainstorm 20-30 ideas tied to your main themes. Write quick hooks and bullets for each. Pick one day, change shirts, and bang out all the videos back-to-back. Edit in chunks. Drop it into a content calendar so it doesn’t all feel random later.', 'Content Creation'),
  
  ('What should I include in my content to boost retention?', 'You should know this by now! The hook is BY FAR the most important part of your video. The first 3 seconds should create curiosity or promises value. Use pattern interrupts like visual changes, sound effects, or quick zooms every 5-7 seconds. Include text overlays for key points. Create open loops by teasing information that will come later in the video. End with a clear call-to-action that encourages engagement.', 'Content Creation'),
  
  ('How do I avoid sounding scripted in my videos?', 'Stop writing essays. Just jot down bullet points and talk like you’re texting a friend. If it sounds like a presentation, scrap it. Take a few warm-up takes, then use the one where you sound like a real person—not a hostage. Use conversational language and speak as if talking to a friend. Embrace natural pauses and minor verbal slip-ups that make you sound authentic. Over time, you''ll develop a more relaxed on-camera presence.', 'Content Creation'),
  
  ('How can I make content if I don''t want to be on camera?', 'Easy. Use voiceover with B-roll, screen recordings, or subtitles. You can use AI avatars or animated explainers too. Hell, if you’ve got a budget, hire someone else to be your face. However, founder-lead content is EASILY the best way to get videos that perform by far.', 'Content Creation'),
  
  ('How do I write hooks that actually stop the scroll?', 'Say something that makes people do a double take. Call out a problem, make a bold claim, or bait curiosity. “You’re doing X wrong.” “This made me $10K in a week.” Study what’s working and steal the structure, not the words. But also, if you''re reading this, that means that you have access to our highly trained CustomGPT... so you don''t need to write hooks anymore', 'Content Creation'),
  
  ('What''s a good content structure for teaching something quickly?', 'Use the PAS (Problem-Agitate-Solution) framework: identify the problem, emphasize why it matters, then deliver your solution. Or try the PREP method: Point (main idea), Reason (why it matters), Example (demonstration), Point (restate main takeaway). Keep each section simple, use visual aids to reinforce key points, and end with a clear, actionable takeaway.', 'Content Creation'),
  
  ('How long should each part of my video be?', 'For short-form content: hook (3-5 seconds), introduction (5-7 seconds), main content (30-45 seconds), and call-to-action (5-7 seconds). Test different lengths with your audience and check your retention metrics to optimize timing.', 'Content Creation'),
  
  ('What''s the difference between a hook and a text hook?', 'A hook is what you say to stop the scroll. It focuses on creating curiosity or emotional response. A text hook is what you show to reinforce it. You need both. One punches, the other anchors. Weak hook = skipped video. Weak headline = no retention. The best videos use both: an engaging verbal hook paired with a clear text hook overlay that reinforces the key message.', 'Content Creation'),
  
  ('How do I use storytelling without dragging the video out?', 'Use our custom GPT. It’ll tell you exactly how to do it. But the short version...  cut anything that sounds like a high school essay. No fluff, no filler, just the part that hits and makes it emotional and actually retains the audience.', 'Content Creation'),
  
  ('Should I write a script or just bullet points?', 'For most creators, bullet points work better than full scripts. They sound more natural and conversational. Create a structure with your hook, 3-5 key talking points, and call-to-action. However, writing a script can REALLY help you perfect your storytelling and focus on emotional tiggers & retention. Both have their benefits and their time & place to be used. Test both approaches to see which gives you the best delivery and retention.', 'Content Creation'),

  -- Platform Usage & Strategy
  ('How do I know when to post on each platform?', 'Check your account analytics for when your audience is most active. For TikTok, Posting time literally does not matter. Instagram Reels typically see higher engagement from 9 AM-12 PM and 6-9 PM. However, your specific audience may differ. Test different posting times over 2-3 weeks, tracking performance metrics, then establish a consistent schedule based on your findings.', 'Platform Usage'),
  
  ('What hashtags should I use for better reach?', 'Don’t just slap 30 hashtags on like it’s 2016. Pick 3–5 that are actually relevant—some big, some mid, some niche. And yes, update them. If you’re still using #foryoupage every time, we need to talk. However, the Head of Instagram (Adam Mosseri) said that hashtags literally do not matter AT ALL. So do not waste too much effort doing them.', 'Platform Usage'),
  
  ('What''s the difference between TikTok and Reels performance?', 'TikTok typically favors discovery and can give new creators viral reach faster, while Instagram Reels often performs better for established accounts with existing followers. TikTok’s better for blowing up from nothing. Reels is better if you already have a following. TikTok likes raw and real. Reels likes polish. Same video, different vibes. Test both.', 'Platform Usage'),
  
  ('How can I make one video work on 3+ platforms?', 'Very simple... just repost it. You need to be posting your content EVERYWHERE. You never know how your video will perform with each differing algorithm. Just make sure that you are not reposting to other platforms with ANY watermark. If you post with the watermark, your video WILL get throttled.', 'Platform Usage'),
  
  ('Should I post the same video on multiple platforms at once?', 'Yep! Go ahead! These platforms have no idea what you posted to another platform. Nor do they care. If your video is good, it will get pushed regardless if you posted it on another platform 5 minutes ago.', 'Platform Usage'),
  
  ('Do I need to edit my captions differently for each platform?', 'I get this question a lot. And again, it really does''t matter. If your caption has something super platform specific baked into it, then sure, change it. But otherwise, you can literally just copy and paste.', 'Platform Usage'),
  
  ('Why did my TikTok tank but my Instagram Reels pop off?', 'This could happen for several reasons: your content style may better match Instagram''s audience demographics; the audio might be trending on Instagram but not TikTok; Instagram might favor your existing follower base while TikTok relies more on the algorithm. It could be a number of things. But when we find something that works, then we fully lean into that and we don''t ask why.', 'Platform Usage'),
  
  ('What is shadowbanning and how do I avoid it?', 'Shadowbanning = the platform silently burying your stuff. It happens if you spam, break rules, repost too much, or use shady tactics. Stay consistent, avoid copyright stuff, and PLEASE don’t buy fake engagement.', 'Platform Usage'),

  -- Repurposing & Content Systems
  ('How do I repurpose a long video into short clips?', 'Pull the 3–5 best moments and rework them into standalone clips under 60 seconds. Each clip needs its own hook—even if it comes from a longer conversation. Cut the fluff, add punchy text, and get straight to the value. Treat each clip like its own piece of content, not just leftovers.', 'Content Strategy'),
  
  ('Can I turn a podcast into short-form content?', 'Absolutely. Podcasts are a goldmine for short-form. Grab hot takes, emotional moments, or big “aha” quotes. Throw in captions, waveform visuals, and you''re good. If it''s a video podcast, even better...just cut tighter, add movement, and you’ve got dozens of clips per episode.', 'Content Strategy'),
  
  ('How do I organize my raw footage for reuse?', 'Use folders. Label your files. Date your stuff. Create subfolders for A-roll, B-roll, hooks, etc. It’s not rocket science—but if you don’t stay organized, you’ll drown in random clips and waste hours trying to find things. Create a system once and stick to it.', 'Content Strategy'),
  
  ('What''s the best way to reuse a high-performing video?', 'Milk the hell out of it. Chop it into smaller clips. Make a part 2. Remix the format. Turn it into a carousel. Adapt it to a new niche. Change the delivery style. The goal is to keep the value but give it a new wrapper. If it worked once, it can work again.', 'Content Strategy'),
  
  ('How often should I recycle content?', 'If it’s evergreen and still hits, you can recycle it every few months. On a different platform you can repurpose instantly. Just don’t repost the exact same thing every week. Refresh the visuals, tweak the hook, and make it feel new. People don’t remember what you posted 3 months ago. Seasonal content can be updated and reused annually. Always refresh recycled content with current information, improved visuals, or new hooks. Track performance to identify which content types are worth recycling and which should remain one-time pieces.', 'Content Strategy'),

  -- Analytics & Performance
  ('How do I measure success beyond views?', 'Views are surface-level. They tell you reach, not results. Look at retention, engagement rate, follower growth, link clicks, and actual conversions. Are people sticking around? Are they buying? That’s the real scorecard. Views are nice, but they don’t pay the bills.', 'Analytics'),
  
  ('What metrics actually matter?', 'Depends on the goal. Brand awareness? Focus on reach and shares. Engagement? Comments, saves, likes. Sales? CTR and conversions. Growth? Follower rate and return viewers. Don’t track everything—track what actually moves the needle for what you’re selling.', 'Analytics'),
  
  ('Why is my retention rate low?', 'Your hook probably sucks. Or you bored them halfway through. Retention tanks when people feel baited, confused, or just not entertained. Fix your pacing, cut the fluff, and add more punch. Also... use our custom GPT, it’ll tell you what part of the video lost them.', 'Analytics'),
  
  ('What''s a good engagement rate for short-form content?', '5–10% is solid. 10%+ is great. Under 2% and... yeah, we’ve got work to do. But remember, smaller accounts usually have higher engagement, so don’t compare your 3K-follower page to someone with 3 million. Measure against yourself and improve that.', 'Analytics'),
  
  ('How long should people watch to consider it a win?', 'For short-form content, aim for at least 40-50% average watch time (retention rate). For a 60-second video, that''s 20-30 seconds on average. TikTok and Instagram algorithms favor videos with higher completion rates. If your video is longer (65-80 seconds), a 30% retention rate can still be considered good. Focus on improving your retention rate over time rather than hitting specific second counts.', 'Analytics'),
  
  ('Should I delete underperforming videos?', 'No!!!! Leave them up. 1. They’re data. Every flop tells you what *not* to do. The algorithm doesn’t care that you struck out once. If something is off-brand or outdated? Sure, take it down. But if it just didn’t hit—learn and move on. 2. Deleting videos (on TikTok at least) is known to throttle your account. I don''t know why, it just does!', 'Analytics'),
  
  ('How do I test content to know what''s working?', 'Post two versions with one thing changed. Hook, length, call-to-action—just one variable. Track what outperforms, rinse and repeat. Build a spreadsheet if you’re serious. 10 tests > 1 viral video. This is how you stop guessing and start scaling.', 'Analytics'),
  
  ('How do I know if a video went viral?', 'A video has "gone viral" when it significantly outperforms your account''s average metrics—typically 5-10x your normal views and engagement. The definition varies based on account size: for small accounts, 10,000+ views might be viral; for larger accounts, it might be 100,000+. Look for a sharp increase in follower growth, unusually high share rates, and content appearing on the For You Page or Explore page for users outside your typical audience.', 'Analytics'),

  -- Strategy & Funnel Placement
  ('What''s the difference between TOF, MOF, and BOF content?', 'TOF = get attention. MOF = build trust. BOF = drive action. Top-of-funnel content should be broad, entertaining, or educational—it’s how you get discovered. MOF goes deeper: it proves you know your stuff. BOF is conversion content—testimonials, offers, case studies. Aim for 65% TOF, 25% MOF, 10% BOF. That mix builds momentum and makes sales.', 'Content Strategy'),
  
  ('How do I create content for each part of the funnel?', 'TOF: Start strong. Think big hooks, trends, broad problems, and relatable content. MOF: Show proof. Teach something, break stuff down, explain how things work. BOF: Push conversion. Show results, address objections, share testimonials, make the offer. Each piece should serve a purpose—and push people closer to buying.', 'Content Strategy'),
  
  ('How do I come up with topics that attract new followers?', 'Pay attention. Look at what’s trending, what your competitors are doing, and what your audience is already asking. Check Reddit, TikTok comments, YouTube, Twitter. People are literally handing you content ideas for free. Then put your spin on it. Make it fast, bold, and scroll-stopping.', 'Content Strategy'),
  
  ('What type of videos turn viewers into customers?', 'Bottom-of-funnel content is most effective for conversion: client testimonials and case studies showing real results; before/after transformations; product demonstrations highlighting unique benefits; objection-handling videos that address common concerns; limited-time offer announcements; behind-the-scenes content that builds trust; and direct comparison videos positioning your offering against alternatives. Include clear calls-to-action that make the next step obvious and easy.', 'Content Strategy'),
  
  ('Should I have a CTA in every video?', 'Yes. Every video should push people *somewhere*. Comment, follow, check your link, whatever. Just match the CTA to the stage of the funnel. Don’t pitch your $5K offer in a TOF video. Just ask for engagement. Save the hard pitches for BOF when they’re actually warmed up.', 'Content Strategy'),
  
  ('How do I build a content strategy around a product or offer?', 'Start by mapping your customer journey and pain points. Start with the end goal; what do you want them to buy or do? Then reverse engineer it. TOF: talk about the problem in a relatable way. MOF: show you know how to solve it. BOF: prove your offer works. Build around pain points, not features. And keep a clean 65/25/10 split so you’re not just shouting “buy now” at cold traffic all day.', 'Content Strategy');