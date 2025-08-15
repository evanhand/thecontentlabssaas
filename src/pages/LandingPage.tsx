import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bot, 
  Calendar, 
  TrendingUp, 
  GraduationCap, 
  ChevronRight, 
  Check, 
  Sparkles, 
  Layers, 
  BarChart3, 
  BookOpen, 
  ArrowRight, 
  Play,
  Users,
  Zap,
  Target,
  MessageSquare,
  Lightbulb,
  Star,
  Shield
} from 'lucide-react';
import { PRODUCTS } from '../stripe-config';

const LandingPage = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Sticky Navigation */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-gray-900/90 backdrop-blur-md shadow-md py-3' : 'bg-transparent py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center">
                  <img
                    src="https://pbs.twimg.com/media/GjPWwnzWEAAejoq?format=png&name=4096x4096"
                    alt="The Content Labs Logo"
                    className="h-16 w-auto mr-2"
                  />
                </div>
              </div>
              <nav className="hidden md:ml-10 md:flex md:space-x-8">
                <a href="#features" className="text-gray-300 hover:text-content-blue px-3 py-2 text-sm font-medium">Features</a>
                <a href="#how-it-works" className="text-gray-300 hover:text-content-blue px-3 py-2 text-sm font-medium">How It Works</a>
                <a href="#pricing" className="text-gray-300 hover:text-content-blue px-3 py-2 text-sm font-medium">Pricing</a>
                <a href="#testimonials" className="text-gray-300 hover:text-content-blue px-3 py-2 text-sm font-medium">Testimonials</a>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-300 hover:text-white px-4 py-2 text-sm font-medium transition-colors duration-200">
                Log In
              </Link>
              <Link to="/register" className="bg-content-blue text-white hover:bg-content-blue/90 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 md:pt-40 md:pb-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
        {/* Background elements */}
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-content-blue/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 z-0 animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-content-purple/10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 z-0 animate-pulse-slow" style={{animationDelay: '1.5s'}}></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-20"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-white leading-tight">
              Finally, A Content System<br />That Actually Works
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-10">
              Stop guessing what to post. Our AI analyzes your competitors, tracks your performance, and generates viral content ideas so you can build real authority in your niche.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
              <Link to="/pricing" className="bg-gradient-to-r from-content-blue to-content-purple text-white hover:opacity-90 px-8 py-4 rounded-xl text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 hover:scale-105 active:scale-95 border border-white/10">
                Get Started Now
              </Link>
            </div>
            
            <div className="relative mx-auto max-w-5xl group">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-content-purple/20 to-content-blue/20 rounded-2xl blur-lg opacity-70 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative bg-gray-900 p-2 rounded-2xl border border-gray-800 overflow-hidden">
                <div className="aspect-video rounded-xl overflow-hidden shadow-2xl">
                  <iframe 
                    src="https://player.vimeo.com/video/1105492457?badge=0&autopause=0&player_id=0&app_id=58479" 
                    frameBorder="0" 
                    allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share" 
                    referrerPolicy="strict-origin-when-cross-origin" 
                    className="w-full h-full" 
                    title="The Content Labs Demo"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-gray-950 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-gray-950 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-10"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-white">What Our Customers Say</h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Join thousands of content creators who have transformed their content strategy with The Content Labs.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "This Content Strategy Was a Game Changer!",
                author: "Jen Thompson",
                role: "11-Time World Champion Powerlifter",
                followers: "+60,000 FOLLOWERS",
                timeframe: "in less than 3 months",
                image: "https://pbs.twimg.com/media/GxgTaDJXEAAfIvg?format=jpg&name=medium"
              },
              {
                quote: "Helped me scale my coaching business so fast, I literally had to start saying no to people.",
                author: "Matt Gehlbach",
                role: "Full Time Firefighter & Business Owner",
                followers: "+10,000 FOLLOWERS",
                timeframe: "in less than 2 months",
                image: "https://pbs.twimg.com/media/GxgTaDJXIAAHslQ?format=jpg&name=medium"
              },
              {
                quote: "It's a detailed, strategic approach—not just 'post consistently and hope for growth.'",
                author: "Manny Watkins",
                role: "Former D1 Basketball Star & Basketball Coach",
                followers: "+30,000 FOLLOWERS",
                timeframe: "starting from zero",
                image: "https://pbs.twimg.com/media/GxgTaDJWgAAgOxw?format=jpg&name=medium"
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-700 relative group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="absolute top-0 right-0 transform -translate-y-1/2 translate-x-1/2">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-gray-900 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <img 
                      src={testimonial.image} 
                      alt={testimonial.author} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                
                {/* Follower Growth Badge */}
                <div className="mb-4">
                  <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold ${
                    index === 0 ? 'bg-blue-100 text-blue-800' :
                    index === 1 ? 'bg-green-100 text-green-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {testimonial.followers}
                  </div>
                  <p className="text-gray-400 text-xs mt-1">{testimonial.timeframe}</p>
                </div>
                
                <div className="mb-6 text-content-blue">
                  <svg width="45" height="36" className="fill-current opacity-20">
                    <path d="M13.415.001C6.07 5.185.887 13.681.887 23.041c0 7.632 4.608 12.096 9.936 12.096 5.04 0 8.784-4.032 8.784-8.784 0-4.752-3.312-8.208-7.632-8.208-.864 0-2.016.144-2.304.288.72-4.896 5.328-10.656 9.936-13.536L13.415.001zm24.768 0c-7.2 5.184-12.384 13.68-12.384 23.04 0 7.632 4.608 12.096 9.936 12.096 4.896 0 8.784-4.032 8.784-8.784 0-4.752-3.456-8.208-7.776-8.208-.864 0-1.872.144-2.16.288.72-4.896 5.184-10.656 9.792-13.536L38.183.001z"></path>
                  </svg>
                </div>
                <p className="text-gray-300 mb-6 text-lg italic">"{testimonial.quote}"</p>
                <div>
                  <p className="font-bold text-white">{testimonial.author}</p>
                  <p className="text-gray-400 text-sm">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content Labs Everything Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-gray-950 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-gray-950 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-10"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-white">
              Content Labs does everything, from start to finish
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Get an entire content team, with the click of a button
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: "Competitor Analysis",
                description: "Upload competitor analysis example",
                icon: Users
              },
              {
                title: "Content Ideas",
                description: "Generate unlimited content ideas",
                icon: Lightbulb
              },
              {
                title: "Performance Reports",
                description: "Track your content performance with detailed analytics",
                icon: BarChart3
              },
              {
                title: "Personal Content Coach",
                description: "Get personalized coaching and strategy",
                icon: TrendingUp
              }
            ].map((item, index) => (
              <div key={index} className="bg-gray-800 rounded-2xl p-8 border border-gray-700 hover:shadow-2xl transition-all duration-300 group transform hover:-translate-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-800 via-gray-800 to-gray-900 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Upload placeholder */}
                <div className="relative z-10 mb-6">
                  {index === 0 ? (
                    <div className="w-full aspect-video bg-gray-700 rounded-xl overflow-hidden group-hover:shadow-lg transition-all duration-300">
                      <img 
                        src="https://pbs.twimg.com/media/GwkV-peXcAEkBkC?format=jpg&name=4096x4096" 
                        alt="Competitor Analysis Dashboard" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : index === 1 ? (
                    <div className="w-full aspect-video bg-gray-700 rounded-xl overflow-hidden group-hover:shadow-lg transition-all duration-300">
                      <img 
                        src="https://pbs.twimg.com/media/GwkV-pnXEAA-Nxk?format=jpg&name=large" 
                        alt="Content Ideas Dashboard" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : index === 2 ? (
                    <div className="w-full aspect-video bg-gray-700 rounded-xl overflow-hidden group-hover:shadow-lg transition-all duration-300">
                      <img 
                        src="https://pbs.twimg.com/media/GwnyRxGXQAAwkTY?format=jpg&name=large" 
                        alt="Performance Reports Dashboard" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : index === 3 ? (
                    <div className="w-full aspect-video bg-gray-700 rounded-xl overflow-hidden group-hover:shadow-lg transition-all duration-300">
                      <img 
                        src="https://pbs.twimg.com/media/GwkV-qgWoAAwPid?format=jpg&name=large" 
                        alt="Personal Content Coach Dashboard" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="w-full aspect-video bg-gray-700 rounded-xl border-2 border-dashed border-gray-600 flex flex-col items-center justify-center group-hover:border-content-blue transition-colors duration-300">
                      <div className="p-4 bg-gray-600 rounded-full mb-4 group-hover:bg-content-blue/20 transition-colors duration-300">
                        <item.icon className="h-8 w-8 text-gray-400 group-hover:text-content-blue transition-colors duration-300" />
                      </div>
                      <p className="text-sm text-gray-400 text-center group-hover:text-gray-300 transition-colors duration-300">
                        {item.description}
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="relative z-10 text-center">
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-950 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-content-blue/20 to-content-purple/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-10 w-80 h-80 bg-gradient-to-br from-content-purple/20 to-content-blue/20 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-content-blue/5 to-content-purple/5 rounded-full blur-3xl"></div>
        
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDMiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 mb-6">
              <span className="text-sm font-medium text-white">Pricing Plans</span>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-white leading-tight">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto mb-12">
              Choose the plan that fits your content creation needs. Start your content transformation journey today.
            </p>
          </div>
          
          {/* Pricing cards container */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 max-w-5xl mx-auto">
            
            {/* Starter Plan */}
            <div className="relative w-full max-w-sm">
              {/* Popular badge */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
                <div className="bg-gradient-to-r from-content-blue to-content-purple text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg border border-white/20">
                  <Star className="h-4 w-4 mr-2 inline" />
                  Most Popular
                </div>
              </div>
              
              {/* Card */}
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/10 relative overflow-hidden group hover:shadow-[0_0_50px_rgba(0,153,255,0.3)] transition-all duration-500 transform hover:-translate-y-2">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-br from-content-blue/10 to-content-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-content-blue/20 rounded-full blur-3xl -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-700"></div>
                
                <div className="relative z-10">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-white mb-4">Starter Plan</h3>
                    <div className="flex items-baseline justify-center mb-4">
                      <span className="text-5xl font-bold text-white">$34</span>
                      <span className="text-xl text-gray-300 ml-2">/month</span>
                    </div>
                    <p className="text-gray-300 text-lg leading-relaxed">
                      Perfect for creators ready to level up their content game
                    </p>
                  </div>
                  
                  {/* Features list */}
                  <ul className="space-y-4 mb-8">
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>12 Video Audits per month</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>4 Competitors (40 videos analyzed)</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>21 Content Calendar Items</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>Full Strategy Generation</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>Chemist AI Access</span>
                    </li>
                  </ul>
                  
                  <Link to="/pricing" className="block w-full py-4 px-6 bg-gradient-to-r from-content-blue to-content-purple text-white text-center font-bold rounded-xl hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95">
                    Get Started Now
                  </Link>
                </div>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="relative w-full max-w-sm">
              {/* Card */}
              <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/10 relative overflow-hidden group hover:shadow-[0_0_30px_rgba(103,64,191,0.2)] transition-all duration-500 transform hover:-translate-y-1">
                {/* Subtle background effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-content-purple/5 to-content-navy/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute top-0 right-0 w-24 h-24 bg-content-purple/20 rounded-full blur-2xl -translate-y-12 translate-x-12 group-hover:scale-150 transition-transform duration-700"></div>
                
                <div className="relative z-10">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-white mb-4">Pro Plan</h3>
                    <div className="flex items-baseline justify-center mb-4">
                      <span className="text-5xl font-bold text-white">$69</span>
                      <span className="text-xl text-gray-300 ml-2">/month</span>
                    </div>
                    <p className="text-gray-300 text-lg leading-relaxed">
                      For high-volume creators and growing teams
                    </p>
                  </div>
                  
                  {/* Features list */}
                  <ul className="space-y-4 mb-8">
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>30 Video Audits per month</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>6 Competitors (60 videos analyzed)</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>30 Content Calendar Items</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>Full Strategy Generation</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>Chemist AI Access</span>
                    </li>
                    <li className="flex items-center text-gray-200">
                      <Check className="h-5 w-5 text-green-400 mr-3 flex-shrink-0" />
                      <span>Priority Support</span>
                    </li>
                  </ul>
                  
                  <Link to="/pricing" className="block w-full py-4 px-6 bg-gradient-to-r from-content-purple to-content-navy text-white text-center font-bold rounded-xl hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95">
                    Get Started Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
          
          {/* Additional info */}
          <div className="text-center mt-16">
            <p className="text-gray-400 text-lg mb-4">
              Join thousands of creators transforming their content strategy
            </p>
            <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-500">
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-400 mr-2" />
                <span>Cancel anytime</span>
              </div>
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-400 mr-2" />
                <span>No setup fees</span>
              </div>
              <div className="flex items-center">
                <Check className="h-4 w-4 text-green-400 mr-2" />
                <span>Instant access</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 to-gray-950 border-t border-gray-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-content-blue/5 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 z-0"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-content-purple/5 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 z-0"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-10"></div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-white">Welcome to
The Future of Content Creation.</h2>
          <p className="text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
            Join thousands of creators who are using The Content Labs to create better content, grow their audience, and increase conversions.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/pricing" className="bg-gradient-to-r from-content-blue to-content-purple text-white hover:opacity-90 px-8 py-4 rounded-xl text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 hover:scale-105 active:scale-95 border border-white/10 flex items-center justify-center">
              <Play className="mr-2 h-5 w-5" />
              Get Started Now
            </Link>
          </div>
          <p className="mt-6 text-sm text-gray-400">Cancel anytime.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center mb-4">
                <img
                  src="https://pbs.twimg.com/media/GjPWwnzWEAAejoq?format=png&name=4096x4096"
                  alt="The Content Labs Logo"
                  className="h-16 w-auto mr-2"
                />
              </div>
              <p className="text-gray-400 text-sm mb-4">
                Empowering creators with AI-powered content strategies and tools.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-500 hover:text-content-blue transition-colors duration-200">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"></path>
                  </svg>
                </a>
                <a href="#" className="text-gray-500 hover:text-content-blue transition-colors duration-200">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path>
                  </svg>
                </a>
                <a href="#" className="text-gray-500 hover:text-content-blue transition-colors duration-200">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"></path>
                  </svg>
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Product</h3>
              <ul className="space-y-3">
                <li><a href="#features" className="text-gray-400 hover:text-content-blue text-sm transition-colors duration-200">Features</a></li>
                <li><a href="#pricing" className="text-gray-400 hover:text-content-blue text-sm transition-colors duration-200">Pricing</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Company</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-content-blue text-sm transition-colors duration-200">About Us</a></li>
                <li><a href="mailto:business@thecontentlabs.io?subject=Support Request&body=Hi Content Labs Team,%0D%0A%0D%0APlease describe your issue or question below:%0D%0A%0D%0A" className="text-gray-400 hover:text-content-blue text-sm transition-colors duration-200">Contact Support</a></li>
                <li><Link to="/terms" className="text-gray-400 hover:text-content-blue text-sm transition-colors duration-200">Terms & Conditions</Link></li>
                <li><Link to="/privacy" className="text-gray-400 hover:text-content-blue text-sm transition-colors duration-200">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 mt-8 border-t border-gray-800 text-center">
            <p className="text-white/90 mb-6">Join thousands of creators who are using The Content Labs to analyze their content, understand their audience, and create viral content consistently.</p>
            <p className="text-gray-400 text-sm">
                Get Started Now
            </p>
            <p className="mt-4 text-white/70 text-sm">Cancel anytime.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;