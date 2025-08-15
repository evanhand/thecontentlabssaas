import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { ContentStrategyItem } from '../types/contentStrategyCalendar';

export function useCalendarV2Mutations(clientId: string | null, profile: any) {
  const queryClient = useQueryClient();

  // Schedule content mutation
  const scheduleContent = useMutation({
    mutationFn: async ({ itemId, date }: { itemId: string; date: string }) => {
      const { data, error } = await supabase
        .from('content_strategy_calendar')
        .update({ date })
        .eq('id', itemId)
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy-calendar'] });
      queryClient.invalidateQueries({ queryKey: ['scheduled-content-strategy'] });
    }
  });

  // Unschedule content mutation
  const unscheduleContent = useMutation({
    mutationFn: async (itemId: string) => {
      const { data, error } = await supabase
        .from('content_strategy_calendar')
        .update({ date: null })
        .eq('id', itemId)
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy-calendar'] });
      queryClient.invalidateQueries({ queryKey: ['scheduled-content-strategy'] });
    }
  });

  // Update content strategy item mutation
  const updateContentItem = useMutation({
    mutationFn: async (item: Partial<ContentStrategyItem>) => {
      const { data, error } = await supabase
        .from('content_strategy_calendar')
        .update(item)
        .eq('id', item.id)
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy-calendar'] });
      queryClient.invalidateQueries({ queryKey: ['scheduled-content-strategy'] });
    }
  });

  // Create content strategy item mutation
  const createContentItem = useMutation({
    mutationFn: async (item: Partial<ContentStrategyItem>) => {
      const { data, error } = await supabase
        .from('content_strategy_calendar')
        .insert([{
          ...item,
          user_id: clientId || profile?.id,
        }])
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy-calendar'] });
      queryClient.invalidateQueries({ queryKey: ['scheduled-content-strategy'] });
    }
  });

  // Delete content strategy item mutation
  const deleteContentItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('content_strategy_calendar')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy-calendar'] });
      queryClient.invalidateQueries({ queryKey: ['scheduled-content-strategy'] });
    }
  });

  return {
    scheduleContent,
    unscheduleContent,
    updateContentItem,
    createContentItem,
    deleteContentItem
  };
}