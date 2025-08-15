import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, profile } = useAuth();
  const location = useLocation();
  console.log('ProtectedRoute rendering with state:', { 
    user: user?.id, 
    loading, 
    profileRole: profile?.role,
    path: location.pathname
  });

  // Query to check setup wizard status
  const { data: wizardData, isLoading: isLoadingWizard } = useQuery({
    queryKey: ['setup-wizard-analysis-data', user?.id],
    queryFn: async () => {      
      if (!user) return null;
      
      console.log('Fetching setup wizard status for user:', user.id);
      
      try {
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
      } catch (err) {
        console.error('Error in setup wizard query:', err);
        return null;
      }
    },
    enabled: !!user
  });
  
  // Query to check subscription status
  const { data: subscriptionData, isLoading: isLoadingSubscription } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      if (!user) return null;
      
      console.log('Fetching subscription status for user:', user.id);
      
      const { data, error } = await supabase
        .from('stripe_user_subscriptions') 
        .select('subscription_status')
        .maybeSingle();
      
      if (error) {        
        console.error('Error fetching subscription:', error);
        return null;
      }
      
      console.log('Subscription status result:', data);
      return data;
    },
    enabled: !!user,
    retry: 1,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });

  // Log the current state for debugging
  React.useEffect(() => {
    if (wizardData) {
      console.log('ProtectedRoute wizardData:', {
        status: wizardData.status,
        questions_complete: wizardData.questions_complete,
        currentPath: location.pathname
      });
    }
  }, [wizardData, location.pathname]);

  
  // Log the current state for debugging
  React.useEffect(() => {
    if (!isLoadingWizard && wizardData) {
      console.log('ProtectedRoute decision data:', {
        path: location.pathname,
        wizardData,
        isSetupWizardPath: location.pathname === '/setup-wizard',
        isSetupWizardResultsPath: location.pathname === '/setup-wizard-results' || location.pathname === '/dashboard/setup-wizard-results',
        isWizardComplete: wizardData?.status === 'completed' || wizardData?.status === 'skipped'
      });
    }
  }, [wizardData, isLoadingWizard, location.pathname]);
  
  // Additional logging for setup wizard redirects
  React.useEffect(() => {
    console.log('🔍 ProtectedRoute: Current state check', {
      hasUser: !!user,
      userRole: profile?.role,
      currentPath: location.pathname,
      wizardData: wizardData ? {
        status: wizardData.status,
        questions_complete: wizardData.questions_complete
      } : 'No wizard data',
      isLoadingWizard,
      subscriptionStatus: subscriptionData?.subscription_status,
      timestamp: new Date().toISOString()
    });
  }, [user, profile?.role, location.pathname, wizardData, isLoadingWizard, subscriptionData?.subscription_status]);

  // Show loading state while checking auth, subscription, and onboarding status
  if (loading || (user && (isLoadingSubscription || isLoadingWizard))) {
    console.log('Showing loading state', { 
      loading, 
      isLoadingSubscription,
      isLoadingWizard
    });
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!user) {
    console.log('No user, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace={true} />;
  }

  // Skip subscription checks for admin users
  if (profile?.role === 'admin') {
    // Admin users bypass all setup wizard checks and go directly to dashboard
    console.log('Admin user authenticated, allowing access');
    return <>{children}</>;
  } else {
    // Check if user needs to complete setup wizard
    const isSetupWizardPath = location.pathname === '/setup-wizard';
    const isSetupWizardResultsPath = location.pathname === '/setup-wizard-results' || 
                                    location.pathname === '/dashboard/setup-wizard-results';
    
    // Check subscription status - allow free users to access the platform
    const hasActiveSubscription = subscriptionData?.subscription_status === 'active';
    
    // Debug logging to trace execution flow
    console.log('ProtectedRoute subscription check:', {
      subscriptionData,
      hasActiveSubscription,
      currentPath: location.pathname,
      userRole: profile?.role,
      isLoadingSubscription
    });
    
    // If no active subscription, redirect to pricing page (unless already on pricing)
    if (!hasActiveSubscription && location.pathname !== '/pricing' && location.pathname !== '/dashboard/pricing') {
      console.log('Redirecting to pricing due to inactive subscription');
      console.log('🔍 ProtectedRoute: Redirecting to setup wizard - no wizard data found');
      return <Navigate to="/pricing" replace={true} />;
    }
    
    const isFreePlan = !subscriptionData || subscriptionData.subscription_status !== 'active';
    
    // Only redirect to pricing if they're trying to access premium features without a subscription
    // For now, allow all users to access the platform (free plan users get limited features)
    
    // If we're already on the setup wizard or results page, allow access
    if (!isSetupWizardPath && !isSetupWizardResultsPath) {
      // If no wizard data exists, redirect to setup wizard
      if (!wizardData && !isLoadingWizard) {
        console.log('No setup wizard data found, redirecting to setup wizard');
        return <Navigate to="/setup-wizard" replace={true} />;
      }
      
      // If wizard data exists but questions are not complete, redirect to setup wizard
      if (wizardData && wizardData.questions_complete === false) {
        console.log('Setup wizard questions not complete, redirecting to setup wizard');
        return <Navigate to="/setup-wizard" replace={true} />;
      }
      
      // Answered questions but backend audit still pending → results
      // Only redirect if not already on the results page
      if (wizardData?.questions_complete === true && wizardData?.status !== 'completed' && wizardData?.status !== 'skipped') {
        if (!isSetupWizardResultsPath) {
          console.log('Setup wizard questions complete, redirecting to results page');
          return <Navigate to="/setup-wizard-results" replace={true} />;
        }
      console.log('🔍 ProtectedRoute: Redirecting to setup wizard - questions not complete', {
        questions_complete: wizardData.questions_complete,
        status: wizardData.status
      });
      }
    }
  }

  return <>{children}</>;
}

export default ProtectedRoute;