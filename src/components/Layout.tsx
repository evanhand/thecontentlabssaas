import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { LayoutDashboard, Rocket, FlaskRound as Flask, Calendar, Layers, Lightbulb, FileCheck, Zap, Users, GraduationCap, HelpCircle, ClipboardList, Settings, LogOut, Menu, X, Clock, MessageSquare, Lock } from 'lucide-react';
import { FloatingChatbot } from './FloatingChatbot';
import { SubscriptionStatus } from './SubscriptionStatus';
import { ManageSubscriptionButton } from './ManageSubscriptionButton';
import { ChatHistorySidebar } from './chat/ChatHistorySidebar';

function Layout() {
  const { signOut, profile } = useAuth();
  const location = useLocation();
  const isChatbotPage = location.pathname === '/dashboard/chatbot';
  const isOnboardingPage = location.pathname === '/dashboard/onboarding';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [activeChatSessionId, setActiveChatSessionId] = React.useState<string | null>(null);
  const [isHistorySidebarOpen, setIsHistorySidebarOpen] = React.useState(false);

  // Query to check subscription status
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions')
        .select('*')
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching subscription:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(profile?.id),
  });

  // Determine if user is on free plan
  // Determine subscription plan types based on price_id
  const isStarterPlan = subscriptionData?.price_id === 'price_1RqaeLRtB0k9odPOKEpmbTFs';
  const isProPlan = subscriptionData?.price_id === 'price_1RqaexRtB0k9odPOKE7dNYba';

  // Fetch setup wizard analysis status to determine if analysis is in progress
  const { data: setupWizardAnalysis, isLoading: isLoadingAnalysis } = useQuery({
    queryKey: ['setup-wizard-analysis-data', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      
      const { data, error } = await supabase
        .from('setup_wizard_analysis')
        .select('status, questions_complete')
        .eq('user_id', profile.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching setup wizard analysis:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(profile?.id),
  });

  // Determine if analysis is in progress
  const isAnalysisInProgress = setupWizardAnalysis?.status === 'in_progress';
  const isSetupWizardResultsPage = location.pathname === '/dashboard/setup-wizard-results';

  // Query to check if user has any content calendar entries
  const { data: hasCalendarContent } = useQuery({
    queryKey: ['has-calendar-content', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return false;
      
      const { count, error } = await supabase
        .from('content_calendar')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile.id);
      
      if (error) {
        console.error('Error checking calendar content:', error);
        return false;
      }
      
      return count ? count > 0 : false;
    },
    enabled: Boolean(profile?.id)
  });

  // Query to check if user has content audit data
  const { data: hasContentAudit } = useQuery({
    queryKey: ['has-content-audit', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return false;
      
      // Check if user has any content audits
      const { count: auditCount, error: auditError } = await supabase
        .from('content_audits')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile.id);
      
      if (auditError) {
        console.error('Error checking content audits:', auditError);
        return false;
      }
      
      return auditCount ? auditCount > 0 : false;
    },
    enabled: Boolean(profile?.id)
  });

  // Query to check if user has content strategy data
  const { data: hasContentStrategy } = useQuery({
    queryKey: ['has-content-strategy', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return false;
      
      const { count, error } = await supabase
        .from('content_strategy')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile.id);
      
      if (error) {
        console.error('Error checking content strategy:', error);
        return false;
      }
      
      return count ? count > 0 : false;
    },
    enabled: Boolean(profile?.id)
  });

  // Query to check if user has calendar v2 data
  const { data: hasCalendarV2Content, isLoading: isLoadingCalendarV2 } = useQuery({
    queryKey: ['has-calendar-v2-content', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return false;
      
      const { count, error } = await supabase
        .from('content_strategy_calendar')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile.id);
      
      if (error) {
        console.error('Error checking calendar v2 content:', error);
        return false;
      }
      
      return count ? count > 0 : false;
    },
    enabled: Boolean(profile?.id)
  });

  // Query to check calendar generation status
  const { data: calendarGenerationStatus, isLoading: isLoadingCalendarStatus } = useQuery({
    queryKey: ['calendar-generation-status-layout', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      
      const { data, error } = await supabase
        .from('calendar_generation_status')
        .select('status')
        .eq('user_id', profile.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error checking calendar generation status:', error);
        return null;
      }
      
      console.log('Calendar generation status in Layout:', data);
      return data;
    },
    enabled: Boolean(profile?.id),
    refetchInterval: 5000, // Refetch every 5 seconds to catch status changes
    staleTime: 0 // Always consider data stale to ensure fresh fetches
  });

  // Query to check if user has competitor analysis data
  const { data: hasCompetitorAnalysis } = useQuery({
    queryKey: ['has-competitor-analysis', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return false;
      
      const { count, error } = await supabase
        .from('scrapes')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', profile.id);
      
      if (error) {
        console.error('Error checking competitor analysis:', error);
        return false;
      }
      
      return count ? count > 0 : false;
    },
    enabled: Boolean(profile?.id)
  });

  // Determine if Calendar V2 should be visible
  const shouldShowCalendarV2 = React.useMemo(() => {
    const result = Boolean(
      hasCalendarV2Content || 
      calendarGenerationStatus?.status === 'in_progress' || 
      calendarGenerationStatus?.status === 'completed' ||
      profile?.role === 'admin'
    );
    
    console.log('Calendar V2 visibility check:', {
      hasCalendarV2Content,
      calendarGenerationStatus: calendarGenerationStatus?.status,
      isAdmin: profile?.role === 'admin',
      shouldShow: result
    });
    
    // Show if user has content OR if generation is in progress/completed
    return result;
  }, [hasCalendarV2Content, calendarGenerationStatus?.status, profile?.role]);

  // Define navigation sections
  const navigationSections = [
    {
      title: "Main",
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Build Your Strategy', href: '/dashboard/build-strategy', icon: Rocket, highlight: true },
        { name: 'The Chemist AI', href: '/dashboard/chatbot', icon: Flask },
        { name: 'Calendar V2', href: '/dashboard/calendar-v2', icon: Calendar, visible: shouldShowCalendarV2 },
      ]
    },
    {
      title: "Content Creation",
      items: [
        ...(hasContentStrategy || profile?.role === 'admin' ? [{ name: 'Content Strategy', href: '/dashboard/content-strategy', icon: Layers }] : []),
        { name: 'Ideas', href: '/dashboard/ideas', icon: Lightbulb },
        ...(hasContentAudit || profile?.role === 'admin' ? [{ name: 'Content Audit', href: '/dashboard/content-audit', icon: FileCheck }] : []),
      ]
    },
    {
      title: "AI & Tools",
      items: [
        { name: 'AI Tools', href: '/dashboard/ai-tools', icon: Zap },
        ...(hasCompetitorAnalysis || profile?.role === 'admin' ? [{ name: 'Competitor Analysis', href: '/dashboard/competitor-analysis', icon: Users }] : []),
      ]
    },
    {
      title: "Learning & Resources",
      items: [
        { name: 'Education', href: '/dashboard/education', icon: GraduationCap },
        { name: 'FAQ', href: '/dashboard/faq', icon: HelpCircle },
        { name: 'Onboarding', href: '/dashboard/onboarding', icon: ClipboardList },
      ]
    }
  ];

  // Add Clients tab for non-client users
  if (profile?.role !== 'client') {
    navigationSections.push({
      title: "Management",
      items: [
        { name: 'Clients', href: '/dashboard/clients', icon: Users },
      ]
    });
  }

  const isActive = (path: string) => location.pathname === path;

  // Close mobile menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById('mobile-sidebar');
      if (isMobileMenuOpen && sidebar && !sidebar.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  // Close mobile menu when route changes
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Mobile menu button - Fixed position with higher z-index */}
      <div className="lg:hidden fixed top-safe right-4 z-[60] mt-4">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg bg-white shadow-lg hover:bg-gray-50 transition-colors"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        id="mobile-sidebar"
        className={`
          fixed inset-y-0 z-50 w-[85vw] sm:w-72 bg-content-navy shadow-xl transform transition-all duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} 
          lg:translate-x-0 lg:opacity-100 lg:pointer-events-auto
        `}
      >
        <div className="h-full flex flex-col relative">
          {/* Logo */}
          <div className="p-6 mt-safe">
            <div className="flex items-center justify-center">
              <img
                src="https://pbs.twimg.com/media/GjPWwnzWEAAejoq?format=png&name=4096x4096"
                alt="The Content Labs"
                className="w-[80%] hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-6 overflow-y-auto custom-scrollbar">
            {navigationSections.map((section, sectionIndex) => (
              <div key={sectionIndex} className="space-y-1">
                <h3 className="px-4 text-xs font-semibold text-white uppercase tracking-wider">
                  {section.title}
                </h3>
                {section.items.map((item) => {
                  // This is a regular menu item
                  const Icon = item.icon;
                  const isDashboard = item.name === 'Dashboard';
                  const isBuildStrategy = item.href === '/dashboard/build-strategy';
                  const isDisabled = isAnalysisInProgress && !isBuildStrategy && !isSetupWizardResultsPage;
                  
                  // Skip rendering if item has visible property and it's false
                  if ('visible' in item && !item.visible) {
                    return null;
                  }
                  
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`
                        flex items-center px-4 py-3 text-sm font-medium rounded-lg
                        transition-all duration-200 ease-in-out ${isDisabled ? 'pointer-events-none opacity-50' : ''}
                        ${isBuildStrategy 
                          ? '!bg-content-blue !text-white !font-bold !shadow-md hover:!bg-content-blue/90' 
                          : isActive(item.href)
                            ? `${isDashboard ? 'bg-content-accent/20 text-content-accent' : 
                               item.name === 'The Chemist AI' ? 'bg-gradient-to-r from-content-purple to-content-navy text-white shadow-md' : 
                               item.highlight ? 'bg-gradient-to-r from-content-purple to-content-navy text-white shadow-md' : 
                               'bg-content-accent/15 text-content-accent'}`
                            : 'text-gray-400 hover:bg-content-accent/10 hover:text-content-accent'
                        }
                      `}
                    >
                      <Icon className={`mr-3 h-5 w-5 transition-transform duration-200 ${isActive(item.href) ? 'scale-110' : ''}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* User profile */}
          <div className="border-t border-white/5 mt-auto">
            {/* Subscription Status */}
            <div className="py-3 px-4">
              <SubscriptionStatus showManageButton={true} />
            </div>

           {/* Analysis in Progress Banner */}
           {isAnalysisInProgress && (
             <div className="mx-4 mb-4 p-3 bg-content-blue/20 rounded-lg border border-content-blue/30 flex items-center">
               <Clock className="h-5 w-5 text-content-blue animate-pulse mr-2" />
               <div>
                 <p className="text-sm font-medium text-white">Analysis in Progress</p>
                 <p className="text-xs text-white/70">Please wait while we analyze your content</p>
               </div>
             </div>
           )}

            {/* Settings Button */}
            <Link
              to="/dashboard/settings"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`
                flex items-center px-4 py-3 text-sm font-medium rounded-lg mx-4 mt-4
                transition-all duration-200 ease-in-out
                ${isActive('/dashboard/settings')
                  ? 'bg-content-accent/15 text-content-accent'
                  : 'text-gray-400 hover:bg-content-accent/10 hover:text-content-accent'
                }
              `}
            >
              <Settings className={`mr-3 h-5 w-5 transition-transform duration-200 ${isActive('/dashboard/settings') ? 'scale-110' : ''}`} />
              Settings
            </Link>

            <div className="p-4">
              {/* User Avatar */}
              <div className="flex items-center space-x-3 mb-2">
                <div className="h-10 w-10 rounded-full bg-content-accent/15 flex items-center justify-center">
                  <span className="text-white font-medium">
                    {profile?.full_name?.[0] || profile?.email?.[0] || '?'}
                  </span>
                </div>
                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">
                    {profile?.full_name || profile?.email}
                  </p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-content-accent/15 text-content-accent capitalize">
                    {profile?.role}
                  </span>
                </div>
              </div>

              {/* Sign Out Button */}
              <button
                onClick={() => {
                  signOut();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center px-4 py-3 text-sm font-medium text-gray-400 hover:bg-content-accent/10 hover:text-content-accent rounded-lg transition-all duration-200 ease-in-out"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Sign Out
              </button>
            </div>
          </div>

        </div>
      </aside>

      {/* Main content */}
      <main className={`min-h-screen bg-gradient-to-br from-content-navy/5 to-white pt-safe flex-grow flex flex-col ${isModalOpen ? 'lg:pl-0' : isChatbotPage ? 'lg:pl-72' : 'lg:pl-72'}`}>
        {/* Analysis in Progress Banner - Only show on main content area when analysis is in progress */}
        {isAnalysisInProgress && !isSetupWizardResultsPage && (
          <div className="bg-content-blue/10 border-b border-content-blue/20 p-3 text-center">
            <p className="text-sm font-medium text-content-blue flex items-center justify-center">
              <Clock className="h-4 w-4 mr-2 animate-pulse" />
              Content analysis in progress. 
              <Link to="/dashboard/setup-wizard-results" className="ml-2 underline">View status</Link>
            </p>
          </div>
        )}

        {/* Chat History Sidebar - Only for chatbot page */}
        {isChatbotPage && (
          <>
            {/* Mobile backdrop */}
            {isHistorySidebarOpen && (
              <div 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={() => setIsHistorySidebarOpen(false)}
              />
            )}
            
            {/* History Sidebar */}
            <aside className={`
              fixed inset-y-0 z-50 w-64 bg-gray-50 shadow-xl border-r border-gray-200
              transform transition-transform duration-300 ease-in-out
              ${isHistorySidebarOpen ? 'translate-x-0' : '-translate-x-full'}
              lg:translate-x-0 lg:left-72 lg:z-40
            `}>
              <ChatHistorySidebar 
                activeSessionId={activeChatSessionId} 
                setActiveSessionId={setActiveChatSessionId}
                onClose={() => setIsHistorySidebarOpen(false)}
              />
            </aside>
          </>
        )}
        <div className={`
          w-full animate-fade-in flex-1 flex flex-col
          ${isModalOpen ? '' : isChatbotPage ? 'h-0 lg:pl-64' : 'px-4 sm:px-6 lg:px-8 py-6 sm:py-8'}
          ${isChatbotPage ? 'h-full' : ''}
        `}>
          <div className={`flex-1 ${isChatbotPage ? 'min-h-0 flex flex-col' : ''}`}>
            {/* The Outlet renders the content of the current route */}
            <Outlet context={{
              activeChatSessionId, 
              setActiveChatSessionId,
              isHistorySidebarOpen,
              setIsHistorySidebarOpen,
              isStarterPlan,
              isProPlan
            }} />
          </div>
        </div>
      </main>
      
      {/* Floating Chatbot - Only visible in protected routes */}
      {!isChatbotPage && !isOnboardingPage && <FloatingChatbot />}
    </div>
  );
}

export default Layout;