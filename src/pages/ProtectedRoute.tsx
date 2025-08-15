import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user, loading, profile } = useAuth();
  const queryClient = useQueryClient();
  

  const { data: subscriptionData, isLoading: isLoadingSubscription } = useQuery({
    queryKey: ['subscription-status', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      // Fix the duplicate eq condition that might be causing issues
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('subscription_status')
        .maybeSingle()
        .throwOnError();
      
      if (error) {
        console.error('Error fetching subscription:', error);
        return null;
      }
      
      return data;
    },
    enabled: !!user,
    retry: 1,
    refetchOnWindowFocus: true
  });

  // Query to check setup wizard status with both questions_complete and status fields
  const { data: wizardData, isLoading: isLoadingWizard } = useQuery({
    queryKey: ['setup-wizard-status', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('setup_wizard_analysis')
        .select('status, questions_complete')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching setup wizard status:', error);
        return null;
      }
      
      return data;
    },
    enabled: !!user,
    retry: 1
  });
  // Show loading state while checking auth, subscription, and setup wizard status
  if (loading || (user && (isLoadingSubscription || isLoadingWizard))) { 
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace={true} />;
  }
  
  // Get current path information
  const isSetupWizardPath = location.pathname === '/setup-wizard' || location.pathname === '/setup-wizard-results';

  // Skip setup wizard checks for admin users
  if (profile?.role === 'admin') {
    return <>{children}</>;
  }

  // Check subscription status for non-admin users
  const hasActiveSubscription = subscriptionData?.subscription_status === 'active';
  
  // If no active subscription, redirect to pricing page (unless already on pricing)
  if (!hasActiveSubscription && location.pathname !== '/pricing') {
    return <Navigate to="/pricing" replace={true} />;
  }
  
  // Setup wizard flow - only for users with active subscriptions
  if (!wizardData && !isLoadingWizard) {
    // no row in setup_wizard_analysis → force user to answer the questions
    if (location.pathname !== '/setup-wizard') {
      return <Navigate to="/setup-wizard" replace={true} />;
    }
  } else if (wizardData?.questions_complete === false) {
    // row exists but they haven't answered questions → wizard
    if (location.pathname !== '/setup-wizard') {
      return <Navigate to="/setup-wizard" replace={true} />;
    }
  } else if (wizardData?.questions_complete === true && wizardData?.status !== 'completed') {
    // answered questions but backend audit still pending → results
    if (location.pathname !== '/setup-wizard-results') {
      return <Navigate to="/setup-wizard-results" replace={true} />;
    }
  }
  
  return <>{children}</>;
}

export default ProtectedRoute;