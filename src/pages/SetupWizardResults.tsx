import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { differenceInMilliseconds } from 'date-fns';
import { Loader2, CheckCircle, AlertTriangle, Clock, ArrowRight, RefreshCw, FlaskRound as Flask, BarChart3, FileCheck, Eye, Heart, MessageCircle, Film, Zap, ExternalLink, FileText, Target, Bookmark, Share2, TrendingUp, Instagram, ChevronLeft, Rocket, Calendar, MessageSquare, Lightbulb, Award, Sparkles, Hash } from 'lucide-react';
import ThumbnailImage from '../components/ThumbnailImage';
import VideoAnalysisDetails from '../components/VideoAnalysisDetails';
import { renderInsights } from '../utils/renderInsights';

function SetupWizardResults() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(new Date());
  const [progressPercent, setProgressPercent] = useState(0);

  // Set up real-time subscription for audit updates
  useEffect(() => {
    if (!user?.id) return;
    
    console.log('🔄 Setting up real-time subscription for setup wizard analysis updates', {
      userId: user.id,
      timestamp: new Date().toISOString()
    });
    
    // Create a channel for the setup_wizard_analysis table
    const channel = supabase
      .channel('setup-wizard-analysis-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen for all events (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'setup_wizard_analysis',
          filter: `user_id=eq.${user.id}` // Only listen for changes to this user's record
        },
        (payload) => {
          console.log('🔄 Real-time payload received:', payload);
          console.log('🔄 New status from payload:', payload.new?.status);
          console.log('🔄 Previous status:', payload.old?.status);
          console.log('🔄 Event type:', payload.eventType);
          console.log('🔄 Table:', payload.table);
          
          // Invalidate the query to trigger a refetch
          queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-data', user.id] });
          setLastRefreshTime(new Date());
        }
      )
      .subscribe();
    
    // Clean up subscription when component unmounts
    return () => {
      console.log('🔄 Cleaning up real-time subscription', {
        userId: user?.id,
        timestamp: new Date().toISOString()
      });
      supabase.removeChannel(channel);
    };
  }, [user?.id, queryClient]);

  // Use react-query to fetch audit data
  const { 
    data: auditData, 
    isLoading,
    refetch,
    isRefetching 
  } = useQuery({
    queryKey: ['setup-wizard-analysis-data', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      try {
        const startTime = performance.now();
        console.log('🔍 Fetching audit data for user:', user.id, {
          timestamp: new Date().toISOString()
        });
        
        // Get the most recent audit record
        const { data, error } = await supabase
          .from('setup_wizard_analysis')
          .select('*')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        
        if (error) {
          console.error('❌ Error fetching audit data:', error);
          throw error;
        }
        
        if (!data) {
          console.log('⚠️ No audit data found for user:', user.id);
          return null;
        }
        
        const endTime = performance.now();
        console.log('✅ Fetched audit data from DB with status:', data.status, {
          elapsedMs: Math.round(endTime - startTime),
          dataId: data.id,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
          timestamp: new Date().toISOString()
        });
        setLastRefreshTime(new Date());
        return data;
      } catch (err) {
        console.error('❌ Error in audit data query:', err);
        throw err;
      }
    },
    enabled: Boolean(user),
    retry: 3,
    retryDelay: 1000,
    onSuccess: (data) => {
      console.log('✅ Query onSuccess triggered. Audit status:', data?.status);
      console.log('✅ Current pathname:', location.pathname);
      
      // If the audit is completed or skipped and we're on the results page, redirect to dashboard
      if ((data?.status === 'completed' || data?.status === 'skipped') && 
          location.pathname === '/dashboard/setup-wizard-results') {
        console.log('🚀 Redirecting to dashboard due to completed/skipped status');
        // Add a small delay to ensure the user sees the completed state briefly
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 1500);
      }
    },
    onError: (error) => {
      console.error('❌ Query onError triggered:', error);
    }
  });

  const auditStatus = auditData?.status || null;

  // Update progress percentage for in-progress audits
  useEffect(() => {
    let progressInterval: number | undefined;

    if (auditStatus === 'in_progress') {
      // Calculate elapsed time since audit started
      if (auditData?.created_at) {
        const startTime = new Date(auditData.created_at);
        const estimatedTotalMs = 120 * 1000; // Exactly 120 seconds
        
        // Function to calculate progress based on elapsed time
        const calculateProgress = () => {
          const now = new Date();
          const elapsedMs = differenceInMilliseconds(now, startTime);
          // Calculate progress percentage (0-95%)
          const calculatedProgress = Math.min(Math.round((elapsedMs / estimatedTotalMs) * 100), 95);
          setProgressPercent(calculatedProgress);
        };
        
        // Calculate initial progress
        calculateProgress();
        
        // Update progress every second for smoother animation
        progressInterval = window.setInterval(calculateProgress, 1000);
      }
    } else if (auditStatus === 'completed') {
      setProgressPercent(100);
    } else {
      setProgressPercent(0);
    }
    
    return () => {
      if (progressInterval) {
        window.clearInterval(progressInterval);
      }
    };
  }, [auditStatus, auditData?.created_at]);

  // Handle manual refresh
  const handleRefresh = () => {
    setRefreshing(true);
    console.log('🔄 Manual refresh triggered');
    refetch().finally(() => {
      console.log('🔄 Manual refresh completed');
      setRefreshing(false);
    });
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      console.error('❌ Error formatting date:', e);
      return 'Invalid date';
    }
  };
  
  // Format hashtags for display
  const formatHashtags = (hashtags: string | null) => {
    if (!hashtags) return [];
    
    try {
      console.log('🔍 Parsing hashtags:', hashtags);
      // Try to parse as JSON if it looks like a JSON array
      if (hashtags.startsWith('[') && hashtags.endsWith(']')) {
        const parsed = JSON.parse(hashtags);
        if (Array.isArray(parsed)) {
          return parsed.map(tag => {
            if (typeof tag === 'object' && tag !== null) {
              if (typeof tag.name === 'string') {
                return tag.name;
              }
              return JSON.stringify(tag);
            }
            return String(tag);
          }).filter(tag => tag && tag.trim() !== '');
        }
      }
      
      // If it's already a comma-separated string
      if (hashtags.includes(',')) {
        return hashtags.split(',').map(tag => tag.trim());
      }
      
      // If it's a single hashtag
      return [hashtags];
    } catch (e) {
      console.error('❌ Error parsing hashtags:', e);
      // If JSON parsing fails, just return as a single item
      return [hashtags];
    }
  };


  // Audit completed
  return (
    <div className="space-y-8">
      {/* Header with improved styling */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gradient-to-br from-content-purple/20 to-content-blue/20 rounded-lg shadow-sm">
            <FileCheck className="h-6 w-6 text-content-purple shadow-sm" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Audit Results</h1>
            <p className="text-sm text-gray-600">Your personalized content analysis is complete</p>
          </div>
        </div>
        
        <Link 
          to="/dashboard" 
          className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors shadow-sm"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>

     {/* Loading state */}
     {isLoading && (
       <div className="flex items-center justify-center min-h-[60vh]">
         <div className="text-center">
           <Loader2 className="h-12 w-12 text-content-blue animate-spin mx-auto mb-4" />
           <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Audit Results</h2>
           <p className="text-gray-600">Please wait while we fetch your audit data...</p>
         </div>
       </div>
     )}

     {/* No audit data found */}
     {!isLoading && !auditData && (
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
         <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
         <h2 className="text-2xl font-bold text-gray-900 mb-4">No Audit Data Found</h2>
         <p className="text-gray-600 mb-6">
           We couldn't find any audit data for your account. This could be because:
         </p>
         <ul className="list-disc text-left max-w-md mx-auto mb-8 text-gray-600">
           <li className="mb-2">You haven't completed the setup wizard yet</li>
           <li className="mb-2">There was an issue processing your audit</li>
           <li className="mb-2">Your audit data has been removed</li>
         </ul>
         <Link 
           to="/dashboard" 
           className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
         >
           <ChevronLeft className="mr-2 h-5 w-5" />
           Return to Dashboard
         </Link>
       </div>
     )}

     {/* Audit in progress */}
     {!isLoading && auditData && auditStatus === 'in_progress' && (
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
         <div className="text-center mb-8">
           <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-6">
             <Clock className="h-10 w-10 text-blue-600 animate-pulse" />
           </div>
           <h2 className="text-2xl font-bold text-gray-900 mb-4">Analyzing Your Content</h2>
           <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
             We're currently analyzing your content to provide personalized insights and recommendations. 
             This process typically takes about 10 minutes to complete.
           </p>
           
           <div className="max-w-xl mx-auto mb-8">
             <div className="flex justify-between mb-2">
               <span className="text-sm font-medium text-gray-700">Analysis Progress</span>
               <span className="text-sm font-medium text-gray-700">{Math.round(progressPercent)}%</span>
             </div>
             <div className="w-full bg-gray-200 rounded-full h-2.5">
               <div 
                 className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                 style={{ width: `${progressPercent}%` }}
               ></div>
             </div>
             <p className="text-xs text-gray-500 mt-2 text-center">
               Last updated: {lastRefreshTime.toLocaleTimeString()}
             </p>
           </div>
           
           <button
             onClick={handleRefresh}
             disabled={isRefetching || refreshing}
             className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
           >
             {isRefetching || refreshing ? (
               <>
                 <Loader2 className="animate-spin h-5 w-5 mr-2" />
                 Checking Status...
               </>
             ) : (
               <>
                 <RefreshCw className="h-5 w-5 mr-2" />
                 Check Status
               </>
             )}
           </button>
         </div>
         
         <div className="border-t border-gray-200 pt-8">
           <h3 className="text-lg font-medium text-gray-900 mb-4">What's Happening?</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
               <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                 <FileCheck className="h-5 w-5 mr-2 text-content-blue" />
                 Content Analysis
               </h4>
               <p className="text-gray-600 text-sm">
                 We're analyzing your content to identify patterns, strengths, and areas for improvement.
               </p>
             </div>
             <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
               <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                 <Target className="h-5 w-5 mr-2 text-content-orange" />
                 Performance Metrics
               </h4>
               <p className="text-gray-600 text-sm">
                 We're calculating engagement rates, view-to-like ratios, and other key performance indicators.
               </p>
             </div>
             <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
               <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                 <Zap className="h-5 w-5 mr-2 text-content-purple" />
                 Hook Analysis
               </h4>
               <p className="text-gray-600 text-sm">
                 We're evaluating your hooks to determine what's most effective for your audience.
               </p>
             </div>
             <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
               <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                 <FileText className="h-5 w-5 mr-2 text-content-navy" />
                 Strategy Recommendations
               </h4>
               <p className="text-gray-600 text-sm">
                 We're generating personalized recommendations based on your content performance.
               </p>
             </div>
           </div>
         </div>
       </div>
     )}

     {/* Audit skipped */}
     {!isLoading && auditData && auditStatus === 'skipped' && (
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
         <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 rounded-full mb-6">
           <AlertTriangle className="h-10 w-10 text-yellow-600" />
         </div>
         <h2 className="text-2xl font-bold text-gray-900 mb-4">Content Audit Skipped</h2>
         <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
           You chose to skip the content audit during setup. This is typically done when you don't have existing content to analyze.
         </p>
         <div className="flex flex-col sm:flex-row justify-center gap-4">
           <Link
             to="/dashboard/build-strategy"
             className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
           >
             <Rocket className="mr-2 h-5 w-5" />
             Build Your Strategy
           </Link>
           <Link
             to="/dashboard/content-audit"
             className="inline-flex items-center px-6 py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors"
           >
             <BarChart3 className="mr-2 h-5 w-5" />
             Start Content Audit
           </Link>
         </div>
       </div>
     )}
      {/* Stats Overview Section */}
     {!isLoading && auditData && auditStatus === 'completed' && (
      <>
        <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-purple rounded-xl shadow-xl overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
        
        <div className="relative z-10 p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Video Thumbnail */}
              <div className="md:w-1/3 aspect-video rounded-xl overflow-hidden shadow-xl border-2 border-white/20">
                <ThumbnailImage 
                  src={auditData.videothumbnail} 
                  alt="Video thumbnail" 
                  platform={auditData.preferred_platform || 'default'}
                  className="h-full max-h-full w-auto"
                />
              </div>
              
              {/* Content Info */}
              <div className="md:w-2/3">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm mr-3">
                    {auditData.preferred_platform === 'tiktok' ? (
                      <TrendingUp className="h-6 w-6 text-white" />
                    ) : auditData.preferred_platform === 'instagram' ? (
                      <Instagram className="h-6 w-6 text-white" />
                    ) : (
                      <Film className="h-6 w-6 text-white" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      {auditData.preferred_platform === 'tiktok' ? 'TikTok' : 
                       auditData.preferred_platform === 'instagram' ? 'Instagram' : 
                       'Content'} Performance Analysis
                    </h2>
                    <p className="text-white/80 text-sm">
                      {auditData.duration && `${auditData.duration} video`}
                      {auditData.created_at && ` • Analyzed on ${formatDate(auditData.created_at)}`}
                    </p>
                  </div>
                </div>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-4">
                  <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                    <div className="flex items-center mb-1">
                      <Eye className="h-4 w-4 text-white/70 mr-1.5" />
                      <span className="text-xs font-medium text-white/70">Views</span>
                    </div>
                    <p className="text-lg font-bold text-white">{auditData.views?.toLocaleString() || '0'}</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                    <div className="flex items-center mb-1">
                      <Heart className="h-4 w-4 text-white/70 mr-1.5" />
                      <span className="text-xs font-medium text-white/70">Likes</span>
                    </div>
                    <p className="text-lg font-bold text-white">{auditData.likes?.toLocaleString() || '0'}</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                    <div className="flex items-center mb-1">
                      <MessageCircle className="h-4 w-4 text-white/70 mr-1.5" />
                      <span className="text-xs font-medium text-white/70">Comments</span>
                    </div>
                    <p className="text-lg font-bold text-white">{auditData.comments?.toLocaleString() || '0'}</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                    <div className="flex items-center mb-1">
                      <Share2 className="h-4 w-4 text-white/70 mr-1.5" />
                      <span className="text-xs font-medium text-white/70">Shares</span>
                    </div>
                    <p className="text-lg font-bold text-white">{auditData.shares?.toLocaleString() || '0'}</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                    <div className="flex items-center mb-1">
                      <Bookmark className="h-4 w-4 text-white/70 mr-1.5" />
                      <span className="text-xs font-medium text-white/70">Saves</span>
                    </div>
                    <p className="text-lg font-bold text-white">{auditData.saves?.toLocaleString() || '0'}</p>
                  </div>
                  
                </div>
                
                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  {auditData.webvideourl && (
                    <div>
                      <a 
                        href={auditData.webvideourl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm border border-white/10"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View Original Video
                      </a>
                    </div>
                  )}
                  
                  <Link 
                    to="/dashboard/build-strategy" 
                    className="inline-flex items-center px-4 py-2 bg-white text-content-navy font-medium rounded-lg hover:bg-white/90 transition-colors"
                  >
                    <Rocket className="h-4 w-4 mr-2" />
                    Build Strategy
                  </Link>
                </div>
              </div>
            </div>
        </div>
        </div>

      {/* Audit Analysis Results */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <Sparkles className="h-5 w-5 mr-2 text-content-purple" />
          Analysis Results
        </h2>
        
        {/* Content Analysis Section */}
        {auditData.core_content_idea && (
          <div className="mb-8">
            <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Lightbulb className="h-5 w-5 mr-2 text-content-orange" />
                Content Analysis
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                  <h4 className="font-medium text-gray-900 mb-2">Core Content Idea</h4>
                  <p className="text-gray-700">{auditData.core_content_idea}</p>
                </div>
                
                {auditData.idea_type && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-2">Idea Type</h4>
                    <p className="text-gray-700">{auditData.idea_type}</p>
                  </div>
                )}
                
                {auditData.idea_strength_notes && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-2">Idea Strength Notes</h4>
                    <p className="text-gray-700">{auditData.idea_strength_notes}</p>
                  </div>
                )}
                
                {auditData.idea_replicability && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                    <h4 className="font-medium text-gray-900 mb-2">Idea Replicability</h4>
                    <p className="text-gray-700">{auditData.idea_replicability}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Hook Analysis Section */}
        {(auditData.hook_text || auditData.hook_archetype || auditData.hook_effectiveness_notes) && (
          <div className="mb-8">
            <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Zap className="h-5 w-5 mr-2 text-content-purple" />
                Hook Analysis
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {auditData.hook_text && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                    <h4 className="font-medium text-gray-900 mb-2">Hook Text</h4>
                    <p className="text-gray-700">{auditData.hook_text}</p>
                  </div>
                )}
                
                {auditData.hook_archetype && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-2">Hook Archetype</h4>
                    <p className="text-gray-700">{auditData.hook_archetype}</p>
                  </div>
                )}
                
                {auditData.hook_effectiveness_notes && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-2">Hook Effectiveness Notes</h4>
                    <p className="text-gray-700">{auditData.hook_effectiveness_notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* CTA Analysis Section */}
        {(auditData.cta_type || auditData.cta_effectiveness) && (
          <div className="mb-8">
            <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Target className="h-5 w-5 mr-2 text-content-blue" />
                Call-to-Action Analysis
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {auditData.cta_type && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-2">CTA Type</h4>
                    <p className="text-gray-700">{auditData.cta_type}</p>
                  </div>
                )}
                
                {auditData.cta_effectiveness && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-2">CTA Effectiveness</h4>
                    <p className="text-gray-700">{auditData.cta_effectiveness}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Caption & Hashtags Section */}
        {(auditData.caption || auditData.hashtags) && (
          <div className="mb-8">
            <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <MessageSquare className="h-5 w-5 mr-2 text-content-orange" />
                Caption & Hashtags
              </h3>
              
              <div className="space-y-4">
                {auditData.caption && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-2">Caption</h4>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-gray-700 whitespace-pre-wrap">{auditData.caption}</p>
                    </div>
                  </div>
                )}
                
                {auditData.hashtags && (
                  <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                      <Hash className="h-4 w-4 mr-2 text-content-blue" />
                      Hashtags
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {formatHashtags(auditData.hashtags).map((tag, index) => (
                        <span key={index} className="bg-content-blue/10 text-content-blue px-3 py-1.5 rounded-full text-sm">
                          #{tag}
                        </span>
                      ))}
                      {formatHashtags(auditData.hashtags).length === 0 && (
                        <p className="text-gray-500 italic">No hashtags found</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Audit Results Section */}
        {auditData.audit_results ? (
          <div className="space-y-6">
            {auditData.audit_summary && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Audit Summary</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{auditData.audit_summary}</p>
              </div>
            )}
            
            {/* What's Working Section */}
            {auditData.what_is_working && (
              <div className="bg-green-50 p-6 rounded-xl border border-green-100 shadow-sm">
                <h3 className="text-lg font-medium text-green-800 mb-4">What's Working</h3>
                {renderInsights(auditData.what_is_working)}
              </div>
            )}
            
            {/* What's Not Working Section */}
            {auditData.what_is_not_working && (
              <div className="bg-red-50 p-6 rounded-xl border border-red-100 shadow-sm">
                <h3 className="text-lg font-medium text-red-800 mb-4">Areas for Improvement</h3>
                {renderInsights(auditData.what_is_not_working)}
              </div>
            )}
            
            {/* Roadmap Focus */}
            {auditData.roadmap_focus && (
              <div className="bg-content-blue/5 p-6 rounded-xl border border-content-blue/20 shadow-sm">
                <h3 className="text-lg font-medium text-content-blue mb-4">Recommended Focus</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{auditData.roadmap_focus}</p>
                
                <div className="mt-6">
                  <Link 
                    to="/dashboard/build-strategy" 
                    className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
                  >
                    Build Your Strategy
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (auditData.what_is_working || auditData.what_is_not_working) ? (
          <div className="space-y-6">            
            {/* What's Working Section */}
            {auditData.what_is_working && (
              <div className="bg-green-50 p-6 rounded-xl border border-green-100 shadow-sm">
                <h3 className="text-lg font-medium text-green-800 mb-4">What's Working</h3>
                {renderInsights(auditData.what_is_working)}
              </div>
            )}
            
            {/* What's Not Working Section */}
            {auditData.what_is_not_working && (
              <div className="bg-red-50 p-6 rounded-xl border border-red-100 shadow-sm">
                <h3 className="text-lg font-medium text-red-800 mb-4">Areas for Improvement</h3>
                {renderInsights(auditData.what_is_not_working)}
              </div>
            )}
            
            <div className="mt-6">
              <Link 
                to="/dashboard/build-strategy" 
                className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
              >
                Build Your Strategy
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-100">
            <h3 className="text-lg font-medium text-yellow-800 mb-2">No Detailed Analysis Available</h3>
            <p className="text-gray-700">
              We don't have a detailed analysis for your content yet. This could be because:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-700">
              <li>Your content audit is still being processed</li>
              <li>There wasn't enough content to analyze</li>
              <li>You skipped the content analysis step</li>
            </ul>
            <div className="mt-6">
              <Link 
                to="/dashboard/build-strategy" 
                className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
              >
                Continue to Strategy Builder
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
      </>
     )}

      {/* Next Steps */}
     {!isLoading && auditData && auditStatus === 'completed' && (
      <div className="bg-gradient-to-br from-content-navy/5 to-content-purple/5 rounded-xl p-6 md:p-8 border border-content-purple/10 shadow-md">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <Rocket className="h-5 w-5 mr-2 text-content-purple" />
          Next Steps
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <Link 
            to="/dashboard/build-strategy" 
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 flex flex-col hover:-translate-y-1 group"
          >
            <div className="p-3 bg-content-blue/10 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
              <Rocket className="h-6 w-6 text-content-blue" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Build Your Strategy</h3>
            <p className="text-gray-600 text-sm mb-4">Create a data-backed content strategy based on your audit results.</p>
            <div className="mt-auto">
              <span className="text-content-blue font-medium flex items-center group-hover:translate-x-1 transition-transform duration-300">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </span>
            </div>
          </Link>
          
          <Link 
            to="/dashboard/content-audit" 
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 flex flex-col hover:-translate-y-1 group"
          >
            <div className="p-3 bg-content-purple/10 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
              <BarChart3 className="h-6 w-6 text-content-purple" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">View All Audits</h3>
            <p className="text-gray-600 text-sm mb-4">See detailed analysis of all your content pieces.</p>
            <div className="mt-auto">
              <span className="text-content-purple font-medium flex items-center group-hover:translate-x-1 transition-transform duration-300">
                Explore Audits
                <ArrowRight className="ml-2 h-4 w-4" />
              </span>
            </div>
          </Link>
          
          <Link 
            to="/dashboard/calendar-v2" 
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 flex flex-col hover:-translate-y-1 group"
          >
            <div className="p-3 bg-content-orange/10 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
              <Calendar className="h-6 w-6 text-content-orange" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Content Calendar</h3>
            <p className="text-gray-600 text-sm mb-4">Plan and schedule your content based on your strategy.</p>
            <div className="mt-auto">
              <span className="text-content-orange font-medium flex items-center group-hover:translate-x-1 transition-transform duration-300">
                Open Calendar
                <ArrowRight className="ml-2 h-4 w-4" />
              </span>
            </div>
          </Link>
          
          <Link 
            to={`/dashboard/chatbot?query=${encodeURIComponent('Based on my content audit results, what should I focus on to improve my content?')}`} 
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 flex flex-col hover:-translate-y-1 group"
          >
            <div className="p-3 bg-content-purple/10 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
              <Flask className="h-6 w-6 text-content-purple" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Ask The Chemist AI</h3>
            <p className="text-gray-600 text-sm mb-4">Get personalized recommendations based on your audit results.</p>
            <div className="mt-auto">
              <span className="text-content-purple font-medium flex items-center group-hover:translate-x-1 transition-transform duration-300">
                Chat with The Chemist
                <ArrowRight className="ml-2 h-4 w-4" />
              </span>
            </div>
          </Link>
        </div>
      </div>
     )}
    </div>
  );
}

export default SetupWizardResults;