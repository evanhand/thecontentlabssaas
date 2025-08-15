import React, { useState, useEffect } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { DashboardOverview } from '../components/dashboard/DashboardOverview';
import { DashboardCardsGrid } from '../components/dashboard/DashboardCardsGrid';
import { ContentAuditBanner } from '../components/dashboard/ContentAuditBanner';
import { UpgradeToProButton } from '../components/UpgradeToProButton';

function Dashboard() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const { isStarterPlan } = useOutletContext<{ isStarterPlan: boolean }>();

  // Fetch social media stats for growth section
  const { data: socialMediaStats } = useQuery({
    queryKey: ['social-media-stats', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return [];
      
      const { data, error } = await supabase
        .from('social_media_stats')
        .select('*')
        .eq('client_id', clientId || profile?.id);
      
      if (error) {
        console.error('Error fetching social media stats:', error);
        return [];
      }
      
      // Process stats by platform
      const statsByPlatform: Array<{
        platform: string;
        clientId: string;
        starting: number;
        current: number;
        followerChange: number;
      }> = [];
      
      const platforms = ['tiktok', 'instagram', 'facebook', 'youtube'];
      
      platforms.forEach(platform => {
        const platformStats = data.filter(stat => stat.platform === platform);
        if (platformStats.length > 0) {
          const startingStat = platformStats.find(stat => stat.period === 'starting');
          const finalStat = platformStats.find(stat => stat.period === 'final') || 
                           platformStats.find(stat => stat.period === 'month_2') || 
                           platformStats.find(stat => stat.period === 'month_1');
          
          if (startingStat && finalStat) {
            statsByPlatform.push({
              platform,
              clientId: clientId || profile?.id,
              starting: startingStat.follower_count || 0,
              current: finalStat.follower_count || 0,
              followerChange: (finalStat.follower_count || 0) - (startingStat.follower_count || 0)
            });
          }
        }
      });
      
      return statsByPlatform;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Check subscription status to determine if user should see upgrade prompts
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('subscription_status, price_id')
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching subscription:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(profile?.id)
  });

  // Determine if user should see upgrade prompts
  const shouldShowUpgrade = subscriptionData?.price_id === 'price_1RqaeLRtB0k9odPOKEpmbTFs';

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Header */}
      <DashboardOverview profile={profile} clientId={clientId} />
      
      {/* Upgrade banner for Starter Plan users */}
      {shouldShowUpgrade && !clientId && (
        <div className="px-2 sm:px-0">
          <UpgradeToProButton 
            variant="banner" 
            message="Unlock Your Full Potential" 
            feature="unlimited content analysis, more competitors, and priority support"
          />
        </div>
      )}
      
      {/* Content Audit Banner - only shows if audit is completed */}
      <div className="px-2 sm:px-0">
        <ContentAuditBanner profile={profile} clientId={clientId} />
      </div>
      
      {/* Dashboard Cards Grid */}
      <div className="px-2 sm:px-0">
        <DashboardCardsGrid 
          profile={profile} 
          clientId={clientId} 
          socialMediaStats={socialMediaStats}
          isStarterPlan={shouldShowUpgrade}
        />
      </div>
    </div>
  );
}

export default Dashboard;