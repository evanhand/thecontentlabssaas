import React from 'react';
import { Sparkles, Target, Bot, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function FeaturedToolsSection() {
  const tools = [
    {
      title: 'AI Hook Generator',
      description: 'Create attention-grabbing hooks for your content in seconds.',
      icon: Sparkles,
      path: '/dashboard/ai-tools/hooks',
      color: 'text-content-blue',
      bgColor: 'bg-content-blue/10'
    },
    {
      title: 'Content Strategy',
      description: 'Learn how to create a content strategy that converts viewers to customers.',
      icon: Target,
      path: '/dashboard/content-strategy',
      color: 'text-content-purple',
      bgColor: 'bg-content-purple/10'
    },
    {
      title: 'AI Scriptwriting',
      description: 'Generate custom scripts using AI tools.',
      icon: Bot,
      path: '/dashboard/ai-tools/scripts',
      color: 'text-content-orange',
      bgColor: 'bg-content-orange/10'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 sm:p-3 bg-content-blue/10 rounded-lg">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-content-blue" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Featured Tools</h2>
              <p className="text-sm text-gray-600">Boost your content creation workflow</p>
            </div>
          </div>
          <Link
            to="/dashboard/ai-tools"
            className="text-content-blue hover:underline flex items-center text-xs sm:text-sm font-medium"
          >
            <span className="hidden sm:inline">View All Tools</span>
            <span className="sm:hidden">All Tools</span>
            <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
          </Link>
        </div>
      </div>

      <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {tools.map((tool, index) => (
          <Link
            key={index}
            to={tool.path}
            className="bg-gray-50 rounded-xl p-4 sm:p-6 hover:bg-gray-100 transition-all duration-200 border border-gray-200 group"
          >
            <div className={`p-2 sm:p-3 ${tool.bgColor} rounded-lg mb-3 sm:mb-4 w-fit group-hover:scale-110 transition-transform duration-300`}>
              <tool.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${tool.color}`} />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">{tool.title}</h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 line-clamp-2">{tool.description}</p>
            <div className="flex items-center text-content-blue font-medium group-hover:translate-x-1 transition-transform duration-300">
              <span className="text-sm">Learn more</span>
              <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}