import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useOutletContext } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { differenceInMilliseconds } from 'date-fns';
import VideoAnalysisDetails from '../components/VideoAnalysisDetails';
import { Users, TrendingUp, Instagram, Eye, Heart, MessageCircle, Loader2, AlertTriangle, Search, ChevronRight, Filter, SortAsc, SortDesc, Film, Lightbulb, Zap, Clock, RefreshCw } from 'lucide-react';
import ThumbnailImage from '../components/ThumbnailImage';
import { UpgradeToProButton } from '../components/UpgradeToProButton';

// Utility function to format dates
function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Unknown date';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (error) {
    return 'Invalid date';
  }
}

interface Scrape {
  id: string;
  user_id: string;
  platform: string;
  timestamp: string;
  name: string;
  following: number;
  fans: number;
  heart: number;
  webvideourl: string;
  caption: string;
  duration: string;
  hashtags: string;
  playcount: number;
  likecount: number;
  commentcount: number;
  sharecount: number;
  collectcount: number;
  subtitlelanguage: string;
  transcript: string;
  videothumbnail: string;
  performance_score: string;
  client_name: string;
  // Analysis fields
  core_content_idea?: string;
  idea_type?: string;
  idea_strength_notes?: string;
  idea_replicability?: string;
  hook_text?: string;
  hook_effectiveness_notes?: string;
  script_notes?: string;
  info_density_rating_1_to_5?: number;
  emotional_flow?: string;
  format_type?: string;
  camera_style?: string;
  editing_notes?: string;
  caption_strategy?: string;
  sound_design_notes?: string;
  primary_emotional_trigger?: string;
  x_factor_elements?: string;
  target_audience_identity?: string;
  repeatable_elements?: string;
  remix_opportunities?: string;
  hook_archetype?: string;
  scripting_structure?: string;
}

function CompetitorAnalysisPage() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const { isStarterPlan } = useOutletContext<{ isStarterPlan: boolean }>();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>(searchParams.get('platform') || 'all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(searchParams.get('viewsSort') === 'asc' ? 'asc' : 'desc'); 
  const [primarySortKey, setPrimarySortKey] = useState<'date' | 'views'>(searchParams.get('primarySort') === 'views' ? 'views' : 'date');
  const [sortByDate, setSortByDate] = useState<'asc' | 'desc'>(searchParams.get('dateSort') === 'asc' ? 'asc' : 'desc');
  const [selectedScrape, setSelectedScrape] = useState<string | null>(null);
  const [progressPercent, setProgressPercent] = useState(0);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(new Date());

  // Fetch competitor analysis status
  const { data: analysisStatus, isLoading: isLoadingStatus, refetch: refetchStatus } = useQuery({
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
    enabled: Boolean(profile?.id || clientId),
    refetchInterval: (data) => data?.status === 'in_progress' ? 5000 : false
  });

  // Update progress percentage for in-progress analysis
  useEffect(() => {
    let progressInterval: number | undefined;

    if (analysisStatus?.status === 'in_progress') {
      // Calculate elapsed time since analysis started
      if (analysisStatus.started_at) {
        const startTime = new Date(analysisStatus.started_at);
        const estimatedTotalMs = 31 * 60 * 1000; // 31 minutes in milliseconds
        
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
    } else if (analysisStatus?.status === 'completed') {
      setProgressPercent(100);
    } else {
      setProgressPercent(0);
    }
    
    return () => {
      if (progressInterval) {
        window.clearInterval(progressInterval);
      }
    };
  }, [analysisStatus?.status, analysisStatus?.started_at]);

  // Set up real-time subscription for status updates
  useEffect(() => {
    if (!profile?.id && !clientId) return;
    
    const userId = clientId || profile?.id;
    
    const channel = supabase
      .channel('competitor-analysis-status-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'competitor_analysis_status',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Real-time competitor analysis status update:', payload);
          refetchStatus();
          setLastRefreshTime(new Date());
          
          // If the status changed to 'completed', invalidate the scrapes query to show the results
          if (payload.new?.status === 'completed') {
            console.log('Competitor analysis completed, refreshing scrapes data');
            queryClient.invalidateQueries({ queryKey: ['scrapes', userId] });
          }
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.id, clientId, refetchStatus, queryClient]);

  // Fetch scrapes data
  const { data: scrapes, isLoading } = useQuery({
    queryKey: ['scrapes', clientId || profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('scrapes')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp', { ascending: false });
      
      if (error) {
        console.error('Error fetching scrapes:', error);
        throw error;
      }
      
      return data as Scrape[];
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Format number with commas
  const formatNumber = (num?: number) => {
    if (num === undefined || num === null) return 'N/A';
    return num.toLocaleString();
  };

  // Filter scrapes based on search term and platform
  const filteredScrapes = React.useMemo(() => {
    if (!scrapes) return [];
    
    return scrapes.filter(scrape => {
      const matchesSearch = 
        (scrape.caption?.toLowerCase().includes(searchTerm.toLowerCase()) || 
         scrape.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         scrape.core_content_idea?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         scrape.hook_text?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         false);
      
      const matchesPlatform = selectedPlatform === 'all' || scrape.platform === selectedPlatform;
      
      return matchesSearch && matchesPlatform;
    });
  }, [scrapes, searchTerm, selectedPlatform]);

  // Sort scrapes
  const sortedScrapes = React.useMemo(() => {
    if (!filteredScrapes) return [];

    // Safe date parsing function that handles invalid dates
    const parseDate = (dateString: string) => {
      try {
        const timestamp = new Date(dateString).getTime();
        return isNaN(timestamp) ? 0 : timestamp;
      } catch (e) {
        return 0; // Default to epoch time if parsing fails
      }
    };

    return [...filteredScrapes].sort((a, b) => {
      if (primarySortKey === 'date') {
        // Primary sort by date
        const dateA = parseDate(a.timestamp);
        const dateB = parseDate(b.timestamp);
        const dateCompare = sortByDate === 'asc' ? dateA - dateB : dateB - dateA;
        
        // If dates are the same, use views as secondary sort
        if (dateCompare === 0 && a.playcount !== undefined && b.playcount !== undefined) {
          const viewsA = a.playcount || 0;
          const viewsB = b.playcount || 0;
          return sortOrder === 'asc' ? viewsA - viewsB : viewsB - viewsA;
        }
        
        return dateCompare;
      } else {
        // Primary sort by views
        const viewsA = a.playcount || 0;
        const viewsB = b.playcount || 0;
        const viewsCompare = sortOrder === 'asc' ? viewsA - viewsB : viewsB - viewsA;
        
        // If views are the same, use date as secondary sort
        if (viewsCompare === 0) { 
          const dateA = parseDate(a.timestamp);
          const dateB = parseDate(b.timestamp);
          return sortByDate === 'asc' ? dateA - dateB : dateB - dateA; 
        }
        
        return viewsCompare;
      }
    });
  }, [filteredScrapes, sortOrder, sortByDate, primarySortKey]);

  // Update URL params when filter/sort changes
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);
    
    if (selectedPlatform === 'all') {
      newParams.delete('platform');
    } else {
      newParams.set('platform', selectedPlatform);
    }
    
    newParams.set('viewsSort', sortOrder);
    newParams.set('primarySort', primarySortKey);
    newParams.set('dateSort', sortByDate);

    setSearchParams(newParams, { replace: true });
  }, [selectedPlatform, sortOrder, sortByDate, primarySortKey, setSearchParams, searchParams]);

  // Get selected scrape
  const getSelectedScrape = () => {
    if (!selectedScrape || !scrapes) return null;
    return scrapes.find(scrape => scrape.id === selectedScrape);
  };

  // Render scrape details
  const renderScrapeDetails = () => {
    const scrape = getSelectedScrape();
    if (!scrape) return null;

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Back Button */}
        <button
          onClick={() => setSelectedScrape(null)}
          className="inline-flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors mb-3 sm:mb-4 text-sm"
        >
          <ChevronRight className="h-4 w-4 mr-2 rotate-180" />
          Back to Competitor Videos
        </button>

        {/* Video Analysis Details */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-4 sm:p-6">
          <VideoAnalysisDetails video={scrape} />
        </div>
      </div>
    );
  };

  // Render scrapes list
  const renderScrapesList = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-8 sm:py-12">
          <Loader2 className="h-8 w-8 sm:h-12 sm:w-12 text-content-blue animate-spin mb-3 sm:mb-4" />
          <p className="text-base sm:text-lg font-medium text-gray-900">Loading competitor analysis...</p>
        </div>
      );
    }

    if (!scrapes || scrapes.length === 0) {
      return (
        <div className="bg-gray-50 rounded-xl p-4 sm:p-6 border border-gray-200 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-yellow-100 rounded-full mb-3 sm:mb-4">
            <Users className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">No Competitor Analysis Available</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">
            We haven't analyzed any competitor content yet. This could be because:
          </p>
          <ul className="text-left max-w-md mx-auto space-y-1 sm:space-y-2 mb-4 sm:mb-6 px-4">
            <li className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
              </div>
              <div className="ml-3">
                <p className="text-xs sm:text-sm text-gray-600">You haven't initiated a competitor analysis yet</p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
              </div>
              <div className="ml-3">
                <p className="text-xs sm:text-sm text-gray-600">The analysis is still being processed</p>
              </div>
            </li>
            <li className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
              </div>
              <div className="ml-3">
                <p className="text-xs sm:text-sm text-gray-600">There was an issue accessing competitor content</p>
              </div>
            </li>
          </ul>
          <Link 
            to="/dashboard/build-strategy/competitor-analysis" 
            className="inline-flex items-center px-3 sm:px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors text-sm"
          >
            <Users className="h-4 w-4 mr-1.5 sm:mr-2" />
            Start Competitor Analysis
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {sortedScrapes.map((scrape) => (
            <div 
              key={scrape.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer"
              onClick={() => setSelectedScrape(scrape.id)}
            >
              {/* Thumbnail */}
              <div className="aspect-video w-full relative bg-gray-900 flex items-center justify-center overflow-hidden">
                <ThumbnailImage 
                  src={scrape.videothumbnail} 
                  alt="Video thumbnail" 
                  platform={scrape.platform || 'default'}
                  className="h-full max-h-full w-auto"
                />
                <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 bg-black/60 text-white text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full backdrop-blur-sm">
                  {scrape.duration || 'N/A'}
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 sm:p-3">
                  <div className="flex items-center">
                    {scrape.platform === 'TikTok' ? (
                      <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-white mr-1.5 sm:mr-2" />
                    ) : scrape.platform === 'Instagram' ? (
                      <Instagram className="h-3 w-3 sm:h-4 sm:w-4 text-white mr-1.5 sm:mr-2" />
                    ) : (
                      <Film className="h-3 w-3 sm:h-4 sm:w-4 text-white mr-1.5 sm:mr-2" />
                    )}
                    <span className="text-xs sm:text-sm font-medium text-white truncate">
                      {scrape.name || 'Competitor Content'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Content Details */}
              <div className="p-3 sm:p-4">
                {/* Date and Platform */}
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="text-xs text-gray-500">
                    {formatDate(scrape.timestamp)}
                  </span>
                  <span className={`
                    inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-full text-xs
                    ${scrape.platform === 'TikTok' ? 'bg-[#ff0050]/10 text-[#ff0050]' : 
                      scrape.platform === 'Instagram' ? 'bg-[#E1306C]/10 text-[#E1306C]' : 
                      'bg-gray-100 text-gray-600'}
                  `}>
                    {scrape.platform === 'TikTok' ? 'TikTok' : 
                     scrape.platform === 'Instagram' ? 'Instagram' : 
                     'Video'}
                  </span>
                </div>
                
                <h3 className="text-sm sm:text-base font-medium text-gray-900 line-clamp-2 mb-2">
                  {scrape.core_content_idea || scrape.caption?.substring(0, 60) || 'Untitled Content'}
                </h3>
                
                {/* Engagement Stats */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                  <div className="bg-gray-50 p-1.5 sm:p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Eye className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-gray-500 mr-0.5 sm:mr-1" />
                      <span className="text-xs font-medium text-gray-600">Views</span>
                    </div>
                    <p className="text-xs font-bold text-content-blue">{formatNumber(scrape.playcount)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-1.5 sm:p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Heart className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-gray-500 mr-0.5 sm:mr-1" />
                      <span className="text-xs font-medium text-gray-600">Likes</span>
                    </div>
                    <p className="text-xs font-bold text-content-blue">{formatNumber(scrape.likecount)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-1.5 sm:p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center mb-1">
                      <MessageCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-gray-500 mr-0.5 sm:mr-1" />
                      <span className="text-xs font-medium text-gray-600">Comments</span>
                    </div>
                    <p className="text-xs font-bold text-content-blue">{formatNumber(scrape.commentcount)}</p>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button 
                    className="w-full mt-2 sm:mt-3 px-3 sm:px-4 py-1.5 sm:py-2 bg-content-blue/10 text-content-blue rounded-lg hover:bg-content-blue/20 transition-colors text-xs sm:text-sm font-medium flex items-center justify-center shadow-sm hover:shadow-md"
                  >
                    View Analysis
                    <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      {/* Header */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        <div className="p-2 sm:p-3 bg-content-blue/10 rounded-lg">
          <Users className="h-5 w-5 sm:h-6 sm:w-6 text-content-blue" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Competitor Analysis</h1>
          <p className="text-xs sm:text-sm text-gray-600">Insights from your competitors' content</p>
        </div>
      </div>

      {/* Upgrade banner for Starter Plan users */}
      {isStarterPlan && !clientId && (
        <div className="px-2 sm:px-0">
          <UpgradeToProButton 
            variant="banner" 
            message="Want More Competitor Insights?" 
            feature="6 competitors (60 videos) vs 4 competitors (40 videos)"
          />
        </div>
      )}

      {/* Analysis In Progress State */}
      {!isLoadingStatus && analysisStatus?.status === 'in_progress' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-8">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-blue-100 rounded-full mb-4 sm:mb-6">
              <Clock className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600 animate-pulse" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Analyzing Competitor Content</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
              We're currently analyzing your competitors' content to identify successful patterns and strategies. 
              This process typically takes about 31 minutes to complete.
            </p>
            
            <div className="max-w-xl mx-auto mb-6 sm:mb-8 px-4">
              <div className="flex justify-between mb-2">
                <span className="text-xs sm:text-sm font-medium text-gray-700">Analysis Progress</span>
                <span className="text-xs sm:text-sm font-medium text-gray-700">{Math.round(progressPercent)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-content-orange h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Last updated: {lastRefreshTime.toLocaleTimeString()}
              </p>
            </div>
            
            <button
              onClick={() => refetchStatus()}
              className="inline-flex items-center px-3 sm:px-4 py-2 bg-content-orange text-white rounded-lg hover:bg-content-orange/90 transition-colors text-sm"
            >
              <RefreshCw className="h-4 w-4 mr-1.5 sm:mr-2" />
              Check Status
            </button>
          </div>
          
          <div className="border-t border-gray-200 pt-6 sm:pt-8">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">What's Happening?</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
                <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-2 flex items-center">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-content-orange" />
                  Competitor Identification
                </h4>
                <p className="text-gray-600 text-xs sm:text-sm">
                  We're identifying and analyzing your competitors' most successful content pieces.
                </p>
              </div>
              <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
                <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-2 flex items-center">
                  <Lightbulb className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-content-blue" />
                  Content Pattern Analysis
                </h4>
                <p className="text-gray-600 text-xs sm:text-sm">
                  We're extracting key themes, hooks, and engagement strategies from their content.
                </p>
              </div>
              <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
                <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-2 flex items-center">
                  <Zap className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-content-purple" />
                  Performance Metrics
                </h4>
                <p className="text-gray-600 text-xs sm:text-sm">
                  We're calculating engagement rates and identifying what makes their content successful.
                </p>
              </div>
              <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
                <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-2 flex items-center">
                  <Film className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-content-navy" />
                  Strategic Insights
                </h4>
                <p className="text-gray-600 text-xs sm:text-sm">
                  We're generating actionable insights you can apply to your own content strategy.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Failed State */}
      {!isLoadingStatus && analysisStatus?.status === 'failed' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-red-100 rounded-full mb-4 sm:mb-6">
            <AlertTriangle className="h-8 w-8 sm:h-10 sm:w-10 text-red-600" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Analysis Failed</h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 max-w-2xl mx-auto px-4">
            We encountered an error while analyzing your competitors' content.
          </p>
          
          {analysisStatus?.error_message && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg mb-4 sm:mb-6 max-w-xl mx-auto text-left">
              <p className="text-sm font-medium mb-1">Error details:</p>
              <p className="text-sm">{analysisStatus.error_message}</p>
            </div>
          )}
          
          <div className="flex space-x-4 justify-center">
            <Link
              to="/dashboard/build-strategy/competitor-analysis"
              className="px-4 sm:px-6 py-2 sm:py-3 bg-content-orange text-white rounded-lg hover:bg-content-orange/90 transition-colors text-sm sm:text-base"
            >
              <RefreshCw className="h-4 w-4 mr-1.5 sm:mr-2 inline" />
              Retry Analysis
            </Link>
          </div>
        </div>
      )}
      {/* Main Content */}
      {!isLoadingStatus && analysisStatus?.status !== 'in_progress' && analysisStatus?.status !== 'failed' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {!selectedScrape && (
          <div className="p-3 sm:p-4 border-b border-gray-200 bg-gray-50 flex flex-col gap-3 sm:gap-4">
            {/* Search Bar */}
            <div className="relative w-full sm:max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by caption or content idea..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-blue focus:border-transparent text-sm sm:text-base"
              />
            </div>
            
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <Filter className="h-4 w-4 text-gray-500 flex-shrink-0" />
                <select
                    value={selectedPlatform}
                    onChange={(e) => setSelectedPlatform(e.target.value)}
                    className="flex-1 sm:flex-none text-xs sm:text-sm border border-gray-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 focus:ring-2 focus:ring-content-blue focus:border-transparent"
                  >
                    <option value="all">All Platforms</option>
                    <option value="TikTok">TikTok</option>
                    <option value="Instagram">Instagram</option>
                  </select>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={() => {
                    setPrimarySortKey('date');
                    setSortByDate(sortByDate === 'asc' ? 'desc' : 'asc');
                  }}
                  className="inline-flex items-center justify-center px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  {sortByDate === 'asc' ? (
                    <SortAsc className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  ) : (
                    <SortDesc className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  )}
                  <span className="hidden sm:inline">Date {sortByDate === 'asc' ? '(Oldest First)' : '(Newest First)'} {primarySortKey === 'date' && '✓'}</span>
                  <span className="sm:hidden">Date {primarySortKey === 'date' && '✓'}</span>
                </button>
                <button
                  onClick={() => {
                    setPrimarySortKey('views');
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                  className="inline-flex items-center justify-center px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  {sortOrder === 'asc' ? (
                    <SortAsc className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  ) : (
                    <SortDesc className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  )}
                  <span className="hidden sm:inline">Views {sortOrder === 'asc' ? '(Low to High)' : '(High to Low)'} {primarySortKey === 'views' && '✓'}</span>
                  <span className="sm:hidden">Views {primarySortKey === 'views' && '✓'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="p-4 sm:p-6">
          {selectedScrape ? renderScrapeDetails() : renderScrapesList()}
        </div>
        </div>
      )}
    </div>
  );
}

export default CompetitorAnalysisPage;