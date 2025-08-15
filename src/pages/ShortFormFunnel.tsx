import React, { useState, useEffect } from 'react';
import { 
  Layers, Info, Video, ArrowRight, ChevronDown, ChevronUp, ExternalLink, 
  Copy, Check, Play, BookOpen, Target, TrendingUp, Menu, X, 
  Lightbulb, MessageSquare, Rocket, Zap, CheckCircle, XCircle, Clock,
  Calendar
} from 'lucide-react';

interface FunnelStage {
  id: string;
  name: string;
  percentage: number;
  color: string;
  description: string;
  purpose: string;
  examples: {
    text: string[];
    video: string[];
  };
}

const funnelStages: FunnelStage[] = [
  {
    id: 'tof',
    name: 'Top of Funnel',
    percentage: 65,
    color: '#ff9f1c', // content-orange
    description: 'Broad topics, trending hooks, mass appeal content that attracts new viewers.',
    purpose: 'The goal is to grab attention and build awareness. You don\'t need to "teach" here, just relate and attract.',
    examples: {
      text: [
        "\"The one thing every woman over 40 needs to hear about weight loss.\"",
        "\"Inside the $10M home that broke Zillow.\"",
        "\"This AI tool writes your video scripts in 10 seconds.\""
      ],
      video: [
        "https://www.tiktok.com/@evhandd/video/7485384333226790186",
        "https://www.tiktok.com/@evhandd/video/7326180688540028203"
      ]
    }
  },
  {
    id: 'mof',
    name: 'Middle of Funnel',
    percentage: 25,
    color: '#0099ff', // content-blue
    description: 'Tactical, educational, niche-relevant content that builds authority and trust.',
    purpose: 'Educate your audience and position yourself as an expert. Show them you understand their problems and have solutions.',
    examples: {
      text: [
        "\"Why lifting weights is safer than cardio after 40 (and how to start).\"",
        "\"3 things every high-income buyer should do before their first showing\"",
        "\"Here's how I automated 80% of my content process with one tool.\""
      ],
      video: [
        "https://www.tiktok.com/@evhandd/video/7481657991842893099",
        "https://www.tiktok.com/@evhandd/video/7464717416757562667"
      ]
    }
  },
  {
    id: 'bof',
    name: 'Bottom of Funnel',
    percentage: 10,
    color: '#4a2c94', // content-dark-purple
    description: 'Direct CTA, testimonials, transformations, and content that closes deals.',
    purpose: 'Convert viewers into customers. Show proof, address objections, and make clear offers.',
    examples: {
      text: [
        "\"My client lost 20 lbs and reversed her joint pain in 90 days—here's how.\"",
        "\"How I closed a $5M deal off-market in 48 hours\"",
        "\"This tool helped a coach make $14K from 2 videos—here's how\""
      ],
      video: [
        "https://www.tiktok.com/@evhandd/video/7489211511043444014",
        "https://www.tiktok.com/@evhandd/video/7485135074414071086"
      ]
    }
  }
];

const PLATFORMS = [
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: TrendingUp,
    gradient: 'from-black/5 to-pink-500/10'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: Video,
    gradient: 'from-pink-500/10 to-purple-500/10'
  }
];

function ShortFormFunnel() {
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'what' | 'why' | 'ideas' | 'examples'>('what');
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);
  const [copiedExample, setCopiedExample] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setScrollPosition(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleStage = (stageId: string) => {
    if (expandedStage === stageId) {
      setExpandedStage(null);
    } else {
      setExpandedStage(stageId);
      setActiveTab('what');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedExample(text);
    setTimeout(() => setCopiedExample(null), 2000);
  };

  const getStageIcon = (stageId: string) => {
    switch(stageId) {
      case 'tof': return <Play className="h-5 w-5" />;
      case 'mof': return <BookOpen className="h-5 w-5" />;
      case 'bof': return <Target className="h-5 w-5" />;
      default: return <Info className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
        </div>
        
        <div className="relative z-10 py-20 px-6 md:px-12 lg:px-16 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="md:w-1/2 space-y-6">
              <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium border border-white/20 mb-4">
                <Layers className="h-4 w-4 mr-2" />
                Content Strategy Framework
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
                Short Form <span className="text-content-accent">Funnel</span> Strategy
              </h1>
              <p className="text-xl text-white/90 leading-relaxed">
                Strategically distribute your content to guide viewers from discovery to conversion
              </p>
              
              <div className="flex flex-wrap gap-3 mt-8">
                <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                  <div className="w-4 h-4 rounded-full bg-[#ff9f1c]"></div>
                  <span className="text-white font-medium">TOF (65%)</span>
                </div>
                <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                  <div className="w-4 h-4 rounded-full bg-[#0099ff]"></div>
                  <span className="text-white font-medium">MOF (25%)</span>
                </div>
                <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                  <div className="w-4 h-4 rounded-full bg-[#4a2c94]"></div>
                  <span className="text-white font-medium">BOF (10%)</span>
                </div>
              </div>
              
              <div className="pt-8">
                <a 
                  href="#funnel-details" 
                  className="inline-flex items-center px-6 py-3 bg-white text-content-navy font-bold rounded-xl hover:bg-white/90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                >
                  <Layers className="h-5 w-5 mr-2" />
                  Explore the Funnel
                </a>
              </div>
            </div>
            
            <div className="md:w-1/2 relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-content-orange/20 via-content-blue/20 to-content-purple/20 rounded-3xl blur-lg opacity-70"></div>
              <div className="relative bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-8 shadow-2xl">
                <div className="space-y-6">
                  {funnelStages.map((stage, index) => (
                    <div 
                      key={stage.id}
                      className="relative overflow-hidden rounded-xl transition-all duration-500"
                      style={{ 
                        backgroundColor: `${stage.color}20`,
                        borderLeft: `4px solid ${stage.color}`,
                        boxShadow: `0 4px 12px ${stage.color}30`
                      }}
                    >
                      <div className="p-4 flex items-center justify-between bg-white/20 backdrop-blur-sm">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-lg" style={{ backgroundColor: `${stage.color}40` }}>
                            {getStageIcon(stage.id)}
                          </div>
                          <div>
                            <h3 className="font-bold text-white text-shadow-sm">{stage.name}</h3>
                            <p className="text-sm text-white/90">{stage.percentage}% of content</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-24 h-2 bg-white/20 rounded-full overflow-hidden"
                          >
                            <div 
                              className="h-full rounded-full"
                              style={{ 
                                backgroundColor: stage.color,
                                width: `${stage.percentage}%`
                              }}
                            ></div>
                          </div>
                          <ChevronDown className="h-5 w-5 opacity-70" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div id="funnel-details" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Introduction Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-12">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">The 65/25/10 Content Funnel</h2>
            <p className="text-lg text-gray-700 mb-8">
              The short-form content funnel is a strategic approach to content distribution that guides viewers from discovery to conversion. By following the 65/25/10 ratio, you'll create a balanced content strategy that attracts new viewers, builds trust, and drives conversions.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="bg-gradient-to-br from-[#ff9f1c]/5 to-[#ff9f1c]/10 p-6 rounded-xl border border-[#ff9f1c]/20">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 rounded-lg bg-[#ff9f1c]/20">
                    <Play className="h-5 w-5 text-[#ff9f1c]" />
                  </div>
                  <h3 className="font-bold text-gray-900">Top of Funnel</h3>
                </div>
                <p className="text-gray-700 mb-3">Broad, attention-grabbing content that attracts new viewers to your profile.</p>
                <div className="text-[#ff9f1c] font-medium text-sm">65% of your content</div>
              </div>
              
              <div className="bg-gradient-to-br from-[#0099ff]/5 to-[#0099ff]/10 p-6 rounded-xl border border-[#0099ff]/20">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 rounded-lg bg-[#0099ff]/20">
                    <BookOpen className="h-5 w-5 text-[#0099ff]" />
                  </div>
                  <h3 className="font-bold text-gray-900">Middle of Funnel</h3>
                </div>
                <p className="text-gray-700 mb-3">Educational content that builds trust and establishes your expertise.</p>
                <div className="text-[#0099ff] font-medium text-sm">25% of your content</div>
              </div>
              
              <div className="bg-gradient-to-br from-[#4a2c94]/5 to-[#4a2c94]/10 p-6 rounded-xl border border-[#4a2c94]/20">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 rounded-lg bg-[#4a2c94]/20">
                    <Target className="h-5 w-5 text-[#4a2c94]" />
                  </div>
                  <h3 className="font-bold text-gray-900">Bottom of Funnel</h3>
                </div>
                <p className="text-gray-700 mb-3">Conversion-focused content that drives action and sales.</p>
                <div className="text-[#4a2c94] font-medium text-sm">10% of your content</div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Funnel Visualization */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-12">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Interactive Funnel Breakdown</h2>
            
            <div className="relative mx-auto max-w-4xl">
              {/* Funnel Graphic */}
              <div className="relative flex flex-col items-center space-y-6 mb-12">
                {funnelStages.map((stage, index) => {
                  const isHovered = hoveredStage === stage.id;
                  const isExpanded = expandedStage === stage.id;
                  
                  return (
                    <div 
                      key={stage.id}
                      className={`
                        relative w-full cursor-pointer transition-all duration-500 
                        ${isExpanded ? 'scale-105 shadow-xl z-20' : isHovered ? 'scale-102 shadow-lg z-10' : 'shadow-md'}
                      `}
                      style={{ 
                        maxWidth: `${100 - (index * 15)}%`
                      }}
                      onClick={() => toggleStage(stage.id)}
                      onMouseEnter={() => setHoveredStage(stage.id)}
                      onMouseLeave={() => setHoveredStage(null)}
                    >
                      <div 
                        className={`
                          h-24 md:h-32 rounded-xl flex items-center justify-between p-6 md:p-8 text-white font-bold
                          transition-all duration-500 shadow-lg border border-white/20
                          ${isHovered || isExpanded ? 'shadow-2xl' : 'shadow-lg'}
                        `}
                        style={{ 
                          backgroundColor: stage.color,
                          boxShadow: isHovered || isExpanded ? `0 10px 25px -5px ${stage.color}60, 0 8px 10px -6px ${stage.color}40` : `0 4px 12px ${stage.color}40`
                        }}
                      >
                        <div className="flex items-center">
                          <div className="bg-white/30 p-3 rounded-lg mr-4 shadow-inner">
                            {getStageIcon(stage.id)}
                          </div>
                          <div className="flex flex-col items-start">
                            <div className="text-xl md:text-2xl font-bold text-white text-shadow-sm">{stage.name}</div>
                            <div className="text-base md:text-lg text-white/90">{stage.percentage}%</div>
                          </div>
                        </div>
                        <div className="bg-white/20 p-2 rounded-full shadow-inner">
                          {isExpanded ? 
                            <ChevronUp className="h-5 w-5" /> : 
                            <ChevronDown className="h-5 w-5" />
                          }
                        </div>
                      </div>
                      
                      {/* Quick Tooltip on Hover */}
                      {isHovered && !isExpanded && (
                        <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-12 bg-white rounded-lg shadow-xl p-3 z-30 w-full md:w-64 text-center animate-fade-in border border-gray-100">
                          <p className="text-sm text-gray-700">{stage.description}</p>
                          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 rotate-45 bg-white"></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Expanded Stage Details */}
              {expandedStage && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-6 md:p-8 mb-12 animate-fade-in">
                  {funnelStages.filter(stage => stage.id === expandedStage).map(stage => (
                    <div key={stage.id}>
                      <div className="flex items-center mb-6">
                        <div 
                          className="w-12 h-12 md:w-16 md:h-16 rounded-xl mr-4 flex items-center justify-center"
                          style={{ backgroundColor: stage.color }}
                        >
                          <div className="text-white">{getStageIcon(stage.id)}</div>
                        </div>
                        <div>
                          <h3 className="text-2xl md:text-3xl font-bold text-gray-900">{stage.name}</h3>
                          <p className="text-lg text-gray-600">{stage.percentage}% of your content strategy</p>
                        </div>
                      </div>
                      
                      {/* Tabs */}
                      <div className="relative mb-6">
                        {/* Mobile dropdown menu */}
                        {isMobile && (
                          <div className="relative">
                            <button
                              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                              className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 font-medium"
                            >
                              {activeTab === 'what' ? 'What It Is' : 
                               activeTab === 'why' ? 'Why It Matters' : 
                               activeTab === 'ideas' ? 'Content Ideas' : 'Examples'}
                              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                            </button>
                            
                            {mobileMenuOpen && (
                              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 z-20 animate-fade-in">
                                <button
                                  className={`w-full text-left px-4 py-3 text-sm font-medium ${activeTab === 'what' ? 'bg-gray-50 text-content-blue' : 'text-gray-700'}`}
                                  onClick={() => {
                                    setActiveTab('what');
                                    setMobileMenuOpen(false);
                                  }}
                                >
                                  What It Is
                                </button>
                                <button
                                  className={`w-full text-left px-4 py-3 text-sm font-medium ${activeTab === 'why' ? 'bg-gray-50 text-content-blue' : 'text-gray-700'}`}
                                  onClick={() => {
                                    setActiveTab('why');
                                    setMobileMenuOpen(false);
                                  }}
                                >
                                  Why It Matters
                                </button>
                                <button
                                  className={`w-full text-left px-4 py-3 text-sm font-medium ${activeTab === 'ideas' ? 'bg-gray-50 text-content-blue' : 'text-gray-700'}`}
                                  onClick={() => {
                                    setActiveTab('ideas');
                                    setMobileMenuOpen(false);
                                  }}
                                >
                                  Content Ideas
                                </button>
                                <button
                                  className={`w-full text-left px-4 py-3 text-sm font-medium ${activeTab === 'examples' ? 'bg-gray-50 text-content-blue' : 'text-gray-700'}`}
                                  onClick={() => {
                                    setActiveTab('examples');
                                    setMobileMenuOpen(false);
                                  }}
                                >
                                  Examples
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {/* Desktop tabs */}
                        {!isMobile && (
                          <div className="flex border-b border-gray-200">
                            <button
                              className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === 'what' ? 'border-b-2 border-content-blue text-content-blue' : 'text-gray-500 hover:text-gray-700'}`}
                              onClick={() => setActiveTab('what')}
                            >
                              What It Is
                            </button>
                            <button
                              className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === 'why' ? 'border-b-2 border-content-blue text-content-blue' : 'text-gray-500 hover:text-gray-700'}`}
                              onClick={() => setActiveTab('why')}
                            >
                              Why It Matters
                            </button>
                            <button
                              className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === 'ideas' ? 'border-b-2 border-content-blue text-content-blue' : 'text-gray-500 hover:text-gray-700'}`}
                              onClick={() => setActiveTab('ideas')}
                            >
                              Content Ideas
                            </button>
                            <button
                              className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${activeTab === 'examples' ? 'border-b-2 border-content-blue text-content-blue' : 'text-gray-500 hover:text-gray-700'}`}
                              onClick={() => setActiveTab('examples')}
                            >
                              Examples
                            </button>
                          </div>
                        )}
                      </div>
                      
                      {/* Tab Content */}
                      <div className="py-4">
                        {activeTab === 'what' && (
                          <div className="prose prose-lg max-w-none">
                            <p className="text-gray-700 text-lg leading-relaxed">{stage.description}</p>
                            
                            <div className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100 shadow-sm">
                              <h4 className="text-xl font-semibold mb-4 text-gray-900">Key Characteristics:</h4>
                              <ul className="space-y-4">
                                {stage.id === 'tof' && (
                                  <>
                                    <li className="flex items-start">
                                      <span className="text-content-orange font-bold mr-3">•</span>
                                      <span className="text-gray-700">Broad appeal, trending topics, and attention-grabbing hooks</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-orange font-bold mr-3">•</span>
                                      <span className="text-gray-700">Entertaining, relatable, and shareable content</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-orange font-bold mr-3">•</span>
                                      <span className="text-gray-700">Focus on stopping the scroll and creating initial interest</span>
                                    </li>
                                  </>
                                )}
                                {stage.id === 'mof' && (
                                  <>
                                    <li className="flex items-start">
                                      <span className="text-content-blue font-bold mr-3">•</span>
                                      <span className="text-gray-700">Educational, informative, and solution-oriented</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-blue font-bold mr-3">•</span>
                                      <span className="text-gray-700">Demonstrates expertise and builds credibility</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-blue font-bold mr-3">•</span>
                                      <span className="text-gray-700">Addresses specific pain points and questions</span>
                                    </li>
                                  </>
                                )}
                                {stage.id === 'bof' && (
                                  <>
                                    <li className="flex items-start">
                                      <span className="text-content-dark-purple font-bold mr-3">•</span>
                                      <span className="text-gray-700">Clear calls to action and conversion-focused</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-dark-purple font-bold mr-3">•</span>
                                      <span className="text-gray-700">Testimonials, case studies, and social proof</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-dark-purple font-bold mr-3">•</span>
                                      <span className="text-gray-700">Addresses objections and showcases transformations</span>
                                    </li>
                                  </>
                                )}
                              </ul>
                            </div>
                          </div>
                        )}
                        
                        {activeTab === 'why' && (
                          <div className="prose prose-lg max-w-none">
                            <p className="text-gray-700 text-lg leading-relaxed">{stage.purpose}</p>
                            
                            <div className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100 shadow-sm">
                              <h4 className="text-xl font-semibold mb-4 text-gray-900">Strategic Value:</h4>
                              <ul className="space-y-4">
                                {stage.id === 'tof' && (
                                  <>
                                    <li className="flex items-start">
                                      <span className="text-content-orange font-bold mr-3">•</span>
                                      <span className="text-gray-700">Expands your audience reach and increases visibility</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-orange font-bold mr-3">•</span>
                                      <span className="text-gray-700">Creates initial brand awareness and recognition</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-orange font-bold mr-3">•</span>
                                      <span className="text-gray-700">Feeds your algorithm with high-engagement content</span>
                                    </li>
                                  </>
                                )}
                                {stage.id === 'mof' && (
                                  <>
                                    <li className="flex items-start">
                                      <span className="text-content-blue font-bold mr-3">•</span>
                                      <span className="text-gray-700">Builds trust and positions you as an authority</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-blue font-bold mr-3">•</span>
                                      <span className="text-gray-700">Nurtures audience from casual viewers to engaged followers</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-blue font-bold mr-3">•</span>
                                      <span className="text-gray-700">Creates deeper connection through value-driven content</span>
                                    </li>
                                  </>
                                )}
                                {stage.id === 'bof' && (
                                  <>
                                    <li className="flex items-start">
                                      <span className="text-content-dark-purple font-bold mr-3">•</span>
                                      <span className="text-gray-700">Converts engaged audience into customers or clients</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-dark-purple font-bold mr-3">•</span>
                                      <span className="text-gray-700">Provides social proof and reduces purchase anxiety</span>
                                    </li>
                                    <li className="flex items-start">
                                      <span className="text-content-dark-purple font-bold mr-3">•</span>
                                      <span className="text-gray-700">Creates urgency and motivates action</span>
                                    </li>
                                  </>
                                )}
                              </ul>
                            </div>
                          </div>
                        )}
                       
                       {activeTab === 'ideas' && (
                         <div className="space-y-6">
                           <div className="prose prose-lg max-w-none">
                             <p className="text-gray-700 text-lg leading-relaxed mb-8">Here are 5 content ideas you can use for your {stage.name} content:</p>
                             
                             <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                               <ul className="divide-y divide-gray-100">
                                 {stage.id === 'tof' && (
                                   <>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-orange/20 flex items-center justify-center mr-3 text-content-orange">1</span>
                                         Trends / Trending News
                                       </h5>
                                       <p className="text-gray-600 ml-11">Jump on a trending challenge or sound that's relevant to your niche, adding your unique twist to capture attention. Or leverage the existing buzz around a popular topic / person to command attention.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-orange/20 flex items-center justify-center mr-3 text-content-orange">2</span>
                                         Myth-Busting Series
                                       </h5>
                                       <p className="text-gray-600 ml-11">Debunk common misconceptions in your industry with attention-grabbing hooks like "The BIGGEST lie about [your niche]."</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-orange/20 flex items-center justify-center mr-3 text-content-orange">3</span>
                                         Day-in-the-Life Content
                                       </h5>
                                       <p className="text-gray-600 ml-11">Show behind-the-scenes of your business or profession with an entertaining, relatable approach.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-orange/20 flex items-center justify-center mr-3 text-content-orange">4</span>
                                         Surprising Facts Series
                                       </h5>
                                       <p className="text-gray-600 ml-11">Share shocking or little-known facts about your industry that make viewers stop scrolling.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-orange/20 flex items-center justify-center mr-3 text-content-orange">5</span>
                                         Before/After Teaser
                                       </h5>
                                       <p className="text-gray-600 ml-11">Show dramatic transformations or results without revealing all the details, encouraging viewers to follow for more.</p>
                                     </li>
                                   </>
                                 )}
                                 {stage.id === 'mof' && (
                                   <>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-blue/20 flex items-center justify-center mr-3 text-content-blue">1</span>
                                         Step-by-Step Tutorial
                                       </h5>
                                       <p className="text-gray-600 ml-11">Create a concise how-to guide that solves a specific problem your audience faces.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-blue/20 flex items-center justify-center mr-3 text-content-blue">2</span>
                                         Product/Service Comparison
                                       </h5>
                                       <p className="text-gray-600 ml-11">Objectively compare different options in your niche, highlighting pros and cons of each.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-blue/20 flex items-center justify-center mr-3 text-content-blue">3</span>
                                         Common Mistakes to Avoid
                                       </h5>
                                       <p className="text-gray-600 ml-11">Outline frequent errors people make in your industry and how to prevent them.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-blue/20 flex items-center justify-center mr-3 text-content-blue">4</span>
                                         Expert Tips Series
                                       </h5>
                                       <p className="text-gray-600 ml-11">Share insider knowledge and professional tips that demonstrate your expertise.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-blue/20 flex items-center justify-center mr-3 text-content-blue">5</span>
                                         FAQ Answers
                                       </h5>
                                       <p className="text-gray-600 ml-11">Address the most common questions you receive about your products, services, or industry.</p>
                                     </li>
                                   </>
                                 )}
                                 {stage.id === 'bof' && (
                                   <>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-dark-purple/20 flex items-center justify-center mr-3 text-content-dark-purple">1</span>
                                         Client Success Stories
                                       </h5>
                                       <p className="text-gray-600 ml-11">Showcase real results and testimonials from satisfied customers with specific outcomes.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-dark-purple/20 flex items-center justify-center mr-3 text-content-dark-purple">2</span>
                                         Limited-Time Offer Announcement
                                       </h5>
                                       <p className="text-gray-600 ml-11">Create urgency with a special promotion or discount with a clear expiration date.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-dark-purple/20 flex items-center justify-center mr-3 text-content-dark-purple">3</span>
                                         Product Demo with Results
                                       </h5>
                                       <p className="text-gray-600 ml-11">Show your product or service in action with clear before/after results or benefits.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-dark-purple/20 flex items-center justify-center mr-3 text-content-dark-purple">4</span>
                                         Objection Handling
                                       </h5>
                                       <p className="text-gray-600 ml-11">Address common concerns or objections potential customers might have about your offering.</p>
                                     </li>
                                     <li className="p-5 hover:bg-gray-50 transition-colors">
                                       <h5 className="font-semibold text-gray-900 text-lg mb-2 flex items-center">
                                         <span className="flex-shrink-0 w-8 h-8 rounded-full bg-content-dark-purple/20 flex items-center justify-center mr-3 text-content-dark-purple">5</span>
                                         Direct Call-to-Action
                                       </h5>
                                       <p className="text-gray-600 ml-11">Clearly explain how to work with you, buy your product, or take the next step with specific instructions.</p>
                                     </li>
                                   </>
                                 )}
                               </ul>
                             </div>
                           </div>
                         </div>
                       )}
                        
                        {activeTab === 'examples' && (
                          <div className="space-y-8">
                            <div className="space-y-6">
                              <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                                <MessageSquare className="h-5 w-5 mr-2" style={{ color: stage.color }} />
                                Text Examples
                              </h4>
                              <div className="grid grid-cols-1 gap-4">
                                {stage.examples.text.map((example, i) => (
                                  <div 
                                    key={i} 
                                    className="bg-gray-50 p-5 rounded-xl text-base border border-gray-100 hover:shadow-md transition-all duration-300 relative group"
                                  >
                                    <p className="text-gray-800 font-medium pr-10">{example}</p>
                                    <button
                                      onClick={() => copyToClipboard(example)}
                                      className="absolute top-3 right-3 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                      title="Copy to clipboard"
                                    >
                                      {copiedExample === example ? 
                                        <Check className="h-5 w-5 text-green-500" /> : 
                                        <Copy className="h-5 w-5" />
                                      }
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                                <Video className="h-5 w-5 mr-2" style={{ color: stage.color }} />
                                Video Examples
                              </h4>
                              <div className="grid grid-cols-1 gap-4">
                                {stage.examples.video.map((url, i) => (
                                  <a 
                                    key={i}
                                    href={url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between bg-gray-50 p-5 rounded-xl text-base border border-gray-100 hover:shadow-md transition-all duration-300 group"
                                    style={{ borderLeft: `4px solid ${stage.color}` }}
                                  >
                                    <div className="flex items-center">
                                      <div className="p-3 rounded-lg mr-4" style={{ backgroundColor: `${stage.color}20` }}>
                                        <Play className="h-5 w-5" style={{ color: stage.color }} />
                                      </div>
                                      <span className="font-medium text-gray-800">Example Video {i+1}</span>
                                    </div>
                                    <ExternalLink className="h-5 w-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Distribution Strategy */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Content Distribution Strategy</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {funnelStages.map((stage) => {
              const Icon = stage.id === 'tof' ? Play : stage.id === 'mof' ? BookOpen : Target;
              
              return (
                <div key={stage.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 overflow-hidden">
                  <div className="h-2" style={{ backgroundColor: stage.color }}></div>
                  <div className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="p-3 rounded-lg" style={{ backgroundColor: `${stage.color}20` }}>
                        <Icon className="h-6 w-6" style={{ color: stage.color }} />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {stage.id === 'tof' ? 'TOF (Top of Funnel)' : 
                         stage.id === 'mof' ? 'MOF (Middle of Funnel)' : 
                         'BOF (Bottom of Funnel)'}
                      </h3>
                    </div>
                    
                    <div className="mb-4">
                      <div className="text-sm font-medium text-gray-500 mb-1">Content Allocation</div>
                      <div className="text-2xl font-bold" style={{ color: stage.color }}>{stage.percentage}% of your content</div>
                    </div>
                    
                    <div className="mb-6">
                      <p className="text-gray-700">
                        {stage.id === 'tof' ? 
                          'Attract new viewers with broad, engaging content that stops the scroll.' : 
                         stage.id === 'mof' ? 
                          'Build trust with educational, value-driven content that showcases expertise.' : 
                          'Convert with testimonials, case studies, and direct calls to action.'}
                      </p>
                    </div>
                    
                    <div className="flex items-center">
                      <div 
                        className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium"
                        style={{ 
                          backgroundColor: `${stage.color}20`,
                          color: stage.color
                        }}
                      >
                        {stage.id === 'tof' ? 'Broad appeal, high reach' : 
                         stage.id === 'mof' ? 'Educational, trust-building' : 
                         'Conversion-focused'}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Best Practices Section */}
        <div className="bg-gradient-to-br from-content-navy/5 to-content-purple/5 rounded-2xl shadow-lg border border-content-purple/10 p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Best Practices for Funnel Success</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <div className="flex items-center space-x-4 mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Do's</h3>
              </div>
              
              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5 mr-3">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-gray-700">Maintain the 65/25/10 ratio for a balanced strategy</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5 mr-3">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-gray-700">Adapt content to each platform's specific audience</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5 mr-3">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-gray-700">Use analytics to refine your strategy over time</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5 mr-3">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-gray-700">Match CTAs to the appropriate funnel stage</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5 mr-3">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-gray-700">Repurpose successful content across funnel stages</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <div className="flex items-center space-x-4 mb-4">
                <div className="p-3 bg-red-100 rounded-lg">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Don'ts</h3>
              </div>
              
              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center mt-0.5 mr-3">
                    <X className="h-4 w-4 text-red-600" />
                  </div>
                  <span className="text-gray-700">Don't pitch your offer in TOF content</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center mt-0.5 mr-3">
                    <X className="h-4 w-4 text-red-600" />
                  </div>
                  <span className="text-gray-700">Don't neglect any stage of the funnel</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center mt-0.5 mr-3">
                    <X className="h-4 w-4 text-red-600" />
                  </div>
                  <span className="text-gray-700">Don't create content without a clear funnel strategy</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center mt-0.5 mr-3">
                    <X className="h-4 w-4 text-red-600" />
                  </div>
                  <span className="text-gray-700">Don't use the same hook style for all funnel stages</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center mt-0.5 mr-3">
                    <X className="h-4 w-4 text-red-600" />
                  </div>
                  <span className="text-gray-700">Don't forget to track performance by funnel stage</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Implementation Guide */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-12">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Implementation Guide</h2>
            
            <div className="max-w-3xl mx-auto">
              <div className="space-y-8">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-content-navy flex items-center justify-center mr-4 mt-1">
                    <span className="text-white font-bold">1</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Audit Your Current Content</h3>
                    <p className="text-gray-700 mb-4">
                      Review your existing content and categorize it by funnel stage. Identify gaps in your strategy and areas where you need to create more content.
                    </p>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-medium text-gray-900 mb-2">Quick Tip:</h4>
                      <p className="text-gray-600 text-sm">
                        Use a spreadsheet to track your content by funnel stage, platform, and performance metrics. This will help you identify patterns and optimize your strategy.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-content-navy flex items-center justify-center mr-4 mt-1">
                    <span className="text-white font-bold">2</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Plan Your Content Mix</h3>
                    <p className="text-gray-700 mb-4">
                      Create a content calendar that follows the 65/25/10 ratio. For every 10 pieces of content, aim for 6-7 TOF, 2-3 MOF, and 1 BOF.
                    </p>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-medium text-gray-900 mb-2">Content Planning Example:</h4>
                      <div className="grid grid-cols-10 gap-2">
                        {[...Array(10)].map((_, i) => (
                          <div 
                            key={i} 
                            className="h-8 rounded-md flex items-center justify-center text-white text-xs font-bold"
                            style={{ 
                              backgroundColor: i < 6 ? '#ff9f1c' : i < 9 ? '#0099ff' : '#4a2c94'
                            }}
                          >
                            {i < 6 ? 'T' : i < 9 ? 'M' : 'B'}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-content-navy flex items-center justify-center mr-4 mt-1">
                    <span className="text-white font-bold">3</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Create Platform-Specific Content</h3>
                    <p className="text-gray-700 mb-4">
                      Adapt your content for each platform while maintaining the funnel strategy. Different platforms may require different approaches, but the funnel concept remains the same.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {PLATFORMS.map(platform => (
                        <div key={platform.id} className={`bg-gradient-to-br ${platform.gradient} p-4 rounded-lg border border-gray-100`}>
                          <div className="flex items-center space-x-3 mb-2">
                            <platform.icon className="h-5 w-5 text-gray-700" />
                            <h4 className="font-medium text-gray-900">{platform.name}</h4>
                          </div>
                          <p className="text-gray-600 text-sm">
                            {platform.id === 'tiktok' ? 
                              
                              'Focus on trending sounds, challenges, and raw authenticity.' :
                              'Emphasize visual quality and polished aesthetics.'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-content-navy flex items-center justify-center mr-4 mt-1">
                    <span className="text-white font-bold">4</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Measure and Optimize</h3>
                    <p className="text-gray-700 mb-4">
                      Track the performance of content at each funnel stage and adjust your strategy based on the results. Look for patterns in what resonates with your audience.
                    </p>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-medium text-gray-900 mb-2">Key Metrics by Funnel Stage:</h4>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start">
                          <span className="text-content-orange font-bold mr-2">•</span>
                          <span><strong>TOF:</strong> Views, reach, shares, new followers</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-content-blue font-bold mr-2">•</span>
                          <span><strong>MOF:</strong> Watch time, engagement rate, saves, comments</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-content-dark-purple font-bold mr-2">•</span>
                          <span><strong>BOF:</strong> Click-through rate, DMs, conversions, sales</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Frequently Asked Questions</h2>
            
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <details className="group">
                  <summary className="flex items-center justify-between p-5 cursor-pointer bg-white hover:bg-gray-50 transition-colors">
                    <h3 className="text-lg font-medium text-gray-900">What's the difference between TOF, MOF, and BOF content?</h3>
                    <span className="ml-6 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 group-open:rotate-180 transition-transform duration-300">
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    </span>
                  </summary>
                  <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                    <p className="text-gray-700">
                      TOF = get attention. MOF = build trust. BOF = drive action. Top-of-funnel content should be broad, entertaining, or educational—it's how you get discovered. MOF goes deeper: it proves you know your stuff. BOF is conversion content—testimonials, offers, case studies. Aim for 65% TOF, 25% MOF, 10% BOF. That mix builds momentum and makes sales.
                    </p>
                  </div>
                </details>
              </div>
              
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <details className="group">
                  <summary className="flex items-center justify-between p-5 cursor-pointer bg-white hover:bg-gray-50 transition-colors">
                    <h3 className="text-lg font-medium text-gray-900">How do I create content for each part of the funnel?</h3>
                    <span className="ml-6 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 group-open:rotate-180 transition-transform duration-300">
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    </span>
                  </summary>
                  <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                    <p className="text-gray-700">
                      TOF: Start strong. Think big hooks, trends, broad problems, and relatable content. MOF: Show proof. Teach something, break stuff down, explain how things work. BOF: Push conversion. Show results, address objections, share testimonials, make the offer. Each piece should serve a purpose—and push people closer to buying.
                    </p>
                  </div>
                </details>
              </div>
              
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <details className="group">
                  <summary className="flex items-center justify-between p-5 cursor-pointer bg-white hover:bg-gray-50 transition-colors">
                    <h3 className="text-lg font-medium text-gray-900">Should I have a CTA in every video?</h3>
                    <span className="ml-6 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 group-open:rotate-180 transition-transform duration-300">
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    </span>
                  </summary>
                  <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                    <p className="text-gray-700">
                      Yes. Every video should push people <em>somewhere</em>. Comment, follow, check your link, whatever. Just match the CTA to the stage of the funnel. Don't pitch your $5K offer in a TOF video. Just ask for engagement. Save the hard pitches for BOF when they're actually warmed up.
                    </p>
                  </div>
                </details>
              </div>
              
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <details className="group">
                  <summary className="flex items-center justify-between p-5 cursor-pointer bg-white hover:bg-gray-50 transition-colors">
                    <h3 className="text-lg font-medium text-gray-900">How do I build a content strategy around a product or offer?</h3>
                    <span className="ml-6 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 group-open:rotate-180 transition-transform duration-300">
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    </span>
                  </summary>
                  <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                    <p className="text-gray-700">
                      Start by mapping your customer journey and pain points. Start with the end goal; what do you want them to buy or do? Then reverse engineer it. TOF: talk about the problem in a relatable way. MOF: show you know how to solve it. BOF: prove your offer works. Build around pain points, not features. And keep a clean 65/25/10 split so you're not just shouting "buy now" at cold traffic all day.
                    </p>
                  </div>
                </details>
              </div>
              
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <details className="group">
                  <summary className="flex items-center justify-between p-5 cursor-pointer bg-white hover:bg-gray-50 transition-colors">
                    <h3 className="text-lg font-medium text-gray-900">How do I come up with topics that attract new followers?</h3>
                    <span className="ml-6 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 group-open:rotate-180 transition-transform duration-300">
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    </span>
                  </summary>
                  <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                    <p className="text-gray-700">
                      Pay attention. Look at what's trending, what your competitors are doing, and what your audience is already asking. Check Reddit, TikTok comments, YouTube, Twitter. People are literally handing you content ideas for free. Then put your spin on it. Make it fast, bold, and scroll-stopping.
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-purple rounded-2xl shadow-xl overflow-hidden relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        
        <div className="relative z-10 p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Ready to Implement Your Funnel Strategy?</h2>
          <p className="text-lg md:text-xl text-white/90 mb-8 max-w-3xl mx-auto">
            Start creating content that guides viewers from discovery to conversion with our proven funnel framework.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="/calendar"
              className="px-6 md:px-8 py-3 md:py-4 bg-white text-content-navy font-bold rounded-xl hover:bg-white/90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <Calendar className="h-5 w-5 mr-2 inline-block" />
              Plan Your Content
            </a>
            <a
              href="/ai-tools/scripts"
              className="px-6 md:px-8 py-3 md:py-4 bg-content-purple/20 text-white border border-white/30 font-bold rounded-xl hover:bg-content-purple/30 transition-all duration-300 backdrop-blur-sm"
            >
              <Zap className="h-5 w-5 mr-2 inline-block" />
              Generate Scripts
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShortFormFunnel;