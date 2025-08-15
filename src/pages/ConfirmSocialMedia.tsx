import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { 
  TrendingUp, 
  Instagram, 
  BarChart3, 
  ChevronLeft, 
  ArrowRight, 
  AlertTriangle,
  Loader2,
  CheckCircle,
  X,
  Clock
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useBillingPeriod } from '../hooks/useBillingPeriod';
import { v4 as uuidv4 } from 'uuid';
import { differenceInMilliseconds } from 'date-fns';

function ConfirmSocialMedia() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const [tiktokUsername, setTiktokUsername] = useState('');
  const [instagramUsername, setInstagramUsername] = useState('');
  const [hasContentToAnalyze, setHasContentToAnalyze] = useState<boolean | null>(null);
  const [preferredPlatformSelection, setPreferredPlatformSelection] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [tiktokError, setTiktokError] = useState<string | null>(null);
  const [instagramError, setInstagramError] = useState<string | null>(null);
  const [progressPercent, setProgressPercent] = useState(0);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(new Date());
  const [refetchIntervalState, setRefetchIntervalState] = useState<number | false>(false);

  // Fetch billing period information
  const { data: billingPeriod, isLoading: isLoadingBilling } = useBillingPeriod(clientId);

  // Fetch user's subscription data to get price_id
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription-data', clientId || profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('price_id')
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching subscription data:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Fetch user's onboarding responses
  const { data: onboardingData } = useQuery({
    queryKey: ['onboarding-responses', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return null;
      
      const { data, error } = await supabase
        .from('onboarding_responses')
        .select('responses')
        .eq('user_id', clientId || profile.id)
        .single();
      
      if (error) {
        console.error('Error fetching onboarding responses:', error);
        return null;
      }
      
      return data?.responses || {};
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Fetch user's social media usernames
  const { data: userProfile, isLoading } = useQuery({
    queryKey: ['user-social-profiles', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('tiktok_username, instagram_username, full_name, email')
        .eq('id', clientId || profile.id)
        .single();
      
      if (error) {
        console.error('Error fetching user profile:', error);
        throw error;
      }
      
      return data;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Fetch audit analysis status
  const { data: auditAnalysis, isLoading: isLoadingAuditStatus } = useQuery({
    queryKey: ['content-audit-status', clientId || profile?.id, billingPeriod?.current_period_start, billingPeriod?.current_period_end],
    queryFn: async () => {
      if (!profile?.id && !clientId) return null;
      
      let query = supabase
        .from('audit_analysis')
        .select('id, status, created_at, updated_at')
        .eq('user_id', clientId || profile.id);
      
      // Filter by current billing period if available
      if (billingPeriod?.current_period_start && billingPeriod?.current_period_end) {
        query = query
          .gte('created_at', billingPeriod.current_period_start.toISOString())
          .lte('created_at', billingPeriod.current_period_end.toISOString());
      }
      
      const { data, error } = await query
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching content audit status:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(profile?.id || clientId) && !isLoadingBilling,
    refetchInterval: refetchIntervalState,
    onSuccess: (data) => {
      if (data?.status === 'in_progress') {
        setRefetchIntervalState(5000); // Refetch every 5 seconds
      } else {
        setRefetchIntervalState(false);
      }
      
      // Handle redirect when audit is completed
      if (data?.status === 'completed') {
        setTimeout(() => {
          navigate(`/dashboard/content-audit${clientId ? `?client=${clientId}` : ''}`);
        }, 2000);
      }
    }
  });

  // Update progress percentage for in-progress audits
  useEffect(() => {
    let progressInterval: number | undefined;

    if (auditAnalysis?.status === 'in_progress') {
      // Calculate elapsed time since audit started
      if (auditAnalysis.created_at) {
        const startTime = new Date(auditAnalysis.created_at);
        const estimatedTotalMs = 6 * 60 * 1000; // 6 minutes in milliseconds
        
        // Function to calculate progress based on elapsed time
        const calculateProgress = () => {
          const now = new Date();
          const elapsedMs = differenceInMilliseconds(now, startTime);
          // Calculate progress percentage (0-95%)
          const calculatedProgress = Math.min(Math.round((elapsedMs / estimatedTotalMs) * 100), 95);
          setProgressPercent(calculatedProgress);
          setLastRefreshTime(new Date());
        };
        
        // Calculate initial progress
        calculateProgress();
        
        // Update progress every second for smoother animation
        progressInterval = window.setInterval(calculateProgress, 1000);
      }
    } else if (auditAnalysis?.status === 'completed') {
      setProgressPercent(100);
    } else {
      setProgressPercent(0);
    }
    
    return () => {
      if (progressInterval) {
        window.clearInterval(progressInterval);
      }
    };
  }, [auditAnalysis?.status, auditAnalysis?.created_at]);

  // Set initial values when data is loaded
  useEffect(() => {
    if (userProfile) {
      setTiktokUsername(userProfile.tiktok_username || '');
      setInstagramUsername(userProfile.instagram_username || '');
    }
  }, [userProfile]);

  // Mutation to update social media usernames
  const updateUsernames = useMutation({
    mutationFn: async ({ tiktokUsername, instagramUsername }: { tiktokUsername: string; instagramUsername: string }) => {
      if (!profile?.id && !clientId) throw new Error('User ID is required');
      
      const { error } = await supabase
        .from('profiles')
        .update({
          tiktok_username: tiktokUsername || null,
          instagram_username: instagramUsername || null
        })
        .eq('id', clientId || profile.id);
      
      if (error) throw error;
      
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-social-profiles'] });
      // Invalidate monthly audit completion query to update Step 5 accessibility
      queryClient.invalidateQueries({ queryKey: ['monthly-audit-completed'] });
    }
  });

  // Mutation to initiate content audit
  const initiateAudit = useMutation({
    mutationFn: async ({ tiktokUsername, instagramUsername, preferredPlatform }: { tiktokUsername: string; instagramUsername: string; preferredPlatform?: string }) => {
      if (!profile?.id && !clientId) throw new Error('User ID is required');
      
      // Check if at least one username is provided
      if (!tiktokUsername && !instagramUsername) {
        throw new Error('At least one social media username (TikTok or Instagram) is required');
      }
      
      // First, upsert the audit_analysis table to set status as in_progress
      const { error: upsertError } = await supabase
        .from('audit_analysis')
        .upsert({
          id: uuidv4(),
          user_id: clientId || profile.id,
          status: 'in_progress',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      
      if (upsertError) {
        console.error('Error upserting audit analysis:', upsertError);
        throw new Error('Failed to initialize audit analysis');
      }
      
      // Send webhook to initiate content audit
      const response = await fetch('https://evhand.app.n8n.cloud/webhook/42c61277-37bc-4571-8378-15487efa829c', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: clientId || profile.id,
          tiktokUsername,
          instagramUsername,
          preferredPlatform,
          priceId: subscriptionData?.price_id || null,
          timestamp: new Date().toISOString()
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to initiate content audit: ${response.statusText}`);
      }
      
      return { success: true };
    }
  });

  // Set up real-time subscription for audit updates
  useEffect(() => {
    if (!profile?.id && !clientId) return;
    
    const userId = clientId || profile?.id;
    
    const channel = supabase
      .channel('audit-analysis-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'audit_analysis',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Real-time audit analysis update:', payload);
          queryClient.invalidateQueries({ queryKey: ['content-audit-status'] });
          setLastRefreshTime(new Date());
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.id, clientId, queryClient]);

  // Mutation to skip content audit
  const skipAudit = useMutation({
    mutationFn: async () => {
      if (!profile?.id && !clientId) throw new Error('User ID is required');
      
      // Create or update audit_analysis record with skipped status
      const { error } = await supabase
        .from('audit_analysis')
        .upsert({
          id: uuidv4(),
          user_id: clientId || profile.id,
          status: 'skipped',
          audit_summary: 'Content audit skipped - no content to analyze this month',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      
      if (error) throw error;
      
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-audit-status'] });
    }
  });

  // Validate username format
  const validateUsername = (username: string, platform: 'tiktok' | 'instagram'): boolean => {
    if (!username) return true; // Empty is valid (though we check elsewhere if both are empty)
    
    // Check for common incorrect formats
    if (username.includes('@')) {
      if (platform === 'tiktok') {
        setTiktokError('Please remove the @ symbol from your username');
      } else {
        setInstagramError('Please remove the @ symbol from your username');
      }
      return false;
    }
    
    if (username.includes('tiktok.com') || username.includes('instagram.com') || 
        username.includes('www.') || username.includes('http')) {
      if (platform === 'tiktok') {
        setTiktokError('Please enter only your username, not the full URL');
      } else {
        setInstagramError('Please enter only your username, not the full URL');
      }
      return false;
    }
    
    // Clear errors if valid
    if (platform === 'tiktok') {
      setTiktokError(null);
    } else {
      setInstagramError(null);
    }
    
    return true;
  };

  // Handle TikTok username change
  const handleTiktokChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    // Remove @ symbol if user adds it at the beginning
    if (value.startsWith('@')) {
      value = value.substring(1);
    }
    
    setTiktokUsername(value);
    validateUsername(value, 'tiktok');
  };

  // Handle Instagram username change
  const handleInstagramChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    // Remove @ symbol if user adds it at the beginning
    if (value.startsWith('@')) {
      value = value.substring(1);
    }
    
    setInstagramUsername(value);
    validateUsername(value, 'instagram');
  };

  // Check if analysis is already in progress or completed
  const isAnalysisInProgress = auditAnalysis?.status === 'in_progress';
  const isAnalysisCompleted = auditAnalysis?.status === 'completed';
  const isAnalysisStarted = isAnalysisInProgress || isAnalysisCompleted;

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Don't proceed if analysis is already in progress or completed
    if (isAnalysisStarted) {
      return;
    }
    
    // If user has no content to analyze, skip the audit
    if (hasContentToAnalyze === false) {
      setIsSubmitting(true);
      console.log('🔍 ConfirmSocialMedia: User has no content, skipping audit');
      
      try {
        await skipAudit.mutateAsync();
        console.log('🔍 ConfirmSocialMedia: Skip audit mutation completed successfully');
        
        // Redirect immediately to content-audit page
        setTimeout(() => {
          console.log('🔍 ConfirmSocialMedia: Redirecting to content-audit page after skip');
          navigate(`/dashboard/content-audit${clientId ? `?client=${clientId}` : ''}`);
        }, 1000);
      } catch (error) {
        console.error('Error skipping audit:', error);
        console.log('🔍 ConfirmSocialMedia: Error in skip audit mutation:', error instanceof Error ? error.message : 'Unknown error');
        setError(error instanceof Error ? error.message : 'An unexpected error occurred');
      } finally {
        setIsSubmitting(false);
      }
      
      return;
    }
    
    // Check if user has enough competitors
    // Check if user has selected their preferred platform when they have content
    if (hasContentToAnalyze === true && preferredPlatformSelection === null) {
      setError('Please select which platform(s) you post on');
      return;
    }
    
    // Final validation before submission
    const isTiktokValid = validateUsername(tiktokUsername, 'tiktok');
    const isInstagramValid = validateUsername(instagramUsername, 'instagram');
    
    if (!isTiktokValid || !isInstagramValid) {
      return; // Don't proceed if validation fails
    }
    
    // Check if at least one username is provided
    if (!tiktokUsername && !instagramUsername) {
      setError('At least one social media username (TikTok or Instagram) is required');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Initiate the audit (this will upsert the audit_analysis table and send webhook)
      await initiateAudit.mutateAsync({
        tiktokUsername,
        instagramUsername,
        preferredPlatform: preferredPlatformSelection || undefined
      });
      console.log('🔍 ConfirmSocialMedia: Initiate audit mutation completed successfully');
      
      // Invalidate queries to trigger refetch and show loading state
      queryClient.invalidateQueries({ queryKey: ['content-audit-status'] });
    } catch (error) {
      console.error('Error:', error);
      console.log('🔍 ConfirmSocialMedia: Error in initiate audit mutation:', error instanceof Error ? error.message : 'Unknown error');
      setError(error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || isLoadingAuditStatus || isLoadingBilling) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 text-content-blue animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-purple/10 rounded-lg">
            <BarChart3 className="h-6 w-6 text-content-purple" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Confirm Social Media Accounts</h1>
            <p className="text-sm text-gray-600">Verify your usernames before we analyze your content</p>
          </div>
        </div>
        
        <Link 
          to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`} 
          className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        {isAnalysisInProgress ? (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Analyzing Your Content</h2>
            <p className="text-gray-600 mb-6">
              We're analyzing your content to provide personalized insights and recommendations. 
              This process typically takes about 6 minutes to complete.
            </p>
            
            <div className="max-w-xl mx-auto mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Analysis Progress</span>
                <span className="text-sm font-medium text-gray-700">{Math.round(progressPercent)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-content-purple h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Last updated: {lastRefreshTime.toLocaleTimeString()}
              </p>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-2xl mx-auto">
              <h3 className="text-lg font-medium text-blue-800 mb-4">What's Happening?</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="bg-white p-4 rounded-lg border border-blue-100">
                  <h4 className="font-medium text-blue-900 mb-2">Content Analysis</h4>
                  <p className="text-blue-700 text-sm">
                    We're analyzing your content to identify patterns, strengths, and areas for improvement.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-blue-100">
                  <h4 className="font-medium text-blue-900 mb-2">Performance Metrics</h4>
                  <p className="text-blue-700 text-sm">
                    We're calculating engagement rates, view-to-like ratios, and other key performance indicators.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-blue-100">
                  <h4 className="font-medium text-blue-900 mb-2">Hook Analysis</h4>
                  <p className="text-blue-700 text-sm">
                    We're evaluating your hooks to determine what's most effective for your audience.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-blue-100">
                  <h4 className="font-medium text-blue-900 mb-2">Strategy Recommendations</h4>
                  <p className="text-blue-700 text-sm">
                    We're generating personalized recommendations based on your content performance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : isAnalysisCompleted ? (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Analysis Complete!</h2>
            <p className="text-gray-600 mb-6">
              Your content analysis has been completed. You can now view your results and continue building your strategy.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link 
                to={`/dashboard/content-audit${clientId ? `?client=${clientId}` : ''}`} 
                className="inline-flex items-center px-6 py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors"
              >
                <BarChart3 className="mr-2 h-5 w-5" />
                View Content Audit
              </Link>
              <Link 
                to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`} 
                className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
              >
                <ChevronLeft className="mr-2 h-5 w-5" />
                Return to Strategy Builder
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Verify Your Social Media Accounts</h2>
              <p className="text-gray-600">
                Please confirm or update your TikTok and Instagram usernames below. We'll use these to analyze your content and provide personalized recommendations.
              </p>
              
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start">
                  <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Content Analysis Option */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Content Analysis for This Month</h3>
                <p className="text-gray-600 mb-4">
                  Do you have content posted this month that you'd like us to analyze?
                </p>
                
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hasContent"
                      checked={hasContentToAnalyze === true}
                      onChange={() => setHasContentToAnalyze(true)}
                      className="h-4 w-4 text-content-purple focus:ring-content-purple border-gray-300"
                    />
                    <span className="ml-3 text-gray-700">
                      Yes, I have content to analyze this month
                    </span>
                  </label>
                  
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hasContent"
                      checked={hasContentToAnalyze === false}
                      onChange={() => setHasContentToAnalyze(false)}
                      className="h-4 w-4 text-content-purple focus:ring-content-purple border-gray-300"
                    />
                    <span className="ml-3 text-gray-700">
                      No, I don't have content to analyze this month
                    </span>
                  </label>
                </div>
                
                {hasContentToAnalyze === false && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-700 text-sm">
                      No problem! We'll mark this step as complete and you can proceed to the next steps in your strategy building process.
                    </p>
                  </div>
                )}
                
                {hasContentToAnalyze === true && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700">
                    <p className="flex items-center">
                      <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0" />
                      <span>At least one social media username is required to analyze your content.</span>
                    </p>
                  </div>
                )}
              </div>
              
              {/* Platform Selection - only show if user has content */}
              {hasContentToAnalyze === true && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Which platform(s) do you post on?</h3>
                  <p className="text-gray-600 mb-4">
                    This helps us focus our analysis on the right platform for your content.
                  </p>
                  
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="preferredPlatform"
                        value="tiktok_only"
                        checked={preferredPlatformSelection === 'tiktok_only'}
                        onChange={() => setPreferredPlatformSelection('tiktok_only')}
                        className="h-4 w-4 text-content-purple focus:ring-content-purple border-gray-300"
                      />
                      <span className="ml-3 text-gray-700 flex items-center">
                        <TrendingUp className="h-4 w-4 text-[#ff0050] mr-2" />
                        I only post on TikTok
                      </span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="preferredPlatform"
                        value="instagram_only"
                        checked={preferredPlatformSelection === 'instagram_only'}
                        onChange={() => setPreferredPlatformSelection('instagram_only')}
                        className="h-4 w-4 text-content-purple focus:ring-content-purple border-gray-300"
                      />
                      <span className="ml-3 text-gray-700 flex items-center">
                        <Instagram className="h-4 w-4 text-[#E1306C] mr-2" />
                        I only post on Instagram
                      </span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="preferredPlatform"
                        value="both_platforms"
                        checked={preferredPlatformSelection === 'both_platforms'}
                        onChange={() => setPreferredPlatformSelection('both_platforms')}
                        className="h-4 w-4 text-content-purple focus:ring-content-purple border-gray-300"
                      />
                      <span className="ml-3 text-gray-700 flex items-center">
                        <div className="flex items-center mr-2">
                          <TrendingUp className="h-4 w-4 text-[#ff0050]" />
                          <Instagram className="h-4 w-4 text-[#E1306C] ml-1" />
                        </div>
                        I post on both platforms
                      </span>
                    </label>
                  </div>
                </div>
              )}
              
              {/* Social Media Username Fields - only show if user has content */}
              {hasContentToAnalyze === true && (
              <>
              <div>
                <label htmlFor="tiktok_username" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <TrendingUp className="h-5 w-5 text-[#ff0050] mr-2" />
                  TikTok Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">@</span>
                  </div>
                  <input
                    type="text"
                    id="tiktok_username"
                    value={tiktokUsername}
                    onChange={handleTiktokChange}
                    className={`block w-full pl-8 pr-3 py-3 border ${tiktokError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-content-purple focus:border-content-purple'} rounded-lg shadow-sm`}
                    placeholder="username (without the @)"
                  />
                  {tiktokError && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <X className="h-5 w-5 text-red-500" />
                    </div>
                  )}
                </div>
                {tiktokError ? (
                  <p className="mt-1 text-xs text-red-600">
                    {tiktokError}
                  </p>
                ) : (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">
                      Enter your TikTok username without the @ symbol
                    </p>
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center">
                        <span className="text-xs text-green-600 mr-2">✓</span>
                        <span className="text-xs text-gray-700">Correct: <code className="bg-gray-100 px-1 py-0.5 rounded">youraccount</code></span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs text-red-600 mr-2">✗</span>
                        <span className="text-xs text-gray-700">Wrong: <code className="bg-gray-100 px-1 py-0.5 rounded">@youraccount</code></span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs text-red-600 mr-2">✗</span>
                        <span className="text-xs text-gray-700">Wrong: <code className="bg-gray-100 px-1 py-0.5 rounded">www.tiktok.com/youraccount</code></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div>
                <label htmlFor="instagram_username" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Instagram className="h-5 w-5 text-[#E1306C] mr-2" />
                  Instagram Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">@</span>
                  </div>
                  <input
                    type="text"
                    id="instagram_username"
                    value={instagramUsername}
                    onChange={handleInstagramChange}
                    className={`block w-full pl-8 pr-3 py-3 border ${instagramError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-content-purple focus:border-content-purple'} rounded-lg shadow-sm`}
                    placeholder="username (without the @)"
                  />
                  {instagramError && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <X className="h-5 w-5 text-red-500" />
                    </div>
                  )}
                </div>
                {instagramError ? (
                  <p className="mt-1 text-xs text-red-600">
                    {instagramError}
                  </p>
                ) : (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">
                      Enter your Instagram username without the @ symbol
                    </p>
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center">
                        <span className="text-xs text-green-600 mr-2">✓</span>
                        <span className="text-xs text-gray-700">Correct: <code className="bg-gray-100 px-1 py-0.5 rounded">youraccount</code></span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs text-red-600 mr-2">✗</span>
                        <span className="text-xs text-gray-700">Wrong: <code className="bg-gray-100 px-1 py-0.5 rounded">@youraccount</code></span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs text-red-600 mr-2">✗</span>
                        <span className="text-xs text-gray-700">Wrong: <code className="bg-gray-100 px-1 py-0.5 rounded">www.instagram.com/youraccount</code></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              </>
              )}
              
              <div className="pt-4 border-t border-gray-200 flex justify-end">
                <button
                  type="submit"
                  disabled={
                    isSubmitting || 
                    isAnalysisInProgress ||
                    hasContentToAnalyze === null ||
                    (hasContentToAnalyze === true && preferredPlatformSelection === null) ||
                    (hasContentToAnalyze === true && (
                      (!tiktokUsername && !instagramUsername) ||
                      !!tiktokError ||
                      !!instagramError
                    ))
                  }
                  className={`inline-flex items-center px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                    hasContentToAnalyze === false 
                      ? 'bg-content-blue text-white hover:bg-content-blue/90' 
                      : 'bg-content-purple text-white hover:bg-content-purple/90'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      {hasContentToAnalyze === false ? 'Skipping Analysis...' : 'Initiating Analysis...'}
                    </>
                  ) : isAnalysisInProgress ? (
                    <>
                      <Clock className="h-5 w-5 mr-2 animate-pulse" />
                      Analysis in Progress...
                    </>
                  ) : (
                    <>
                      {hasContentToAnalyze === false ? 'Skip Content Analysis' : 'Start Content Analysis'}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </button>
              </div>
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-700 text-sm">
                  {isAnalysisInProgress 
                    ? 'Your content audit is currently being processed. Please wait for completion.'
                    : "You'll receive a comprehensive content audit with actionable insights to improve your strategy"
                  }
                </p>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default ConfirmSocialMedia;