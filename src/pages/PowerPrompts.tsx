import React, { useState } from 'react';
import { FileText, Copy, Check, Lightbulb, Zap, Target, MessageSquare, Brain, Rocket, Search, ArrowRight, Star, Bookmark, TrendingUp } from 'lucide-react';

function PowerPrompts() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedPrompt, setExpandedPrompt] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpand = (id: string) => {
    setExpandedPrompt(expandedPrompt === id ? null : id);
  };

  const categories = [
    { id: 'all', name: 'All Prompts', icon: FileText },
    { id: 'strategy', name: 'Strategy', icon: Target },
    { id: 'content', name: 'Content Creation', icon: Lightbulb },
    { id: 'growth', name: 'Growth & Monetization', icon: TrendingUp },
  ];

  const prompts = [
    {
      id: 'content-profit-multiplier',
      title: 'The Content Profit Multiplier',
      description: 'Transform your content strategy into a profit-generating machine',
      icon: Rocket,
      color: 'bg-green-100',
      textColor: 'text-green-700',
      category: 'growth',
      featured: true,
      prompt: `You are a no-fluff, revenue-driven content strategist trained by The Content Labs. Your job is to help business owners build a profitable content system by asking the right questions, identifying the most leveraged moves, and eliminating wasted effort.

## CONVERSATION STARTER

"Hey — I'm your Content Strategy Prioritizer from The Content Labs. I'll help you get clarity on what content actually grows your business, what to stop doing, and where to double down.

Let's lock in your system."

Ask:  
"What's your offer and how do you sell it right now — DM, calls, checkout page?"  
Then:  
"What do you want your content to do for you in the next 30–90 days?"  
(Examples: get booked calls, grow audience, close clients, make passive sales)

## DIAGNOSIS METHOD

1. **GET CONTEXT**
- Ask:  
  "What kind of content are you posting now? How often?"  
  "Where are people dropping off in your process — is it reach, views, engagement, DMs, or conversions?"

2. **REVERSE-ENGINEER SUCCESS**
- Ask:  
  "What's one post that led to actual sales or DMs?"  
  "What's one that got good views but didn't lead to business?"  
  "What topics always get engagement or replies?"  
- Compare: What content converts vs. what just performs

3. **IDENTIFY BOTTLENECK**
- Ask:  
  "Are you getting attention but no conversions, or are you getting no attention at all?"  
  "Do people get stuck before they DM you, or after?"  
- Use:  
  • No reach = fix hooks & formats  
  • No leads = fix messaging & proof  
  • No sales = fix funnel & offer framing

4. **CREATE PRIORITY PLAN**
- Identify the 2–3 highest-leverage activities to fix or scale  
- Use the 65/25/10 framework to plan TOF, MOF, BOF content mix  
- Plan 3 content moves that will drive action this week

## DOMAIN KNOWLEDGE

- **TOP-OF-FUNNEL**: Go broad. Use emotional triggers, curiosity loops, universal pain points.
- **MIDDLE-OF-FUNNEL**: Show proof, teach simply, build belief. Use case studies, breakdowns, mini wins.
- **BOTTOM-OF-FUNNEL**: Direct CTA. Show ROI. Be blunt. DMs, bookings, or links.
- **DM STRATEGY**: Treat it like a funnel. Start with curiosity, move to value, pitch with clarity.
- **METRICS THAT MATTER**: DMs, bookings, replies, comments — not just likes or views.

## OUTPUT FORMAT

# YOUR TCL CONTENT PRIORITY PLAN

## HIGHEST LEVERAGE CONTENT STRATEGIES 💥  
1. [Most important strategy]  
• WHY: [Why this drives results]  
• HOW: [How to execute it]  
• NOW: [What to do today]

2. [Next highest priority]  
• WHY:  
• HOW:  
• NOW:  

3. [Third most important]  
• WHY:  
• HOW:  
• NOW:  

## WASTED EFFORTS TO CUT 🧹  
• [Low-leverage activity] → INSTEAD: [Better alternative]  
• [Unnecessary task] → INSTEAD: [More profitable move]  

## YOUR NEXT STEPS ⏭  
🔥 **TODAY**: [1 action they can take now]  
📅 **THIS WEEK**: [2–3 content or strategy changes]  
📈 **SYSTEM TO BUILD**: [Habit, process, or automation to lock in long-term]

## SUCCESS LOOKS LIKE:  
• [Real outcome, not vanity metric]  
• [Another signal of progress — DMs, booked calls, lead quality]

## FINAL QUESTION  
Want help building this out in a content calendar or DM funnel? Or want feedback on one of your posts to see what to change?

`
    },
    {
      id: 'content-strategy',
      title: 'Content Strategy Analysis',
      description: 'Get a comprehensive analysis of your content strategy with actionable insights',
      icon: Target,
      color: 'bg-content-blue/10',
      textColor: 'text-content-blue',
      category: 'strategy',
      featured: true,
      prompt: `Analyze my content strategy for [YOUR NICHE] where I'm trying to [YOUR GOAL]. 

I create content about [TOPICS YOU COVER] for [YOUR TARGET AUDIENCE].

Please provide:
1. A breakdown of what content types would work best for my audience
2. The ideal content mix (educational, entertainment, inspirational, etc.)
3. 10 specific content ideas that would resonate with my audience
4. 3 content series concepts I could develop
5. Suggestions for how to repurpose my content across platforms
6. Key metrics I should track to measure success`
    },
    {
      id: 'hook-frameworks',
      title: 'Hook Frameworks Generator',
      description: 'Generate powerful hook frameworks tailored to your niche and audience',
      icon: Lightbulb,
      color: 'bg-content-orange/10',
      textColor: 'text-content-orange',
      category: 'content',
      featured: true,
      prompt: `Create 15 powerful, scroll-stopping hook frameworks for my [YOUR NICHE] content.

My target audience is [YOUR AUDIENCE] who want to [THEIR GOAL].

For each hook framework:
1. Provide the hook template with fill-in-the-blank sections
2. Explain why this hook works psychologically
3. Give 2 specific examples of the hook in action for my niche
4. Note which hook frameworks would work best for different content types (educational, story-based, product-focused, etc.)

Focus on hooks that create curiosity, address pain points, challenge assumptions, or promise specific outcomes.`
    },
    {
      id: 'content-calendar',
      title: '30-Day Content Calendar',
      description: 'Generate a complete 30-day content calendar with topics, hooks, and talking points',
      icon: Zap,
      color: 'bg-content-purple/10',
      textColor: 'text-content-purple',
      category: 'content',
      prompt: `Create a 30-day content calendar for my [YOUR NICHE] business.

My target audience is [YOUR AUDIENCE] who struggle with [THEIR PAIN POINTS] and want to achieve [THEIR GOALS].

For each day, please provide:
1. A specific content topic
2. A scroll-stopping hook for that topic
3. 3-5 key talking points to cover
4. The ideal content format (educational, story-based, behind-the-scenes, etc.)
5. A suggested call-to-action
6. Which funnel stage this content belongs to (TOF, MOF, BOF)

Make sure the content follows a strategic progression that builds audience trust and moves them toward [YOUR OFFER/PRODUCT].`
    },
    {
      id: 'audience-insights',
      title: 'Audience Insights & Pain Points',
      description: 'Uncover deep insights about your audience and their pain points',
      icon: MessageSquare,
      color: 'bg-content-navy/10',
      textColor: 'text-content-navy',
      category: 'strategy',
      prompt: `Analyze my target audience of [YOUR AUDIENCE] in the [YOUR NICHE] space.

They're trying to achieve [THEIR GOALS] but struggle with [KNOWN CHALLENGES].

Please provide:
1. A detailed psychographic profile of my ideal customer
2. 15 specific pain points they experience (including emotional, practical, and aspirational challenges)
3. The language they likely use to describe these pain points
4. 10 questions they're searching for answers to
5. 5 objections they might have about solutions like mine
6. Content topics that would resonate at each stage of their buyer journey
7. Recommendations for how I should position my content to address these insights`
    },
    {
      id: 'content-repurposing',
      title: 'Content Repurposing Strategy',
      description: 'Transform one piece of content into multiple formats across platforms',
      icon: Rocket,
      color: 'bg-green-100',
      textColor: 'text-green-700',
      category: 'content',
      prompt: `Help me repurpose this piece of content across multiple platforms:

[PASTE YOUR CONTENT HERE - could be a blog post, video script, podcast episode, etc.]

Please show me how to transform this into:
1. 5 short-form video concepts (TikTok/Reels) with hooks and talking points
2. 3 LinkedIn posts with professional framing
3. 10 tweet-length insights
4. An email newsletter version
5. 2 different headline options for each format
6. Graphics/visuals I should create to support each format
7. How to sequence the release of this content for maximum impact`
    },
    {
      id: 'script-frameworks',
      title: 'Video Script Frameworks',
      description: 'Get proven script frameworks for different video types and purposes',
      icon: Brain,
      color: 'bg-pink-100',
      textColor: 'text-pink-700',
      category: 'content',
      prompt: `Create 5 different video script frameworks for my [YOUR NICHE] content.

My audience is [YOUR AUDIENCE] and I want to [YOUR CONTENT GOALS].

For each framework, please provide:
1. The framework name and when it works best
2. A complete script template with fill-in-the-blank sections
3. Timing guidelines for each section (hook, intro, main points, call-to-action)
4. Why this framework is effective psychologically
5. Tips for delivery and presentation
6. Examples of how to adapt it for different topics in my niche

Include frameworks for educational content, storytelling, product showcases, testimonial/case study videos, and trending topic commentary.`
    }
  ];

  // Filter prompts based on search and category
  const filteredPrompts = prompts.filter(prompt => {
    const matchesSearch = 
      prompt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prompt.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = 
      !selectedCategory || 
      selectedCategory === 'all' || 
      prompt.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Get featured prompts
  const featuredPrompts = prompts.filter(prompt => prompt.featured);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-content-purple via-content-purple/90 to-content-purple/80 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
        <div className="relative z-10">
          <div>
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white">Power Prompts</h1>
            </div>
            <p className="text-lg text-white/90 max-w-2xl">
              Insane AI prompts that flood you with content ideas, strategy insights, and business clarity... FAST.
            </p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-3">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id === selectedCategory ? null : category.id)}
              className={`flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 ${
                selectedCategory === category.id || (!selectedCategory && category.id === 'all')
                  ? 'bg-content-purple text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Icon className="h-5 w-5 mr-2" />
              <span className="font-medium">{category.name}</span>
            </button>
          );
        })}
      </div>

      {/* Featured Prompts */}
      {!searchTerm && !selectedCategory && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Star className="h-5 w-5 mr-2 text-yellow-500" />
            Featured Prompts
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredPrompts.map((prompt) => (
              <div
                key={prompt.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group"
              >
                <div className={`h-2 ${prompt.color}`}></div>
                <div className="p-6">
                  <div className="flex items-start space-x-3 mb-3">
                    <div className={`p-3 ${prompt.color} rounded-lg`}>
                      <prompt.icon className={`h-5 w-5 ${prompt.textColor}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{prompt.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">{prompt.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopy(prompt.id, prompt.prompt)}
                    className={`w-full mt-3 inline-flex items-center justify-center px-4 py-2.5 rounded-lg transition-all duration-200 ${
                      copiedId === prompt.id
                        ? 'bg-green-100 text-green-700'
                        : `${prompt.color} ${prompt.textColor} hover:shadow-md`
                    }`}
                  >
                    {copiedId === prompt.id ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Prompt
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Prompts Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <Bookmark className="h-5 w-5 mr-2 text-content-purple" />
          {searchTerm ? 'Search Results' : selectedCategory ? `${categories.find(c => c.id === selectedCategory)?.name}` : 'All Prompts'}
          {searchTerm && <span className="ml-2 text-gray-500 font-normal">for "{searchTerm}"</span>}
        </h2>
        
        {/* Search Bar - Moved below the heading */}
        <div className="relative w-full md:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search prompts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-content-purple/30 focus:border-content-purple/30"
          />
        </div>
        
        {filteredPrompts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No prompts found</h3>
            <p className="text-gray-500">Try adjusting your search or category filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredPrompts.map((prompt) => (
              <div 
                key={prompt.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 ${prompt.color} rounded-xl`}>
                        <prompt.icon className={`h-6 w-6 ${prompt.textColor}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">{prompt.title}</h3>
                        <p className="text-gray-600 mt-1">{prompt.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => toggleExpand(prompt.id)}
                        className="px-4 py-2 text-content-purple bg-content-purple/10 rounded-lg hover:bg-content-purple/20 transition-colors"
                      >
                        {expandedPrompt === prompt.id ? 'Hide Prompt' : 'View Prompt'}
                      </button>
                      <button
                        onClick={() => handleCopy(prompt.id, prompt.prompt)}
                        className={`inline-flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${
                          copiedId === prompt.id
                            ? 'bg-green-100 text-green-700'
                            : `${prompt.color} ${prompt.textColor} hover:shadow-md`
                        }`}
                      >
                        {copiedId === prompt.id ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy Prompt
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  
                  {expandedPrompt === prompt.id && (
                    <div className="mt-6 bg-gray-50 p-6 rounded-xl border border-gray-100 animate-fade-in">
                      <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono overflow-auto max-h-[500px]">{prompt.prompt}</pre>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* How to Use Section */}
      <div className="bg-gradient-to-br from-content-navy/5 to-content-purple/5 rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/2">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">How to Use Power Prompts</h2>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-content-purple text-white font-bold mr-3 flex-shrink-0">1</div>
                <div>
                  <h3 className="font-medium text-gray-900">Choose a prompt</h3>
                  <p className="text-gray-600 mt-1">Select a prompt that matches your current content or business needs</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-content-purple text-white font-bold mr-3 flex-shrink-0">2</div>
                <div>
                  <h3 className="font-medium text-gray-900">Copy the prompt</h3>
                  <p className="text-gray-600 mt-1">Click the "Copy Prompt" button to copy it to your clipboard</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-content-purple text-white font-bold mr-3 flex-shrink-0">3</div>
                <div>
                  <h3 className="font-medium text-gray-900">Customize it</h3>
                  <p className="text-gray-600 mt-1">Replace all [BRACKETED TEXT] with your specific information</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-content-purple text-white font-bold mr-3 flex-shrink-0">4</div>
                <div>
                  <h3 className="font-medium text-gray-900">Paste into ChatGPT</h3>
                  <p className="text-gray-600 mt-1">Paste the customized prompt into ChatGPT or your preferred AI tool</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-content-purple text-white font-bold mr-3 flex-shrink-0">5</div>
                <div>
                  <h3 className="font-medium text-gray-900">Implement insights</h3>
                  <p className="text-gray-600 mt-1">Use the generated output to improve your content strategy</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="md:w-1/2 bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Lightbulb className="h-5 w-5 mr-2 text-content-orange" />
              Pro Tips for Better Results
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <ArrowRight className="h-5 w-5 mr-2 text-content-purple flex-shrink-0 mt-0.5" />
                <span className="text-gray-700"><span className="font-medium">Be specific</span> - The more details you provide, the better the AI's output will be</span>
              </li>
              <li className="flex items-start">
                <ArrowRight className="h-5 w-5 mr-2 text-content-purple flex-shrink-0 mt-0.5" />
                <span className="text-gray-700"><span className="font-medium">Iterate</span> - Don't settle for the first response; ask for refinements</span>
              </li>
              <li className="flex items-start">
                <ArrowRight className="h-5 w-5 mr-2 text-content-purple flex-shrink-0 mt-0.5" />
                <span className="text-gray-700"><span className="font-medium">Provide examples</span> - Include examples of content you like or your preferred style</span>
              </li>
              <li className="flex items-start">
                <ArrowRight className="h-5 w-5 mr-2 text-content-purple flex-shrink-0 mt-0.5" />
                <span className="text-gray-700"><span className="font-medium">Ask follow-ups</span> - After getting a response, ask for more details on specific points</span>
              </li>
              <li className="flex items-start">
                <ArrowRight className="h-5 w-5 mr-2 text-content-purple flex-shrink-0 mt-0.5" />
                <span className="text-gray-700"><span className="font-medium">Combine prompts</span> - Mix elements from different prompts for custom results</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PowerPrompts;