import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface BillingPeriod {
  current_period_start: Date;
  current_period_end: Date;
  subscription_status: string;
  price_id: string | null;
}

export function useBillingPeriod(clientId?: string | null) {
  const { profile } = useAuth();
  
  return useQuery({
    queryKey: ['billing-period', clientId || profile?.id],
    queryFn: async (): Promise<BillingPeriod | null> => {
      const userId = clientId || profile?.id;
      if (!userId) return null;
      
      // If admin viewing client data, we need to get the customer_id first
      if (clientId && profile?.role === 'admin') {
        const { data: customerData, error: customerError } = await supabase
          .from('stripe_customers')
          .select('customer_id')
          .eq('user_id', clientId)
          .maybeSingle();
        
        if (customerError) {
          console.error('Error fetching customer data:', customerError);
          return null;
        }
        
        if (!customerData) {
          return null;
        }
        
        const { data, error } = await supabase
          .from('stripe_user_subscriptions')
          .select('current_period_start, current_period_end, subscription_status, price_id')
          .eq('customer_id', customerData.customer_id)
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching billing period:', error);
          return null;
        }
        
        if (!data || data.subscription_status !== 'active') {
          return null;
        }
        
        // Convert Unix timestamps to Date objects
        const current_period_start = typeof data.current_period_start === 'number' 
          ? new Date(data.current_period_start * 1000)
          : new Date(data.current_period_start);
          
        const current_period_end = typeof data.current_period_end === 'number'
          ? new Date(data.current_period_end * 1000) 
          : new Date(data.current_period_end);
        
        return {
          current_period_start,
          current_period_end,
          subscription_status: data.subscription_status,
          price_id: data.price_id
        };
      } else {
        // For regular users, use the view without user_id filter
        const { data, error } = await supabase
          .from('stripe_user_subscriptions')
          .select('current_period_start, current_period_end, subscription_status, price_id')
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching billing period:', error);
          return null;
        }
        
        if (!data || data.subscription_status !== 'active') {
          return null;
        }
        
        // Convert Unix timestamps to Date objects
        const current_period_start = typeof data.current_period_start === 'number' 
          ? new Date(data.current_period_start * 1000)
          : new Date(data.current_period_start);
          
        const current_period_end = typeof data.current_period_end === 'number'
          ? new Date(data.current_period_end * 1000) 
          : new Date(data.current_period_end);
        
        return {
          current_period_start,
          current_period_end,
          subscription_status: data.subscription_status,
          price_id: data.price_id
        };
      }
    },
    enabled: Boolean(profile?.id || clientId),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: 1
  });
}

// Helper function to check if we're in a new billing period
export function isNewBillingPeriod(billingPeriod: BillingPeriod | null): boolean {
  if (!billingPeriod) return false;
  
  const now = new Date();
  return now > billingPeriod.current_period_end;
}

// Helper function to check if content can be regenerated
export function canRegenerateContent(
  billingPeriod: BillingPeriod | null,
  lastGenerationDate: string | null
): boolean {
  if (!billingPeriod || !lastGenerationDate) return true;
  
  const lastGeneration = new Date(lastGenerationDate);
  return lastGeneration < billingPeriod.current_period_start;
}