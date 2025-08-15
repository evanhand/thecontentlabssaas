import React from 'react';
import { GraduationCap, FileText, Bot, TrendingUp, Lightbulb, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function EducationResourcesSection() {
  const resources = [
    {
      title: 'SOPs',
      icon: FileText,
      path: '/dashboard/sops',
      color: 'text-content-blue',
      bgColor: 'bg-content-blue/10'
    },
    {
      title: 'AI Tools',
      icon: Bot,
      path: '/dashboard/ai-tools',
      color: 'text-content-purple',
      bgColor: 'bg-content-purple/10'
    },
    {
      title: 'Growth',
      icon: TrendingUp,
      path: '/dashboard/content-audit',
      color: 'text-content-orange',
      bgColor: 'bg-content-orange/10'
    },
    {
      title: 'Strategy',
      icon: Lightbulb,
      path: '/dashboard/build-strategy',
      color: 'text-content-navy',
      bgColor: 'bg-content-navy/10'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 sm:p-3 bg-content-purple/10 rounded-lg">
              <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-content-purple" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Education Resources</h2>
              <p className="text-sm text-gray-600">Master content creation with our guides</p>
            </div>
          </div>
          <Link
            to="/dashboard/education"
            className="text-content-purple hover:underline flex items-center text-xs sm:text-sm font-medium"
          >
            <span className="hidden sm:inline">View All</span>
            <span className="sm:hidden">All</span>
            <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
          </Link>
        </div>
      </div>
      
      <div className="p-4 sm:p-6 grid grid-cols-2 gap-3 sm:gap-4">
        {resources.map((resource, index) => (
          <Link
            key={index}
            to={resource.path}
            className="bg-gray-50 rounded-xl p-3 sm:p-4 hover:bg-gray-100 transition-all duration-200 flex flex-col items-center text-center group"
          >
            <div className={`p-2 sm:p-3 ${resource.bgColor} rounded-lg mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300`}>
              <resource.icon className={`h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 ${resource.color}`} />
            </div>
            <h3 className="text-xs sm:text-sm font-medium text-gray-900 text-center leading-tight">{resource.title}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}