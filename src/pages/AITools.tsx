import React from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Sparkles, Bot, Zap, Lightbulb, FileText, ArrowRight } from 'lucide-react';
import { UpgradeToProButton } from '../components/UpgradeToProButton';

function AITools() {
  const navigate = useNavigate();
  const { isStarterPlan } = useOutletContext<{ isStarterPlan: boolean }>();

  const tools = [
    {
      id: 'scripts',
      title: 'AI Scriptwriting',
      description: 'Generate custom scripts using AI based on your content calendar data',
      icon: Bot,
      color: 'bg-content-blue/10',
      textColor: 'text-content-blue',
      path: '/dashboard/ai-tools/scripts'
    },
    {
      id: 'hooks',
      title: 'Hook Generator',
      description: 'Create attention-grabbing hooks for your content',
      icon: Lightbulb,
      color: 'bg-content-orange/10',
      textColor: 'text-content-orange',
      path: '/dashboard/ai-tools/hooks',
      comingSoon: false
    },
    {
      id: 'power-prompts',
      title: 'Power Prompts',
      description: 'Insane AI prompts that flood you with content ideas, strategy insights, and business clarity... FAST.',
      icon: FileText,
      color: 'bg-content-purple/10',
      textColor: 'text-content-purple',
      path: '/dashboard/ai-tools/power-prompts',
      comingSoon: false
    },
    {
      id: 'ideas',
      title: 'Content Idea Generator',
      description: 'Get fresh content ideas tailored to your niche',
      icon: Zap,
      color: 'bg-content-navy/10',
      textColor: 'text-content-navy',
      path: '/dashboard/ai-tools/ideas',
      comingSoon: true
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-gradient-to-br from-content-blue/10 to-content-purple/10 rounded-lg">
          <Sparkles className="h-6 w-6 text-content-blue" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">AI Tools</h1>
          <p className="text-sm text-gray-600">Enhance your content creation with AI-powered tools</p>
        </div>
      </div>

      {/* Upgrade banner for Starter Plan users */}
      {isStarterPlan && (
        <UpgradeToProButton 
          variant="banner" 
          message="Unlock Advanced AI Features" 
          feature="priority AI processing and unlimited generations"
        />
      )}

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
        <div className="relative z-10 max-w-3xl">
          <h2 className="text-3xl font-bold mb-4 text-white">Take Your Content To The Next Level</h2>
          <p className="text-xl text-white/90 mb-6">
            AI is your friend, not your competition. Those who adopt it first will get ahead. Use our tools to educate yourself & blow by the competition
          </p>
          <p className="text-lg text-white/80 mb-8">
            Our AI tools are designed to help you create better content faster, while maintaining your unique voice and style.
          </p>
          <button 
            onClick={() => navigate('/dashboard/ai-tools/scripts')}
            className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Bot className="h-5 w-5 mr-2" />
            Try AI Scriptwriting
          </button>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tools.map((tool) => (
          <div 
            key={tool.id}
            className={`bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-100 p-6 relative overflow-hidden ${tool.comingSoon ? 'opacity-80' : 'cursor-pointer'}`}
            onClick={() => !tool.comingSoon && navigate(tool.path)}
          >
            {tool.comingSoon && (
              <div className="absolute top-3 right-3 bg-content-navy/80 text-white px-3 py-1 rounded-full text-xs font-medium">
                Coming Soon
              </div>
            )}
            <div className="flex items-start space-x-4">
              <div className={`p-3 ${tool.color} rounded-lg`}>
                <tool.icon className={`h-6 w-6 ${tool.textColor}`} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{tool.title}</h3>
                <p className="text-gray-600 mb-4">{tool.description}</p>
                <div className={`flex items-center ${tool.textColor} text-sm font-medium ${tool.comingSoon ? 'opacity-50' : ''}`}>
                  {tool.comingSoon ? 'Available soon' : 'Get started'}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Benefits Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Benefits of AI-Powered Content Creation</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="p-3 bg-content-blue/10 rounded-lg w-fit">
              <Zap className="h-6 w-6 text-content-blue" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Save Time</h3>
            <p className="text-gray-600">Generate scripts, hooks, and ideas in seconds instead of hours, allowing you to focus on delivery and strategy.</p>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-content-orange/10 rounded-lg w-fit">
              <Lightbulb className="h-6 w-6 text-content-orange" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Overcome Creative Blocks</h3>
            <p className="text-gray-600">Get fresh perspectives and ideas when you're stuck, helping you maintain a consistent content schedule.</p>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-content-purple/10 rounded-lg w-fit">
              <Bot className="h-6 w-6 text-content-purple" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Maintain Your Voice</h3>
            <p className="text-gray-600">Our AI tools learn from your content calendar and style to generate content that sounds like you.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AITools;