import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useBillingPeriod } from '../../hooks/useBillingPeriod';
import { 
  Layers, 
  ChevronLeft, 
  ChevronDown, 
  Calendar,
  Clock,
  AlertTriangle,
  Loader2,
  Target,
  Lightbulb,
  TrendingUp,
  MessageSquare,
  Zap,
  Eye,
  Palette,
  Settings
} from 'lucide-react';
import { ContentStrategy } from '../../types/contentStrategy';
import { CaptionStrategySection } from '../../components/content-strategy/CaptionStrategySection';
import { parseCaveats } from '../../utils/caveatParser';

function ContentStrategyPage() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const [selectedMonth, setSelectedMonth] = useState<string>('current');
  const [showMonthSelector, setShowMonthSelector] = useState(false);

  // Fetch billing period information
  const { data: billingPeriod, isLoading: isLoadingBilling } = useBillingPeriod(clientId);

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

  // Fetch content strategy - prioritize current billing period strategy
  const { data: contentStrategy, isLoading } = useQuery({
    queryKey: ['content-strategy', clientId || profile?.id, selectedMonth, billingPeriod?.current_period_start],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      // If showing current billing period strategy
      if (selectedMonth === 'current') {
        // First try to get the is_current strategy
        const { data: currentStrategy, error: currentError } = await supabase
          .from('content_strategy')
          .select('*')
          .eq('user_id', userId)
          .eq('is_current', true)
          .maybeSingle();
        
        if (currentError) {
          console.error('Error fetching current strategy:', currentError);
        }
        
        if (currentStrategy) {
          return currentStrategy;
        }
        
        // If no is_current strategy, get the most recent one within billing period
        if (billingPeriod?.current_period_start) {
          const { data: billingPeriodStrategy, error: billingError } = await supabase
            .from('content_strategy')
            .select('*')
            .eq('user_id', userId)
            .gte('created_at', billingPeriod.current_period_start.toISOString())
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          
          if (billingError) {
            console.error('Error fetching billing period strategy:', billingError);
          }
          
          if (billingPeriodStrategy) {
            return billingPeriodStrategy;
          }
        }
        
        // Fallback to most recent strategy
        const { data: fallbackStrategy, error: fallbackError } = await supabase
          .from('content_strategy')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        
        if (fallbackError) {
          console.error('Error fetching fallback strategy:', fallbackError);
          throw fallbackError;
        }
        
        return fallbackStrategy;
      } else {
        // Fetch strategy for specific month
        const { data, error } = await supabase
          .from('content_strategy')
          .select('*')
          .eq('user_id', userId)
          .eq('strategy_month', selectedMonth)
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching month strategy:', error);
          throw error;
        }
        
        return data;
      }
    },
    enabled: Boolean(profile?.id || clientId) && !isLoadingBilling
  });

  // Fetch available months for historical viewing
  const { data: availableMonths } = useQuery({
    queryKey: ['strategy-months', clientId || profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('content_strategy')
        .select('strategy_month, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching available months:', error);
        return [];
      }
      
      // Get unique months
      const uniqueMonths = [...new Set(data.map(item => item.strategy_month))].filter(Boolean);
      return uniqueMonths;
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

  const isGenerating = contentStrategy?.generation_status === 'in_progress';
  const isCompleted = contentStrategy?.generation_status === 'completed';
  const hasFailed = contentStrategy?.generation_status === 'failed';

  if (isLoading || isLoadingBilling) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-content-blue animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Content Strategy</h2>
          <p className="text-gray-600">Please wait while we fetch your strategy data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8 px-2 sm:px-4 lg:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-content-blue/10 rounded-lg">
            <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
              Content Strategy
              {clientId && clientName && (
                <span className="text-base sm:text-lg font-normal text-content-purple ml-2">
                  - {clientName}
                </span>
              )}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600">
              {billingPeriod && selectedMonth === 'current' ? (
                <>Current billing period: {billingPeriod.current_period_start.toLocaleDateString()} - {billingPeriod.current_period_end.toLocaleDateString()}</>
              ) : selectedMonth !== 'current' ? (
                <>Viewing strategy for {formatMonth(selectedMonth)}</>
              ) : (
                'Your data-driven content strategy and recommendations'
              )}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          {/* Month Selector */}
          {availableMonths && availableMonths.length > 0 && (
            <div className="relative">
              <button
                onClick={() => setShowMonthSelector(!showMonthSelector)}
                className="inline-flex items-center justify-center w-full sm:w-auto px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                <Calendar className="h-4 w-4 mr-1 sm:mr-2" />
                {selectedMonth === 'current' ? 'Current Period' : formatMonth(selectedMonth)}
                <ChevronDown className="h-4 w-4 ml-2" />
              </button>
              
              {showMonthSelector && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setSelectedMonth('current');
                        setShowMonthSelector(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        selectedMonth === 'current' 
                          ? 'bg-content-blue text-white' 
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      Current Billing Period
                    </button>
                    {availableMonths.map((month) => (
                      <button
                        key={month}
                        onClick={() => {
                          setSelectedMonth(month);
                          setShowMonthSelector(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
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
          )}
          
          <Link 
            to="/dashboard" 
            className="inline-flex items-center justify-center w-full sm:w-auto px-3 sm:px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
          >
            <ChevronLeft className="mr-1 sm:mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Back to Dashboard</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </div>

      {/* Billing Period Info */}
      {billingPeriod && selectedMonth === 'current' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4 mx-2 sm:mx-0">
          <div className="flex items-center">
            <Calendar className="h-5 w-5 text-blue-600 mr-2" />
            <div>
              <p className="text-xs sm:text-sm font-medium text-blue-800">Current Billing Period Strategy</p>
              <p className="text-xs sm:text-sm text-blue-600">
                Valid from {billingPeriod.current_period_start.toLocaleDateString()} to {billingPeriod.current_period_end.toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Strategy Generation Status */}
      {isGenerating && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-6 mx-2 sm:mx-0">
          <div className="flex items-center">
            <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 animate-pulse mr-2 sm:mr-3" />
            <div>
              <h3 className="text-base sm:text-lg font-medium text-blue-800">Generating Your Content Strategy</h3>
              <p className="text-sm sm:text-base text-blue-600 mt-1">
                We're analyzing your content and creating a personalized strategy. This usually takes 5-10 minutes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Strategy Failed */}
      {hasFailed && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 sm:p-6 mx-2 sm:mx-0">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600 mr-2 sm:mr-3" />
            <div>
              <h3 className="text-base sm:text-lg font-medium text-red-800">Strategy Generation Failed</h3>
              <p className="text-sm sm:text-base text-red-600 mt-1">
                There was an error generating your content strategy. Please try again or contact support.
              </p>
              {contentStrategy?.error_details && (
                <p className="text-red-600 text-xs sm:text-sm mt-2">
                  Error: {contentStrategy.error_details}
                </p>
              )}
            </div>
          </div>
          <div className="mt-4">
            <Link
              to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
              className="inline-flex items-center px-3 sm:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
            >
              Try Again
            </Link>
          </div>
        </div>
      )}

      {/* No Strategy Available */}
      {!isGenerating && !isCompleted && !hasFailed && !contentStrategy && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 sm:p-6 mx-2 sm:mx-0">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600 mr-2 sm:mr-3" />
            <div>
              <h3 className="text-base sm:text-lg font-medium text-yellow-800">No Content Strategy Available</h3>
              <p className="text-sm sm:text-base text-gray-700 mt-1">
                {selectedMonth === 'current' 
                  ? "You don't have a content strategy for your current billing period yet."
                  : `No content strategy found for ${formatMonth(selectedMonth)}.`
                }
              </p>
            </div>
          </div>
          <div className="mt-4">
            <Link
              to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
              className="inline-flex items-center px-3 sm:px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors text-sm"
            >
              Generate Content Strategy
            </Link>
          </div>
        </div>
      )}

      {/* Strategy Content */}
      {isCompleted && contentStrategy && (
        <div className="space-y-4 sm:space-y-6 lg:space-y-8">
          {/* Overall Analysis Summary */}
          {contentStrategy.overall_analysis_summary && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Target className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
                Overall Analysis Summary
              </h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.overall_analysis_summary}</p>
              </div>
            </div>
          )}

          {/* Key Performance Patterns */}
          {contentStrategy.key_performance_patterns && contentStrategy.key_performance_patterns.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <TrendingUp className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
                Key Performance Patterns
              </h2>
              <div className="space-y-3 sm:space-y-4">
                {contentStrategy.key_performance_patterns.map((pattern, index) => (
                  <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
                    <h3 className="text-base sm:text-lg font-medium text-content-blue mb-2">
                      {pattern.pattern_name || pattern.name || `Pattern ${index + 1}`}
                    </h3>
                    {pattern.description && (
                      <p className="text-sm sm:text-base text-gray-700 mb-2">{pattern.description}</p>
                    )}
                    {(pattern.effectiveness || pattern.effectiveness_and_relevance) && (
                      <p className="text-gray-600 text-xs sm:text-sm">
                        <strong>Effectiveness:</strong> {pattern.effectiveness || pattern.effectiveness_and_relevance}
                      </p>
                    )}
                    {pattern.relevance_to_user && (
                      <p className="text-gray-600 text-xs sm:text-sm">
                        <strong>Relevance:</strong> {pattern.relevance_to_user}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Overall Focus */}
          {contentStrategy.overall_focus && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Eye className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
                Overall Focus
              </h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.overall_focus}</p>
              </div>
            </div>
          )}

          {/* Content Pillars Focus */}
          {contentStrategy.content_pillars_focus && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Lightbulb className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-orange" />
                Content Pillars Focus
              </h2>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
                {(() => {
                  try {
                    const pillars = JSON.parse(contentStrategy.content_pillars_focus);
                    if (Array.isArray(pillars)) {
                      return (
                        <div className="space-y-2 sm:space-y-3">
                          {pillars.map((pillar, index) => (
                            <div key={index} className="flex items-start">
                              <div className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 bg-content-orange/10 rounded-full flex items-center justify-center text-content-orange font-medium text-xs sm:text-sm mr-2 sm:mr-3 mt-0.5">
                                {index + 1}
                              </div>
                              <p className="text-sm sm:text-base text-gray-700">{pillar}</p>
                            </div>
                          ))}
                        </div>
                      );
                    }
                  } catch (e) {
                    // Fallback to original string if parsing fails
                  }
                  return <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.content_pillars_focus}</p>;
                })()}
              </div>
            </div>
          )}

          {/* Framework Frequency */}
          {contentStrategy.framework_frequency && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Settings className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-purple" />
                Framework Frequency
              </h2>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
                {(() => {
                  try {
                    const frequencies = JSON.parse(contentStrategy.framework_frequency);
                    if (typeof frequencies === 'object' && frequencies !== null) {
                      return (
                        <div className="space-y-2 sm:space-y-3">
                          {Object.entries(frequencies).map(([framework, frequency], index) => (
                            <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-white rounded-lg border border-gray-100 shadow-sm gap-2 sm:gap-0">
                              <div className="flex-1">
                                <h4 className="text-sm sm:text-base font-medium text-gray-900">{framework}</h4>
                              </div>
                              <div className="sm:ml-4">
                                <span className="inline-flex items-center px-2 sm:px-3 py-1 sm:py-1.5 bg-content-purple/10 text-content-purple rounded-full text-xs sm:text-sm font-medium">
                                  {frequency}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    }
                  } catch (e) {
                    // Fallback to original string if parsing fails
                  }
                  return <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.framework_frequency}</p>;
                })()}
              </div>
            </div>
          )}

          {/* Hook Type Emphasis */}
          {contentStrategy.hook_type_emphasis && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Zap className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-purple" />
                Hook Type Emphasis
              </h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.hook_type_emphasis}</p>
              </div>
            </div>
          )}

          {/* CTA Strategy (top-level field) */}
          {contentStrategy.cta_strategy && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Target className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
                CTA Strategy
              </h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.cta_strategy}</p>
              </div>
            </div>
          )}

          {/* Visual Style Consistency */}
          {contentStrategy.visual_style_consistency && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Palette className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-orange" />
                Visual Style Consistency
              </h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.visual_style_consistency}</p>
              </div>
            </div>
          )}

          {/* Unique Value Integration (top-level field) */}
          {contentStrategy.unique_value_integration && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Target className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-navy" />
                Unique Value Integration
              </h2>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm sm:text-base text-gray-700 whitespace-pre-wrap">{contentStrategy.unique_value_integration}</p>
              </div>
            </div>
          )}

          {/* Repeatable Content Frameworks */}
          {contentStrategy.repeatable_content_frameworks && contentStrategy.repeatable_content_frameworks.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <Lightbulb className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
                Repeatable Content Frameworks
              </h2>
              <div className="space-y-4 sm:space-y-6">
                {contentStrategy.repeatable_content_frameworks.map((framework, index) => (
                  <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
                    <h3 className="text-base sm:text-lg font-medium text-content-blue mb-2 sm:mb-3">{framework.framework_name}</h3>
                    <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                      <div>
                        <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-1 sm:mb-2">Description</h4>
                        <p className="text-gray-700 text-xs sm:text-sm">{framework.description}</p>
                      </div>
                      {framework.format_type && (
                        <div>
                          <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-1 sm:mb-2">Format Type</h4>
                          <p className="text-gray-700 text-xs sm:text-sm">{framework.format_type}</p>
                        </div>
                      )}
                      {framework.primary_emotion && (
                        <div>
                          <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-1 sm:mb-2">Primary Emotion</h4>
                          <p className="text-gray-700 text-xs sm:text-sm">{framework.primary_emotion}</p>
                        </div>
                      )}
                      {(framework.application_for_user || framework.application_to_user || framework.applies_to_user_context) && (
                        <div>
                          <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-1 sm:mb-2">Application for You</h4>
                          <p className="text-gray-700 text-xs sm:text-sm">
                            {framework.application_for_user || framework.application_to_user || framework.applies_to_user_context}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Caption & Hashtag Strategy */}
          {(contentStrategy.caption_recommendation || contentStrategy.hashtag_recommendations) && (
            <CaptionStrategySection 
              captionStrategy={{
                caption_recommendation: contentStrategy.caption_recommendation,
                hashtag_recommendations: contentStrategy.hashtag_recommendations
              }} 
            />
          )}

          {/* Caveats and Assumptions */}
          {contentStrategy.caveats_or_assumptions && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center">
                <MessageSquare className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-content-blue" />
                Important Notes & Assumptions
              </h2>
              <div className="space-y-3 sm:space-y-4">
                {parseCaveats(contentStrategy.caveats_or_assumptions).map((caveat, index) => (
                  <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4">
                    <h3 className="text-sm sm:text-base font-medium text-yellow-800 mb-1 sm:mb-2">{caveat.title}</h3>
                    <p className="text-yellow-700 text-xs sm:text-sm whitespace-pre-wrap">{caveat.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-content-navy/5 to-content-blue/5 rounded-xl p-4 sm:p-6 border border-content-blue/10">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">Next Steps</h2>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <Link 
                to={`/dashboard/calendar-v2${clientId ? `?client=${clientId}` : ''}`}
                className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 flex flex-col hover:-translate-y-1 group"
              >
                <div className="p-2 sm:p-3 bg-content-blue/10 rounded-lg w-fit mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-content-blue" />
                </div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">Content Calendar</h3>
                <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">Plan and schedule your content based on this strategy.</p>
                <div className="mt-auto">
                  <span className="text-content-blue font-medium flex items-center group-hover:translate-x-1 transition-transform duration-300 text-sm sm:text-base">
                    Open Calendar
                    <ChevronLeft className="ml-1 sm:ml-2 h-3 w-3 sm:h-4 sm:w-4 rotate-180" />
                  </span>
                </div>
              </Link>
              
              <Link 
                to={`/dashboard/build-strategy${clientId ? `?client=${clientId}` : ''}`}
                className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 flex flex-col hover:-translate-y-1 group"
              >
                <div className="p-2 sm:p-3 bg-content-purple/10 rounded-lg w-fit mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Target className="h-5 w-5 sm:h-6 sm:w-6 text-content-purple" />
                </div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">Strategy Builder</h3>
                <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">Refine your strategy or generate new content.</p>
                <div className="mt-auto">
                  <span className="text-content-purple font-medium flex items-center group-hover:translate-x-1 transition-transform duration-300 text-sm sm:text-base">
                    Open Builder
                    <ChevronLeft className="ml-1 sm:ml-2 h-3 w-3 sm:h-4 sm:w-4 rotate-180" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ContentStrategyPage;