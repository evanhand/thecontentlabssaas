import React from 'react';
import { Lightbulb, CheckCircle, XCircle, Camera, Users, MessageCircle, Clock, Palette, Image, ExternalLink, TrendingUp, Instagram, Check, ArrowRight } from 'lucide-react';

function ProfileOptimization() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-content-blue/10 rounded-lg">
          <Lightbulb className="h-6 w-6 text-content-blue" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Profile Optimization</h1>
          <p className="text-sm text-gray-600">Maximize your social media presence with these optimization strategies</p>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('https://i.imgur.com/58197e65.jpeg')] opacity-10"></div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center relative z-10">
          <div>
            <h2 className="text-3xl font-bold mb-4 text-white">First Impressions Matter</h2>
            <p className="text-lg mb-6 text-white/90">Your profile is often the first impression potential followers and customers have of your brand. A well-optimized profile can significantly increase your conversion rate from visitors to followers and customers.</p>
            <div className="flex flex-wrap gap-4 mt-6">
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 flex items-center space-x-3">
                <Users className="h-5 w-5 text-content-accent" />
                <div>
                  <span className="font-medium block">30%</span>
                  <span className="text-xs text-white/80">Higher Follow Rate</span>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 flex items-center space-x-3">
                <MessageCircle className="h-5 w-5 text-content-accent" />
                <div>
                  <span className="font-medium block">25%</span>
                  <span className="text-xs text-white/80">More Engagement</span>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 flex items-center space-x-3">
                <Clock className="h-5 w-5 text-content-accent" />
                <div>
                  <span className="font-medium block">2-3x</span>
                  <span className="text-xs text-white/80">Faster Growth</span>
                </div>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <img 
              src="https://i.imgur.com/yfs1Oyp.png" 
              alt="Social media profile optimization" 
              loading="lazy"
              className="rounded-xl shadow-lg border-2 border-white/20 object-cover h-80 w-full"
            />
          </div>
        </div>
      </div>

      {/* Profile Elements Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Key Profile Elements</h2>
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            Swipe cards for more details
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Profile Picture Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 group">
            <div className="h-40 overflow-hidden relative">
              <img 
                src="https://i.imgur.com/U8Nlg15.png" 
                alt="Profile picture example" 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                <div className="p-4">
                  <h3 className="text-white font-bold text-lg">Profile Picture</h3>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">High-resolution, well-lit headshot</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Face takes up 60% of frame</p>
                </div>
                <div className="flex items-start">
                  <XCircle className="h-4 w-4 text-red-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Avoid group photos or logos</p>
                </div>
              </div>
            </div>
          </div>

          {/* Username Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 group">
            <div className="h-40 overflow-hidden relative">
              <img 
                src="https://i.imgur.com/5YEjrLd.png" 
                alt="Username example" 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                <div className="p-4">
                  <h3 className="text-white font-bold text-lg">Username</h3>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Short, simple, easy to spell</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Consistent across platforms</p>
                </div>
                <div className="flex items-start">
                  <XCircle className="h-4 w-4 text-red-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Avoid numbers & special characters</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bio Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 group">
            <div className="h-40 overflow-hidden relative">
              <img 
                src="https://i.imgur.com/j35fe64.png" 
                alt="Bio example" 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                <div className="p-4">
                  <h3 className="text-white font-bold text-lg">Bio</h3>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Start with your value proposition</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Include 1-2 credentials</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Add a clear call-to-action</p>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Branding Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 group">
            <div className="h-40 overflow-hidden relative">
              <img 
                src="https://i.imgur.com/olb06oi.png" 
                alt="Visual branding example" 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                <div className="p-4">
                  <h3 className="text-white font-bold text-lg">Visual Branding</h3>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Consistent color palette</p>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Cohesive visual style</p>
                </div>
                <div className="flex items-start">
                  <XCircle className="h-4 w-4 text-red-500 mt-1 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-700">Avoid mixing too many styles</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bio Formula Section */}
      <div className="bg-gradient-to-br from-content-blue/5 to-content-purple/5 rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">The Perfect Bio Formula</h2>
            <p className="text-gray-700 mb-6">Use this proven formula to create a high-converting bio that clearly communicates your value and drives action:</p>
            
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start">
                <div className="w-8 h-8 rounded-full bg-content-blue flex items-center justify-center flex-shrink-0 mr-3">
                  <span className="text-white font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Who You Help</h3>
                  <p className="text-sm text-gray-600 mt-1">"I help [target audience]..."</p>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start">
                <div className="w-8 h-8 rounded-full bg-content-blue flex items-center justify-center flex-shrink-0 mr-3">
                  <span className="text-white font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">How You Help</h3>
                  <p className="text-sm text-gray-600 mt-1">"...to [achieve specific result]"</p>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start">
                <div className="w-8 h-8 rounded-full bg-content-blue flex items-center justify-center flex-shrink-0 mr-3">
                  <span className="text-white font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Credibility</h3>
                  <p className="text-sm text-gray-600 mt-1">"[Your relevant credential/achievement]"</p>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start">
                <div className="w-8 h-8 rounded-full bg-content-blue flex items-center justify-center flex-shrink-0 mr-3">
                  <span className="text-white font-bold">4</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Call-to-Action</h3>
                  <p className="text-sm text-gray-600 mt-1">"Click below to [specific action]"</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Example Bio</h3>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0 overflow-hidden">
                  <img 
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80" 
                    alt="Profile example" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Sarah Johnson</h4>
                  <p className="text-sm text-gray-500">@sarahjcontent</p>
                </div>
              </div>
              
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-gray-800">
                  I help small business owners 📱 create engaging content that converts followers into customers
                  <br /><br />
                  🏆 Generated $2M+ in revenue for clients
                  <br />
                  📊 Content strategy expert
                  <br />
                  👇 Get my free content calendar template
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mr-2">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-700">Clear target audience (small business owners)</p>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mr-2">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-700">Specific value proposition (content that converts)</p>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mr-2">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-700">Strong credentials ($2M+ in revenue)</p>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mr-2">
                    <Check className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-700">Clear CTA (get free template)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned Posts Section */}
      <div className="bg-gradient-to-br from-content-purple/5 to-content-navy/5 rounded-xl shadow-sm border border-gray-100 p-8 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col h-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your 3 Pinned Posts Strategy</h2>
            <p className="text-gray-700 mb-6">Strategically pin these 3 types of content to maximize profile conversions and growth:</p>
            
            <div className="space-y-4 flex-grow">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start">
                <div className="w-8 h-8 rounded-full bg-content-orange flex items-center justify-center flex-shrink-0 mr-3">
                  <span className="text-white font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">WHO YOU ARE (But Make It Scroll-Stopping)</h3>
                  <p className="text-sm text-gray-600 mt-1">Tell a short personal story, bold opinion, or transformation moment that makes them feel something about you.</p>
                  <p className="text-sm text-gray-500 mt-2 italic">Example: "Hi, I'm [Name], and X years ago... I lost everything."</p>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start">
                <div className="w-8 h-8 rounded-full bg-content-orange flex items-center justify-center flex-shrink-0 mr-3">
                  <span className="text-white font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">WHAT YOU DO (With Proof or Tension)</h3>
                  <p className="text-sm text-gray-600 mt-1">Show a real result, call out a pain point, or break a common belief.</p>
                  <p className="text-sm text-gray-500 mt-2 italic">Example: "I've helped over [2000] people lose 10 pounds in 30 days"</p>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-start">
                <div className="w-8 h-8 rounded-full bg-content-orange flex items-center justify-center flex-shrink-0 mr-3">
                  <span className="text-white font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">HOW TO WORK WITH YOU (Direct, But Personal)</h3>
                  <p className="text-sm text-gray-600 mt-1">Make this feel like you're inviting them into something real with a clear next step, reel them in with a client review.</p>
                  <p className="text-sm text-gray-500 mt-2 italic">Example: "Here's exactly how I helped [client] save $50,000 on their taxes."</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 h-full flex flex-col">
            <h3 className="text-xl font-semibold text-content-navy mb-4 flex items-center">
              <span className="p-1.5 bg-content-blue/10 rounded-md mr-2">
                <TrendingUp className="h-5 w-5 text-content-blue" />
              </span>
              Best 3-Pin Format for Conversion + Growth
            </h3>
            
            <div className="overflow-x-auto flex-grow">
              <table className="min-w-full divide-y divide-gray-200 border border-gray-100 rounded-lg overflow-hidden">
                <thead className="bg-gradient-to-r from-content-navy/5 to-content-blue/5">
                  <tr className="text-left">
                    <th className="px-4 py-3 text-xs font-semibold text-content-navy uppercase tracking-wider border-b border-gray-200">Pin</th>
                    <th className="px-4 py-3 text-xs font-semibold text-content-navy uppercase tracking-wider border-b border-gray-200">Purpose</th>
                    <th className="px-4 py-3 text-xs font-semibold text-content-navy uppercase tracking-wider border-b border-gray-200">Format</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-content-navy">
                      <div className="flex items-center">
                        <div className="w-6 h-6 rounded-full bg-content-orange/20 flex items-center justify-center mr-2">
                          <span className="text-content-orange font-bold text-xs">1</span>
                        </div>
                        Your Origin / Belief
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">Build connection</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">Story, opinion, shift</td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-content-navy">
                      <div className="flex items-center">
                        <div className="w-6 h-6 rounded-full bg-content-blue/20 flex items-center justify-center mr-2">
                          <span className="text-content-blue font-bold text-xs">2</span>
                        </div>
                        Your System / Result
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">Build trust</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">Case study, pain point</td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-content-navy">
                      <div className="flex items-center">
                        <div className="w-6 h-6 rounded-full bg-content-purple/20 flex items-center justify-center mr-2">
                          <span className="text-content-purple font-bold text-xs">3</span>
                        </div>
                        Your CTA / Offer
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">Drive action</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">Simple, direct invite CTA</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="mt-auto p-5 bg-gradient-to-r from-content-blue/5 to-content-purple/5 rounded-lg border border-gray-200 shadow-sm">
              <h4 className="font-medium text-content-navy mb-2 flex items-center">
                <div className="p-1.5 bg-content-orange/20 rounded-full mr-2">
                  <Lightbulb className="h-4 w-4 text-content-orange" />
                </div>
                <span>Pro Tip</span>
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                Pin these strategically to create a natural progression from awareness to consideration to 
                decision. Update your pins every 2-3 months to keep your profile fresh and relevant.
              </p>
              <div className="mt-3 flex items-center text-content-blue text-sm font-medium">
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Platform-Specific Tips */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Platform-Specific Optimization</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* TikTok */}
          <div className="bg-gradient-to-br from-black/5 to-pink-500/10 rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 group">
            <div className="h-48 relative overflow-hidden">
              <img 
                src="https://i.imgur.com/6Gjn0h8.png" 
                alt="TikTok optimization" 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                <div className="p-6">
                  <div className="flex items-center mb-2">
                    <TrendingUp className="h-5 w-5 text-white mr-2" />
                    <h3 className="text-xl font-bold text-white">TikTok</h3>
                  </div>
                  <p className="text-white/80 text-sm">Optimize for discovery and virality</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center flex-shrink-0 mr-3">
                    <span className="text-black font-medium">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Username & Bio</h4>
                    <p className="text-sm text-gray-600 mt-1">Keep username under 24 characters. Bio should clearly state what viewers will get from your content.</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center flex-shrink-0 mr-3">
                    <span className="text-black font-medium">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Pinned Videos</h4>
                    <p className="text-sm text-gray-600 mt-1">Pin 3 videos that best represent your content style and showcase your personality.</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center flex-shrink-0 mr-3">
                    <span className="text-black font-medium">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Clear CTA</h4>
                    <p className="text-sm text-gray-600 mt-1">Include a clear call-to-action to your website or lead magnet.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Instagram */}
          <div className="bg-gradient-to-br from-pink-500/10 to-purple-500/10 rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-all duration-300 group">
            <div className="h-48 relative overflow-hidden">
              <img 
                src="https://i.imgur.com/oL2LCKo.png" 
                alt="Instagram optimization" 
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                <div className="p-6">
                  <div className="flex items-center mb-2">
                    <Instagram className="h-5 w-5 text-white mr-2" />
                    <h3 className="text-xl font-bold text-white">Instagram</h3>
                  </div>
                  <p className="text-white/80 text-sm">Optimize for engagement and aesthetics</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center flex-shrink-0 mr-3">
                    <span className="text-pink-600 font-medium">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Professional Account</h4>
                    <p className="text-sm text-gray-600 mt-1">Switch to a Professional account for analytics and additional features.</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center flex-shrink-0 mr-3">
                    <span className="text-pink-600 font-medium">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Highlights</h4>
                    <p className="text-sm text-gray-600 mt-1">Create 4-5 highlight categories with branded covers to showcase your best content.</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center flex-shrink-0 mr-3">
                    <span className="text-pink-600 font-medium">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Link in Bio</h4>
                    <p className="text-sm text-gray-600 mt-1">Use a link-in-bio tool to share multiple resources with your audience.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Checklist */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Profile Audit Checklist</h2>
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            Interactive
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-300">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Camera className="h-5 w-5 mr-2 text-content-blue" />
              Profile Basics
            </h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input type="checkbox" id="check1" className="h-4 w-4 text-content-blue rounded border-gray-300 focus:ring-content-blue" />
                <label htmlFor="check1" className="ml-2 text-sm text-gray-700">High-quality profile picture</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check2" className="h-4 w-4 text-content-blue rounded border-gray-300 focus:ring-content-blue" />
                <label htmlFor="check2" className="ml-2 text-sm text-gray-700">Consistent username across platforms</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check3" className="h-4 w-4 text-content-blue rounded border-gray-300 focus:ring-content-blue" />
                <label htmlFor="check3" className="ml-2 text-sm text-gray-700">Clear, value-focused bio</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check4" className="h-4 w-4 text-content-blue rounded border-gray-300 focus:ring-content-blue" />
                <label htmlFor="check4" className="ml-2 text-sm text-gray-700">Up-to-date contact information</label>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-300">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Image className="h-5 w-5 mr-2 text-content-purple" />
              Content Organization
            </h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input type="checkbox" id="check5" className="h-4 w-4 text-content-purple rounded border-gray-300 focus:ring-content-purple" />
                <label htmlFor="check5" className="ml-2 text-sm text-gray-700">Pinned posts are WHO, WHAT, WHERE</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check6" className="h-4 w-4 text-content-purple rounded border-gray-300 focus:ring-content-purple" />
                <label htmlFor="check6" className="ml-2 text-sm text-gray-700">Organized highlights with branded covers</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check7" className="h-4 w-4 text-content-purple rounded border-gray-300 focus:ring-content-purple" />
                <label htmlFor="check7" className="ml-2 text-sm text-gray-700">Cohesive visual feed style</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check8" className="h-4 w-4 text-content-purple rounded border-gray-300 focus:ring-content-purple" />
                <label htmlFor="check8" className="ml-2 text-sm text-gray-700">Content aligns with current brand</label>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-300">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MessageCircle className="h-5 w-5 mr-2 text-content-orange" />
              Conversion Elements
            </h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input type="checkbox" id="check9" className="h-4 w-4 text-content-orange rounded border-gray-300 focus:ring-content-orange" />
                <label htmlFor="check9" className="ml-2 text-sm text-gray-700">Clear call-to-action in bio</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check10" className="h-4 w-4 text-content-orange rounded border-gray-300 focus:ring-content-orange" />
                <label htmlFor="check10" className="ml-2 text-sm text-gray-700">Functional link in bio</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check11" className="h-4 w-4 text-content-orange rounded border-gray-300 focus:ring-content-orange" />
                <label htmlFor="check11" className="ml-2 text-sm text-gray-700">Contact buttons enabled</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="check12" className="h-4 w-4 text-content-orange rounded border-gray-300 focus:ring-content-orange" />
                <label htmlFor="check12" className="ml-2 text-sm text-gray-700">Correct business category set</label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tools Section */}
    </div>
  );
}

export default ProfileOptimization;