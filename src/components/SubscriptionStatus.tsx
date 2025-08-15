import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, CheckCircle, AlertTriangle, CreditCard } from 'lucide-react';
import { ManageSubscriptionButton } from './ManageSubscriptionButton';
import { getProductByPriceId } from '../stripe-config';

interface SubscriptionStatusProps {
  className?: string;
  showManageButton?: boolean;
}

export function SubscriptionStatus({ className = '', showManageButton = false }: SubscriptionStatusProps) {
  const { user } = useAuth();
  
  const { data: subscription, isLoading, error } = useQuery({
    queryKey: ['subscription-status', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('*')
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    retry: 1,
    refetchOnWindowFocus: true
  });

  // Get product information
  const product = subscription?.price_id ? getProductByPriceId(subscription.price_id) : null;

  if (isLoading) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <Loader2 className="h-4 w-4 animate-spin text-content-blue" />
        <span className="text-sm text-gray-500">Checking subscription...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <AlertTriangle className="h-4 w-4 text-red-500" />
        <span className="text-sm text-red-500">Error checking subscription</span>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className={`flex flex-col items-start ${className}`}>
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
          <span className="text-sm text-yellow-500">No Subscription Data</span>
        </div>
        {showManageButton && (
          <div className="mt-2">
            <ManageSubscriptionButton className="text-xs py-1.5" />
          </div>
        )}
      </div>
    );
  }

  if (subscription.subscription_status !== 'active') {
    return (
      <div className={`flex flex-col items-start ${className}`}>
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
          <span className="text-sm text-yellow-500">
            Subscription {subscription.subscription_status || 'Inactive'}
          </span>
        </div>
        {showManageButton && (
          <div className="mt-2">
            <ManageSubscriptionButton className="text-xs py-1.5" />
          </div>
        )}
      </div>
    );
  }

  // Format the expiration date
  const formatExpirationDate = () => {
    if (!subscription.current_period_end) {
      console.warn('No current_period_end found in subscription data:', subscription);
      return 'Unknown';
    }
    
    try {
      // Handle both Unix timestamp (number) and ISO string formats
      let date;
      if (typeof subscription.current_period_end === 'number') {
        // Unix timestamp - multiply by 1000 to convert to milliseconds
        date = new Date(subscription.current_period_end * 1000);
      } else if (typeof subscription.current_period_end === 'string') {
        // ISO string or other string format
        date = new Date(subscription.current_period_end);
      } else {
        console.warn('Unexpected current_period_end format:', typeof subscription.current_period_end, subscription.current_period_end);
        return 'Unknown';
      }
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        console.warn('Invalid date created from current_period_end:', subscription.current_period_end);
        return 'Unknown';
      }
      
      return date.toLocaleDateString();
    } catch (error) {
      console.error('Error formatting expiration date:', error);
      return 'Unknown';
    }
  };
  
  const expirationDate = formatExpirationDate();

  return (
    <div className={`flex flex-col items-start ${className}`}>
      <div className="flex items-center space-x-2">
        <CheckCircle className="h-4 w-4 text-green-500" />
        <span className="text-sm text-green-500">
          {product?.name || 'Active Plan'}
          {subscription.cancel_at_period_end && ' (cancels at period end)'}
        </span>
      </div>
      <div className="text-xs text-gray-500 mt-1">
        {subscription.cancel_at_period_end 
          ? `Access until: ${expirationDate}`
          : `Renews: ${expirationDate}`}
      </div>
      {showManageButton && (
        <div className="mt-2">
          <ManageSubscriptionButton className="text-xs py-1.5" />
        </div>
      )}
    </div>
  );
}