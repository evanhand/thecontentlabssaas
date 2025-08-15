import React, { useState } from 'react';
import { useSearchParams, Link, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useBillingPeriod } from '../hooks/useBillingPeriod';
import { 
  BarChart3, 
  ChevronLeft, 
  Eye, 
  Heart, 
  MessageCircle, 
  Share2, 
  Bookmark, 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  TrendingUp, 
  Instagram, 
  Film,
  Calendar,
  Clock,
  AlertTriangle,
  Loader2,
  Target,
  ArrowRight
} from 'lucide-react';
import ThumbnailImage from '../components/ThumbnailImage';
import VideoAnalysisDetails from '../components/VideoAnalysisDetails';
import { renderInsights } from '../utils/renderInsights';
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

// Utility function to format numbers
function formatNumber(num: number | null | undefined): string {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function ContentAudit() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const { isStarterPlan } = useOutletContext<{ isStarterPlan: boolean }>();
  const [activeTab, setActiveTab] = useState<'analysisResults' | 'myAudits'>('analysisResults');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedAudit, setSelectedAudit] = useState<any | null>(null);
  const [showMonthSelector, setShowMonthSelector] = React.useState(false);
  const [selectedMonth, setSelectedMonth] = React.useState<string>('current');

  // Fetch billing period information
  const { data: billingPeriod, isLoading: isLoadingBilling } = useBillingPeriod(clientId);

  // Fetch audit analysis data
  const { data: auditAnalysis, isLoading: isLoadingAnalysis } = useQuery({
    queryKey: ['audit-analysis', clientId || profile?.id, selectedMonth, billingPeriod?.current_period_start, billingPeriod?.current_period_end],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      console.log('🔍 ContentAudit: Fetching audit analysis for user:', userId);
      console.log('🔍 ContentAudit: Selected month:', selectedMonth);
      console.log('🔍 ContentAudit: Billing period:', billingPeriod);
      
      let query = supabase
        .from('audit_analysis')
        .select('*')
        .eq('user_id', userId);
      
      // Filter by billing period if showing current month
      if (selectedMonth === 'current' && billingPeriod?.current_period_start && billingPeriod?.current_period_end) {
        console.log('🔍 ContentAudit: Filtering by billing period:', {
          start: billingPeriod.current_period_start.toISOString(),
          end: billingPeriod.current_period_end.toISOString()
        });
        query = query
          .gte('completed_at', billingPeriod.current_period_start.toISOString())
          .lte('completed_at', billingPeriod.current_period_end.toISOString());
      } else if (selectedMonth !== 'current') {
        // Filter by selected month
        const [year, month] = selectedMonth.split('-');
        const startOfMonth = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, 1, 0, 0, 0, 0));
        const endOfMonth = new Date(Date.UTC(parseInt(year), parseInt(month), 0, 23, 59, 59, 999));
        console.log('🔍 ContentAudit: Filtering by selected month:', {
          month: selectedMonth,
          start: startOfMonth.toISOString(),
          end: endOfMonth.toISOString()
        });
        query = query
          .gte('completed_at', startOfMonth.toISOString())
          .lte('completed_at', endOfMonth.toISOString());
      }
      
      const { data, error } = await query
        .order('completed_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching audit analysis:', error);
        console.log('🔍 ContentAudit: Query error details:', error);
        return null;
      }

      console.log('🔍 ContentAudit: Raw audit analysis data:', data);
      console.log('🔍 ContentAudit: Audit analysis status:', data?.status);
      console.log('🔍 ContentAudit: Has audit_summary:', !!data?.audit_summary);
      console.log('🔍 ContentAudit: Has what_is_working:', !!data?.what_is_working);
      console.log('🔍 ContentAudit: Has what_is_not_working:', !!data?.what_is_not_working);
      console.log('🔍 ContentAudit: Has roadmap_focus:', !!data?.roadmap_focus);
      
      return data;
    },
    enabled: !!profile?.id || !!clientId
  });

  // Fetch content audits data
  const { data: contentAudits, isLoading } = useQuery({
    queryKey: ['content-audits', clientId || profile?.id, selectedMonth, billingPeriod?.current_period_start, billingPeriod?.current_period_end],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return [];
      
      let query = supabase
        .from('content_audits')
        .select('*')
        .eq('user_id', userId);
      
      // Filter by billing period if showing current month
      if (selectedMonth === 'current' && billingPeriod?.current_period_start && billingPeriod?.current_period_end) {
        query = query
          .gte('created_at', billingPeriod.current_period_start.toISOString())
          .lte('created_at', billingPeriod.current_period_end.toISOString());
      } else if (selectedMonth !== 'current') {
        // Filter by selected month
        const [year, month] = selectedMonth.split('-');
        const startOfMonth = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, 1, 0, 0, 0, 0));
        const endOfMonth = new Date(Date.UTC(parseInt(year), parseInt(month), 0, 23, 59, 59, 999));
        query = query
          .gte('created_at', startOfMonth.toISOString())
          .lte('created_at', endOfMonth.toISOString());
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching content audits:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!profile?.id || !!clientId
  });

  // Get client name if viewing client data
  const { data: clientData } = useQuery({
    queryKey: ['client-data', clientId],
    queryFn: async () => {
      if (!clientId) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', clientId)
        .single();
      
      if (error) {
        console.error('Error fetching client data:', error);
        return null;
      }
      
      return data;
    },
    enabled: !!clientId
  });
  // Fetch available months for historical viewing
  const { data: availableMonths } = useQuery({
    queryKey: ['audit-months', clientId || profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('audit_analysis')
        .select('completed_at')
        .eq('user_id', userId)
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching available months:', error);
        return [];
      }
      
      // Extract unique months from the audit dates
      const months = new Set<string>();
      data?.forEach(audit => {
        const date = new Date(audit.completed_at);
        const monthKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
        months.add(monthKey);
      });
      
      return Array.from(months).sort().reverse();
    },
    enabled: Boolean(profile?.id || clientId)
  });

  const formatMonth = (monthStr: string) => {
    try {
      const [year, month] = monthStr.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    } catch (e) {
      return monthStr;
    }
  };

  const clientName = clientData?.full_name;

  // Filter and sort audits
  const filteredAudits = React.useMemo(() => {
    if (!contentAudits) return [];
    
    return contentAudits.filter(audit => {
      const matchesSearch = !searchTerm || 
        audit.caption?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        audit.core_content_idea?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesPlatform = selectedPlatform === 'all' || audit.platform === selectedPlatform;
      
      return matchesSearch && matchesPlatform;
    });
  }, [contentAudits, searchTerm, selectedPlatform]);

  const sortedAudits = React.useMemo(() => {
    return [...filteredAudits].sort((a, b) => {
      const aViews = a.views || 0;
      const bViews = b.views || 0;
      return sortOrder === 'asc' ? aViews - bViews : bViews - aViews;
    });
  }, [filteredAudits, sortOrder]);

  // Get the most recent audit for Analysis Results tab
  const mostRecentAudit = React.useMemo(() => {
    if (!contentAudits || contentAudits.length === 0) return null;
    return contentAudits[0]; // First item is most recent due to desc order
  }, [contentAudits]);

  // Render Analysis Results tab content
  const renderAnalysisResults = () => {
    console.log('🔍 ContentAudit: renderAnalysisResults called');
    console.log('🔍 ContentAudit: isLoading:', isLoading);
    console.log('🔍 ContentAudit: isLoadingBilling:', isLoadingBilling);
    console.log('🔍 ContentAudit: isLoadingAnalysis:', isLoadingAnalysis);
    console.log('🔍 ContentAudit: auditAnalysis object:', auditAnalysis);
    
    if (isLoading || isLoadingBilling || isLoadingAnalysis) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 text-content-blue animate-spin mb-4" />
          <p className="text-lg font-medium text-gray-900">Loading analysis results...</p>
        </div>
      );
    }

    // If we have audit analysis data, show it
    if (auditAnalysis) {
      console.log('🔍 ContentAudit: Rendering audit analysis data');
      console.log('🔍 ContentAudit: auditAnalysis.status:', auditAnalysis.status);
      console.log('🔍 ContentAudit: auditAnalysis.audit_summary:', auditAnalysis.audit_summary);
      console.log('🔍 ContentAudit: auditAnalysis.what_is_working type:', typeof auditAnalysis.what_is_working);
      console.log('🔍 ContentAudit: auditAnalysis.what_is_working value:', auditAnalysis.what_is_working);
      console.log('🔍 ContentAudit: auditAnalysis.what_is_not_working type:', typeof auditAnalysis.what_is_not_working);
      console.log('🔍 ContentAudit: auditAnalysis.what_is_not_working value:', auditAnalysis.what_is_not_working);
      console.log('🔍 ContentAudit: auditAnalysis.roadmap_focus:', auditAnalysis.roadmap_focus);
      
      return (
        <div className="space-y-6">
          {/* Audit Summary */}
          {auditAnalysis.audit_summary && (
            console.log('🔍 ContentAudit: Rendering audit summary section'),
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-content-purple" />
                Audit Summary
              </h3>
              <p className="text-gray-700 whitespace-pre-wrap">{auditAnalysis.audit_summary}</p>
            </div>
          )}
          
          {/* What's Working Section */}
          {auditAnalysis.what_is_working && (
            console.log('🔍 ContentAudit: Rendering what_is_working section'),
            <div className="bg-green-50 p-6 rounded-xl border border-green-100 shadow-sm">
              <h3 className="text-lg font-medium text-green-800 mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                What's Working
              </h3>
              {renderInsights(auditAnalysis.what_is_working)}
            </div>
          )}
          
          {/* What's Not Working Section */}
          {auditAnalysis.what_is_not_working && (
            console.log('🔍 ContentAudit: Rendering what_is_not_working section'),
            <div className="bg-red-50 p-6 rounded-xl border border-red-100 shadow-sm">
              <h3 className="text-lg font-medium text-red-800 mb-4 flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Areas for Improvement
              </h3>
              {renderInsights(auditAnalysis.what_is_not_working)}
            </div>
          )}
          
          {/* Roadmap Focus */}
          {auditAnalysis.roadmap_focus && (
            console.log('🔍 ContentAudit: Rendering roadmap_focus section'),
            <div className="bg-content-blue/5 p-6 rounded-xl border border-content-blue/20 shadow-sm">
              <h3 className="text-lg font-medium text-content-blue mb-4 flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Recommended Focus
              </h3>
              <p className="text-gray-700 whitespace-pre-wrap">{auditAnalysis.roadmap_focus}</p>
              
              <div className="mt-6">
                <Link 
                  to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
                  className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
                >
                  Build Your Strategy
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      );
    }

    // No analysis available - show the message from your screenshot
    console.log('🔍 ContentAudit: No audit analysis data found, showing fallback message');
    return (
      <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-100">
        <h3 className="text-lg font-medium text-yellow-800 mb-2">No Detailed Analysis Available</h3>
        <p className="text-gray-700 mb-4">
          We don't have a detailed analysis for your content yet. This could be because:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-gray-700 mb-6">
          <li>Your content audit is still being processed</li>
          <li>There wasn't enough content to analyze</li>
          <li>You skipped the content analysis step</li>
        </ul>
        <p className="text-gray-600 mb-4">
          If you just started your content analysis, please check back in 10-15 minutes for your results.
        </p>
        <Link 
          to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
        >
          Continue to Strategy Builder
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </div>
    );
  };

  // Render My Audits tab content
  const renderMyAudits = () => {
    if (isLoading || isLoadingBilling || isLoadingAnalysis) {
      return (
        <div className="flex flex-col items-center justify-center py-8 sm:py-12">
          <Loader2 className="h-8 w-8 sm:h-12 sm:w-12 text-content-blue animate-spin mb-3 sm:mb-4" />
          <p className="text-base sm:text-lg font-medium text-gray-900">Loading audits...</p>
        </div>
      );
    }

    if (sortedAudits.length === 0) {
      return (
        <div className="text-center py-8 sm:py-12">
          <div className="bg-gray-100 p-3 sm:p-4 rounded-full inline-flex mb-3 sm:mb-4">
            <BarChart3 className="h-8 w-8 sm:h-10 sm:w-10 text-gray-400" />
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Content Audits Found</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">
            You don't have any content audits for {billingPeriod ? billingPeriod.current_period_start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'this period'}. Complete the onboarding process to analyze your content.
          </p>
          <Link
            to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
            className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-all duration-300 shadow-sm text-sm sm:text-base"
          >
            Go to Strategy Builder
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Search and Filter Controls */}
        <div className="flex flex-col gap-3 sm:gap-4">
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
                <option value="tiktok">TikTok</option>
                <option value="instagram">Instagram</option>
              </select>
            </div>
            
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="inline-flex items-center justify-center w-full sm:w-auto px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {sortOrder === 'asc' ? (
                <SortAsc className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              ) : (
                <SortDesc className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              )}
              <span className="hidden sm:inline">Views {sortOrder === 'asc' ? '(Low to High)' : '(High to Low)'}</span>
              <span className="sm:hidden">Views</span>
            </button>
          </div>
        </div>

        {/* Audits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {sortedAudits.map((audit) => (
            <div 
              key={audit.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer"
              onClick={() => {
                setSelectedAudit(audit);
                setActiveTab('analysisResults');
              }}
            >
              {/* Thumbnail */}
              <div className="aspect-video w-full relative bg-gray-900 flex items-center justify-center overflow-hidden">
                <ThumbnailImage 
                  src={audit.videothumbnail} 
                  alt="Video thumbnail" 
                  platform={audit.platform || 'default'}
                  className="h-full max-h-full w-auto"
                />
                <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 bg-black/60 text-white text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full backdrop-blur-sm">
                  {audit.duration || 'N/A'}
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 sm:p-3">
                  <div className="flex items-center">
                    {audit.platform === 'tiktok' ? (
                      <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-white mr-1.5 sm:mr-2" />
                    ) : audit.platform === 'instagram' ? (
                      <Instagram className="h-3 w-3 sm:h-4 sm:w-4 text-white mr-1.5 sm:mr-2" />
                    ) : (
                      <Film className="h-3 w-3 sm:h-4 sm:w-4 text-white mr-1.5 sm:mr-2" />
                    )}
                    <span className="text-xs sm:text-sm font-medium text-white truncate">
                      {audit.client_name || 'Content Analysis'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Content Details */}
              <div className="p-3 sm:p-4">
                {/* Date and Platform */}
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="text-xs text-gray-500">
                    {formatDate(audit.created_at)}
                  </span>
                  <span className={`
                    inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-full text-xs
                    ${audit.platform === 'tiktok' ? 'bg-[#ff0050]/10 text-[#ff0050]' : 
                      audit.platform === 'instagram' ? 'bg-[#E1306C]/10 text-[#E1306C]' : 
                      'bg-gray-100 text-gray-600'}
                  `}>
                    {audit.platform === 'tiktok' ? 'TikTok' : 
                     audit.platform === 'instagram' ? 'Instagram' : 
                     'Content'}
                  </span>
                </div>
                
                <h3 className="text-sm sm:text-base font-medium text-gray-900 line-clamp-2 mb-2">
                  {audit.core_content_idea || audit.caption?.substring(0, 60) || 'Untitled Content'}
                </h3>
                
                {/* Engagement Stats */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                  <div className="bg-gray-50 p-1.5 sm:p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Eye className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-gray-500 mr-0.5 sm:mr-1" />
                      <span className="text-xs font-medium text-gray-600">Views</span>
                    </div>
                    <p className="text-xs font-bold text-content-blue">{formatNumber(audit.views)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-1.5 sm:p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Heart className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-gray-500 mr-0.5 sm:mr-1" />
                      <span className="text-xs font-medium text-gray-600">Likes</span>
                    </div>
                    <p className="text-xs font-bold text-content-blue">{formatNumber(audit.likes)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-1.5 sm:p-2 rounded-lg text-center">
                    <div className="flex items-center justify-center mb-1">
                      <MessageCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-gray-500 mr-0.5 sm:mr-1" />
                      <span className="text-xs font-medium text-gray-600">Comments</span>
                    </div>
                    <p className="text-xs font-bold text-content-blue">{formatNumber(audit.comments)}</p>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button 
                    className="w-full mt-2 sm:mt-3 px-3 sm:px-4 py-1.5 sm:py-2 bg-content-blue/10 text-content-blue rounded-lg hover:bg-content-blue/20 transition-colors text-xs sm:text-sm font-medium flex items-center justify-center shadow-sm hover:shadow-md"
                  >
                    View Analysis
                    <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4 ml-1 rotate-180" />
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-content-purple/10 rounded-lg">
            <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-content-purple" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
              Content Audit
              {clientId && clientName && (
                <span className="text-base sm:text-lg font-normal text-content-purple ml-2">
                  - {clientName}
                </span>
              )}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600">
              Analyze your content performance and get insights
            </p>
          </div>
        </div>
        
        <Link 
          to="/dashboard" 
          className="inline-flex items-center justify-center w-full sm:w-auto px-3 sm:px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
        >
          <ChevronLeft className="mr-1 sm:mr-2 h-4 w-4" />
          <span className="hidden sm:inline">Back to Dashboard</span>
          <span className="sm:hidden">Back</span>
        </Link>
      </div>

      {/* Audit Month Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="p-1.5 sm:p-2 bg-content-purple/10 rounded-lg">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-content-purple" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Audit Month</h2>
              <p className="text-xs sm:text-sm text-gray-600">
                {selectedMonth === 'current' && billingPeriod ? (
                  <>
                    {billingPeriod.current_period_start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </>
                ) : selectedMonth !== 'current' ? (
                  <>
                    {formatMonth(selectedMonth)}
                  </>
                ) : (
                  'Current Period'
                )}
              </p>
            </div>
          </div>
          <div className="relative">
            <button 
              onClick={() => setShowMonthSelector(!showMonthSelector)}
              className="inline-flex items-center justify-center w-full sm:w-auto px-3 sm:px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
            >
              <span className="hidden sm:inline">Change Month</span>
              <span className="sm:hidden">Month</span>
              <ChevronLeft className="ml-1 sm:ml-2 h-4 w-4 rotate-90" />
            </button>
            
            {showMonthSelector && (
              <div className="absolute right-0 mt-2 w-48 sm:w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <div className="p-2">
                  <button
                    onClick={() => {
                      setSelectedMonth('current');
                      setShowMonthSelector(false);
                    }}
                    className={`w-full text-left px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-colors text-sm ${
                      selectedMonth === 'current' 
                        ? 'bg-content-blue text-white' 
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    Current Billing Period
                  </button>
                  {availableMonths && availableMonths.map((month) => (
                    <button
                      key={month}
                      onClick={() => {
                        setSelectedMonth(month);
                        setShowMonthSelector(false);
                      }}
                      className={`w-full text-left px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-colors text-sm ${
                        selectedMonth === month 
                          ? 'bg-content-blue text-white' 
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {formatMonth(month)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upgrade banner for Starter Plan users */}
      {isStarterPlan && !clientId && (
        <UpgradeToProButton 
          variant="banner" 
          message="Want More Content Analysis?" 
          feature="30 video audits per month vs 12 on Starter"
        />
      )}

      {/* Close month selector when clicking outside */}
      {showMonthSelector && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setShowMonthSelector(false)}
        />
      )}

      {/* Selected Month Info */}
      {selectedMonth !== 'current' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Calendar className="h-5 w-5 text-blue-600 mr-2" />
            <div>
              <p className="text-sm font-medium text-blue-800">Viewing Historical Data</p>
              <p className="text-sm text-blue-600">
                Showing audit data for {formatMonth(selectedMonth)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Current Billing Period Info */}
      {selectedMonth === 'current' && billingPeriod && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center">
            <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 mr-2" />
            <div>
              <p className="text-xs sm:text-sm font-medium text-blue-800">Current Billing Period</p>
              <p className="text-xs sm:text-sm text-blue-600">
                {billingPeriod.current_period_start.toLocaleDateString()} - {billingPeriod.current_period_end.toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex px-4 sm:px-6">
            <button
              onClick={() => setActiveTab('analysisResults')}
              className={`flex-1 sm:flex-none py-3 sm:py-4 px-2 sm:px-4 border-b-2 font-medium text-xs sm:text-sm transition-colors text-center ${
                activeTab === 'analysisResults'
                  ? 'border-content-purple text-content-purple'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Analysis Results
            </button>
            <button
              onClick={() => setActiveTab('myAudits')}
              className={`flex-1 sm:flex-none py-3 sm:py-4 px-2 sm:px-4 border-b-2 font-medium text-xs sm:text-sm transition-colors text-center ${
                activeTab === 'myAudits'
                  ? 'border-content-purple text-content-purple'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Audits
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6">
          {activeTab === 'analysisResults' ? (
            <>
              {/* Show specific audit details if one is selected from My Audits */}
              {selectedAudit ? (
                <div className="space-y-4 sm:space-y-6">
                  {/* Back Button */}
                  <button
                    onClick={() => {
                      setSelectedAudit(null);
                      setActiveTab('myAudits');
                    }}
                    className="inline-flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors mb-3 sm:mb-4 text-sm"
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Back to My Audits
                  </button>

                  {/* Video Analysis Details */}
                  <VideoAnalysisDetails video={selectedAudit} showHeader={true} />
                </div>
              ) : (
                renderAnalysisResults()
              )}
            </>
          ) : (
            <>
              {renderMyAudits()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ContentAudit;