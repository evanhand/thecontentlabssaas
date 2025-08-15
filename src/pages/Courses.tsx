import React from 'react';
import { GraduationCap, Clock, Star, BookOpen, Play, Users, Trophy, ChevronRight } from 'lucide-react';

function Courses() {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-content-blue/10 rounded-lg">
          <GraduationCap className="h-6 w-6 text-content-blue" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Courses</h1>
          <p className="text-sm text-gray-600">Master content creation with our comprehensive courses</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 rounded-2xl shadow-xl overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
        <div className="relative px-8 py-16 text-center">
          <div className="p-4 bg-content-blue/20 rounded-full w-20 h-20 mx-auto mb-6 backdrop-blur-sm border border-content-blue/30">
            <GraduationCap className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Course Platform Coming Soon
          </h2>
          <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
            We're building a comprehensive learning platform to help you master content creation and digital marketing.
          </p>
          <button className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-all duration-200 shadow-lg hover:shadow-xl">
            <Play className="h-5 w-5 mr-2" />
            Join the Waitlist
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Structured Learning',
            description: 'Step-by-step courses designed to take you from beginner to expert',
            icon: BookOpen,
            stats: '20+ Courses'
          },
          {
            title: 'Expert Instructors',
            description: 'Learn from industry leaders with proven success in digital marketing',
            icon: Users,
            stats: '10+ Experts'
          },
          {
            title: 'Proven Results',
            description: "Join thousands of successful content creators who've mastered their craft",
            icon: Trophy,
            stats: '1000+ Students'
          }
        ].map((feature, index) => (
          <div 
            key={index}
            className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-all duration-200 group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-content-blue/10 rounded-lg group-hover:scale-110 transition-transform duration-200">
                <feature.icon className="h-6 w-6 text-content-blue" />
              </div>
              <span className="text-sm font-medium text-content-blue">{feature.stats}</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {feature.title}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {feature.description}
            </p>
            <div className="flex items-center text-content-blue text-sm font-medium group-hover:translate-x-1 transition-transform duration-200">
              Learn More
              <ChevronRight className="h-4 w-4 ml-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Courses;