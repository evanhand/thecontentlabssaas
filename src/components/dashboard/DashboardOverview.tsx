import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Hand as HandWave, Lightbulb, TrendingUp, Rocket, Calendar, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DashboardOverviewProps {
  profile: any;
  clientId?: string | null;
}

export function DashboardOverview({ profile, clientId }: DashboardOverviewProps) {
  // Fetch ideas count
  const { data: ideasCount } = useQuery({
    queryKey: ['contentIdeasCount', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return 0;
      const { count, error } = await supabase
        .from('content_ideas')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', clientId || profile?.id);
      if (error) {
        console.error('Error fetching ideas count:', error);
        return 0;
      }
      return count;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Fetch social media growth
  const { data: totalFollowersGained } = useQuery({
    queryKey: ['totalFollowersGained', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return 0;
      
      // Get all social media stats for the user
      const { data: stats, error } = await supabase
        .from('social_media_stats')
        .select('*')
        .eq('client_id', clientId || profile?.id);
      
      if (error) {
        console.error('Error fetching social media stats:', error);
        return 0;
      }
      
      // Calculate total growth
      let totalGrowth = 0;
      const statsMap = {};
      
      stats?.forEach(stat => {
        if (!statsMap[stat.platform]) {
          statsMap[stat.platform] = {};
        }
        statsMap[stat.platform][stat.period] = stat.follower_count || 0;
      });
      
      // Calculate growth for each platform
      Object.values(statsMap).forEach((periods: any) => {
        const starting = periods.starting || 0;
        const final = periods.final || periods.month_2 || periods.month_1 || starting;
        totalGrowth += final - starting;
      });
      
      return totalGrowth;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Fetch calendar items count
  const { data: calendarItemsCount } = useQuery({
    queryKey: ['calendarItemsCount', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return 0;
      const { count, error } = await supabase
        .from('content_strategy_calendar')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', clientId || profile?.id);
      if (error) {
        console.error('Error fetching calendar items count:', error);
        return 0;
      }
      return count;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Format numbers with K/M suffix
  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) {
      return (Math.sign(num) * (Math.abs(num) / 1000000)).toFixed(1) + 'M';
    }
    if (Math.abs(num) >= 1000) {
      return (Math.sign(num) * (Math.abs(num) / 1000)).toFixed(1) + 'k';
    }
    return num.toLocaleString();
  };

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-content-navy via-content-navy/90 to-content-purple rounded-2xl shadow-xl"></div>
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
      
      {/* Floating Elements */}
      <div className="absolute top-10 right-10 sm:top-20 sm:right-20 w-24 h-24 sm:w-32 sm:h-32 bg-content-blue/20 rounded-full blur-3xl animate-pulse-slow"></div>
      <div className="absolute bottom-10 left-10 sm:bottom-20 sm:left-20 w-32 h-32 sm:w-40 sm:h-40 bg-content-purple/20 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '1s'}}></div>
      
      <div className="relative z-10 p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Welcome Section */}
          <div className="md:w-1/2">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-white flex flex-col sm:flex-row sm:items-center">
              Welcome back, {profile?.full_name || profile?.email}! 
              <HandWave className="mt-2 sm:mt-0 sm:ml-3 h-6 w-6 sm:h-7 sm:w-7 text-yellow-300 animate-bounce-slow" />
            </h1>
            <p className="text-base sm:text-lg text-white/80 mb-4 sm:mb-6">
              Here's what's happening with your content today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-4 sm:mt-6">
              <Link to="/dashboard/build-strategy" className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 bg-white text-content-navy rounded-lg hover:bg-white/90 transition-colors shadow-md hover:shadow-lg font-medium text-sm sm:text-base">
                <Rocket className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                Build Your Strategy
              </Link>
              <Link to="/dashboard/chatbot" className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 bg-white/20 text-white backdrop-blur-sm border border-white/20 rounded-lg hover:bg-white/30 transition-colors text-sm sm:text-base">
                <Bot className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                Ask The Chemist AI
              </Link>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="w-full md:w-1/2 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 sm:p-4 lg:p-5 border border-white/20 hover:bg-white/15 transition-all duration-300 group">
              <div className="flex items-center mb-2">
                <div className="p-1.5 sm:p-2 bg-white/20 rounded-lg mr-2 sm:mr-3 group-hover:scale-110 transition-transform duration-300">
                  <Lightbulb className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
                <span className="text-white/70 text-xs sm:text-sm">Content Ideas</span>
              </div>
              <div className="flex items-end justify-between">
                <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">{ideasCount || 0}</span>
                <Link to="/dashboard/ideas" className="text-xs text-white/60 hover:text-white/90 transition-colors hidden sm:block">
                  View All
                </Link>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 sm:p-4 lg:p-5 border border-white/20 hover:bg-white/15 transition-all duration-300 group">
              <div className="flex items-center mb-2">
                <div className="p-1.5 sm:p-2 bg-white/20 rounded-lg mr-2 sm:mr-3 group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
                <span className="text-white/70 text-xs sm:text-sm">Follower Growth</span>
              </div>
              <div className="flex items-end justify-between">
                <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
                  {totalFollowersGained > 0 ? '+' : ''}{formatNumber(totalFollowersGained || 0)}
                </span>
                <Link to="/dashboard/content-audit" className="text-xs text-white/60 hover:text-white/90 transition-colors hidden sm:block">
                  Details
                </Link>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 sm:p-4 lg:p-5 border border-white/20 hover:bg-white/15 transition-all duration-300 group">
              <div className="flex items-center mb-2">
                <div className="p-1.5 sm:p-2 bg-white/20 rounded-lg mr-2 sm:mr-3 group-hover:scale-110 transition-transform duration-300">
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
                <span className="text-white/70 text-xs sm:text-sm">Calendar Items</span>
              </div>
              <div className="flex items-end justify-between">
                <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">{calendarItemsCount || 0}</span>
                <Link to="/dashboard/calendar-v2" className="text-xs text-white/60 hover:text-white/90 transition-colors hidden sm:block">
                  View Calendar
                </Link>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 sm:p-4 lg:p-5 border border-white/20 hover:bg-white/15 transition-all duration-300 group">
              <div className="flex items-center mb-2">
                <div className="p-1.5 sm:p-2 bg-white/20 rounded-lg mr-2 sm:mr-3 group-hover:scale-110 transition-transform duration-300">
                  <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
                <span className="text-white/70 text-xs sm:text-sm">AI Assistant</span>
              </div>
              <div className="flex items-end justify-between">
                <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">24/7</span>
                <Link to="/dashboard/chatbot" className="text-xs text-white/60 hover:text-white/90 transition-colors hidden sm:block">
                  Chat Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}