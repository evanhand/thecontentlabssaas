import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ContentExpiration {
  last_content_date: string;
  remaining_days: number;
}

export function useClientData(clientId: string | null, selectedClientIdeas: string | null) {
  const { profile } = useAuth();

  // Fetch content expiration data for all clients
  const { data: contentExpiration } = useQuery({
    queryKey: ['content-expiration'],
    retry: 3,
    retryDelay: 1000,
    queryFn: async () => {
      const { data: clients } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'client');

      if (!clients || clients.length === 0) return {};

      // Get sorted clients with content status
      const { data: sortedClients } = await supabase
        .rpc('sort_clients_by_content', {
          client_ids: clients.map(c => c.id)
        });

      if (!sortedClients) return {};

      // Convert to expected format
      const expirationData: Record<string, ContentExpiration> = {};
      for (const client of sortedClients) {
        expirationData[client.client_id] = {
          last_content_date: null,
          remaining_days: client.remaining_days
        };
      }

      return expirationData;
    }
  });

  const { data: messages } = useQuery({
    queryKey: ['clientMessages', clientId],
    retry: 3,
    retryDelay: 1000,
    queryFn: async () => {
      if (!clientId || !profile?.id) return [];
      
      const { data, error } = await supabase
        .from('messages')
        .select(`
          id,
          content,
          created_at,
          is_read,
          sender:profiles!messages_sender_id_fkey(
            id,
            full_name,
            email
          )
        `)
        .or(`sender_id.eq.${profile?.id},recipient_id.eq.${profile?.id}`)
        .or(`sender_id.eq.${clientId},recipient_id.eq.${clientId}`)
        .order('created_at', { ascending: false });

      if (error) return [];
      return data;
    },
    enabled: Boolean(clientId && profile?.id)
  });

  const { data: contentIdeas } = useQuery({
    queryKey: ['clientContentIdeas', selectedClientIdeas],
    retry: 3,
    retryDelay: 1000,
    queryFn: async () => {
      if (!selectedClientIdeas) return [];
      
      const { data, error } = await supabase
        .from('content_ideas')
        .select('*')
        .eq('user_id', selectedClientIdeas)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: Boolean(selectedClientIdeas)
  });

  const { data: allSocialMediaStats } = useQuery({
    queryKey: ['all-social-media-stats'],
    retry: 3,
    retryDelay: 1000,
    queryFn: async () => {
      const { data } = await supabase
        .from('social_media_stats')
        .select('*');
      
      if (!data) return {};

      // Process stats
      const processedStats = processStats(data);
      return processedStats;
    }
  });

  return {
    messages,
    contentIdeas,
    allSocialMediaStats,
    contentExpiration
  };
}

function processStats(data: any[]) {
  // Group stats by client and platform
  const statsMap: Record<string, any> = {};

  data.forEach(stat => {
    if (!statsMap[stat.client_id]) {
      statsMap[stat.client_id] = {
        platforms: {},
        totalGrowth: 0
      };
    }

    // Store the follower count for this period
    if (!statsMap[stat.client_id].platforms[stat.platform]) {
      statsMap[stat.client_id].platforms[stat.platform] = {};
    }
    statsMap[stat.client_id].platforms[stat.platform][stat.period] = stat.follower_count || 0;
  });

  // Calculate total growth for each client
  Object.keys(statsMap).forEach(clientId => {
    let totalGrowth = 0;
    Object.values(statsMap[clientId].platforms).forEach((periods: any) => {
      const starting = periods.starting || 0;
      const final = periods.final || periods.month_2 || periods.month_1 || starting;
      totalGrowth += final - starting;
    });
    statsMap[clientId] = totalGrowth;
  });

  return statsMap;
}