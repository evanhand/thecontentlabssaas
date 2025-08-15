import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Loader2, Star, CheckCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { StripeProduct } from '../stripe-config';
import { useAuth } from '../contexts/AuthContext';
import { createCheckoutSession } from '../lib/stripe';

interface PricingCardProps {
  product: StripeProduct;
  className?: string;
}

export function PricingCard({ product, className = '' }: PricingCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  // Fetch user's current subscription
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription-status', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('subscription_status, price_id')
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching subscription:', error);
        return null;
      }
      
      return data;
    },
    enabled: !!user,
    refetchOnWindowFocus: true
  });

  // Determine if this is the user's current plan
  const isCurrentPlan = subscriptionData?.subscription_status === 'active' && 
                       subscriptionData?.price_id === product.priceId;
  
  // Determine if user has an active subscription (for upgrade/downgrade)
  const hasActiveSubscription = subscriptionData?.subscription_status === 'active';

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/login?redirect=pricing');
      return;
    }
    
    // Don't allow clicking if it's their current plan
    if (isCurrentPlan) {
      return;
    }

    setIsLoading(true);
    try {
      const { url } = await createCheckoutSession({
        priceId: product.priceId,
        mode: product.mode,
        successUrl: `${window.location.origin}/checkout-success`,
        cancelUrl: `${window.location.origin}/dashboard/pricing`,
      });

      if (url) {
        window.location.href = url;
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('There was an error creating your checkout session. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Determine button text and state
  const getButtonContent = () => {
    if (isCurrentPlan) {
      return {
        text: 'Your Current Plan',
        icon: <CheckCircle className="h-5 w-5 mr-2" />,
        disabled: true,
        className: 'bg-green-100 text-green-800 cursor-not-allowed'
      };
    }
    
    if (hasActiveSubscription) {
      const isUpgrade = product.price > (product.name === 'Starter Plan' ? 69 : 34); // Simple upgrade logic
      return {
        text: isUpgrade ? 'Upgrade Plan' : 'Change Plan',
        icon: isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : null,
        disabled: isLoading,
        className: product.popular
          ? 'bg-gradient-to-r from-content-blue to-content-purple text-white hover:opacity-90 shadow-lg hover:shadow-xl'
          : 'bg-content-blue text-white hover:bg-content-blue/90'
      };
    }
    
    // Default for non-subscribers
    return {
      text: 'Get Started Now',
      icon: isLoading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : null,
      disabled: isLoading,
      className: product.popular
        ? 'bg-gradient-to-r from-content-blue to-content-purple text-white hover:opacity-90 shadow-lg hover:shadow-xl'
        : 'bg-content-blue text-white hover:bg-content-blue/90'
    };
  };

  const buttonContent = getButtonContent();

  return (
    <button
      onClick={handleSubscribe}
      disabled={buttonContent.disabled}
      className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center disabled:opacity-70 transition-all duration-200 ${buttonContent.className}`}
    >
      {buttonContent.icon}
      {isLoading && !isCurrentPlan ? 'Processing...' : buttonContent.text}
    </button>
  );
}