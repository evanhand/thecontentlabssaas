import React, { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { createCustomerPortalSession } from '../lib/stripe';

interface ManageSubscriptionButtonProps {
  className?: string;
}

export function ManageSubscriptionButton({ className = '' }: ManageSubscriptionButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleManageSubscription = async () => {
    setIsLoading(true);
    try {
      // Create a return URL that brings the user back to the settings page
      const returnUrl = `${window.location.origin}/dashboard/settings`;
      
      // Create a Stripe Customer Portal session
      const { url } = await createCustomerPortalSession(returnUrl);
      
      // Redirect to the Stripe Customer Portal
      window.location.href = url;
    } catch (error) {
      console.error('Error opening customer portal:', error);
      alert('There was an error opening the subscription management portal. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleManageSubscription}
      disabled={isLoading}
      className={`inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors ${className} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="animate-spin h-4 w-4 mr-2" />
          Loading...
        </>
      ) : (
        <>
          <CreditCard className="h-4 w-4 mr-2" />
          Manage Subscription
        </>
      )}
    </button>
  );
}