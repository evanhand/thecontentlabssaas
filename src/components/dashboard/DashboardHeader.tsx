import React from 'react';
import { Lightbulb, TrendingUp, Hand as HandWave } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Link } from 'react-router-dom';

interface DashboardHeaderProps {
  profile: any;
  clientId?: string | null;
}

export function DashboardHeader({ profile, clientId }: DashboardHeaderProps) {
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

  return (
    <div className="bg-gradient-to-br from-content-navy to-content-purple rounded-2xl shadow-xl p-12 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
      <div className="relative z-10">
        <h1 className="text-4xl font-bold mb-4 flex items-center text-white">
          Welcome back, {profile?.full_name || profile?.email}! <HandWave className="ml-3 h-8 w-8 text-yellow-300 animate-bounce-slow" />
        </h1>
        <p className="text-lg text-white/80 mb-8">Here's what's happening with your content today.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-lg">
          <Link
            to="/dashboard/ideas"
            className="bg-white/10 backdrop-blur-sm rounded-xl p-6 flex items-center space-x-4 hover:bg-white/20 transition-colors duration-200 border border-white/20 shadow-lg"
          >
            <div className="p-3 bg-white/20 rounded-lg">
              <Lightbulb className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-white/80">Ideas</p>
              <p className="text-2xl font-bold text-white">{ideasCount || 0}</p>
            </div>
          </Link>
          <Link
            to="/dashboard/content-audit"
            className="bg-white/10 backdrop-blur-sm rounded-xl p-6 flex items-center space-x-4 hover:bg-white/20 transition-colors duration-200 border border-white/20 shadow-lg"
          >
            <div className="p-3 bg-white/20 rounded-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-white/80">Growth</p>
              <p className="text-2xl font-bold text-white">{totalFollowersGained > 0 ? '+' : ''}{totalFollowersGained || 0}</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}