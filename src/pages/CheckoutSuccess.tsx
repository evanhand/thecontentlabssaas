import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { getProductByPriceId } from '../stripe-config';

function CheckoutSuccess() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    // Invalidate subscription queries to refresh the data
    if (user) {
      queryClient.invalidateQueries({ queryKey: ['subscription-status'] });
    }
  }, [user, queryClient]);

  // Fetch current subscription to show plan details
  const { data: subscription } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('*')
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: Boolean(user)
  });

  const product = subscription?.price_id ? getProductByPriceId(subscription.price_id) : null;
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Payment Successful!</h1>
        <p className="text-gray-600 mb-8">
          Thank you for your purchase. Your {product?.name || 'Content Labs subscription'} has been activated successfully.
        </p>
        
        {product && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Your Plan Includes:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              {product.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="space-y-4">
          <Link
            to="/dashboard"
            className="block w-full py-3 px-4 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors font-medium"
          >
            Go to Dashboard
          </Link>
          <Link
            to="/dashboard/settings"
            className="inline-flex items-center text-content-blue hover:underline"
          >
            View subscription details
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CheckoutSuccess;