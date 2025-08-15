import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Users, 
  ChevronLeft, 
  Loader2,
  AlertTriangle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useBillingPeriod, canRegenerateContent } from '../hooks/useBillingPeriod';
import { differenceInMinutes } from 'date-fns';
import { PRODUCTS } from '../stripe-config';

function InitiateCompetitorAnalysisPage() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch billing period information
  const { data: billingPeriod } = useBillingPeriod(clientId);

  // Fetch user's subscription price_id
  const { data: subscriptionData } = useQuery({
    queryKey: ['user-subscription', clientId || profile?.id],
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
          .select('price_id')
          .eq('customer_id', customerData.customer_id)
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching client subscription:', error);
          return null;
        }
        
        return data;
      } else {
        // For regular users, use the view without user_id filter
        const { data, error } = await supabase
          .from('stripe_user_subscriptions')
          .select('price_id')
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching subscription:', error);
          return null;
        }
        
        return data;
      }
    },
    enabled: Boolean(profile?.id)
  });

  // Fetch client's subscription data when viewing as admin
  const { data: clientSubscriptionData } = useQuery({
    queryKey: ['client-subscription', clientId],
    queryFn: async () => {
      if (!clientId) return null;
      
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
        .select('price_id')
        .eq('customer_id', customerData.customer_id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching client subscription:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(clientId && profile?.role === 'admin')
  });

  // Determine required competitors based on subscription plan
  const requiredCompetitors = React.useMemo(() => {
    console.log('--- Debugging requiredCompetitors ---');
    
    // Use client's subscription data if viewing as admin, otherwise use current user's data
    const relevantSubscriptionData = clientId ? clientSubscriptionData : subscriptionData;
    console.log('relevantSubscriptionData?.price_id:', relevantSubscriptionData?.price_id);
    console.log('clientId:', clientId);
    console.log('clientSubscriptionData:', clientSubscriptionData);
    console.log('subscriptionData:', subscriptionData);
    console.log('PRODUCTS:', PRODUCTS);
    
    const product = PRODUCTS.find(p => p.priceId === relevantSubscriptionData?.price_id);
    console.log('Found product:', product);

    if (product) {
      const totalCompetitors = product.limits.competitors;
      console.log('Product totalCompetitors:', totalCompetitors);
      // Assuming an even split for simplicity
      const tiktokReq = Math.ceil(totalCompetitors / 2);
      const instagramReq = Math.floor(totalCompetitors / 2);

      console.log('Calculated requirements:', {
        tiktok: tiktokReq,
        instagram: instagramReq,
        total: totalCompetitors,
        planName: product.name
      });
      return {
        tiktok: tiktokReq,
        instagram: instagramReq,
        total: totalCompetitors,
        planName: product.name
      };
    }

    console.log('Product not found in PRODUCTS array for the given price_id, returning default limits.');
    return {
      total: 0,
      tiktok: 0,
      instagram: 0,
      planName: 'Unknown'
    };
  }, [subscriptionData?.price_id, clientSubscriptionData?.price_id, clientId]);

  // Fetch competitor analysis status
  const { data: analysisStatus } = useQuery({
    queryKey: ['competitor-analysis-status', clientId || profile?.id],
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
    enabled: Boolean(profile?.id || clientId)
  });

  // Mutation to update competitor analysis status
  const updateAnalysisStatus = useMutation({
    mutationFn: async ({ status, errorMessage }: { status: string; errorMessage?: string }) => {
      const userId = clientId || profile?.id;
      if (!userId) throw new Error('User ID is required');
      
      const { error } = await supabase
        .from('competitor_analysis_status')
        .upsert({
          user_id: userId,
          status,
          started_at: status === 'in_progress' ? new Date().toISOString() : undefined,
          completed_at: status === 'completed' ? new Date().toISOString() : undefined,
          error_message: errorMessage || null
        }, { onConflict: 'user_id' });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitor-analysis-status'] });
    }
  });

  // Fetch onboarding data to get competitor information
  const { data: onboardingData } = useQuery({
    queryKey: ['setup-wizard-competitors', clientId || profile?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('onboarding_responses')
        .select('responses')
        .eq('user_id', clientId || profile?.id)
        .single();
      
      return data?.responses;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Extract competitor usernames from onboarding data
  const competitors = React.useMemo(() => {
    if (!onboardingData) return {
      tiktok: [],
      instagram: [],
      total: 0
    };
    
    const responses = onboardingData; // Note: This still uses onboarding_responses table
    const tiktokCompetitors = [];
    const instagramCompetitors = [];
    
    // TikTok competitors
    for (let i = 1; i <= 3; i++) {
      const username = responses[`tiktok_competitor_${i}`];
      if (username) {
        tiktokCompetitors.push({
          id: `tiktok_${i}`,
          username,
          platform: 'tiktok'
        });
      }
    }
    
    // Instagram competitors
    for (let i = 1; i <= 3; i++) {
      const username = responses[`instagram_competitor_${i}`];
      if (username) {
        instagramCompetitors.push({
          id: `instagram_${i}`,
          username,
          platform: 'instagram'
        });
      }
    }
    
    return {
      tiktok: tiktokCompetitors,
      instagram: instagramCompetitors,
      total: tiktokCompetitors.length + instagramCompetitors.length
    };
  }, [onboardingData]);
  // Generate detailed error message for missing competitors
  // Check if user has enough competitors based on their plan
  const hasEnoughCompetitors = React.useMemo(() => {
    if (requiredCompetitors.total === 0) return false;
    
    const tiktokCount = competitors.tiktok?.length || 0;
    const instagramCount = competitors.instagram?.length || 0;
    
    return tiktokCount >= requiredCompetitors.tiktok && 
           instagramCount >= requiredCompetitors.instagram;
  }, [competitors, requiredCompetitors]);

  const competitorValidationError = React.useMemo(() => {
    if (hasEnoughCompetitors || requiredCompetitors.total === 0) return null;
    
    const missingTiktok = Math.max(0, requiredCompetitors.tiktok - competitors.tiktok.length);
    const missingInstagram = Math.max(0, requiredCompetitors.instagram - competitors.instagram.length);
    
    let errorMessage = `Your ${requiredCompetitors.planName} plan requires ${requiredCompetitors.total} competitors total:\n\n`;
    
    if (missingTiktok > 0) {
      errorMessage += `• TikTok: ${competitors.tiktok.length}/${requiredCompetitors.tiktok} (missing ${missingTiktok})\n`;
    } else {
      errorMessage += `• TikTok: ${competitors.tiktok.length}/${requiredCompetitors.tiktok} ✓\n`;
    }
    
    if (missingInstagram > 0) {
      errorMessage += `• Instagram: ${competitors.instagram.length}/${requiredCompetitors.instagram} (missing ${missingInstagram})\n`;
    } else {
      errorMessage += `• Instagram: ${competitors.instagram.length}/${requiredCompetitors.instagram} ✓\n`;
    }
    
    errorMessage += `\nPlease add the missing competitors in your onboarding profile before starting the analysis.`;
    
    return errorMessage;
  }, [hasEnoughCompetitors, requiredCompetitors, competitors]);

  // Send webhook with competitor data
  const sendWebhook = async () => {
    try {
      const response = await fetch('https://evhand.app.n8n.cloud/webhook/d918a223-e84f-4dd2-9e58-555f8645315c', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: clientId || profile?.id,
          competitors: [...competitors.tiktok, ...competitors.instagram],
          priceId: (clientId ? clientSubscriptionData?.price_id : subscriptionData?.price_id) || null,
          timestamp: new Date().toISOString()
        }),
      });
      
      if (!response.ok) {
        console.error('Webhook error:', await response.text());
        return false;
      } else {
        console.log('Webhook sent successfully');
        return true;
      }
    } catch (err) {
      console.error('Error sending webhook:', err);
      return false;
    }
  };

  // Start analysis process
  const startAnalysis = async () => {
    // Validate competitor requirements before starting
    if (!hasEnoughCompetitors) {
      setError(competitorValidationError);
      return;
    }
    
    if (competitors.total === 0) {
      setError('No competitors found in your onboarding data. Please add competitors in your onboarding profile.');
      return;
    }
    
    setError(null);
    setIsAnalyzing(true);
    
    try {
      // Update status to in_progress
      await updateAnalysisStatus.mutateAsync({ status: 'in_progress' });
      
      // Send webhook with competitor data
      const webhookSent = await sendWebhook();
      
      if (webhookSent) {
        // Simulate analysis progress
        let progress = 0;
        
        const analysisInterval = setInterval(() => {
          progress += 1;
          setAnalysisProgress(progress);
          
          if (progress >= 100) {
            clearInterval(analysisInterval);
            setIsAnalyzing(false);
            setIsCompleted(true);
          }
        }, 200);
      } else {
        // Update status to failed if webhook fails
        await updateAnalysisStatus.mutateAsync({ 
          status: 'failed', 
          errorMessage: 'Failed to send webhook to analysis service' 
        });
        setIsAnalyzing(false);
        setError('There was an error starting the analysis. Please try again later.');
      }
    } catch (err) {
      console.error('Error starting analysis:', err);
      setIsAnalyzing(false);
      setError('Failed to update analysis status. Please try again.');
    }
  };

  // Check if analysis is already in progress or completed
  const isAnalysisInProgress = analysisStatus?.status === 'in_progress';
  const isAnalysisCompleted = analysisStatus?.status === 'completed';
  const isAnalysisFailed = analysisStatus?.status === 'failed';
  
  // Check if analysis can be regenerated based on billing period
  const canRegenerate = profile?.role === 'admin' || 
    canRegenerateContent(billingPeriod, analysisStatus?.completed_at);
  
  // For in-progress analysis, still respect the cooldown
  const isCooldownActive = isAnalysisInProgress;

  // Override local state based on database status
  useEffect(() => {
    if (isAnalysisCompleted) {
      setIsCompleted(true);
      setIsAnalyzing(false);
    } else if (isAnalysisInProgress) {
      setIsAnalyzing(true);
      setIsCompleted(false);
    } else if (isAnalysisFailed) {
      setIsAnalyzing(false);
      setIsCompleted(false);
      setError(analysisStatus?.error_message || 'Analysis failed');
    }
  }, [analysisStatus, isAnalysisCompleted, isAnalysisInProgress, isAnalysisFailed]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-orange/10 rounded-lg">
            <Users className="h-6 w-6 text-content-orange" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Analyze Competitor Videos</h1>
            <p className="text-sm text-gray-600">Learn from successful content in your niche</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <Link 
            to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Overview
          </Link>
        </div>
      </div>

      {/* Important Warning */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
        <div className="flex items-start">
          <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium mb-1">Important: Competitor Analysis Requirement</p>
            <p className="text-sm">
              For the competitor analysis to work properly, you must have provided ALL competitor usernames for ALL platforms in your onboarding questionnaire. 
              If any competitor information is missing, the analysis will fail. Please ensure you've completed the competitor sections in your onboarding before proceeding.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        {!isCompleted ? (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-content-orange/10 rounded-full mb-6">
                <Users className="h-10 w-10 text-content-orange" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Analyze Your Competitors</h2>
              <p className="text-gray-600 mb-6">
                We'll analyze all competitors you identified in your onboarding process. This will help us understand what makes content successful in your niche and incorporate those insights into your strategy.
              </p>
              
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start">
                  <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium mb-2">Cannot Start Analysis</p>
                    <pre className="text-sm whitespace-pre-wrap">{error}</pre>
                  </div>
                </div>
              )}
              
              {isAnalyzing ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Analyzing competitor content...</span>
                      <span className="text-sm font-medium text-gray-700">{analysisProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-content-orange h-2.5 rounded-full transition-all duration-300" 
                        style={{ width: `${analysisProgress}%` }}
                      ></div>
                    </div>
                    <div className="text-center mt-4">
                      <p className="text-sm text-gray-500 animate-pulse">
                        {analysisProgress < 20 && "Scraping competitor videos..."}
                        {analysisProgress >= 20 && analysisProgress < 40 && "Analyzing content themes..."}
                        {analysisProgress >= 40 && analysisProgress < 60 && "Identifying hook patterns..."}
                        {analysisProgress >= 60 && analysisProgress < 80 && "Evaluating engagement factors..."}
                        {analysisProgress >= 80 && "Generating competitive insights..."}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Competitor Summary */}
                  <div className="bg-gray-50 rounded-lg p-6 mb-8">
                    <h3 className="text-lg font-medium text-gray-700 mb-4">Competitors to Analyze</h3>
                    
                    {/* Plan Requirements */}
                    <div className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-medium text-gray-900 mb-3">
                        {requiredCompetitors.planName} Plan Requirements
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">TikTok Competitors:</span>
                          <span className={`font-medium ${
                            competitors.tiktok.length >= requiredCompetitors.tiktok 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {competitors.tiktok.length}/{requiredCompetitors.tiktok}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Instagram Competitors:</span>
                          <span className={`font-medium ${
                            competitors.instagram.length >= requiredCompetitors.instagram 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {competitors.instagram.length}/{requiredCompetitors.instagram}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">Total Required:</span>
                          <span className={`font-medium ${
                            competitors.total >= requiredCompetitors.total 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {competitors.total}/{requiredCompetitors.total}
                          </span>
                        </div>
                      </div>
                      
                      {!hasEnoughCompetitors && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm text-red-700 font-medium">
                            ⚠️ Missing required competitors. Please add more in your onboarding profile.
                          </p>
                        </div>
                      )}
                    </div>
                    
                    {competitors.total > 0 ? (
                      <div className="space-y-4">
                        <h4 className="font-medium text-gray-900 mb-3">Current Competitors</h4>
                        {[...competitors.tiktok, ...competitors.instagram].map((competitor) => (
                          <div 
                            key={competitor.id}
                            className="flex items-center p-3 bg-white rounded-lg border border-gray-200"
                          >
                            <div className={`
                              w-10 h-10 rounded-full flex items-center justify-center mr-4
                              ${competitor.platform === 'tiktok' 
                                ? 'bg-black/10 text-black' 
                                : 'bg-pink-500/10 text-pink-500'
                              }
                            `}>
                              {competitor.platform === 'tiktok' ? (
                                <span className="font-bold">TT</span>
                              ) : (
                                <span className="font-bold">IG</span>
                              )}
                            </div>
                            <div className="flex flex-col items-start">
                              <p className="font-medium text-gray-900">@{competitor.username}</p>
                              <p className="text-sm text-gray-500 capitalize">{competitor.platform}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-gray-500">No competitors found in your onboarding data.</p>
                        <Link 
                          to={`/dashboard/onboarding${clientId ? `?client=${clientId}` : ''}`}
                          className="inline-flex items-center mt-2 text-content-blue hover:underline"
                        >
                          Add competitors in onboarding
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </Link>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-center">
                    <button
                      onClick={startAnalysis}
                      disabled={!hasEnoughCompetitors || competitors.total === 0 || isCooldownActive || (isAnalysisCompleted && !canRegenerate)}
                      className={`
                        inline-flex items-center px-6 py-3 rounded-lg font-medium transition-colors
                        ${!hasEnoughCompetitors || competitors.total === 0 || isCooldownActive || (isAnalysisCompleted && !canRegenerate)
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-content-orange text-white hover:bg-content-orange/90'
                        }
                      `}
                    >
                      {!hasEnoughCompetitors ? 'Missing Required Competitors' :
                       isAnalysisInProgress ? 'Analysis in Progress...' : 
                       isAnalysisCompleted && !canRegenerate ? 'Analysis Completed' : 
                       isAnalysisCompleted && canRegenerate ? 'Regenerate Analysis' :
                       'Start Competitor Analysis'}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </button>
                  </div>
                  
                  {/* Billing period message */}
                  {isAnalysisCompleted && !canRegenerate && billingPeriod && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start">
                        <Clock className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                        <div className="text-sm text-blue-800">
                          <p className="font-medium mb-1">Analysis Complete for Current Billing Period</p>
                          <p>
                            You can regenerate your competitor analysis when your next billing period begins on{' '}
                            {billingPeriod.current_period_end.toLocaleDateString()}.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                <Clock className="h-10 w-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Analysis Started!</h2>
              <p className="text-gray-600">
                We've started analyzing your competitors' content. This process will take approximately 30 minutes to complete.
              </p>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-md mx-auto">
              <div className="flex items-center mb-4">
                <Clock className="h-6 w-6 text-blue-500 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">What happens next?</h3>
              </div>
              <p className="text-gray-700 mb-4">
                Our system is now analyzing your competitors' content. Once complete, you'll be able to view the results in the Competitor Analysis section.
              </p>
              <Link 
                to={`/dashboard/competitor-analysis${clientId ? `?client=${clientId}` : ''}`}
                className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
              >
                View Competitor Analysis
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Next Steps */}
      {!isCompleted && !isAnalyzing && (
        <div className="bg-gradient-to-br from-content-navy/5 to-content-orange/5 rounded-xl p-6 border border-content-orange/10">
          <h3 className="text-lg font-medium text-gray-900 mb-4">What happens next?</h3>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-content-orange/20 text-content-orange font-medium text-sm mr-3 flex-shrink-0 mt-0.5">
                1
              </div>
              <p className="text-gray-700">
                We'll analyze your competitors' most successful content to identify patterns
              </p>
            </div>
            <div className="flex items-start">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-content-orange/20 text-content-orange font-medium text-sm mr-3 flex-shrink-0 mt-0.5">
                2
              </div>
              <p className="text-gray-700">
                Our AI will extract key themes, hooks, formats, and engagement strategies
              </p>
            </div>
            <div className="flex items-start">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-content-orange/20 text-content-orange font-medium text-sm mr-3 flex-shrink-0 mt-0.5">
                3
              </div>
              <p className="text-gray-700">
                These insights will be combined with your performance data to create your content strategy
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      {!isCompleted && !isAnalyzing && (
        <div className="flex justify-between items-center">
          <Link 
            to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Overview
          </Link>
          
          <Link 
            to={`/dashboard/content-strategy${clientId ? `?client=${clientId}` : ''}`}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Skip this step
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}

export default InitiateCompetitorAnalysisPage;