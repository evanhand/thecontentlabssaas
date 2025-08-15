import React from 'react';
import { Instagram, Facebook, Youtube, TrendingUp } from 'lucide-react';

const SOCIAL_MEDIA_FIELDS = [
  { id: 'tiktok_followers', label: 'TikTok Followers', icon: TrendingUp },
  { id: 'instagram_followers', label: 'Instagram Followers', icon: Instagram },
  { id: 'facebook_followers', label: 'Facebook Followers', icon: Facebook },
  { id: 'youtube_subscribers', label: 'YouTube Subscribers', icon: Youtube },
];

interface SocialMediaFollowersProps {
  responses: Record<string, string>;
  onResponseChange: (key: string, value: string) => void;
}

export function SocialMediaFollowers({ responses, onResponseChange }: SocialMediaFollowersProps) {
  return (
    <div className="mb-8 bg-gradient-to-br from-content-navy/5 to-content-blue/5 p-6 rounded-xl border border-content-blue/10">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Beginning Follower Count</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {SOCIAL_MEDIA_FIELDS.map(({ id, label, icon: Icon }) => (
          <div key={id} className="space-y-2">
            <label htmlFor={id} className="block text-sm font-medium text-content-navy flex items-center">
              <Icon className="h-4 w-4 mr-2 text-content-blue" />
              {label}
            </label>
            <input
              type="number"
              id={id}
              min="0"
              className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-content-blue focus:ring-content-blue sm:text-sm transition-colors p-4"
              value={responses[id] || ''}
              onChange={(e) => onResponseChange(id, e.target.value)}
              placeholder="Enter follower count"
            />
          </div>
        ))}
      </div>
    </div>
  );
}