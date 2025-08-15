import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  addDays
} from 'date-fns';
import { ContentStrategyItem } from '../types/contentStrategyCalendar';

export function useCalendarV2Data(
  clientId: string | null, 
  profile: any, 
  selectedDate: Date,
  viewMode: 'month' | 'week'
) {
  // Calculate calendar grid dates
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const calendarStart = new Date(monthStart);
  calendarStart.setDate(calendarStart.getDate() - calendarStart.getDay());
  const calendarEnd = new Date(monthEnd);
  calendarEnd.setDate(calendarEnd.getDate() + (6 - calendarEnd.getDay()));
  
  const daysInMonth = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  
  // For week view
  const weekStart = new Date(selectedDate);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Fetch content strategy items
  const { data: contentItems, isLoading: isLoadingContent } = useQuery({
    queryKey: ['content-strategy-calendar', clientId || profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return [];

      try {
        const { data, error } = await supabase
          .from('content_strategy_calendar')
          .select('*')
          .eq('user_id', userId)
          .order('idea_number', { ascending: true });

        if (error) {
          console.error('Error fetching content strategy items:', error);
          return [];
        }
        return data as ContentStrategyItem[];
      } catch (err) {
        console.error('Error in content strategy query:', err);
        return [];
      }
    },
    enabled: Boolean(profile?.id || clientId)
  });

  // Fetch scheduled content items
  const { data: scheduledItems, isLoading: isLoadingScheduled } = useQuery({
    queryKey: ['scheduled-content-strategy', clientId || profile?.id, viewMode, format(viewMode === 'month' ? monthStart : weekStart, 'yyyy-MM-dd'), format(viewMode === 'month' ? monthEnd : weekEnd, 'yyyy-MM-dd')],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      if (!userId) return [];

      try {
        const startDate = viewMode === 'month' ? format(calendarStart, 'yyyy-MM-dd') : format(weekStart, 'yyyy-MM-dd');
        const endDate = viewMode === 'month' ? format(calendarEnd, 'yyyy-MM-dd') : format(weekEnd, 'yyyy-MM-dd');

        const { data, error } = await supabase
          .from('content_strategy_calendar')
          .select('*')
          .eq('user_id', userId)
          .not('date', 'is', null)
          .gte('date', startDate)
          .lte('date', endDate);

        if (error) {
          console.error('Error fetching scheduled content items:', error);
          return [];
        }
        return data as ContentStrategyItem[];
      } catch (err) {
        console.error('Error in scheduled content query:', err);
        return [];
      }
    },
    enabled: Boolean(profile?.id || clientId)
  });

  return {
    contentItems,
    scheduledItems,
    isLoadingContent,
    isLoadingScheduled,
    monthStart,
    monthEnd,
    calendarStart,
    calendarEnd,
    daysInMonth,
    weekStart,
    weekEnd,
    daysInWeek
  };
}