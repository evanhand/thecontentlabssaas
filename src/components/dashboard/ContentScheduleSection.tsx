import React from 'react';
import { Calendar, Grid, List, ArrowRight, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Link, useOutletContext } from 'react-router-dom';
import { format, addDays, isToday, parseISO } from 'date-fns';
import { ContentStrategyItem } from '../../types/contentStrategyCalendar';
import { UpgradeToProButton } from '../UpgradeToProButton';

interface ContentScheduleSectionProps {
  profile: any;
  clientId?: string | null;
  isStarterPlan: boolean;
}

export function ContentScheduleSection({ profile, clientId, isStarterPlan }: ContentScheduleSectionProps) {
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const today = new Date();
  const nextFiveDays = Array.from({ length: 5 }, (_, i) => addDays(today, i));

  // Fetch upcoming content from Calendar V2 for the next 5 days
  const { data: upcomingContent, isLoading } = useQuery({
    queryKey: ['upcoming-content-v2', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return [];
      
      const startDate = format(today, 'yyyy-MM-dd');
      const endDate = format(addDays(today, 5), 'yyyy-MM-dd');
      
      const { data, error } = await supabase
        .from('content_strategy_calendar')
        .select('*')
        .eq('user_id', clientId || profile?.id)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true });
      
      if (error) {
        console.error('Error fetching upcoming content:', error);
        return [];
      }
      
      return data;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Group content by date
  const contentByDate = React.useMemo(() => {
    if (!upcomingContent) return {};
    
    const grouped: Record<string, ContentStrategyItem[]> = {};
    
    upcomingContent.forEach(item => {
      if (item.date) {
        if (!grouped[item.date]) {
          grouped[item.date] = [];
        }
        grouped[item.date].push(item);
      }
    });
    
    return grouped;
  }, [upcomingContent]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 sm:p-3 bg-content-blue/10 rounded-lg">
              <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-content-blue" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Content Schedule</h2>
              <p className="text-sm text-gray-600">Your upcoming content for the next 5 days</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="bg-gray-100 rounded-lg p-1 flex items-center">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 sm:p-2 rounded-md ${viewMode === 'grid' ? 'bg-white text-content-blue' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'}`}
              >
                <Grid className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 sm:p-2 rounded-md ${viewMode === 'list' ? 'bg-white text-content-blue' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'}`}
              >
                <List className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
            </div>
            <Link
              to="/dashboard/calendar-v2"
              className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors shadow-sm text-sm"
            >
              <span className="hidden sm:inline">View Calendar</span>
              <span className="sm:hidden">Calendar</span>
            </Link>
          </div>
        </div>
      </div>


      <div className="p-6 min-h-[300px] flex items-center justify-center">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-content-blue mx-auto mb-4"></div>
            <p className="text-gray-500">Loading your content schedule...</p>
          </div>
        ) : upcomingContent && upcomingContent.length > 0 ? (
          <div className="w-full space-y-4">
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {nextFiveDays.map(date => {
                  const dateStr = format(date, 'yyyy-MM-dd');
                  const dayContent = contentByDate[dateStr] || [];
                  
                  return (
                    <div key={dateStr} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {format(date, 'EEE, MMM d')}
                          </span>
                        </div>
                        {isToday(date) && (
                          <span className="text-xs bg-content-blue/20 text-content-blue px-2 py-0.5 rounded-full">
                            Today
                          </span>
                        )}
                      </div>
                      
                      {dayContent.length > 0 ? (
                        <div className="space-y-2">
                          {dayContent.map(item => (
                            <div 
                              key={item.id} 
                              className="bg-white p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border border-gray-200"
                            >
                              <p className="text-sm font-medium text-gray-900 line-clamp-2">{item.core_topic_angle}</p>
                              {item.funnel_stage && (
                                <span className={`
                                  inline-flex items-center px-2 py-0.5 rounded-full text-xs mt-2 border
                                  ${item.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/20 text-[#ff9f1c]' : 
                                    item.funnel_stage === 'MOF' ? 'bg-[#0099ff]/20 text-[#0099ff]' : 
                                    'bg-[#4a2c94]/20 text-[#4a2c94]'}
                                `}>
                                  {item.funnel_stage}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-24 flex items-center justify-center">
                          <p className="text-sm text-gray-400">No content scheduled</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {nextFiveDays.map(date => {
                  const dateStr = format(date, 'yyyy-MM-dd');
                  const dayContent = contentByDate[dateStr] || [];
                  
                  return (
                    <div key={dateStr} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {format(date, 'EEEE, MMMM d')}
                          </span>
                        </div>
                        {isToday(date) && (
                          <span className="text-xs bg-content-blue/20 text-content-blue px-2 py-0.5 rounded-full">
                            Today
                          </span>
                        )}
                      </div>
                      
                      {dayContent.length > 0 ? (
                        <div className="space-y-2">
                          {dayContent.map(item => (
                            <div 
                              key={item.id} 
                              className="bg-white p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border border-gray-200"
                            >
                              <p className="text-sm font-medium text-gray-900">{item.core_topic_angle}</p>
                              <div className="flex items-center mt-2 space-x-2">
                                {item.funnel_stage && (
                                  <span className={`
                                    inline-flex items-center px-2 py-0.5 rounded-full text-xs border
                                    ${item.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/20 text-[#ff9f1c]' : 
                                      item.funnel_stage === 'MOF' ? 'bg-[#0099ff]/20 text-[#0099ff]' : 
                                      'bg-[#4a2c94]/20 text-[#4a2c94]'}
                                  `}>
                                    {item.funnel_stage}
                                  </span>
                                )}
                                {item.suggested_hook_archetype && (
                                  <span className="text-xs text-gray-500">
                                    {item.suggested_hook_archetype}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-4 text-center">
                          <p className="text-sm text-gray-400">No content scheduled</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-gray-100 p-4 rounded-full inline-flex mb-4">
              <Calendar className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No upcoming content</h3>
            <p className="text-gray-600 mb-6">
              You don't have any content scheduled for the next 5 days.
            </p>
            <Link
              to="/dashboard/calendar-v2"
              className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-all duration-300 shadow-sm"
            >
              Go to Calendar V2
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}