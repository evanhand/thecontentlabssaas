import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, ClipboardList, AlertTriangle } from 'lucide-react';
import { OnboardingStepWrapper } from '../components/onboarding-flow/OnboardingStepWrapper';
import { SocialMediaStep } from '../components/onboarding-flow/steps/SocialMediaStep';
import { NicheStep } from '../components/onboarding-flow/steps/NicheStep';
import { ContentPillarsStep } from '../components/onboarding-flow/steps/ContentPillarsStep';
import { BrandVoiceStep } from '../components/onboarding-flow/steps/BrandVoiceStep';
import { CTAStep } from '../components/onboarding-flow/steps/CTAStep';
import { OnboardingSuccess } from '../components/onboarding-flow/OnboardingSuccess';
import { ONBOARDING_STEPS } from '../constants/onboardingQuestions';

function OnboardingFlow() {
  console.log('🔍 OnboardingFlow: Component rendering');
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [webhookError, setWebhookError] = useState<string | null>(null);
  
  console.log('🔍 OnboardingFlow: Initial state', { 
    user: user ? `User ID: ${user.id}` : 'No user', 
    profile: profile ? `Role: ${profile.role}` : 'No profile',
    currentStep,
    isSubmitting,
    isCompleted
  });
  
  // Check if user is already logged in and has completed onboarding
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      // Create a mounted ref to track component mount state
      const isMounted = true;
      
      if (!user || !isMounted) {
        console.log('🔍 OnboardingFlow: No user, redirecting to login');
        navigate('/login');
        return;
      }
      
      // Check if user has already completed onboarding audit
      try {
        console.log('🔍 OnboardingFlow: Checking onboarding status for user', user.id);
        
        // First, clean up any duplicate audit records
        const { data: auditRecords, error: fetchError } = await supabase
          .from('setup_wizard_analysis')
          .select('id, status, questions_complete')
          .eq('user_id', user.id);
        
        if (fetchError) {
          console.error('Error fetching onboarding audit records:', fetchError);
        } else if (auditRecords && auditRecords.length > 1) {
          // Keep only the most recent record
          const sortedRecords = [...auditRecords].sort((a, b) => {
            return a.id.localeCompare(b.id);
          });
          
          console.log('🔍 OnboardingFlow: Found multiple audit records', { 
            count: auditRecords.length,
            records: auditRecords.map(r => ({ id: r.id, status: r.status, questions_complete: r.questions_complete }))
          });
          
          // Delete all but the most recent record
          for (let i = 0; i < sortedRecords.length - 1; i++) {
            await supabase
              .from('setup_wizard_analysis')
              .delete()
              .eq('id', sortedRecords[i].id);
          }
          
          console.log('🔍 OnboardingFlow: Cleaned up duplicate records, kept', sortedRecords[sortedRecords.length - 1].id);
        }
        
        // Now check the status of the remaining record
        const { data, error } = await supabase
          .from('setup_wizard_analysis')
          .select('status, questions_complete')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching onboarding audit status:', error);
        } else {
          console.log('🔍 OnboardingFlow: Audit status check result', { 
            status: data?.status, 
            questions_complete: data?.questions_complete 
          });

          // Check if we're already on the audit results page to prevent redirect loops
          const alreadyOnResults = location.pathname === '/dashboard/onboarding-audit-results';
          
          if (data?.status === 'completed' || data?.status === 'skipped') {
            console.log('🔍 OnboardingFlow: Audit already completed or skipped, redirecting to dashboard');
            navigate('/dashboard', { replace: true });
          } else if (data?.status === 'in_progress' && data?.questions_complete && !alreadyOnResults) {
            console.log('🔍 OnboardingFlow: Audit in progress but questions complete, redirecting to audit results');
            navigate('/dashboard/onboarding-audit-results', { replace: true });
          }
        }
      } catch (err) {
        console.error('🔍 OnboardingFlow: Error checking onboarding status:', err);
      }
    };
    
    checkOnboardingStatus();
    
    // Cleanup function when component unmounts
    return () => {
      // Nothing to clean up since we're using a constant
    };
  }, [user?.id, navigate, location.pathname]);
  
  // Fetch existing responses if any
  useEffect(() => {
    const fetchResponses = async () => {
      if (!user) return;
      
      console.log('🔍 OnboardingFlow: Fetching existing responses for user', user.id);
      
      const { data, error } = await supabase
        .from('onboarding_responses')
        .select('responses')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching onboarding responses:', error);
        console.log('🔍 OnboardingFlow: Error fetching responses', error.message);
        return;
      }
      
      if (data?.responses) {
        console.log('🔍 OnboardingFlow: Found existing responses', { 
          responseCount: Object.keys(data.responses).length,
          hasNoContent: data.responses.no_content_yet,
          hasTikTok: !!data.responses.tiktok_username,
          hasInstagram: !!data.responses.instagram_username
        });
        setFormData(data.responses);
      }
      
      // Also fetch profile data for social media usernames
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('tiktok_username, instagram_username')
        .eq('id', user.id)
        .maybeSingle();
      
      if (profileError) {
        console.error('Error fetching profile data:', profileError);
        console.log('🔍 OnboardingFlow: Error fetching profile data', profileError.message);
        return;
      }
      
      if (profileData) {
        console.log('🔍 OnboardingFlow: Found profile data with social media', { 
          tiktok: !!profileData.tiktok_username, 
          instagram: !!profileData.instagram_username 
        });
        setFormData(prev => ({
          ...prev,
          tiktok_username: profileData.tiktok_username || prev.tiktok_username || '',
          instagram_username: profileData.instagram_username || prev.instagram_username || ''
        }));
      }
    };
    
    fetchResponses();
  }, [user]);
  
  const updateFormData = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
    console.log(`🔍 OnboardingFlow: Updated form data for key "${key}"`, { 
      newValue: value, 
      isNoContent: key === 'no_content_yet' ? value : formData?.no_content_yet
    });
  };
  
  const saveResponsesMutation = useMutation({
    mutationFn: async (data: { responses: Record<string, any>; isSubmitted: boolean }) => {
      if (!user) throw new Error('User not authenticated');
      
      console.log('🔍 OnboardingFlow: Saving responses', { 
        isSubmitted: data.isSubmitted,
        noContent: data.responses.no_content_yet,
        tiktok: data.responses.tiktok_username,
        instagram: data.responses.instagram_username
      });
      
      // Save responses to onboarding_responses table
      const { error: responseError } = await supabase
        .rpc('merge_onboarding_responses', {
          p_user_id: user.id,
          p_responses: data.responses,
          p_is_submitted: data.isSubmitted
        });
      
      if (responseError) {
        console.log('🔍 OnboardingFlow: Error saving responses', responseError.message);
        throw responseError;
      }
      
      // Update social media usernames in profiles table
      if (data.responses.tiktok_username || data.responses.instagram_username) {
        console.log('🔍 OnboardingFlow: Updating social media usernames in profile', {
          tiktok: data.responses.tiktok_username,
          instagram: data.responses.instagram_username
        });
        
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            tiktok_username: data.responses.tiktok_username || null,
            instagram_username: data.responses.instagram_username || null
          })
          .eq('id', user.id);
        
        if (profileError) {
          console.log('🔍 OnboardingFlow: Error updating profile', profileError.message);
          throw profileError;
        }
      }
      
      return { success: true };
    },
    onSuccess: (_, variables) => {
      if (variables.isSubmitted) {
        console.log('🔍 OnboardingFlow: Responses saved and marked as submitted');
        setIsCompleted(true);
      } else {
        console.log('🔍 OnboardingFlow: Responses saved successfully');
      }
    },
    onError: (error) => {
      console.log('🔍 OnboardingFlow: Error in saveResponsesMutation', error instanceof Error ? error.message : 'Unknown error');
      setError(error instanceof Error ? error.message : 'An error occurred while saving your responses');
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });
  
  const initiateAuditMutation = useMutation({
    mutationFn: async (data: { tiktokUsername?: string; instagramUsername?: string; noContent?: boolean; preferredPlatform?: string }) => {
      if (!user) throw new Error('User not authenticated');

      console.log('🔍 OnboardingFlow: Initiating audit', { 
        tiktokUsername: data.tiktokUsername,
        instagramUsername: data.instagramUsername,
        noContent: data.noContent,
        preferredPlatform: data.preferredPlatform
      });
      
      // Set status based on whether user has content or not
      const status = data.noContent ? 'skipped' : 'in_progress';
      
      // For users with no content, mark questions as complete immediately
      // This ensures they can bypass the audit results page and go straight to dashboard
      const questions_complete = data.noContent ? true : false;
      
      // Use upsert instead of delete + insert to ensure a record always exists
      const { error: auditError } = await supabase
        .from('onboarding_audit')
        .upsert({
          user_id: user.id,
          status,
          preferred_platform: data.preferredPlatform || null,
          no_content_yet: data.noContent || false,
          questions_complete // Set based on noContent flag
        }, { onConflict: 'user_id' });
      
      if (auditError) throw auditError;
      console.log('🔍 OnboardingFlow: Audit record created/updated', { 
        status, 
        questions_complete, 
        noContent: data.noContent 
      });
      
      // If user has content, send webhook to initiate analysis
      if (!data.noContent && (data.tiktokUsername || data.instagramUsername)) {
        try {
          console.log('Sending webhook with data:', {
            userId: user.id,
            tiktokUsername: data.tiktokUsername,
            instagramUsername: data.instagramUsername,
            preferredPlatform: data.preferredPlatform
          });
          
          const response = await fetch('https://evhand.app.n8n.cloud/webhook/45418937-a515-4cf3-a959-09f2b7202394', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: user.id,
              tiktokUsername: data.tiktokUsername,
              instagramUsername: data.instagramUsername,
              preferredPlatform: data.preferredPlatform,
              timestamp: new Date().toISOString()
            }),
          });
          
          if (!response.ok) {
            console.error('Webhook response error:', await response.text());
            setWebhookError('Failed to initiate content audit, but your responses were saved. You can continue with the onboarding process.');
            console.log('🔍 OnboardingFlow: Webhook error, but continuing with onboarding');
            // Don't throw here - we still want to complete the onboarding process
          }
          
          console.log('Webhook sent successfully');
        } catch (err) {
          console.error('Error sending webhook:', err);
          setWebhookError('Error connecting to the content audit service, but your responses were saved. You can continue with the onboarding process.');
          // Don't throw here - we still want to complete the onboarding process
          // even if the webhook fails
        }
      }
      
      return { success: true };
    },
    onError: (error) => {
      setError(error instanceof Error ? error.message : 'An error occurred while initiating the audit');
      console.log('🔍 OnboardingFlow: Error in initiateAuditMutation', error instanceof Error ? error.message : 'Unknown error');
    }
  });
  
  const handleNext = async () => {
    console.log('🔍 OnboardingFlow: handleNext called', { 
      currentStep, 
      isLastStep: currentStep === ONBOARDING_STEPS.length,
      formData: {
        noContent: formData.no_content_yet,
        tiktok: formData.tiktok_username,
        instagram: formData.instagram_username,
        preferredPlatform: formData.preferred_platform
      }
    });
    
    // Save current progress
    setIsSubmitting(true);
    setError(null);
    
    try {
      console.log('🔍 OnboardingFlow: Saving current progress');
      await saveResponsesMutation.mutateAsync({
        responses: formData,
        isSubmitted: false
      });
      
      // If this is step 1 (social media), initiate the audit
      if (currentStep === 1) {
        console.log('Step 1 completed, initiating audit with data:', {
          tiktokUsername: formData.tiktok_username,
          instagramUsername: formData.instagram_username, 
          noContent: formData.no_content_yet,
          preferredPlatform: formData.preferred_platform
        });
        
        // Always initiate the audit, even if we're moving to the next step
        // Use mutateAsync instead of mutate to wait for completion
        await initiateAuditMutation.mutateAsync({
          tiktokUsername: formData.tiktok_username,
          instagramUsername: formData.instagram_username,
          noContent: formData.no_content_yet,
          preferredPlatform: formData.preferred_platform
        });
        console.log('Audit initiation completed successfully');
      }
      
      // If this is the final step, mark as completed
      if (currentStep === ONBOARDING_STEPS.length) {
        console.log('🔍 OnboardingFlow: Final step, marking as completed');
        // Save the final responses and mark as submitted
        await saveResponsesMutation.mutateAsync({
          responses: formData,
          isSubmitted: true
        });
        
        // Mark questions as completed in the onboarding_audit table
        // Only needed for users WITH content, as no-content users already have this set
        if (!formData.no_content_yet) {
          const { error: updateError } = await supabase
            .from('setup_wizard_analysis')
            .update({ questions_complete: true })
            .eq('user_id', user.id);
          
          if (updateError) {
            console.error('Error updating questions_complete status:', updateError);
            console.log('🔍 OnboardingFlow: Error updating questions_complete', updateError.message);
          }
        }
        
        console.log('Onboarding marked as submitted');
        // Invalidate queries to ensure fresh data
        queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-status', user?.id] });
        queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-data', user?.id] });
        // Invalidate queries to ensure fresh data
        queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-status', user?.id] });
        queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-data', user?.id] });
        
        // Check if user has indicated they have no content
        if (formData.no_content_yet === true) {
          // If user has no content, redirect directly to dashboard
          console.log('🔍 OnboardingFlow: User has no content, redirecting to dashboard');
          navigate('/dashboard', { replace: true });
        } else {
          // Otherwise, show success screen which will redirect to audit results
          console.log('🔍 OnboardingFlow: User has content, showing success screen');
          setIsCompleted(true);
        }
      } else {
        // Move to next step
        console.log('🔍 OnboardingFlow: Moving to next step', currentStep + 1);
        setCurrentStep(prev => prev + 1);
      }
    } catch (err) {
      console.error('Error saving responses:', err);
      console.log('🔍 OnboardingFlow: Error in handleNext', err instanceof Error ? err.message : 'Unknown error');
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleBack = () => {
    if (currentStep > 1) {
      console.log('🔍 OnboardingFlow: Moving to previous step', currentStep - 1);
      setCurrentStep(prev => prev - 1);
    }
  };
  
  // Check if current step is valid to proceed
  const isStepValid = () => {
    const currentStepData = ONBOARDING_STEPS[currentStep - 1];
    let isValid = false;

    switch (currentStepData.id) {
      case 'social-media':
        // User must explicitly choose whether they have content or not
        // If they say they have content (no_content_yet === false), they must provide at least one username
        if (formData.no_content_yet === undefined) {
          isValid = false; // No selection made yet
        } else if (formData.no_content_yet === true) {
          isValid = true; // They said they have no content, that's valid
        } else {
          // They said they have content, so require at least one username
          isValid = Boolean(formData.tiktok_username || formData.instagram_username);
        }
        
        console.log(`🔍 OnboardingFlow: Validating ${currentStepData.id}`, { 
          isValid,
          noContentSelection: formData.no_content_yet,
          hasTikTok: !!formData.tiktok_username,
          hasInstagram: !!formData.instagram_username
        });
        return isValid;
      
      case 'niche':
        // Niche description is required
        isValid = Boolean(formData.niche_description?.trim());
        console.log(`🔍 OnboardingFlow: Validating ${currentStepData.id}`, { 
          isValid,
          hasDescription: !!formData.niche_description?.trim()
        });
        return isValid;
      
      case 'content-pillars':
        // At least one content pillar is required
        try {
          const pillars = formData.content_pillars_selection ? JSON.parse(formData.content_pillars_selection) : [];
          isValid = pillars.length > 0;
          console.log(`🔍 OnboardingFlow: Validating ${currentStepData.id}`, { 
            isValid,
            pillarsCount: pillars.length
          });
          return isValid;
        } catch (e) {
          console.log(`🔍 OnboardingFlow: Error parsing content pillars`, e);
          return false;
        }
      
      case 'brand-voice':
        // Brand voice selection is required
        isValid = Boolean(formData.brand_voice_tone_selection);
        console.log(`🔍 OnboardingFlow: Validating ${currentStepData.id}`, { 
          isValid,
          hasVoice: !!formData.brand_voice_tone_selection
        });
        return isValid;
      
      case 'cta':
        // CTA selection is required
        isValid = Boolean(formData.primary_cta_selection);
        console.log(`🔍 OnboardingFlow: Validating ${currentStepData.id}`, { 
          isValid,
          hasCta: !!formData.primary_cta_selection
        });
        return isValid;
      
      default:
        console.log(`🔍 OnboardingFlow: Unknown step ${currentStepData.id}, returning true`);
        return true;
    }
  };
  
  // If loading or already completed, show loading state
  if (!user || (profile?.role === 'admin')) {
    console.log('🔍 OnboardingFlow: No user or admin user, showing loading state');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-content-blue animate-spin" />
      </div>
    );
  }
  
  // If onboarding is completed, show success screen
  if (isCompleted) {
    console.log('🔍 OnboardingFlow: Onboarding completed, showing success screen');
    return <OnboardingSuccess />;
  }
  
  // Render current step
  const renderStep = () => {
    const currentStepData = ONBOARDING_STEPS[currentStep - 1];
    console.log('🔍 OnboardingFlow: Rendering step', { 
      stepId: currentStepData?.id, 
      stepNumber: currentStep 
    });
    
    if (!currentStepData) {
      console.error('No step data found for step', currentStep);
      return <div>Error: Step not found</div>;
    }
    
    switch (currentStepData.id) {
      case 'social-media':
        return <SocialMediaStep formData={formData} updateFormData={updateFormData} />;
      
      case 'niche':
        return <NicheStep formData={formData} updateFormData={updateFormData} />;
      
      case 'content-pillars':
        return <ContentPillarsStep formData={formData} updateFormData={updateFormData} />;
      
      case 'brand-voice':
        return <BrandVoiceStep formData={formData} updateFormData={updateFormData} />;
      
      case 'cta':
        return <CTAStep formData={formData} updateFormData={updateFormData} />;
      
      default:
        return <div>Unknown step</div>;
    }
  };
  
  console.log('🔍 OnboardingFlow: Rendering main component', { 
    currentStep, 
    totalSteps: ONBOARDING_STEPS.length,
    isFirstStep: currentStep === 1,
    isLastStep: currentStep === ONBOARDING_STEPS.length,
    isNextDisabled: isSubmitting || !isStepValid()
  });
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 py-12 px-4 sm:px-6 lg:px-8">
      {/* Background elements with fixed positioning */}
      <div className="fixed top-0 right-0 w-1/2 h-1/2 bg-content-blue/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 z-0 animate-pulse-slow"></div>
      <div className="fixed bottom-0 left-0 w-1/2 h-1/2 bg-content-purple/10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 z-0 animate-pulse-slow" style={{animationDelay: '1.5s'}}></div>
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-20 pointer-events-none"></div>
      
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-white/10 backdrop-blur-sm rounded-full mb-4 border border-white/20">
            <ClipboardList className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Welcome to The Content Labs</h1>
          <p className="mt-2 text-white/80 max-w-xl mx-auto">
            Let's set up your account with some basic information to help us create your personalized content strategy.
          </p>
        </div>
        
        {error && (
          <div className="mb-6 bg-red-900/30 border border-red-800/50 text-red-200 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}
        
        {webhookError && (
          <div className="mb-6 bg-yellow-900/30 border border-yellow-800/50 text-yellow-200 px-4 py-3 rounded-lg flex items-start">
            <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Warning:</p>
              <p>{webhookError}</p>
            </div>
          </div>
        )}
        
        <OnboardingStepWrapper
          title={ONBOARDING_STEPS[currentStep - 1].title}
          description={ONBOARDING_STEPS[currentStep - 1].description}
          currentStep={currentStep}
          totalSteps={ONBOARDING_STEPS.length}
          onNext={handleNext}
          onBack={handleBack}
          isFirstStep={currentStep === 1}
          isLastStep={currentStep === ONBOARDING_STEPS.length}
          isNextDisabled={isSubmitting || !isStepValid()}
        >
          {renderStep()}
        </OnboardingStepWrapper>
      </div>
    </div>
  );
}

export default OnboardingFlow;