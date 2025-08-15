import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Instagram, Facebook, Youtube, X, Save, AlertTriangle, TrendingUp } from 'lucide-react';

interface SocialMediaStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientId: string;
  clientName: string;
}

const PLATFORMS = [
  { id: 'tiktok', label: 'TikTok', icon: TrendingUp },
  { id: 'instagram', label: 'Instagram', icon: Instagram },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'youtube', label: 'YouTube', icon: Youtube },
];

const PERIODS = [
  { id: 'starting', label: 'Starting Followers' },
  { id: 'month_1', label: 'Month 1 Followers' },
  { id: 'month_2', label: 'Month 2 Followers' },
  { id: 'final', label: 'Final Followers' },
];

export function SocialMediaStatsModal({ isOpen, onClose, clientId, clientName }: SocialMediaStatsModalProps) {
  const queryClient = useQueryClient();
  const [stats, setStats] = React.useState<Record<string, Record<string, number>>>({});
  const [usernames, setUsernames] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [initialized, setInitialized] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  // Fetch client profile for usernames
  const { data: clientProfile } = useQuery({
    queryKey: ['client-profile', clientId],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('tiktok_username, instagram_username')
        .eq('id', clientId)
        .single();
      return data;
    },
    enabled: Boolean(isOpen && clientId)
  });

  // Fetch onboarding responses for initial follower counts
  const { data: onboardingResponses } = useQuery({
    queryKey: ['onboarding-responses', clientId],
    queryFn: async () => {
      const { data } = await supabase
        .from('onboarding_responses')
        .select('responses')
        .eq('user_id', clientId)
        .maybeSingle();
      return data?.responses;
    },
    enabled: Boolean(isOpen && clientId)
  });

  // Fetch existing stats when modal opens
  const { data: existingStats } = useQuery({
    queryKey: ['social-media-stats', clientId],
    queryFn: async () => {
      const { data } = await supabase
        .from('social_media_stats')
        .select('*')
        .eq('client_id', clientId);
      
      // Transform the data into a more usable format
      const formattedStats: Record<string, Record<string, number>> = {};
      data?.forEach(stat => {
        if (!formattedStats[stat.platform]) {
          formattedStats[stat.platform] = {};
        }
        formattedStats[stat.platform][stat.period] = stat.follower_count;
      });
      
      return formattedStats;
    },
    enabled: Boolean(isOpen && clientId)
  });

  // Initialize stats and usernames when data is loaded
  React.useEffect(() => {
    if (existingStats && isOpen && !initialized) {
      const initialStats = { ...existingStats };

      // If we have onboarding responses and no existing starting counts, use them
      if (onboardingResponses) {
        PLATFORMS.forEach(platform => {
          const followerKey = `${platform.id}_followers`;
          const followerCount = parseInt(onboardingResponses[followerKey], 10);
          
          // Only set starting followers if:
          // 1. We have a valid follower count from onboarding
          // 2. There's no existing starting count for this platform
          if (!isNaN(followerCount) && (!initialStats[platform.id] || !initialStats[platform.id].starting)) {
            if (!initialStats[platform.id]) {
              initialStats[platform.id] = {};
            }
            initialStats[platform.id].starting = followerCount;
          }
        });
      }

      setStats(initialStats);
      
      // Initialize usernames from client profile
      if (clientProfile) {
        const initialUsernames: Record<string, string> = {};
        if (clientProfile.tiktok_username) initialUsernames.tiktok = clientProfile.tiktok_username;
        if (clientProfile.instagram_username) initialUsernames.instagram = clientProfile.instagram_username;
        setUsernames(initialUsernames);
      }
      
      setInitialized(true);
      setIsLoading(false);
    }
  }, [existingStats, onboardingResponses, clientProfile, isOpen, initialized]);

  // Reset state when modal closes
  React.useEffect(() => {
    if (!isOpen) {
      setInitialized(false);
      setStats({});
      setUsernames({});
      setError(null);
      setSaving(false);
    }
  }, [isOpen]);

  const updateStats = useMutation({
    mutationFn: async () => {
      setSaving(true);
      setError(null);
      
      // Filter out empty or invalid values
      const statsArray = Object.entries(stats).flatMap(([platform, periods]) =>
        Object.entries(periods)
          .filter(([_, count]) => count !== undefined && count !== null && !isNaN(count))
          .map(([period, count]) => ({
            client_id: clientId,
            platform,
            period,
            follower_count: count,
            username: usernames[platform] || null
          }))
      );
      
      if (statsArray.length === 0) {
        setSaving(false);
        return;
      }

      // Update stats
      const { error: statsError } = await supabase
        .from('social_media_stats')
        .upsert(statsArray, { 
          onConflict: 'client_id,platform,period',
          ignoreDuplicates: false 
        });
      
      if (statsError) {
        throw new Error(statsError.message);
      }
      
      // Update usernames in profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          tiktok_username: usernames.tiktok || null,
          instagram_username: usernames.instagram || null
        })
        .eq('id', clientId);
        
      if (profileError) {
        throw new Error(profileError.message);
      }
      
      setSaving(false);
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ['social-media-stats'] });
      queryClient.invalidateQueries({ queryKey: ['all-social-media-stats'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['client-profile'] });
      onClose();
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update stats';
      setError(errorMessage);
      setSaving(false);
    }
  });

  const handleInputChange = (platform: string, period: string, value: string) => {
    let numValue: number | undefined = undefined;
    
    if (value !== '') {
      const parsed = parseInt(value, 10);
      if (!isNaN(parsed) && parsed >= 0) {
        numValue = parsed;
      } else {
        return;
      }
    }
    
    // Initialize platform object if it doesn't exist
    if (!stats[platform]) {
      setStats(prev => ({
        ...prev,
        [platform]: {}
      }));
    }

    setStats(prev => ({
      ...prev,
      [platform]: {
        ...(prev[platform] || {}),
        [period]: numValue
      }
    }));
  };

  const handleUsernameChange = (platform: string, value: string) => {
    setUsernames(prev => ({
      ...prev,
      [platform]: value
    }));
  };

  const deleteStatEntry = useMutation({
    mutationFn: async ({ platform, period }: { platform: string; period: string }) => {
      const { error } = await supabase
        .from('social_media_stats')
        .delete()
        .match({
          client_id: clientId,
          platform,
          period
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-media-stats', clientId] });
      queryClient.invalidateQueries({ queryKey: ['social-media-stats'] });
    },
    onError: (error) => {
      setError(error instanceof Error ? error.message : 'Failed to delete stat entry');
    }
  });

  const handleDeleteEntry = async (platform: string, period: string) => {
    if (window.confirm(`Are you sure you want to delete this entry? This action cannot be undone.`)) {
      await deleteStatEntry.mutate({ platform, period });
      
      // Also update local state
      setStats(prev => {
        const newStats = { ...prev };
        if (newStats[platform]) {
          delete newStats[platform][period];
        }
        return newStats;
      });
    }
  };

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-content-navy/60 backdrop-blur-md">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-content-navy"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-content-navy/60 backdrop-blur-md" 
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
          <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Social Media Stats - {clientName}
                  </h3>
                  <p className="text-sm text-white/80">
                    Track follower growth across platforms
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="max-h-[calc(100vh-12rem)] overflow-y-auto">
            <div className="px-6 py-6">
              {error && (
                <div className="mb-6 flex items-center space-x-2 text-red-600 bg-red-50 px-4 py-3 rounded-lg border border-red-200">
                  <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}
              
              <div className="space-y-6">
                {PLATFORMS.map(platform => (
                  <div key={platform.id} className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-100 space-y-4 hover:shadow-md transition-all duration-200">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-content-navy/10 rounded-lg">
                        <platform.icon className="h-5 w-5 text-content-navy" />
                      </div>
                      <h4 className="text-lg font-medium text-gray-900">{platform.label}</h4>
                    </div>
                    
                    {/* Username field */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors">
                        Username (without @)
                      </label>
                      <input
                        type="text"
                        value={usernames[platform.id] || ''}
                        onChange={(e) => handleUsernameChange(platform.id, e.target.value)}
                        className="block w-full px-3 py-2 rounded-lg border border-gray-200 shadow-sm focus:border-content-navy focus:ring-2 focus:ring-content-navy/20 sm:text-sm transition-all duration-200 hover:border-content-navy/50"
                        placeholder="Enter username without @"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {PERIODS.map(period => (
                        <div key={period.id} className="relative group">
                          <label className="block text-sm font-medium text-gray-700 mb-1.5 transition-colors group-focus-within:text-content-navy">
                            {period.label}
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              value={stats[platform.id]?.[period.id] || ''}
                              onChange={(e) => handleInputChange(platform.id, period.id, e.target.value)}
                              className="block w-full px-3 py-2 rounded-lg border border-gray-200 shadow-sm focus:border-content-navy focus:ring-2 focus:ring-content-navy/20 sm:text-sm transition-all duration-200 hover:border-content-navy/50 h-10"
                              placeholder="Enter count"
                            />
                            {stats[platform.id]?.[period.id] !== undefined && (
                              <button
                                onClick={() => handleDeleteEntry(platform.id, period.id)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded text-red-500"
                                title="Delete entry"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => updateStats.mutate()}
              disabled={saving}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-content-navy hover:bg-content-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-md"
            >
              {saving ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-b-white mr-2"></span>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}