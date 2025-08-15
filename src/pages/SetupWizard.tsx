import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, ClipboardList, AlertTriangle } from 'lucide-react';
import { SetupWizardStepWrapper } from '../components/setup-wizard/SetupWizardStepWrapper';
import { SocialMediaStep } from '../components/setup-wizard/steps/SocialMediaStep';
import { NicheStep } from '../components/setup-wizard/steps/NicheStep';
import { ContentPillarsStep } from '../components/setup-wizard/steps/ContentPillarsStep';
import { BrandVoiceStep } from '../components/setup-wizard/steps/BrandVoiceStep';
import { CTAStep } from '../components/setup-wizard/steps/CTAStep';
import { SetupWizardSuccess } from '../components/setup-wizard/SetupWizardSuccess';
import { SETUP_WIZARD_STEPS } from '../constants/setupWizardQuestions';

function SetupWizard() {
  console.log('🔍 SetupWizard: Component rendering');
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [webhookError, setWebhookError] = useState<string | null>(null);
  
  console.log('🔍 SetupWizard: Initial state', { 
    user: user ? `User ID: ${user.id}` : 'No user',
    profile: profile ? `Role: ${profile.role}` : 'No profile',
    loading,
    currentStep,
    isSubmitting,
    isCompleted
  });
  
  // Fetch existing responses if any
  useEffect(() => {
    const fetchResponses = async () => {
      if (!user) return;
      
      console.log('🔍 SetupWizard: Fetching existing responses for user', user.id);
      
      const { data, error } = await supabase
        .from('onboarding_responses')
        .select('responses')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching onboarding responses:', error);
        console.log('🔍 SetupWizard: Error fetching responses', error.message);
        return;
      }
      
      if (data?.responses) {
        console.log('🔍 SetupWizard: Found existing responses', { 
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
        console.log('🔍 SetupWizard: Error fetching profile data', profileError.message);
        return;
      }
      
      if (profileData) {
        console.log('🔍 SetupWizard: Found profile data with social media', { 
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
  }, [loading, user]);
  
  const updateFormData = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
    console.log(`🔍 SetupWizard: Updated form data for key "${key}"`, { 
      newValue: value, 
      isNoContent: key === 'no_content_yet' ? value : formData?.no_content_yet
    });
  };
  
  const saveResponsesMutation = useMutation({
    mutationFn: async (data: { responses: Record<string, any>; isSubmitted: boolean }) => {
      if (!user) throw new Error('User not authenticated');
      
      console.log('🔍 SetupWizard: Saving responses', { 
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
        console.log('🔍 SetupWizard: Error saving responses', responseError.message);
        throw responseError;
      }
      
      // Update social media usernames in profiles table
      if (data.responses.tiktok_username || data.responses.instagram_username) {
        console.log('🔍 SetupWizard: Updating social media usernames in profile', {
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
          console.log('🔍 SetupWizard: Error updating profile', profileError.message);
          throw profileError;
        }
      }
      
      return { success: true };
    },
    onSuccess: (_, variables) => {
      if (variables.isSubmitted) {
        console.log('🔍 SetupWizard: Responses saved and marked as submitted');
        setIsCompleted(true);
      } else {
        console.log('🔍 SetupWizard: Responses saved successfully');
      }
    },
    onError: (error) => {
      console.log('🔍 SetupWizard: Error in saveResponsesMutation', error instanceof Error ? error.message : 'Unknown error');
      setError(error instanceof Error ? error.message : 'An error occurred while saving your responses');
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });
  
  const initiateAuditMutation = useMutation({
    mutationFn: async (data: { tiktokUsername?: string; instagramUsername?: string; noContent?: boolean; preferredPlatform?: string }) => {
      if (!user) throw new Error('User not authenticated');

      console.log('🔍 SetupWizard: Initiating audit', { 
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
      
      // Prepare the data for upsert
      const upsertData = {
        user_id: user.id,
        status,
        preferred_platform: data.preferredPlatform || null,
        no_content_yet: data.noContent || false,
        questions_complete // Set based on noContent flag
      };
      
      console.log('🔍 SetupWizard: About to upsert setup_wizard_analysis with data:', {
        ...upsertData,
        timestamp: new Date().toISOString()
      });
      
      // Use upsert instead of delete + insert to ensure a record always exists
      const { data: upsertResult, error: auditError } = await supabase
        .from('setup_wizard_analysis')
        .upsert(upsertData, { onConflict: 'user_id' })
        .select();
      
      if (auditError) {
        console.error('🔍 SetupWizard: Error upserting setup_wizard_analysis:', {
          error: auditError,
          errorMessage: auditError.message,
          errorDetails: auditError.details,
          errorHint: auditError.hint,
          errorCode: auditError.code,
          timestamp: new Date().toISOString()
        });
        throw auditError;
      }
      
      console.log('🔍 SetupWizard: Successfully upserted setup_wizard_analysis:', {
        upsertResult,
        timestamp: new Date().toISOString()
      });
      
      console.log('🔍 SetupWizard: Audit record created/updated', { 
        status, 
        questions_complete, 
        noContent: data.noContent 
      });
      
      // If user has content, send webhook to initiate analysis
      if (!data.noContent && (data.tiktokUsername || data.instagramUsername)) {
        console.log('🔍 SetupWizard: User has content, sending webhook to initiate analysis');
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
            setWebhookError('Failed to initiate content audit, but your responses were saved. You can continue with the setup process.');
            console.log('🔍 SetupWizard: Webhook error, but continuing with setup wizard');
            // Don't throw here - we still want to complete the setup process
          }
          
          console.log('Webhook sent successfully');
        } catch (err) {
          console.error('Error sending webhook:', err);
          setWebhookError('Error connecting to the content audit service, but your responses were saved. You can continue with the setup process.');
          // Don't throw here - we still want to complete the setup process
          // even if the webhook fails
        }
      } else {
        console.log('🔍 SetupWizard: User has no content, skipping webhook');
      }
      
      return { success: true };
    },
    onError: (error) => {
      console.error('🔍 SetupWizard: initiateAuditMutation onError triggered:', {
        error,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        errorStack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString()
      });
      console.log('🔍 SetupWizard: initiateAuditMutation failed, formData.no_content_yet =', formData.no_content_yet);
      setError(error instanceof Error ? error.message : 'An error occurred while initiating the audit');
      console.log('🔍 SetupWizard: Error in initiateAuditMutation', error instanceof Error ? error.message : 'Unknown error');
    },
    onSuccess: (result) => {
      console.log('🔍 SetupWizard: initiateAuditMutation onSuccess triggered:', {
        result,
        timestamp: new Date().toISOString()
      });
      console.log('🔍 SetupWizard: initiateAuditMutation succeeded, formData.no_content_yet =', formData.no_content_yet);
      
      // Invalidate queries to ensure fresh data
      queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-data', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['setup-wizard-status', user?.id] });
    }
  });
  
  const handleNext = async () => {
    console.log('🔍 SetupWizard: handleNext called', { 
      currentStep, 
      isLastStep: currentStep === SETUP_WIZARD_STEPS.length,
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
      console.log('🔍 SetupWizard: Saving current progress');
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
      if (currentStep === SETUP_WIZARD_STEPS.length) {
        console.log('🔍 SetupWizard: Final step, marking as completed');
        console.log('🔍 SetupWizard: Final step formData check:', {
          no_content_yet: formData.no_content_yet,
          formDataKeys: Object.keys(formData),
          fullFormData: formData
        });
        
        // Save the final responses but do NOT mark onboarding as submitted
        // Setup wizard and onboarding questionnaire are separate processes
        await saveResponsesMutation.mutateAsync({
          responses: formData,
          isSubmitted: false
        });
        
        // Mark questions as completed in the setup_wizard_audit table
        // Only needed for users WITH content, as no-content users already have this set
        if (!formData.no_content_yet) {
          try {
            const { error: updateError } = await supabase
              .from('setup_wizard_analysis')
              .update({ questions_complete: true })
              .eq('user_id', user.id);
          
            if (updateError) {
              console.error('Error updating questions_complete status:', updateError);
              console.log('🔍 SetupWizard: Error updating questions_complete', updateError.message);
            }
          } catch (err) {
            console.error('Error updating setup_wizard_analysis:', err);
          }
        }
        
        console.log('Setup wizard completed (onboarding questionnaire remains separate)');
        // Invalidate queries to ensure fresh data
        queryClient.invalidateQueries({ queryKey: ['setup-wizard-status', user?.id] });
        queryClient.invalidateQueries({ queryKey: ['setup-wizard-analysis-data', user?.id] });
        
        // Force refetch to ensure ProtectedRoute has latest data
        await queryClient.refetchQueries({ queryKey: ['setup-wizard-analysis-data', user?.id] });
        
        // Check if user has indicated they have no content
        if (formData.no_content_yet === true) {
          // If user has no content, redirect directly to dashboard
          console.log('🔍 SetupWizard: User has no content, redirecting to dashboard');
          console.log('🔍 SetupWizard: About to navigate to dashboard with formData.no_content_yet =', formData.no_content_yet);
          
          // Add a small delay to ensure the query refetch completes before navigation
          await new Promise(resolve => setTimeout(resolve, 100));
          
          navigate('/dashboard', { replace: true });
        } else {
          // Otherwise, show success screen which will redirect to audit results
          console.log('🔍 SetupWizard: User has content, showing success screen');
          console.log('🔍 SetupWizard: About to show success screen with formData.no_content_yet =', formData.no_content_yet);
          setIsCompleted(true);
        }
      } else {
        // Move to next step
        console.log('🔍 SetupWizard: Moving to next step', currentStep + 1);
        setCurrentStep(prev => prev + 1);
      }
    } catch (err) {
      console.error('Error saving responses:', err);
      console.log('🔍 SetupWizard: Error in handleNext', err instanceof Error ? err.message : 'Unknown error');
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleBack = () => {
    if (currentStep > 1) {
      console.log('🔍 SetupWizard: Moving to previous step', currentStep - 1);
      setCurrentStep(prev => prev - 1);
    }
  };
  
  // Check if current step is valid to proceed
  const isStepValid = () => {
    const currentStepData = SETUP_WIZARD_STEPS[currentStep - 1];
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
          // They said they have content, so require at least one username AND all provided usernames must be valid
          const hasTiktok = Boolean(formData.tiktok_username);
          const hasInstagram = Boolean(formData.instagram_username);
          const tiktokValid = formData.tiktok_username_valid !== false; // Default to true if not set
          const instagramValid = formData.instagram_username_valid !== false; // Default to true if not set
          
          // At least one username must be provided AND all provided usernames must be valid
          isValid = (hasTiktok || hasInstagram) && tiktokValid && instagramValid;
        }
        
        console.log(`🔍 SetupWizard: Validating ${currentStepData.id}`, { 
          isValid,
          noContentSelection: formData.no_content_yet,
          hasTikTok: !!formData.tiktok_username,
          hasInstagram: !!formData.instagram_username,
          tiktokValid: formData.tiktok_username_valid,
          instagramValid: formData.instagram_username_valid
        });
        return isValid;
      
      case 'niche':
        // Niche description is required
        isValid = Boolean(formData.niche_description?.trim());
        console.log(`🔍 SetupWizard: Validating ${currentStepData.id}`, { 
          isValid,
          hasDescription: !!formData.niche_description?.trim()
        });
        return isValid;
      
      case 'content-pillars':
        // At least one content pillar is required
        try {
          const pillars = formData.content_pillars_selection ? JSON.parse(formData.content_pillars_selection) : [];
          isValid = pillars.length > 0;
          console.log(`🔍 SetupWizard: Validating ${currentStepData.id}`, { 
            isValid,
            pillarsCount: pillars.length
          });
          return isValid;
        } catch (e) {
          console.log(`🔍 SetupWizard: Error parsing content pillars`, e);
          return false;
        }
      
      case 'brand-voice':
        // Brand voice selection is required
        isValid = Boolean(formData.brand_voice_tone_selection);
        console.log(`🔍 SetupWizard: Validating ${currentStepData.id}`, { 
          isValid,
          hasVoice: !!formData.brand_voice_tone_selection
        });
        return isValid;
      
      case 'cta':
        // CTA selection is required
        isValid = Boolean(formData.primary_cta_selection);
        console.log(`🔍 SetupWizard: Validating ${currentStepData.id}`, { 
          isValid,
          hasCta: !!formData.primary_cta_selection
        });
        return isValid;
      
      default:
        console.log(`🔍 SetupWizard: Unknown step ${currentStepData.id}, returning true`);
        return true;
    }
  };
  
  // If loading or already completed, show loading state
  if (!user || (profile?.role === 'admin')) {
    console.log('🔍 SetupWizard: Loading, no user, or admin user, showing loading state');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-content-blue animate-spin" />
      </div>
    );
  }
  
  // If setup wizard is completed, show success screen
  if (isCompleted) {
    console.log('🔍 SetupWizard: Setup wizard completed, showing success screen');
    return <SetupWizardSuccess />;
  }
  
  // Render current step
  const renderStep = () => {
    const currentStepData = SETUP_WIZARD_STEPS[currentStep - 1];
    console.log('🔍 SetupWizard: Rendering step', { 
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
  
  console.log('🔍 SetupWizard: Rendering main component', { 
    currentStep, 
    totalSteps: SETUP_WIZARD_STEPS.length,
    isFirstStep: currentStep === 1,
    isLastStep: currentStep === SETUP_WIZARD_STEPS.length,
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
        
        <SetupWizardStepWrapper
          title={SETUP_WIZARD_STEPS[currentStep - 1].title}
          description={SETUP_WIZARD_STEPS[currentStep - 1].description}
          currentStep={currentStep}
          totalSteps={SETUP_WIZARD_STEPS.length}
          onNext={handleNext}
          onBack={handleBack}
          isFirstStep={currentStep === 1}
          isLastStep={currentStep === SETUP_WIZARD_STEPS.length}
          isNextDisabled={isSubmitting || !isStepValid()}
        >
          {renderStep()}
        </SetupWizardStepWrapper>
      </div>
    </div>
  );
}

export default SetupWizard;