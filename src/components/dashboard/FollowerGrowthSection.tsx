import React from 'react';
import { TrendingUp, ChevronRight, BarChart3 } from 'lucide-react';
import { PlatformGrowthCard } from './PlatformGrowthCard';
import { UpgradeToProButton } from '../UpgradeToProButton';

interface FollowerGrowthSectionProps {
  stats: Array<{
    platform: string;
    clientId: string;
    starting: number;
    current: number;
    followerChange: number;
  }>;
  isStarterPlan: boolean;
}

export function FollowerGrowthSection({ stats, isStarterPlan }: FollowerGrowthSectionProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-content-blue/10 rounded-lg">
              <BarChart3 className="h-6 w-6 text-content-blue" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Social Media Growth</h2>
              <p className="text-sm text-gray-600">Track your follower growth</p>
            </div>
          </div>
          <Link to="/dashboard/content-audit" className="text-content-blue hover:underline flex items-center text-sm font-medium">
            View Details
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(stat => (
            <PlatformGrowthCard
              key={stat.platform}
              clientId={stat.clientId}
              platform={stat.platform}
              starting={stat.starting}
              current={stat.current}
              followerChange={stat.followerChange}
            />
          ))}
        </div>
        
        {/* Upgrade prompt for Starter Plan users */}
        {isStarterPlan && (
          <div className="mt-4 p-4 border-t border-gray-200">
            <UpgradeToProButton 
              variant="banner" 
              message="Get Advanced Analytics" 
              feature="detailed growth insights and competitor benchmarking"
            />
          </div>
        )}
      </div>
    </div>
  );
}