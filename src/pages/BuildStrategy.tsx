import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link, useOutletContext } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useBillingPeriod, canRegenerateContent } from '../hooks/useBillingPeriod';
import { differenceInMilliseconds } from 'date-fns';
import { Rocket, ChevronLeft, Loader2, RefreshCw } from 'lucide-react';
import { UpgradeToProButton } from '../components/UpgradeToProButton';
import { OnboardingQuestionsSection } from '../components/build-strategy/OnboardingQuestionsSection';
import { ContentAuditSection } from '../components/build-strategy/ContentAuditSection';
import { CompetitorAnalysisSection } from '../components/build-strategy/CompetitorAnalysisSection';
import { ContentStrategySection } from '../components/build-strategy/ContentStrategySection';
import { CalendarGenerationSection } from '../components/build-strategy/CalendarGenerationSection';

function BuildStrategy() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const [showMonthSelector, setShowMonthSelector] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>('current');

  // Fetch billing period information
  const { data: billingPeriod, isLoading: isLoadingBilling } = useBillingPeriod(clientId);

  // Check admin's subscription status (only used when viewing admin's own strategy)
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

  // Check client's subscription status when viewing a client's strategy
  const { data: clientSubscriptionData } = useQuery({
    queryKey: ['client-subscription-status', clientId],
    queryFn: async () => {
      if (!clientId) return null;
      
      // Get the client's customer_id first
      const { data: customerData, error: customerError } = await supabase
        .from('stripe_customers')
        .select('customer_id')
        .eq('user_id', clientId)
        .maybeSingle();
      
      if (customerError) {
        console.error('Error fetching client customer data:', customerError);
        return null;
      }
      
      if (!customerData) {
        return null;
      }
      
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('subscription_status, price_id')
        .eq('customer_id', customerData.customer_id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching client subscription:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(clientId)
  });

  // Determine subscription status based on context
  const relevantSubscriptionData = clientId ? clientSubscriptionData : subscriptionData;
  const shouldShowUpgrade = relevantSubscriptionData?.price_id === 'price_1RqaeLRtB0k9odPOKEpmbTFs';

  // Fetch client name if viewing as admin
  const { data: clientName } = useQuery({
    queryKey: ['client-name', clientId],
    queryFn: async () => {
      if (!clientId) return null;
      const { data } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', clientId)
        .single();
      return data?.full_name || data?.email;
    },
    enabled: Boolean(clientId && profile?.role === 'admin')
  });

  // Fetch monthly audit completion status for current billing period
  const { data: monthlyAuditCompleted, isLoading: isLoadingAudit } = useQuery({
    queryKey: ['monthly-audit-completed', clientId, profile?.id, billingPeriod?.current_period_start, billingPeriod?.current_period_end],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return false;
      
      // Get the most recent audit analysis for this user
      const { data: auditAnalysis, error: auditError } = await supabase
        .from('audit_analysis')
        .select('status, completed_at, created_at, updated_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (auditError) {
        console.error('Error fetching audit analysis:', auditError);
        return false;
      }
      
      // If no audit exists, return false
      if (!auditAnalysis) {
        return false;
      }
      
      // If audit status is completed or skipped, it's considered done
      if (auditAnalysis.status === 'completed' || auditAnalysis.status === 'skipped') {
        // If we have a billing period, check if audit is within current period
        if (billingPeriod) {
          const auditCompletedDate = new Date(auditAnalysis.completed_at || auditAnalysis.updated_at || auditAnalysis.created_at);
          
          // Check if audit was completed within current billing period
          if (auditCompletedDate >= billingPeriod.current_period_start && 
              auditCompletedDate <= billingPeriod.current_period_end) {
            return true;
          }
          
          // Audit was completed outside current billing period
          return false;
        } else {
          // No billing period available, so any completed audit is considered valid
          return true;
        }
      }
      
      return false;
    },
    enabled: Boolean((clientId || profile?.id))
  });

  // Also fetch the simple audit status for fallback (if billing period logic fails)
  const { data: simpleAuditStatus } = useQuery({
    queryKey: ['simple-audit-status', clientId, profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('audit_analysis')
        .select('status')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching simple audit status:', error);
        return null;
      }
      
      return data?.status || null;
    },
    enabled: Boolean(clientId || profile?.id)
  });

  // Use fallback logic if billing period check fails but we have a completed audit
  const finalAuditCompleted = React.useMemo(() => {
    // If we have a clear result from the billing period check, use it
    if (monthlyAuditCompleted !== undefined) {
      return monthlyAuditCompleted;
    }
    
    // Fallback: if we have any completed or skipped audit, consider it done
    return simpleAuditStatus === 'completed' || simpleAuditStatus === 'skipped';
  }, [monthlyAuditCompleted, simpleAuditStatus]);

  // Update the rest of the component to use finalAuditCompleted instead of monthlyAuditCompleted
  const monthlyAuditCompletedForComponents = finalAuditCompleted;


  // Fetch competitor analysis status
  const { data: analysisStatus, isLoading: isLoadingAnalysisStatus } = useQuery({
    queryKey: ['competitor-analysis-status', clientId, profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('competitor_analysis_status')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching competitor analysis status:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(clientId || profile?.id)
  });

  // Fetch onboarding responses to get competitor data
  const { data: onboardingResponses } = useQuery({
    queryKey: ['onboarding-responses', clientId, profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('onboarding_responses')
        .select('responses')
        .eq('user_id', userId);
      
      if (error) {
        console.error('Error fetching onboarding responses:', error);
        return null;
      }
      
      return data?.[0] || null;
    },
    enabled: Boolean(clientId || profile?.id)
  });

  // Extract competitor data from onboarding responses
  const competitors = React.useMemo(() => {
    if (!onboardingResponses?.responses) {
      return { tiktok: [], instagram: [], total: 0 };
    }

    const responses = onboardingResponses.responses;
    const tiktokCompetitors = [];
    const instagramCompetitors = [];
    
    // Extract TikTok competitors from individual fields
    for (let i = 1; i <= 3; i++) {
      const username = responses[`tiktok_competitor_${i}`];
      if (username && username.trim()) {
        tiktokCompetitors.push(username.trim());
      }
    }
    
    // Extract Instagram competitors from individual fields
    for (let i = 1; i <= 3; i++) {
      const username = responses[`instagram_competitor_${i}`];
      if (username && username.trim()) {
        instagramCompetitors.push(username.trim());
      }
    }
    
    return {
      tiktok: tiktokCompetitors,
      instagram: instagramCompetitors,
      total: tiktokCompetitors.length + instagramCompetitors.length
    };
  }, [onboardingResponses]);

  // Fetch subscription data to determine plan
  const { data: planSubscriptionData } = useQuery({
    queryKey: ['subscription-data', clientId, profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      // If admin viewing client data, we need to get the customer_id first
      if (clientId && profile?.role === 'admin') {
        const { data: customerData, error: customerError } = await supabase
          .from('stripe_customers')
          .select('customer_id')
          .eq('user_id', clientId)
          .maybeSingle();
        
        if (customerError) {
          console.error('Error fetching customer data:', customerError);
          return null;
        }
        
        if (!customerData) {
          return null;
        }
        
        const { data, error } = await supabase
          .from('stripe_user_subscriptions')
          .select('subscription_status, price_id')
          .eq('customer_id', customerData.customer_id)
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching subscription data:', error);
          return null;
        }
        
        return data;
      } else {
        // For regular users, use the view without user_id filter
        const { data, error } = await supabase
          .from('stripe_user_subscriptions')
          .select('subscription_status, price_id')
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching subscription data:', error);
          return null;
        }
        
        return data;
      }
    },
    enabled: Boolean(clientId || profile?.id)
  });

  // Determine required competitors based on plan
  const requiredCompetitors = React.useMemo(() => {
    if (!planSubscriptionData?.price_id) {
      return { planName: 'Free', tiktok: 0, instagram: 0, total: 0 };
    }
    
    // Basic plan
    if (planSubscriptionData.price_id === 'price_1QKJqJBuaUmTgF8Ej8Ej8Ej8') {
      return { planName: 'Basic', tiktok: 2, instagram: 2, total: 4 };
    }
    
    // Pro plan
    if (planSubscriptionData.price_id === 'price_1QKJqJBuaUmTgF8Ej8Ej8Ej9') {
      return { planName: 'Pro', tiktok: 5, instagram: 5, total: 10 };
    }
    
    // Default to Basic requirements
    return { planName: 'Basic', tiktok: 2, instagram: 2, total: 4 };
  }, [planSubscriptionData?.price_id]);

  const hasEnoughCompetitors = React.useMemo(() => {
    if (!competitors) return false;
    return competitors.tiktok.length >= requiredCompetitors.tiktok && 
           competitors.instagram.length >= requiredCompetitors.instagram;
  }, [competitors, requiredCompetitors]);

  // Fetch content strategy
  const { data: contentStrategy, isLoading: isLoadingStrategy } = useQuery({
    queryKey: ['content-strategy', clientId, profile?.id, selectedMonth],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      let query = supabase
        .from('content_strategy')
        .select('*')
        .eq('user_id', userId);
      
      if (selectedMonth === 'current') {
        query = query.eq('is_current', true);
      } else {
        query = query.eq('strategy_month', selectedMonth);
      }
      
      const { data, error } = await query.maybeSingle();
      
      if (error) {
        console.error('Error fetching content strategy:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(clientId || profile?.id)
  });

  // Fetch available strategy months
  const { data: availableMonths } = useQuery({
    queryKey: ['available-strategy-months', clientId, profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('content_strategy')
        .select('strategy_month')
        .eq('user_id', userId)
        .eq('generation_status', 'completed')
        .order('strategy_month', { ascending: false });
      
      if (error) {
        console.error('Error fetching available strategy months:', error);
        return [];
      }
      
      return data?.map(d => d.strategy_month).filter(Boolean) || [];
    },
    enabled: Boolean(clientId || profile?.id)
  });

  // Fetch calendar generation status
  const { data: calendarGenerationStatus } = useQuery({
    queryKey: ['calendar-generation-status', clientId, profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('calendar_generation_status')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching calendar generation status:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(clientId || profile?.id)
  });

  // Derived states
  const isAnalysisInProgress = analysisStatus?.status === 'in_progress';
  const isAnalysisCompleted = analysisStatus?.status === 'completed';
  const isAnalysisFailed = analysisStatus?.status === 'failed';

  const isGenerating = contentStrategy?.generation_status === 'in_progress';
  const isCompleted = contentStrategy?.generation_status === 'completed';
  const hasFailed = contentStrategy?.generation_status === 'failed';

  const isCalendarGenerating = calendarGenerationStatus?.status === 'in_progress';
  const isCalendarCompleted = calendarGenerationStatus?.status === 'completed';
  const isCalendarGenerationFailed = calendarGenerationStatus?.status === 'failed';

  // Can regenerate logic
  const canRegenerateCompetitorAnalysis = canRegenerateContent(billingPeriod, analysisStatus?.completed_at);
  const canRegenerateStrategy = canRegenerateContent(billingPeriod, contentStrategy?.created_at);
  const canRegenerateCalendar = canRegenerateContent(billingPeriod, calendarGenerationStatus?.completed_at);

  // Generate strategy mutation
  const generateStrategy = useMutation({
    mutationFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) throw new Error('User ID is required');
      
      try {
        // Get current month for strategy
        const strategyMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format
        
        // First, update the content strategy status to in_progress
        const { error: statusError } = await supabase
          .from('content_strategy')
          .upsert({
            user_id: userId,
            generation_status: 'in_progress',
            is_current: true,
            strategy_month: strategyMonth,
            overall_analysis_summary: 'Your content strategy is being generated...',
            key_performance_patterns: [],
            repeatable_content_frameworks: [],
            '30_day_strategy_recommendations': {},
            caption_and_hashtags: {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id,strategy_month' });
        
        if (statusError) throw statusError;
        
        // Send webhook to initiate strategy generation
        const response = await fetch('https://evhand.app.n8n.cloud/webhook/26bcfa68-37bf-45b0-b6a2-23fc71ecfd7f', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userid: userId,
            priceid: planSubscriptionData?.price_id || null,
            timestamp: new Date().toISOString(),
            strategyMonth: strategyMonth
          }),
        });
        
        if (!response.ok) {
          // Update status to failed if webhook fails
          await supabase
            .from('content_strategy')
            .update({
              generation_status: 'failed',
              error_details: `Webhook request failed with status ${response.status}`,
              updated_at: new Date().toISOString()
            })
            .eq('user_id', userId)
            .eq('is_current', true);
          
          throw new Error(`Failed to initiate strategy generation: ${response.status}`);
        }
        
        return { success: true };
      } catch (error) {
        // Update status to failed if any error occurs
        await supabase
          .from('content_strategy')
          .update({
            generation_status: 'failed',
            error_details: error instanceof Error ? error.message : 'Unknown error occurred',
          })
          .eq('user_id', userId)
          .eq('is_current', true);
        
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy'] });
      // Navigate to content strategy page to view loading/results
      navigate(`/dashboard/content-strategy${clientId ? `?client=${clientId}` : ''}`);
    },
    onError: (error) => {
      console.error('Error generating content strategy:', error);
    }
  });

  // Generate calendar mutation
  const generateCalendar = useMutation({
    mutationFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) throw new Error('User ID is required');
      
      // First, update the calendar generation status to 'in_progress'
      const { error: statusError } = await supabase
        .from('calendar_generation_status')
        .upsert({
          user_id: userId,
          status: 'in_progress',
          started_at: new Date().toISOString(),
          completed_at: null,
          error_message: null,
          idea_status: 'pending',
          details_status: 'pending'
        }, { onConflict: 'user_id' });
      
      if (statusError) {
        console.error('Error updating calendar generation status:', statusError);
        throw new Error('Failed to update calendar generation status');
      }
      
      // Send webhook to generate calendar
      const response = await fetch('https://evhand.app.n8n.cloud/webhook/a9508e47-b66e-401a-a646-cd1d093306d5', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          priceId: planSubscriptionData?.price_id || null,
          timestamp: new Date().toISOString()
        }),
      });
      
      if (!response.ok) {
        // If webhook fails, update status to 'failed'
        await supabase
          .from('calendar_generation_status')
          .update({
            status: 'failed',
            error_message: `Webhook request failed with status ${response.status}`
          })
          .eq('user_id', userId);
          
        throw new Error('Failed to initiate calendar generation');
      }
      
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-generation-status'] });
      
      // Redirect to calendar generation status page
      navigate(`/dashboard/calendar-generation-status${clientId ? `?client=${clientId}` : ''}`);
    },
    onError: async (error) => {
      // Update status to 'failed' if the mutation fails
      const userId = clientId || profile?.id;
      if (userId) {
        await supabase
          .from('calendar_generation_status')
          .update({
            status: 'failed',
            error_message: error instanceof Error ? error.message : 'Unknown error occurred'
          })
          .eq('user_id', userId);
        
        queryClient.invalidateQueries({ queryKey: ['calendar-generation-status'] });
      }
    }
  });

  // Format month for display
  const formatMonth = (monthStr: string) => {
    const date = new Date(monthStr + '-01');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  if (isLoadingBilling) {
    return (
      <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-content-blue mx-auto mb-4" />
          <p className="text-gray-600">Loading your strategy dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8 px-2 sm:px-4 lg:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-content-blue/10 rounded-lg">
            <Rocket className="h-5 w-5 sm:h-6 sm:w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Build Your Strategy
            </h1>
            <p className="text-xs sm:text-sm text-gray-600">Create a data-backed content strategy that converts</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 sm:space-x-4">
          <Link 
            to="/dashboard" 
            className="inline-flex items-center px-3 sm:px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Back to Dashboard</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </div>

      {/* Upgrade banner - only show for admin's own strategy or when client needs upgrade */}
      {shouldShowUpgrade && !clientId && (
        <div className="px-2 sm:px-0">
          <UpgradeToProButton 
            variant="banner" 
            message="Unlock Your Full Strategy Potential" 
            feature="unlimited strategy generations, more competitors, and advanced features"
          />
        </div>
      )}

      {/* Subscription Status Banner - only show when viewing admin's own strategy */}
      {!clientId && (
        <div className="bg-content-blue/10 border border-content-blue/20 rounded-lg p-3 sm:p-4 mx-2 sm:mx-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5 text-content-blue mr-2 sm:mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-xs sm:text-sm font-medium text-content-blue">Subscription Status</h3>
                <p className="text-xs sm:text-sm text-content-blue/80">
                  Your next strategy refresh will be available on your next billing cycle when your subscription renews.
                </p>
              </div>
            </div>
            <button className="inline-flex items-center px-3 sm:px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors text-xs sm:text-sm">
              <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Refresh Status</span>
              <span className="sm:hidden">Refresh</span>
            </button>
          </div>
        </div>
      )}

      {/* Client Strategy Status Banner - show when viewing client's strategy */}
      {clientId && clientName && (
        <div className="bg-content-purple/10 border border-content-purple/20 rounded-lg p-3 sm:p-4 mx-2 sm:mx-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5 text-content-purple mr-2 sm:mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-xs sm:text-sm font-medium text-content-purple">Managing {clientName}'s Strategy</h3>
                <p className="text-xs sm:text-sm text-content-purple/80">
                  {relevantSubscriptionData?.subscription_status === 'active' 
                    ? `Client has an active ${relevantSubscriptionData.price_id === 'price_1RqaeLRtB0k9odPOKEpmbTFs' ? 'Starter' : 'Pro'} subscription`
                    : 'Client subscription is inactive - some features may be limited'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 px-2 sm:px-0">
        {/* Step 1: Onboarding Questions */}
        <OnboardingQuestionsSection
          clientId={clientId}
          profile={profile}
        />

        {/* Step 2: Content Audit */}
        <ContentAuditSection
          monthlyAuditCompleted={monthlyAuditCompletedForComponents}
          isLoadingAudit={isLoadingAudit}
          clientId={clientId}
          profile={profile}
        />

        {/* Step 3: Competitor Analysis */}
        <CompetitorAnalysisSection
          analysisStatus={analysisStatus}
          isLoadingAnalysisStatus={isLoadingAnalysisStatus}
          competitors={competitors}
          requiredCompetitors={requiredCompetitors}
          canRegenerate={canRegenerateCompetitorAnalysis}
          clientId={clientId}
          profile={profile}
          billingPeriod={billingPeriod}
          isContentAuditCompleted={monthlyAuditCompletedForComponents || isCompleted}
        />

        {/* Step 4: Content Strategy */}
        <ContentStrategySection
          contentStrategy={contentStrategy}
          isGenerating={isGenerating}
          hasFailed={hasFailed}
          isLoading={isLoadingStrategy}
          clientId={clientId}
          profile={profile}
          selectedMonth={selectedMonth}
          availableMonths={availableMonths || []}
          formatMonth={formatMonth}
          showMonthSelector={showMonthSelector}
          setShowMonthSelector={setShowMonthSelector}
          setSelectedMonth={setSelectedMonth}
          billingPeriod={billingPeriod}
          canRegenerate={canRegenerateStrategy}
          onGenerateStrategy={() => generateStrategy.mutate()}
          isAnalysisCompleted={isAnalysisCompleted}
          isStarterPlanProp={clientId ? shouldShowUpgrade : shouldShowUpgrade}
        />

        {/* Step 5: Content Calendar */}
        <CalendarGenerationSection
          calendarGenerationStatus={calendarGenerationStatus}
          isCalendarGenerating={isCalendarGenerating}
          isCalendarGenerationFailed={isCalendarGenerationFailed}
          clientId={clientId}
          profile={profile}
          canRegenerate={canRegenerateCalendar}
          billingPeriod={billingPeriod}
          navigate={navigate}
          onGenerateCalendar={() => generateCalendar.mutate()}
          isStrategyCompleted={isCompleted}
          isStarterPlanProp={clientId ? shouldShowUpgrade : shouldShowUpgrade}
        />
      </div>
    </div>
  );
}

export default BuildStrategy;