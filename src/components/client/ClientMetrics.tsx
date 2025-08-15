import React from 'react';
import { BarChart, TrendingUp, Clock, UserPlus } from 'lucide-react';

interface ClientMetricsProps {
  client: {
    below_average_posts?: number;
    average_posts?: number;
    above_average_posts?: number;
    viral_content_30d?: number;
    tiktok_username?: string | null;
    instagram_username?: string | null;
  };
  totalFollowersGained?: number;
  contentExpiration?: {
    last_content_date: string;
    remaining_days: number;
  };
  profile?: any;
  editorAssignments?: any[];
  topicsFilled?: number;
  completionPercentage?: number;
}

export function ClientMetrics({ 
  client, 
  totalFollowersGained = 0, 
  contentExpiration, 
  profile, 
  editorAssignments, 
  topicsFilled = 0,
  completionPercentage = 0
}: ClientMetricsProps) {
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
    <div className="grid grid-cols-2 gap-2">
      {/* Top Left: Follower Growth */}
      <div className="flex items-center space-x-2">
        {typeof totalFollowersGained === 'number' && (
          <span className={`
            inline-flex items-center px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap
            ${totalFollowersGained > 0 ? 'bg-green-100 text-green-800' : 
              totalFollowersGained < 0 ? 'bg-red-100 text-red-800' : 
              'bg-gray-100 text-gray-600'}
          `}>
            <TrendingUp className="h-3 w-3 mr-1.5" />
            {totalFollowersGained > 0 ? '+' : ''}{formatNumber(totalFollowersGained)}
          </span>
        )}
      </div>
      
      {/* Top Right: Social Media Handles */}
      <div className="flex items-center justify-end space-x-2">
        {(client.tiktok_username || client.instagram_username) && (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
            {client.tiktok_username && client.instagram_username ? 
              'TikTok & IG' : 
              client.tiktok_username ? 'TikTok' : 'Instagram'}
          </span>
        )}
      </div>

      {/* Bottom Left: Content Expiration */}
      <div className="flex items-center space-x-2">
        {contentExpiration && (
          <span className={`
            inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full whitespace-nowrap
            ${contentExpiration.remaining_days > 30 ? 'bg-green-100 text-green-800' : 
              contentExpiration.remaining_days > 15 ? 'bg-yellow-100 text-yellow-800' : 
              'bg-red-100 text-red-800'}
          `}>
            <Clock className="h-3 w-3 mr-1.5" />
            {contentExpiration.remaining_days === 0 ? (
              'No content'
            ) : (
              `${contentExpiration.remaining_days}d left`
            )}
          </span>
        )}
      </div>

      {/* Bottom Right: Editor Status */}
      <div className="flex items-center space-x-2">
        {profile?.role === 'admin' && editorAssignments?.some(a => a.client_id === client.id) && (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-content-purple/10 text-content-purple rounded-full group relative whitespace-nowrap">
            <UserPlus className="h-3 w-3 mr-1.5" />
            Has Editor
            <div className="absolute left-0 -top-8 bg-white rounded-lg shadow-lg border border-gray-200 px-3 py-1.5 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 z-10">
              {editorAssignments
                .filter(a => a.client_id === client.id)
                .map(a => a.editor?.full_name || a.editor?.email)
                .join(', ')}
            </div>
          </span>
        )}
      </div>
      
      {/* Content Progress Tracker */}
      <div className="mt-1.5">
        <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-content-blue/10 text-content-blue">
          <BarChart className="h-3 w-3 mr-1" />
          {topicsFilled}/90 Topics
        </span>
        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
          <div 
            className={`h-1.5 rounded-full ${
              completionPercentage < 30 ? 'bg-red-500' : 
              completionPercentage < 60 ? 'bg-yellow-500' : 
              'bg-green-500'
            }`} 
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}