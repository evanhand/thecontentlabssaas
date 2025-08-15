// Inbound DM Replies
export const inboundDmReplies = [
  {
    id: 'inbound-1',
    title: 'Basic DM Response',
    content: `Hey [Name], appreciate you reaching out. Real quick, what’s the #1 thing you’re stuck on with [topic] right now? Wanna make sure I actually send something useful.`,
  },
  {
    id: 'inbound-2',
    title: 'Why They Reached Out',
    content: `Hey [Name], appreciate you reaching out. Curious... what made you want to DM me? Just helps me understand where you’re at so I’m not sending you the wrong thing.`,
  },
  {
    id: 'inbound-3',
    title: 'Pricing Inquiry',
    content: `Hey [Name], good question. Most clients start around [price], but I usually tailor it depending on where you're at.Want to hop on a 15-min call and see if it's even a fit? Not here to pitch if it’s not right.`,
  },
  {
    id: 'inbound-4',
    title: 'General Question',
    content: `Hey [Name]. Here’s the quick version... [answer]. If you want something a little more detailed, I actually made a video on this a little while ago. You can check it out here [YouTube Video Link]`,
  }
];

// Outbound DM Starters
export const outboundDmStarters = [
  {
    id: 'outbound-1',
    title: 'Poll Voter DM',
    content: `Yo/Hey [Name], saw you voted for [their choice] on the poll. Where are you at with [topic]? Figuring it out or still kind of stuck?`,
  },
  {
    id: 'outbound-2',
    title: 'Comment Follow-up',
    content: `Appreciate the comment on the [topic] post. Are you working on that now or just checking things out? I’ve got a few things that might help if you want ‘em.`,
  },
  {
    id: 'outbound-3',
    title: 'Story Viewer Ping',
    content: `Yo [Name], noticed you’ve been peeping the stories on [topic] 👀 You working on something or just curious?`,
  },
  {
    id: 'outbound-4',
    title: 'New Follower Ping',
    content: `Hey! Thanks for the follow. Question... I'm doing some research right now and just wondering what made you follow me? `,
  }
];

// Objection Handlers
export const objectionHandlers = [
  {
    id: 'objection-1',
    title: 'Too Expensive',
    content: `Totally fair... most clients feel that way at first. But once they realize how much time and money they're burning doing it all themselves, it’s usually a no-brainer. Want me to show you what it could look like on your end?`,
  },
  {
    id: 'objection-2',
    title: 'Too Busy',
    content: `Honestly, being slammed is exactly why this works. It’s built for people who don’t have time to figure this all out. Want me to show you how we’d make your life easier, not busier`,
  },
  {
    id: 'objection-3',
    title: 'Need to Think About It',
    content: `No pressure at all. Curious though... what are you still unsure about? I can fill in any gaps if that helps you decide either way. Let's set up a call to follow up in a few days`,
  },
  {
    id: 'objection-4',
    title: 'Need to Talk to Partner or Team',
    content: `Makes total sense. Want me to send a short summary you can pass along? Or if it’s easier, we can just hop on a call together with everyone.`,
  }
];


// Instagram Automations
export const instagramAutomations = [
  {
    id: 'insta-auto-1',
    title: 'Lead Magnet Delivery Flow',
    description: 'Automatically send your lead magnet when someone DMs a trigger word from a post, story, or reel.',
    steps: [
      'Set up a keyword trigger in ManyChat like “GUIDE” or “HOOKS”',
      'First message: "Hey! Thanks for the comment. Just click the button below & I will send it right over!"',
      'Second message: “Awesome! Here’s the [lead magnet] I mentioned: [direct link]”',
      'Follow-up message 30–60 seconds later: “Out of curiosity, what’s the biggest thing you’re stuck on with [related topic]?”',
      'If they reply, keep the convo going or qualify for a call',
      'Optional: tag them as warm and drop them into a re-engagement flow later'
    ],
    example: `Trigger: “HOOKS”\n\nBot: “Here’s that Hook Template Swipe File I promised: [link]”\n\n[60 sec later] “What’s the hardest part for you right now? Coming up with content or getting people to care?”`
  },
  {
    id: 'insta-auto-2',
    title: 'FAQ Keyword Responder',
    description: 'Use keywords to instantly answer your most common questions and save yourself from answering the same stuff every day.',
    steps: [
      'Pick 3–5 questions you get asked all the time (pricing, timeline, deliverables, etc.)',
      'Set up a unique keyword for each (like “PRICING” or “SCOPE”)',
      'Auto-reply with a helpful, casual answer that also leaves room for a convo',
      'Include a CTA like “Want me to walk you through options real quick?” to spark replies',
      'Let them jump to a human or calendar link if needed'
    ],
    example: `Trigger: “PRICING”\n\nBot: “Our packages usually start around [X] depending on the scope. Want me to break down what’s included and see what fits best for you?”`
  },
  {
    id: 'insta-auto-3',
    title: 'DM Call Booking Flow',
    description: 'Qualify and convert warm leads into calls directly inside IG DMs with no back-and-forth.',
    steps: [
      'Set a trigger word like “CALL” or use it in stories/pinned post',
      'Ask 2 simple qualifier questions (e.g. business type and current struggles)',
      'Based on their answers, send them a Calendly (or similar) link',
      'Confirm the call booking and set expectations (“We’ll talk about XYZ”)',
      'Optional: tag them as “Booked Call” and remove from nurture flow'
    ],
    example: `Trigger: “CALL”\n\nBot: “Cool! Quick heads up — I work best with [type of clients]. Mind if I ask a couple quick things before we book?”\n\nQ1: “What kind of biz are you running?”\nQ2: “What’s your biggest struggle with content right now?”\n\n[They answer]\n\nBot: “Sounds like I can definitely help. Here’s my link to book: [Calendly link]”`
  },
    {
  id: 'insta-auto-4',
  title: 'Re-Engagement Ping Flow',
  description: 'Bring cold or silent leads back to life with a casual, low-pressure follow-up sequence.',
  steps: [
    'Tag inactive leads or people who never replied as “Cold” or “Unresponsive”',
    'Set a flow to trigger after 3–7 days of no reply',
    'First message: “Yo [Name], not sure if now’s still the right time...but wanted to circle back just in case.”',
    'Second message (optional, 1 day later): “Still happy to help if [topic] is something you’re working on. Totally cool if not.”',
    'If they reply, re-qualify and pick up the convo where it left off'
  ],
  example: `Trigger: Inactive for 5+ days after initial DM\n\nBot: “Hey [Name], just realized we never circled back. Still need help with [topic] or has stuff changed?”\n\n[Optional 24 hours later] “All good either way, just figured I’d check in one last time. Happy to help if you need it.”`
}  
];

// TikTok Workarounds
export const tiktokWorkarounds = [
  {
    id: 'tiktok-1',
    title: 'Redirect to IG DMs',
    description: 'Since TikTok DMs are a mess, move them to IG where you can actually automate.',
    steps: [
      'Mention in your TikTok video: “DM me [keyword] on IG for the free guide”',
      'Link your Instagram in your bio or use a Stan Store that leads straight to IG',
      'Set up a ManyChat keyword flow on IG triggered by that keyword',
      'When they message you, the IG automation sends the lead magnet and follows up',
      'This makes it feel automated even if TikTok can’t do it natively'
    ],
    example: `TikTok CTA: "Want the full guide? I can’t send PDFs here... DM me 'TIKTOK TEMPLATE' on Instagram @yourhandle and I’ll send it right over."\n\nThen your IG ManyChat flow handles everything from there.`
  },
  {
    id: 'tiktok-2',
    title: 'Comment-to-DM Manual Funnel',
    description: 'Use comments to spark DMs manually. Not scalable, but it works.',
    steps: [
      'Make a video with a CTA like: “Comment GUIDE if you want the free checklist”',
      'Set alerts so you see every comment fast',
      'Reply to their comment: “DM me "GUIDE" on IG and I’ll send it”',
      'When they do, use saved replies to respond fast',
      'Keep track of what comment hooks are working and tweak over time'
    ],
    example: `TikTok Post: "3 mistakes killing your content. Want my full checklist? Comment 'GUIDE' and I’ll send it to you."\n\nReply to comment: "Appreciate it—DM me 'GUIDE' on IG and I’ll send it over today."`
  },
  {
  id: 'tiktok-3',
  title: 'Link-in-Bio Flip',
  description: 'Use your link-in-bio as a soft funnel when you can’t DM or comment easily. Great for volume-based TikTok growth.',
  steps: [
    'Create a mobile-friendly landing page (or Stan Store alt) that pitches your freebie',
    'Include a clear CTA: “Tap below to get the free guide / system / template”',
    'Route that button to either: 1) an IG DM keyword trigger, or 2) a mini email opt-in',
    'Add this CTA to your TikTok pin post, caption, and video itself',
    'This skips DM issues and gives you more data/control'
  ],
  example: `TikTok CTA: “Link’s in the bio. Just tap the first button to grab the checklist—it’s free.”\n\nBio Button: “🚀 Free Content System (1 Min Setup)” → takes them to an opt-in or IG DM keyword flow.`
}
];

// Comment Triggers
export const commentTriggers = [
  {
    id: 'comment-1',
    title: 'Yes/No Trigger',
    content: `Caption: "Do you struggle with [common problem]? Drop a YES in the comments and I’ll send you something quick that helps."\n\nReply to YES comments: "Shoot me a DM with the word 'GUIDE' and I’ll send it over."`
  },
  {
    id: 'comment-2',
    title: 'Emoji Trigger',
    content: `Caption: "Drop a 🔥 if you want my [free resource] that helps with [problem]... I’ll send it to everyone who comments."\n\nReply to 🔥 comments: "Love it. DM me 'FIRE' and I’ll send it your way."`
  },
  {
    id: 'comment-3',
    title: 'Keyword Trigger',
    content: `Caption: "Comment 'TEMPLATE' if you want my free [template name] that helps with [specific result]... I’ll send it to everyone who drops it."\n\nReply to comments: "Check your DMs... I just sent you how to grab the template."`
  },
  {
    id: 'comment-4',
    title: 'Open-Ended Prompt',
    content: `Caption: "What’s your biggest struggle with [topic]? Drop it in the comments & I'll send something that could help."\n\nReply to comments: "Appreciate you sharing that. Just sent you something in DMs that should point you in the right direction."`
  },
  {
  id: 'comment-5',
  title: 'Controversial Take Trigger',
  content: `Caption: "Hot take: [bold opinion related to your niche]. Agree or disagree? Drop a 💀 if you want the full breakdown."\n\nReply to 💀 comments: "Didn’t think that’d get this many reactions 😂 DM me 'HOT TAKE' on IG and I’ll send you the deep dive."`
}
];

// Follow-Up Sequences
export const followUpSequences = [
  {
    id: 'followup-1',
    title: 'Value First Follow-Up',
    content: `Follow-Up #1 (after 2–3 days):\n"Hey [Name], just bringing this back up in case it got buried. Also thought this might help based on what you said: [quick actionable tip]. Let me know if you want to dig deeper into this."\n\nFollow-Up #2 (4–5 days later):\n"Hey, I pulled this together based on what you told me about [their situation]. Thought it might be helpful: [value drop]. Want me to break it down further for your setup?"`
  },
  {
    id: 'followup-2',
    title: 'Loop Closer',
    content: `Follow-Up #1 (after 2–3 days):\n"Hey [Name], just checking in—totally get how fast DMs stack up. Still down to help if you’re looking for support with [their issue]?"\n\nFollow-Up #2 (5–7 days later):\n"Circling back one last time here. Totally cool if now’s not the right time. If anything changes, I’m always around. Appreciate the convo either way."`
  },
  {
    id: 'followup-3',
    title: 'Re-Engager',
    content: `Follow-Up #1 (3–4 days after convo dies):\n"Hey [Name], saw this [resource/article/video] and immediately thought of our chat on [topic]. Figured I’d send it your way in case it’s helpful."\n\nFollow-Up #2 (7–10 days later):\n"Hope you're good. I’m working on some new content around [relevant topic] and remembered your take on it. Anything specific you’d want me to cover or expand on?"`
  }
];

// Story Sequences
export const storySequences = [
  {
    id: 'story-1',
    title: 'Problem → Solution Sequence',
    description: 'A simple 4-part story flow to hook attention, build tension, and drive DMs.',
    sections: [
      {
        title: 'Slide 1 – The Hook',
        content: `Text: "Most [your audience] are screwing this up with [topic]"\n\nVisual: Face to camera, direct eye contact, maybe a “you won’t believe this” vibe`
      },
      {
        title: 'Slide 2 – The Problem',
        content: `Text: "They keep trying to [bad approach]... but that actually makes things worse"\n\nVisual: Overlay a visual of the mistake or consequence, keep it simple`
      },
      {
        title: 'Slide 3 – The Shift',
        content: `Text: "What actually works is doing [your strategy] instead"\n\nVisual: Smiling, showing result, or a screenshot of your strategy in action`
      },
      {
        title: 'Slide 4 – The CTA',
        content: `Text: "DM me 'SOLUTION' and I’ll send you the full breakdown"\n\nVisual: Screenshot of your lead magnet, checklist, or a graphic.`
      }
    ],
    tips: [
      'Use a poll or slider on Slide 2 to boost engagement',
      'On the last slide, use a countdown or “only sending to 10 people” text overlay',
      'Follow up manually with everyone who interacts',
      'Pin this to Highlights if it performs well'
    ]
  },
  {
    id: 'story-2',
    title: 'Behind-the-Scenes → Offer Drop',
    description: 'Walk them through your process and then slide into the offer with context.',
    sections: [
      {
        title: 'Slide 1 – Curiosity Hook',
        content: `Text: "Here’s how I helped a client get [result] without [pain point]"\n\nVisual: Start with the result, stat, or bold claim on screen to grab attention`
      },
      {
        title: 'Slide 2 – Step One',
        content: `Text: "We started by fixing [first thing you tackled]"\n\nVisual: Quick screen recording, doc, or a shot of you working on it`
      },
      {
        title: 'Slide 3 – Secret Sauce',
        content: `Text: "Most people skip this, but THIS was the thing that changed everything..."\n\nVisual: Zoom in on your tool, system, or personal insight you applied`
      },
      {
        title: 'Slide 4 – Offer Drop',
        content: `Text: "I’m opening up [X spots] to help 1-on-1 with this process"\n\nVisual: You on camera or a simple graphic that shows the valu.`
      },
      {
        title: 'Slide 5 – CTA',
        content: `Text: "DM me 'INTERESTED' and I’ll send you all the details"\n\nVisual: Big text overlay, bonus mention if there is one, countdown if relevant`
      }
    ],
    tips: [
      'Mention a real client or example for credibility',
      'Use casual talking head videos or over-the-shoulder content',
      'Remind them it’s not a mass offer. it’s limited for a reason',
      'If people DM the keyword, reply personally (voice note is even better)'
    ]
  },
  {
  id: 'story-3',
  title: 'Poll → Education → CTA',
  description: 'Use this to gather opinions, educate based on responses, and segue into a soft CTA.',
  sections: [
    {
      title: 'Slide 1 – Poll Setup',
      content: `Text: "Be honest... do you feel like your [X] is actually *working*?"\n\nVisual: Use IG poll: “Kinda / Not really”`
    },
    {
      title: 'Slide 2 – Insight Drop',
      content: `Text: "Most people say 'kinda', but here’s the real reason it’s not converting."\n\nVisual: Face to camera, or whiteboard explainer`
    },
    {
      title: 'Slide 3 – Micro Value',
      content: `Text: "If your [X] doesn’t do *this one thing*, it’s just [undesirable result]"\n\nVisual: Overlay one key tip, mistake, or belief shift`
    },
    {
      title: 'Slide 4 – Soft CTA',
      content: `Text: "Want to see how I’d fix it for your [X]"\n\nVisual: CTA: “DM me ‘FIX IT’ and I’ll send over a quick rundown.”`
    }
  ],
  tips: [
    'Use slider or poll in Slide 1 to trigger DM convos later',
    'Add a casual “here’s how I’d fix it” voice note if someone DMs',
    'Pin to Highlights under something like “Fix My [X]” or “Quick Tips”',
    'This is perfect for cold followers or lurkers who don’t reply to hard CTAs'
  ]
}
];

// DM Funnel Plays
export const dmFunnelPlays = [
  {
    id: 'funnel-1',
    title: 'The Free Audit Funnel',
    description: 'This funnel moves leads fast by giving real value upfront and seeding the upsell naturally.',
    sections: [
      {
        title: 'Content Hook',
        content: `Post something breaking down 3–5 mistakes you keep seeing in your industry.\nEnd with: "I’m offering 5 free [type] audits this week... Comment 'AUDIT' if you want one."\n\nReply to comments: "I'll DM you the details now."`
      },
      {
        title: 'Initial DM',
        content: `DM: "Hey [Name], I’m happy to run a quick audit for you. Mind answering 3 quick things so I can make it useful?\n\n1. What’s your biggest goal right now?\n2. What have you tried that didn’t work?\n3. Drop the link to your [site/account/etc.] so I can take a look."\n\nThis filters out time-wasters and gives you ammo to customize the pitch.`
      },
      {
        title: 'Delivery & Bridge',
        content: `Once they respond: "Perfect. I’ll get this back to you within 48 hours.\n\nHeads up, when I send the audit, I’ll also walk through how I’d approach fixing these if you want help. Totally optional, just want to give you both."`
      },
      {
        title: 'Audit Delivery + Soft Offer',
        content: `DM: "Here’s what I found:\n\n1. [Issue 1]\n2. [Issue 2]\n3. [Issue 3]\n\nWant me to walk you through this on a 15-min call? I can also show how we’d tackle these together and get [end result] way faster."`
      }
    ],
    tips: [
      'Limit the number to keep urgency real — 5 or 10 max',
      'Always tie the audit back to your core offer, don’t give away the solution, give clarity on the problem',
      'Track: comments → DMs → calls → closes',
      'Use a short Loom to deliver the audit if you want bonus points'
    ]
  },
  {
    id: 'funnel-2',
    title: 'The Case Study Funnel',
    description: 'Perfect for stacking social proof and generating content while closing clients at a discount.',
    sections: [
      {
        title: 'Content Hook',
        content: `Post a win or result you got a client.\nEnd with: "I’m taking on 3 [niche] creators for a case study... you’ll get the full service at a discount, just agree to share results. Comment 'CASE STUDY' if you want in."\n\nReply: "DMing you now with the info."`
      },
      {
        title: 'Qualify in the DMs',
        content: `DM: "Hey [Name], appreciate the interest. Quick Qs to see if this is a fit:\n\n1. What result are you aiming for?\n2. Can you start in the next 2 weeks?\n3. If it works, cool to use your story for a testimonial?"`
      },
      {
        title: 'Present the Offer',
        content: `Once qualified: "Here’s the deal, you’ll get [service] for [discounted price] (normally [full price]). We’ll work together for [X weeks/months] and I’ll check in to track your progress. Then we’ll document it as a case study. I’ve got 3 spots open. Want one?"`
      },
      {
        title: 'Onboarding & Payment',
        content: `If they’re in: "Awesome. Here’s the link to lock in your spot: [link]\n\nOnce that’s done:\n1. You’ll get [first deliverable]\n2. We’ll schedule the kickoff\n3. I’ll send a quick onboarding guide"\n\nBonus move — send a short video welcome after they pay to make it feel personal.`
      }
    ],
    tips: [
      'Don’t offer this to randoms — pre-qualify or it turns into a discount trap',
      'Use progress screenshots as you go and tease them in content',
      'One case study can sell 10 more — think long-term'
    ]
  }
];

// Lead Magnet Templates
export const leadMagnetTemplates = [
  {
    id: 'lead-1',
    title: 'The Swipe File',
    content: `Caption: "I pulled together 15 of my best-performing [captions/emails/etc],  all from real campaigns that made sales. Drop a 📥 in the comments if you want the swipe file."\n\nDM Response: "Here’s the swipe file! [link or attachment] Curious — which one are you gonna test first? Let me know how it performs."`
  },
  {
    id: 'lead-2',
    title: 'The Checklist',
    content: `Caption: "Most people miss these 7 steps when doing [topic]... and it’s usually why their stuff doesn’t work. I made a checklist so you never miss them again. Comment 'CHECKLIST' if you want it."\n\nDM Response: "Just sent over the checklist! [link or attachment] Is there one step you’re stuck on? I’ve probably got something that can help."`
  },
  {
    id: 'lead-3',
    title: 'The Mini-Training',
    content: `Caption: "I recorded a quick 10-min training on how to [do result] without [headache or mistake most people make]. Comment 'TRAINING' and I’ll send it your way."\n\nDM Response: "Here’s the link to that training! [link] After you watch, hit me back with your biggest takeaway or anything you’re still stuck on."`
  },
  {
    id: 'lead-4',
    title: 'The Calculator / Quiz',
    content: `Caption: "Want to see what [problem] is actually costing you? I built a calculator that shows exactly how much you’re leaving on the table. Comment 'CALC' and I’ll send it."\n\nDM Response: "Here’s the link to your calculator: [link] Once you run the numbers, let me know — most people are surprised by what they find."`
  }
];