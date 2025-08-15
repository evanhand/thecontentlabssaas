import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { OnboardingSection } from '../components/onboarding/OnboardingSection';
import { OnboardingHeader } from '../components/onboarding/OnboardingHeader';
import { OnboardingProgress } from '../components/onboarding/OnboardingProgress';
import { SectionNavigation } from '../components/onboarding/SectionNavigation';
import { SECTIONS } from '../constants/onboardingSections';
import { CompetitorInputs } from '../components/onboarding/CompetitorInputs';
import { ClipboardList, Instagram, TrendingUp, Download } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

// Social media username fields
const SOCIAL_USERNAME_FIELDS = [
  'tiktok_username',
  'instagram_username'
];

function Onboarding() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const { isStarterPlan } = useOutletContext<{ isStarterPlan: boolean }>();
  const [clientName, setClientName] = React.useState('');
  const [responses, setResponses] = React.useState<Record<string, string>>({});
  const [activeSection, setActiveSection] = React.useState(0);
  const [isMobileView, setIsMobileView] = React.useState(window.innerWidth < 768);
  const sectionsRef = React.useRef<(HTMLDivElement | null)[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState('');
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const readOnly = clientId && profile?.id !== clientId && profile?.role !== 'admin';

  // Fetch client's subscription status when admin is viewing client data
  const { data: clientSubscriptionData } = useQuery({
    queryKey: ['client-subscription-status', clientId],
    queryFn: async () => {
      if (!clientId) return null;
      
      // Get the client's customer_id first
      const { data: customerData, error: customerError } = await supabase
        .from('stripe_customers')
        .select('customer_id')
        .eq('user_id', clientId)
        .maybeSingle();
      
      if (customerError) {
        console.error('Error fetching client customer data:', customerError);
        return null;
      }
      
      if (!customerData) {
        return null;
      }
      
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('subscription_status, price_id')
        .eq('customer_id', customerData.customer_id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching client subscription:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(clientId && profile?.role === 'admin')
  });

  // Determine if the client (or current user) is on the Starter Plan
  const clientIsStarterPlan = clientId 
    ? clientSubscriptionData?.price_id === 'price_1RqaeLRtB0k9odPOKEpmbTFs'
    : isStarterPlan;
  // Calculate progress
  const getProgress = () => {
    // Count all questions from SECTIONS
    const sectionQuestions = SECTIONS.reduce((acc, section) => acc + section.questions.length, 0);
    
    // Add social username fields
    const socialUsernameFieldsCount = SOCIAL_USERNAME_FIELDS.length;
    
    // Calculate total questions
    const totalQuestions = sectionQuestions + socialUsernameFieldsCount;
    
    // Count answered questions with proper handling for different question types
    let answeredQuestions = 0;
    
    // Count social username fields
    SOCIAL_USERNAME_FIELDS.forEach(field => {
      if (responses[field] && responses[field].trim()) {
        answeredQuestions++;
      }
    });
    
    // Count section questions
    SECTIONS.forEach(section => {
      section.questions.forEach(question => {
        const response = responses[question.id];
        const questionType = question.type || 'text';
        
        if (questionType === 'multiselect') {
          try {
            const selectedValues = response ? JSON.parse(response) : [];
            if (Array.isArray(selectedValues) && selectedValues.length > 0) {
              answeredQuestions++;
            }
          } catch (e) {
            // If parsing fails, treat as unanswered
          }
        } else if (questionType === 'singleselect') {
          if (response && response.trim()) {
            answeredQuestions++;
          }
        } else if (questionType === 'textarea') {
          if (response && response.trim()) {
            answeredQuestions++;
          }
        } else {
          // Default text input
          if (response && response.trim()) {
            answeredQuestions++;
          }
        }
      });
    });
    
    // Calculate percentage, ensuring it doesn't exceed 100%
    return Math.min(Math.round((answeredQuestions / totalQuestions) * 100), 100);
  };

  // Save responses
  const saveResponses = async (markAsSubmitted: boolean = false) => {
    if (!profile?.id && !clientId) return;
    
    if (markAsSubmitted) {
      setIsLoading(true);
    } else {
      setIsSaving(true);
    }
    setError(null);

    try {
      console.log('Saving responses with social usernames:', {
        tiktok_username: responses.tiktok_username,
        instagram_username: responses.instagram_username
      });

      const { error: saveError } = await supabase
        .rpc('merge_onboarding_responses', {
          p_user_id: clientId || profile?.id,
          p_responses: responses,
          p_is_submitted: markAsSubmitted
        });

      if (saveError) throw saveError;
      
      // Update social media usernames in profiles table
      if (responses.tiktok_username || responses.instagram_username) {
        console.log('Updating profile with usernames:', {
          tiktok_username: responses.tiktok_username || null,
          instagram_username: responses.instagram_username || null
        });
        
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            tiktok_username: responses.tiktok_username || null,
            instagram_username: responses.instagram_username || null
          })
          .eq('id', clientId || profile?.id);
          
        if (profileError) throw profileError;
      }
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['onboarding-responses'] });
      // Also invalidate the user-social-profiles query to ensure the performance analysis page gets updated data
      queryClient.invalidateQueries({ queryKey: ['user-social-profiles'] });
      
      setSuccessMessage(markAsSubmitted ? 'Onboarding submitted successfully' : 'Responses saved successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save responses');
    } finally {
      if (markAsSubmitted) {
        setIsLoading(false);
      } else {
        setIsSaving(false);
      }
    }
  };

  // Handle response changes
  const handleResponseChange = (id: string, value: string) => {
    setResponses(prev => ({
      ...prev,
      [id]: value
    }));
  };

  // Handle onboarding submission
  const handleSubmitOnboarding = async () => {
    if (window.confirm('Are you sure you want to submit your onboarding? This will mark it as completed.')) {
      await saveResponses(true);
    }
  };

  // Auto-save responses
  React.useEffect(() => {
    const saveTimeout = setTimeout(() => {
      if (Object.keys(responses).length > 0) {
        saveResponses();
      }
    }, 1000);

    return () => clearTimeout(saveTimeout);
  }, [responses]);

  // Fetch existing responses
  React.useEffect(() => {
    const fetchResponses = async () => {
      if (!profile?.id && !clientId) return;

      try {
        console.log('Fetching onboarding responses for user:', clientId || profile?.id);
        
        const { data, error } = await supabase
          .from('onboarding_responses')
          .select('responses, is_submitted, full_name')
          .eq('user_id', clientId || profile?.id)
          .maybeSingle();

        if (error) throw error;
        if (data?.responses) {
          console.log('Fetched onboarding responses:', data.responses);
          setResponses(data.responses);
          setIsSubmitted(data.is_submitted || false);
          if (data.full_name && clientId) {
            setClientName(data.full_name);
          }
        }
        
        // Fetch social media usernames from profiles
        console.log('Fetching profile data for user:', clientId || profile?.id);
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('tiktok_username, instagram_username')
          .eq('id', clientId || profile?.id)
          .single();
          
        if (profileError) throw profileError;
        
        console.log('Fetched profile data:', profileData);
        
        if (profileData) {
          // Merge profile data with responses
          console.log('Merging profile data with responses:', {
            tiktok: profileData.tiktok_username,
            instagram: profileData.instagram_username
          });
          
          setResponses(prev => ({
            ...prev,
            tiktok_username: profileData.tiktok_username || prev.tiktok_username || '',
            instagram_username: profileData.instagram_username || prev.instagram_username || ''
          }));
        }
      } catch (err) {
        console.error('Error fetching responses:', err);
      }
    };

    fetchResponses();
  }, [profile?.id, clientId]);

  // Fetch client name when clientId changes
  React.useEffect(() => {
    if (clientId && profile?.role === 'admin') {
      supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', clientId)
        .single()
        .then(({ data }) => {
          if (data) {
            setClientName(data.full_name || data.email);
          }
        });
    }
  }, [clientId, profile?.role]);

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSectionChange = (index: number) => {
    setActiveSection(index);
    if (isMobileView && sectionsRef.current[index]) {
      sectionsRef.current[index]?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      // Format responses into a readable text format
      const formattedContent = SECTIONS.map(section => {
        const sectionResponses = section.questions.map(question => {
          const response = responses[question.id] || 'No response';
          return `Q: ${question.label}\nA: ${response}\n`;
        }).join('\n');
        
        return `${section.title}\n\n${sectionResponses}`;
      }).join('\n---\n\n');

      // Create and download the file
      const blob = new Blob([formattedContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${clientName || 'client'}-onboarding-responses.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading responses:', err);
      setError('Failed to download responses');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-content-blue/10 rounded-lg">
              <ClipboardList className="h-6 w-6 text-content-blue" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Onboarding Questions
                {clientName && (
                  <span className="text-lg font-normal text-content-purple ml-2">
                    - {clientName}'s Responses
                  </span>
                )}
              </h1>
              <p className="text-sm text-gray-600">Help us understand your content needs better</p>
            </div>
          </div>
          {profile?.role === 'admin' && (
            <button
              onClick={handleDownload}
              disabled={isDownloading || Object.keys(responses).length === 0}
              className={`
                inline-flex items-center px-4 py-2 border border-transparent rounded-lg
                text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {isDownloading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-b-white mr-2" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Download Responses
            </button>
          )}
        </div>
      </div>
      
      {/* Social Media Profiles Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-6">Social Media Profiles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="tiktok_username" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <TrendingUp className="h-4 w-4 text-[#ff0050] mr-2" />
              TikTok Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="tiktok_username"
                value={responses.tiktok_username || ''}
                onChange={(e) => {
                  // Remove @ symbol if user adds it at the beginning
                  let value = e.target.value;
                  if (value.startsWith('@')) {
                    value = value.substring(1);
                  }
                  handleResponseChange('tiktok_username', value);
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without the @)"
                readOnly={readOnly}
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="instagram_username" className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <Instagram className="h-4 w-4 text-[#E1306C] mr-2" />
              Instagram Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">@</span>
              </div>
              <input
                type="text"
                id="instagram_username"
                value={responses.instagram_username || ''}
                onChange={(e) => {
                  // Remove @ symbol if user adds it at the beginning
                  let value = e.target.value;
                  if (value.startsWith('@')) {
                    value = value.substring(1);
                  }
                  handleResponseChange('instagram_username', value);
                }}
                className={`block w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm text-sm ${
                  readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
                }`}
                placeholder="username (without the @)"
                readOnly={readOnly}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Competitor Inputs Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-6">Competitors</h2>
        <CompetitorInputs 
          responses={responses} 
          onResponseChange={handleResponseChange} 
          readOnly={readOnly}
          isStarterPlan={clientIsStarterPlan || false}
        />
      </div>
      
      {/* Mobile Section Navigation */}
      {isMobileView && (
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 overflow-x-auto">
          <div className="flex space-x-2 min-w-max">
            {SECTIONS.map((section, index) => (
              <button
                key={index}
                onClick={() => handleSectionChange(index)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${activeSection === index
                    ? 'bg-content-blue text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {section.title.split('.')[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Desktop Layout */}
      <div className="lg:flex lg:space-x-8">
        {/* Sidebar Navigation (Desktop) */}
        {!isMobileView && (
          <div className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-sm p-4 sticky top-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Sections</h3>
              <nav className="space-y-2">
                {SECTIONS.map((section, index) => (
                  <button
                    key={index}
                    onClick={() => handleSectionChange(index)}
                    className={`
                      w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200
                      ${activeSection === index
                        ? 'bg-content-blue text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                      }
                    `}
                  >
                    {section.title}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        )}
        
        {/* Main Content */}
        <div className="lg:w-3/4">
          {/* Progress Bar */}
          <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium text-gray-900">Progress</h3>
              <span className="text-sm font-medium text-content-blue">{getProgress()}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-content-blue to-content-purple rounded-full transition-all duration-500 ease-out"
                style={{ width: `${getProgress()}%` }}
              ></div>
            </div>
            <div className="mt-2 text-xs text-gray-500 text-center">
              Section {activeSection + 1} of {SECTIONS.length}
            </div>
          </div>
          
          <div className="space-y-6">
            {/* Render only the active section */}
            <div
              ref={(el) => (sectionsRef.current[activeSection] = el)}
            >
              <OnboardingSection
                section={SECTIONS[activeSection]}
                responses={responses}
                onResponseChange={handleResponseChange}
                readOnly={readOnly}
              />
            </div>
            
            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-8 border-t border-gray-200 gap-4">
              <button
                onClick={() => handleSectionChange(activeSection - 1)}
                disabled={activeSection === 0 || isLoading || isSaving}
                className="inline-flex items-center px-6 py-3 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-4">
                <button
                  onClick={() => saveResponses(false)}
                  disabled={isLoading || isSaving}
                  className="inline-flex items-center px-6 py-3 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    'Save Progress'
                  )}
                </button>
                
                <div className="text-sm text-gray-500">
                  Section {activeSection + 1} of {SECTIONS.length}
                </div>
              </div>
              
              {activeSection === SECTIONS.length - 1 ? (
                <button
                  onClick={handleSubmitOnboarding}
                  disabled={isLoading || isSaving}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-content-blue hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    'Submit Onboarding'
                  )}
                </button>
              ) : (
                <button
                  onClick={() => handleSectionChange(activeSection + 1)}
                  disabled={isLoading || isSaving}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-content-blue hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Onboarding;