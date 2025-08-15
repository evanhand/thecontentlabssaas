import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export function useClientActions() {
  const queryClient = useQueryClient();

  const updateClientName = useMutation({
    mutationFn: async ({ clientId, name }: { clientId: string; name: string }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: name })
        .eq('id', clientId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const updateFootageUpload = useMutation({
    mutationFn: async ({ clientId, link, enabled }: { clientId: string; link: string | null; enabled?: boolean }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          footage_upload_link: link,
          footage_upload_enabled: enabled ?? false
        })
        .eq('id', clientId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const updateSocialMediaUsernames = useMutation({
    mutationFn: async ({ 
      clientId, 
      tiktokUsername, 
      instagramUsername 
    }: { 
      clientId: string; 
      tiktokUsername?: string | null; 
      instagramUsername?: string | null;
    }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          tiktok_username: tiktokUsername,
          instagram_username: instagramUsername
        })
        .eq('id', clientId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['client-profile'] });
      queryClient.invalidateQueries({ queryKey: ['user-social-profiles'] });
    }
  });

  return {
    updateClientName,
    updateFootageUpload,
    updateSocialMediaUsernames
  };
}