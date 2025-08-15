import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useBillingPeriod, canRegenerateContent } from '../hooks/useBillingPeriod';
import { differenceInMilliseconds } from 'date-fns';
import { 
  Calendar, 
  ChevronLeft, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Loader2, 
  ArrowRight,
  Lightbulb,
  Target,
  Zap,
  FileText
} from 'lucide-react';

function CalendarGenerationStatusPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const [progressPercent, setProgressPercent] = useState(0);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(new Date());
  const [refetchIntervalState, setRefetchIntervalState] = useState<number | false>(false);

  // Fetch billing period information
  const { data: billingPeriod } = useBillingPeriod(clientId);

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

  // Fetch calendar generation status
  const { data: calendarGenerationStatus, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['calendar-generation-status', clientId || profile?.id],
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
    enabled: Boolean(profile?.id || clientId),
    refetchInterval: refetchIntervalState,
    onSuccess: (data) => {
      if (data?.status === 'in_progress') {
        setRefetchIntervalState(5000);
      } else {
        setRefetchIntervalState(false);
      }
    }
  });

  // Set up real-time subscription for status updates
  useEffect(() => {
    if (!profile?.id && !clientId) return;
    
    const userId = clientId || profile?.id;
    
    const channel = supabase
      .channel('calendar-generation-status-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'calendar_generation_status',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Real-time calendar generation status update:', payload);
          refetch();
          setLastRefreshTime(new Date());
          
          // If the status changed to 'completed', redirect to calendar after a short delay
          if (payload.new?.status === 'completed') {
            setTimeout(() => {
              navigate(`/dashboard/calendar-v2${clientId ? `?client=${clientId}` : ''}`);
            }, 2000);
          }
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.id, clientId, refetch, navigate]);
  
  // Check if calendar can be regenerated based on billing period
  const canRegenerate = profile?.role === 'admin' || 
    canRegenerateContent(billingPeriod, calendarGenerationStatus?.completed_at);

  // Update progress percentage for in-progress generation
  useEffect(() => {
    let progressInterval: number | undefined;

    if (calendarGenerationStatus?.status === 'in_progress') {
      // Calculate elapsed time since generation started
      if (calendarGenerationStatus.started_at) {
        const startTime = new Date(calendarGenerationStatus.started_at);
        const estimatedTotalMs = 30 * 60 * 1000; // 30 minutes
        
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
    } else if (calendarGenerationStatus?.status === 'completed') {
      setProgressPercent(100);
    } else {
      setProgressPercent(0);
    }
    
    return () => {
      if (progressInterval) {
        window.clearInterval(progressInterval);
      }
    };
  }, [calendarGenerationStatus?.status, calendarGenerationStatus?.started_at]);

  // Handle manual refresh
  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-content-blue"></div>
      </div>
    );
  }

  // If no generation status found, redirect back to build strategy
  if (!calendarGenerationStatus) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-content-purple/10 rounded-lg">
              <Calendar className="h-6 w-6 text-content-purple" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Calendar Generation</h1>
              <p className="text-sm text-gray-600">No generation process found</p>
            </div>
          </div>
          
          <Link 
            to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Strategy Builder
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Calendar Generation Found</h2>
          <p className="text-gray-600 mb-6">
            We couldn't find an active calendar generation process. Please return to the Strategy Builder to start generating your content calendar.
          </p>
          <Link 
            to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
            className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
          >
            <ChevronLeft className="mr-2 h-5 w-5" />
            Return to Strategy Builder
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-purple/10 rounded-lg">
            <Calendar className="h-6 w-6 text-content-purple" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Content Calendar Generation
              {clientId && clientName && (
                <span className="text-lg font-normal text-content-purple ml-2">
                  - {clientName}
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-600">Creating your personalized content calendar</p>
          </div>
        </div>
        
        <Link 
          to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Strategy Builder
        </Link>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        {calendarGenerationStatus.status === 'in_progress' ? (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-6">
              <Clock className="h-10 w-10 text-blue-600 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Generating Your Content Calendar</h2>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              We're creating a personalized content calendar based on your strategy. This process typically takes about 30 minutes to complete.
              You can navigate to the calendar page now - it will start empty but will populate automatically as content ideas are generated.
            </p>
            
            <div className="max-w-xl mx-auto mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Generation Progress</span>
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
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
              <Link
                to={`/dashboard/calendar-v2${clientId ? `?client=${clientId}` : ''}`}
                className="inline-flex items-center px-6 py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors"
              >
                <Calendar className="mr-2 h-5 w-5" />
                View Calendar (Will Populate Automatically)
              </Link>
              
              <button
                onClick={handleRefresh}
                disabled={isRefetching}
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRefetching ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    Checking...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-5 w-5 mr-2" />
                    Check Status
                  </>
                )}
              </button>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-2xl mx-auto">
              <h3 className="text-lg font-medium text-blue-800 mb-4 flex items-center">
                <Lightbulb className="h-5 w-5 mr-2" />
                What's Happening?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="space-y-2">
                  <div className="flex items-center text-blue-700">
                    <Target className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">Generating Content Ideas</span>
                  </div>
                  <p className="text-blue-600 text-sm ml-6">
                    Creating unique content ideas based on your strategy and niche
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-blue-700">
                    <Zap className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">Crafting Hooks & Scripts</span>
                  </div>
                  <p className="text-blue-600 text-sm ml-6">
                    Developing attention-grabbing hooks and script outlines for each idea
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-blue-700">
                    <FileText className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">Adding Details</span>
                  </div>
                  <p className="text-blue-600 text-sm ml-6">
                    Including talking points, engagement prompts, and visual suggestions
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-blue-700">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">Organizing Calendar</span>
                  </div>
                  <p className="text-blue-600 text-sm ml-6">
                    Structuring content across your calendar for optimal posting schedule
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : calendarGenerationStatus.status === 'completed' ? (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Calendar Generation Complete!</h2>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Your content calendar has been successfully generated. You can now view and manage your content ideas in the calendar interface.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to={`/dashboard/calendar-v2${clientId ? `?client=${clientId}` : ''}`}
                className="inline-flex items-center px-6 py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors"
              >
                <Calendar className="mr-2 h-5 w-5" />
                View Your Content Calendar
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              
              {canRegenerate && (
                <Link
                  to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
                  className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate Calendar
                </Link>
              )}
              
              {!canRegenerate && billingPeriod && (
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    Next regeneration available: {billingPeriod.current_period_end.toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : calendarGenerationStatus.status === 'failed' ? (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
              <AlertTriangle className="h-10 w-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Calendar Generation Failed</h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              We encountered an error while generating your content calendar. Please try again or contact support if the issue persists.
            </p>
            
            {calendarGenerationStatus.error_message && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 max-w-xl mx-auto text-left">
                <p className="font-medium mb-1">Error details:</p>
                <p>{calendarGenerationStatus.error_message}</p>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
                className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
              >
                <RefreshCw className="mr-2 h-5 w-5" />
                Try Again
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
              <Calendar className="h-10 w-10 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Calendar Generation Status Unknown</h2>
            <p className="text-gray-600 mb-6">
              The calendar generation status is unclear. Please return to the Strategy Builder to check your progress.
            </p>
            
            <Link
              to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
              className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
            >
              <ChevronLeft className="mr-2 h-5 w-5" />
              Return to Strategy Builder
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default CalendarGenerationStatusPage;