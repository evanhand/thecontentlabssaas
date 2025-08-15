import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Check, 
  Zap, 
  Calendar, 
  BarChart3, 
  Bot, 
  Lightbulb, 
  FileText, 
  Target, 
  Users, 
  MessageSquare, 
  Sparkles,
  Shield,
  HelpCircle,
  Star,
  LogOut,
  ChevronLeft
} from 'lucide-react';
import { PRODUCTS } from '../stripe-config';
import { PricingCard } from '../components/PricingCard';
import { useAuth } from '../contexts/AuthContext';
import { SubscriptionStatus } from '../components/SubscriptionStatus';

function Pricing() {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 rounded-2xl shadow-xl p-6 md:p-8 lg:p-12 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            {/* Sign Out Button - Only show if user is logged in */}
            {user && (
              <div className="flex justify-end mb-6">
                <Link 
                  to="/" 
                  className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm border border-white/20 mr-3"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
                <button
                  onClick={() => signOut()}
                  className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm border border-white/20"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </button>
              </div>
            )}
            
            {/* Show home button for non-logged in users */}
            {!user && (
              <div className="flex justify-end mb-6">
                <Link 
                  to="/" 
                  className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm border border-white/20"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </div>
            )}
            
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 mb-6">
              <Star className="h-4 w-4 mr-2" />
              <span className="text-sm font-medium">Subscription Plans</span>
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-white">Choose Your Content Labs Plan</h1>
            <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Select the perfect plan for your content creation needs. Start free or upgrade for more features.
            </p>
            {user && (
              <div className="mt-6">
                <SubscriptionStatus className="justify-center" />
              </div>
            )}
          </div>
        </div>

        {/* Key Benefits Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Why Upgrade to Pro?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center hover:shadow-md transition-all duration-300">
              <div className="w-12 h-12 bg-content-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-6 w-6 text-content-blue" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">More Content Analysis</h3>
              <p className="text-gray-600">Get 30 video audits vs 12 on Starter Plan</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center hover:shadow-md transition-all duration-300">
              <div className="w-12 h-12 bg-content-purple/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-6 w-6 text-content-purple" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">More Competitors</h3>
              <p className="text-gray-600">Analyze 6 competitors vs 4 on Starter Plan</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center hover:shadow-md transition-all duration-300">
              <div className="w-12 h-12 bg-content-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-content-orange" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Priority Support</h3>
              <p className="text-gray-600">Get faster response times and dedicated assistance</p>
            </div>
          </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Choose Your Plan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">

            {/* Starter Plan */}
            <div className="relative bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="bg-gradient-to-r from-content-blue to-content-purple text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
                  <Star className="h-4 w-4 mr-1" />
                  Most Popular
                </div>
              </div>
              
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Starter Plan</h3>
                <div className="mb-4 flex items-baseline">
                  <span className="text-4xl font-extrabold text-gray-900">$34</span>
                  <span className="ml-1 text-xl font-medium text-gray-500">/month</span>
                </div>
                <p className="text-gray-700">Includes 12 video audits, 4 competitor analyses, 21 content ideas, full strategy generation, and Chemist access. Perfect for creators ready to level up their content.</p>
              </div>
              
              <div className="px-6 pt-6 pb-8">
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Onboarding Questions</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">12 Video Audits</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">4 Competitors (40 videos)</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">21 Content Calendar Items</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Full Strategy Generation</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Chemist AI Access</span>
                  </li>
                </ul>
                
                <PricingCard product={PRODUCTS.find(p => p.name === 'Starter Plan')!} />
              </div>
            </div>

            {/* Pro Plan */}
            <div className="relative bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Pro Plan</h3>
                <div className="mb-4 flex items-baseline">
                  <span className="text-4xl font-extrabold text-gray-900">$69</span>
                  <span className="ml-1 text-xl font-medium text-gray-500">/month</span>
                </div>
                <p className="text-gray-700">Get 30 video audits, 6 competitor analyses, 30 content ideas, full access to strategy tools, and Chemist. Built for high-volume creators and growing teams who want real results.</p>
              </div>
              
              <div className="px-6 pt-6 pb-8">
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Onboarding Questions</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">30 Video Audits</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">6 Competitors (60 videos)</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">30 Content Calendar Items</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Full Strategy Generation</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Chemist AI Access</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Priority Support</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                    <span className="text-gray-700">Advanced Analytics</span>
                  </li>
                </ul>
                
                <PricingCard product={PRODUCTS.find(p => p.name === 'Pro Plan')!} />
              </div>
            </div>
          </div>
          </div>
        </div>
        
        {/* What's Included Section - Expanded */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Everything You Need in One Platform</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-content-blue/10 rounded-lg flex items-center justify-center mr-3">
                  <Bot className="h-5 w-5 text-content-blue" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">AI-Powered Content Creation</h3>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Video Content Analysis</span>
                    <p className="text-sm text-gray-500">Deep analysis of your content performance and optimization recommendations</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Competitor Research</span>
                    <p className="text-sm text-gray-500">Analyze successful content in your niche to identify winning patterns</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Content Idea Generator</span>
                    <p className="text-sm text-gray-500">AI-powered content ideas tailored to your niche and audience</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">The Chemist AI</span>
                    <p className="text-sm text-gray-500">Advanced AI assistant trained on viral content patterns</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-content-purple/10 rounded-lg flex items-center justify-center mr-3">
                  <Calendar className="h-5 w-5 text-content-purple" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Strategy & Planning</h3>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Strategy Generation</span>
                    <p className="text-sm text-gray-500">AI-generated content strategies based on your audit results</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Content Calendar</span>
                    <p className="text-sm text-gray-500">Plan and schedule your content with an intuitive calendar interface</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Performance Tracking</span>
                    <p className="text-sm text-gray-500">Monitor your content performance and track growth metrics</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Hook & Script Templates</span>
                    <p className="text-sm text-gray-500">Access proven templates and frameworks for viral content</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-content-orange/10 rounded-lg flex items-center justify-center mr-3">
                  <BarChart3 className="h-5 w-5 text-content-orange" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Analytics & Optimization</h3>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Engagement Analytics</span>
                    <p className="text-sm text-gray-500">Track likes, comments, shares, and other key metrics</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Growth Analytics</span>
                    <p className="text-sm text-gray-500">Track follower growth and content performance</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Content Optimization</span>
                    <p className="text-sm text-gray-500">AI-powered recommendations to improve your content performance</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Viral Content Insights</span>
                    <p className="text-sm text-gray-500">Identify what makes content go viral in your niche</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-content-navy/10 rounded-lg flex items-center justify-center mr-3">
                  <FileText className="h-5 w-5 text-content-navy" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Resources & Support</h3>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Standard Operating Procedures</span>
                    <p className="text-sm text-gray-500">Step-by-step guides for consistent content creation</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Educational Resources</span>
                    <p className="text-sm text-gray-500">Comprehensive guides and video tutorials</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Community Access</span>
                    <p className="text-sm text-gray-500">Connect with other creators and share insights</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5 mr-2" />
                  <div>
                    <span className="text-gray-700 font-medium">Email Support</span>
                    <p className="text-sm text-gray-500">Get help when you need it from our support team</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          </div>
        </div>

        {/* FAQ Section - Expanded */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Frequently Asked Questions</h2>
            <div className="space-y-6">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 text-left">
              <div className="flex items-start">
                <HelpCircle className="h-5 w-5 text-content-blue flex-shrink-0 mt-0.5 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Can I cancel my subscription anytime?</h3>
                  <p className="text-gray-700">Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 text-left">
              <div className="flex items-start">
                <HelpCircle className="h-5 w-5 text-content-blue flex-shrink-0 mt-0.5 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">What's the difference between plans?</h3>
                  <p className="text-gray-700">Plans differ in the number of video audits, competitor analyses, and content ideas you get each month. Higher plans also include more advanced features like strategy generation and priority support.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 text-left">
              <div className="flex items-start">
                <HelpCircle className="h-5 w-5 text-content-blue flex-shrink-0 mt-0.5 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">What payment methods do you accept?</h3>
                  <p className="text-gray-700">We accept all major credit cards including Visa, Mastercard, American Express, and Discover.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 text-left">
              <div className="flex items-start">
                <HelpCircle className="h-5 w-5 text-content-blue flex-shrink-0 mt-0.5 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Can I upgrade or downgrade my plan?</h3>
                  <p className="text-gray-700">Yes, you can change your plan at any time through your account settings. Changes will be prorated and take effect immediately.</p>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Testimonials Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">What Our Customers Say</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 relative">
              <div className="absolute top-0 right-0 transform -translate-y-1/2 translate-x-1/2">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-gray-900 shadow-lg">
                  <img 
                    src="https://pbs.twimg.com/media/GxgTaDJXEAAfIvg?format=jpg&name=medium" 
                    alt="Jen Thompson" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              
              {/* Follower Growth Badge */}
              <div className="mb-4">
                <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-blue-100 text-blue-800">
                  +60,000 FOLLOWERS
                </div>
                <p className="text-gray-400 text-xs mt-1">in less than 3 months</p>
              </div>
              
              <div className="mb-4 text-content-blue">
                <svg width="45" height="36" className="fill-current opacity-20">
                  <path d="M13.415.001C6.07 5.185.887 13.681.887 23.041c0 7.632 4.608 12.096 9.936 12.096 5.04 0 8.784-4.032 8.784-8.784 0-4.752-3.312-8.208-7.632-8.208-.864 0-2.016.144-2.304.288.72-4.896 5.328-10.656 9.936-13.536L13.415.001zm24.768 0c-7.2 5.184-12.384 13.68-12.384 23.04 0 7.632 4.608 12.096 9.936 12.096 4.896 0 8.784-4.032 8.784-8.784 0-4.752-3.456-8.208-7.776-8.208-.864 0-1.872.144-2.16.288.72-4.896 5.184-10.656 9.792-13.536L38.183.001z"></path>
                </svg>
              </div>
              <p className="text-gray-700 mb-4">"This Content Strategy Was a Game Changer!"</p>
              <div>
                <p className="font-bold text-gray-900">Jen Thompson</p>
                <p className="text-gray-500 text-sm">11-Time World Champion Powerlifter</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 relative">
              <div className="absolute top-0 right-0 transform -translate-y-1/2 translate-x-1/2">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-gray-900 shadow-lg">
                  <img 
                    src="https://pbs.twimg.com/media/GxgTaDJXIAAHslQ?format=jpg&name=medium" 
                    alt="Matt Gehlbach" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              
              {/* Follower Growth Badge */}
              <div className="mb-4">
                <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-green-100 text-green-800">
                  +10,000 FOLLOWERS
                </div>
                <p className="text-gray-400 text-xs mt-1">in less than 2 months</p>
              </div>
              
              <div className="mb-4 text-content-blue">
                <svg width="45" height="36" className="fill-current opacity-20">
                  <path d="M13.415.001C6.07 5.185.887 13.681.887 23.041c0 7.632 4.608 12.096 9.936 12.096 5.04 0 8.784-4.032 8.784-8.784 0-4.752-3.312-8.208-7.632-8.208-.864 0-2.016.144-2.304.288.72-4.896 5.328-10.656 9.936-13.536L13.415.001zm24.768 0c-7.2 5.184-12.384 13.68-12.384 23.04 0 7.632 4.608 12.096 9.936 12.096 4.896 0 8.784-4.032 8.784-8.784 0-4.752-3.456-8.208-7.776-8.208-.864 0-1.872.144-2.16.288.72-4.896 5.184-10.656 9.792-13.536L38.183.001z"></path>
                </svg>
              </div>
              <p className="text-gray-700 mb-4">"Helped me scale my coaching business so fast, I literally had to start saying no to people."</p>
              <div>
                <p className="font-bold text-gray-900">Matt Gehlbach</p>
                <p className="text-gray-500 text-sm">Full Time Firefighter & Business Owner</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 relative">
              <div className="absolute top-0 right-0 transform -translate-y-1/2 translate-x-1/2">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-gray-900 shadow-lg">
                  <img 
                    src="https://pbs.twimg.com/media/GxgTaDJWgAAgOxw?format=jpg&name=medium" 
                    alt="Manny Watkins" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              
              {/* Follower Growth Badge */}
              <div className="mb-4">
                <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-purple-100 text-purple-800">
                  +30,000 FOLLOWERS
                </div>
                <p className="text-gray-400 text-xs mt-1">starting from zero</p>
              </div>
              
              <div className="mb-4 text-content-blue">
                <svg width="45" height="36" className="fill-current opacity-20">
                  <path d="M13.415.001C6.07 5.185.887 13.681.887 23.041c0 7.632 4.608 12.096 9.936 12.096 5.04 0 8.784-4.032 8.784-8.784 0-4.752-3.312-8.208-7.632-8.208-.864 0-2.016.144-2.304.288.72-4.896 5.328-10.656 9.936-13.536L13.415.001zm24.768 0c-7.2 5.184-12.384 13.68-12.384 23.04 0 7.632 4.608 12.096 9.936 12.096 4.896 0 8.784-4.032 8.784-8.784 0-4.752-3.456-8.208-7.776-8.208-.864 0-1.872.144-2.16.288.72-4.896 5.184-10.656 9.792-13.536L38.183.001z"></path>
                </svg>
              </div>
              <p className="text-gray-700 mb-4">"It's a detailed, strategic approach—not just 'post consistently and hope for growth.'"</p>
              <div>
                <p className="font-bold text-gray-900">Manny Watkins</p>
                <p className="text-gray-500 text-sm">Former D1 Basketball Star & Basketball Coach</p>
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="bg-gradient-to-br from-content-navy to-content-purple rounded-xl p-6 md:p-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-4">Ready to Transform Your Content Strategy?</h2>
            <p className="text-white/90 mb-6">Join thousands of creators who are using The Content Labs to analyze their content, understand their audience, and create viral content consistently.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link 
                to="/dashboard/pricing"
                className="px-6 py-3 bg-white text-content-navy font-bold rounded-lg hover:bg-white/90 transition-all duration-200"
              >
                Get Started Now
              </Link>
            </div>
            <p className="mt-4 text-white/70 text-sm">Cancel anytime.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pricing;