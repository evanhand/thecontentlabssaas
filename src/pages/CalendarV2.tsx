import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { 
  format,
  addMonths, 
  subMonths, 
  addDays,
  isToday
} from 'date-fns';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';

import { useCalendarV2Data } from '../hooks/useCalendarV2Data';
import { useCalendarV2Mutations } from '../hooks/useCalendarV2Mutations';

import { CalendarV2Header } from '../components/calendar-v2/CalendarV2Header'; 
import { CalendarV2Navigation } from '../components/calendar-v2/CalendarV2Navigation'; 
import { DraggableContentItem } from '../components/calendar-v2/DraggableContentItem';
import { DroppableCalendarDay } from '../components/calendar-v2/DroppableCalendarDay';
import { CalendarV2ListView } from '../components/calendar-v2/CalendarV2ListView';
import { Loader2, AlertTriangle, RefreshCw, Clock, Lock, Calendar, X } from 'lucide-react';

import { ContentStrategyItem } from '../types/contentStrategyCalendar';

function CalendarV2() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const [isListView, setIsListView] = useState(window.innerWidth < 768);
  const [isDragging, setIsDragging] = useState(false);
  const [refetchIntervalState, setRefetchIntervalState] = useState<number | false>(false);
  const [showDragDropHint, setShowDragDropHint] = useState(() => {
    // Check if user has dismissed the hint before
    return !localStorage.getItem('calendarV2-dragdrop-hint-dismissed');
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Increase the activation distance to prevent accidental drags during clicks
      activationConstraint: {
        distance: 10, // Require a drag of at least 10px before activating
      },
    }),
    useSensor(KeyboardSensor)
  );

  // Check subscription status
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      // If admin viewing client data, we need to get the customer_id first
      if (clientId && profile?.role === 'admin') {
        const { data: customerData, error: customerError } = await supabase
          .from('stripe_customers')
          .select('customer_id')
          .eq('user_id', clientId)
          .maybeSingle();
        
        if (customerError) {
          console.error('Error fetching customer data:', customerError);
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
          console.error('Error fetching subscription:', error);
          return null;
        }
        
        return data;
      } else {
        // For regular users, use the view without user_id filter
        const { data, error } = await supabase
          .from('stripe_user_subscriptions')
          .select('subscription_status, price_id')
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching subscription:', error);
          return null;
        }
        
        return data;
      }
    },
    enabled: Boolean(profile?.id)
  });

  // Determine plan type
  const isStarterPlan = subscriptionData?.price_id === 'price_1RqaeLRtB0k9odPOKEpmbTFs';
  const isProPlan = subscriptionData?.price_id === 'price_1RqaexRtB0k9odPOKE7dNYba';
  
  // Set calendar limits based on plan
  const calendarLimit = profile?.role === 'admin' ? 999 : (isStarterPlan ? 21 : 30);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobileView(width < 768);
      // Always use list view on mobile
      if (width < 768) {
        setIsListView(true);
      } else if (isListView && width >= 768) {
        // Optionally switch back to grid view when going from mobile to desktop
        // Comment this line if you want to keep list view when resizing back to desktop
        setIsListView(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle dismissing the drag and drop hint
  const dismissDragDropHint = () => {
    setShowDragDropHint(false);
    localStorage.setItem('calendarV2-dragdrop-hint-dismissed', 'true');
  };

  // Fetch client name if viewing as admin
  const { data: clientName } = useQuery({
    queryKey: ['client-name', clientId],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', clientId)
          .single();
          
        if (error) throw error;
        return data?.full_name;
      } catch (err) {
        console.error('Error fetching client name:', err);
        return null;
      }
    },
    enabled: Boolean(clientId && profile?.role === 'admin')
  });

  // Use custom hooks
  const {
    contentItems,
    scheduledItems,
    isLoadingContent,
    isLoadingScheduled,
    daysInMonth,
    weekStart,
    weekEnd,
    daysInWeek
  } = useCalendarV2Data(clientId, profile, selectedDate, viewMode);

  // Fetch calendar generation status
  const { data: calendarGenerationStatus, isLoading: isLoadingCalendarGenStatus } = useQuery({
    queryKey: ['calendar-generation-status', clientId || profile?.id],
    queryFn: async () => {
      const userId = clientId || profile?.id;
      
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('calendar_generation_status')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching calendar generation status:', error);
        return null;
      }
      
      return data;
    },
    enabled: Boolean(profile?.id || clientId),
    refetchInterval: refetchIntervalState,
    onSuccess: (data) => {
      if (data?.status === 'in_progress') {
        setRefetchIntervalState(5000);
      } else {
        setRefetchIntervalState(false);
      }
    }
  });

  const {
    scheduleContent,
    unscheduleContent,
    createContentItem,
    deleteContentItem
  } = useCalendarV2Mutations(clientId, profile);

  // Filter content items for free plan (limit to 7)
  const limitedContentItems = React.useMemo(() => {
    if (profile?.role === 'admin') return contentItems; // Admin sees all content
    if (!isStarterPlan || !contentItems) return contentItems;
    return contentItems.slice(0, calendarLimit);
  }, [contentItems, isStarterPlan, calendarLimit]);

  const limitedScheduledItems = React.useMemo(() => {
    if (profile?.role === 'admin') return scheduledItems; // Admin sees all content
    if (!isStarterPlan || !scheduledItems) return scheduledItems;
    return scheduledItems.slice(0, calendarLimit);
  }, [scheduledItems, isStarterPlan, calendarLimit]);

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    setIsDragging(false);
    
    if (!over) return;
    
    const itemId = active.id as string;
    const dropDate = over.id as string;
    
    // Schedule the content for the dropped date
    scheduleContent.mutate({ 
      itemId, 
      date: dropDate 
    });
  };
  
  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    setIsDragging(true);
  };

  // Handle month navigation
  const handlePrevMonth = () => setSelectedDate(subMonths(selectedDate, 1));
  const handleNextMonth = () => setSelectedDate(addMonths(selectedDate, 1));
  const handleToday = () => setSelectedDate(new Date());

  // Handle week navigation
  const handlePrevWeek = () => setSelectedDate(addDays(selectedDate, -7));
  const handleNextWeek = () => setSelectedDate(addDays(selectedDate, 7));

  // Handle new item
  const handleNewItem = () => {
    if (isStarterPlan && limitedContentItems && limitedContentItems.length >= calendarLimit && profile?.role !== 'admin') {
      alert(`Starter plan is limited to ${calendarLimit} content calendar items. Upgrade to Pro for unlimited items.`);
      return;
    }
    navigate('/dashboard/calendar-v2/new');
  };

  // Handle day click to create new content
  const handleDayClick = (date: Date) => {
    if (isStarterPlan && limitedContentItems && limitedContentItems.length >= calendarLimit && profile?.role !== 'admin') {
      alert(`Starter plan is limited to ${calendarLimit} content calendar items. Upgrade to Pro for unlimited items.`);
      return;
    }
    navigate(`/dashboard/calendar-v2/new?date=${format(date, 'yyyy-MM-dd')}`);
  };

  // Get content items for a specific date
  const getContentForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return limitedScheduledItems?.filter(item => item.date === dateStr) || [];
  };

  // Determine if we're in a loading state
  const isLoading = isLoadingContent || isLoadingScheduled || isLoadingCalendarGenStatus;
  
  // Determine if calendar is currently being generated
  const isCalendarGenerating = calendarGenerationStatus?.status === 'in_progress';
  
  // Determine if calendar generation has failed
  const isCalendarGenerationFailed = calendarGenerationStatus?.status === 'failed';

  // If we're loading or calendar is being generated, show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-content-blue"></div>
      </div>
    );
  }


  // If calendar generation failed, show error state
  if (isCalendarGenerationFailed) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="h-10 w-10 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Calendar Generation Failed</h2>
        <p className="text-gray-600 mb-4 max-w-2xl mx-auto">
          We encountered an error while generating your content calendar.
        </p>
        
        {calendarGenerationStatus?.error_message && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 max-w-xl mx-auto text-left">
            <p className="font-medium">Error details:</p>
            <p>{calendarGenerationStatus.error_message}</p>
          </div>
        )}
        
        <div className="flex space-x-4">
          <button
            onClick={() => navigate('/dashboard/build-strategy')}
            className="px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
          >
            <RefreshCw className="h-5 w-5 mr-2 inline" />
            Return to Strategy Builder
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <CalendarV2Header
        clientId={clientId}
        clientName={clientName}
        profile={profile}
        handleNewItem={handleNewItem}
        isMobileView={isMobileView}
        isListView={isListView}
        setIsListView={setIsListView}
      />
      
      {isStarterPlan && profile?.role !== 'admin' && limitedContentItems && (
        <div className="bg-gradient-to-r from-content-purple/10 to-content-navy/10 border-b border-content-purple/20 p-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center">
              <Lock className="h-5 w-5 text-content-purple mr-3" />
              <div>
                <p className="text-sm font-medium text-content-purple">
                  Starter Plan: {limitedContentItems.length}/{calendarLimit} content items used
                </p>
                <p className="text-xs text-content-purple/80">
                  Upgrade to Pro for 30 calendar items and unlimited features
                </p>
              </div>
            </div>
            <Link
              to="/dashboard/pricing"
              className="inline-flex items-center px-4 py-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors shadow-sm hover:shadow-md"
            >
              Upgrade to Pro
            </Link>
          </div>
        </div>
      )}
      
      {/* Calendar Navigation */}
      <CalendarV2Navigation
        viewMode={viewMode}
        selectedDate={selectedDate}
        weekStart={weekStart}
        weekEnd={weekEnd}
        handlePrevMonth={handlePrevMonth}
        handleNextMonth={handleNextMonth}
        handlePrevWeek={handlePrevWeek}
        handleNextWeek={handleNextWeek}
        handleToday={handleToday}
      />
      
      {/* Drag and Drop Hint Banner */}
      {showDragDropHint && !isListView && !isMobileView && (
        <div className="bg-gradient-to-r from-content-blue/10 to-content-purple/10 border border-content-blue/20 rounded-lg p-4 mx-4 mb-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 bg-content-blue/20 rounded-lg mr-3">
              <Calendar className="h-5 w-5 text-content-blue" />
            </div>
            <div>
              <p className="text-sm font-medium text-content-blue">
                💡 Pro Tip: Drag and Drop Content
              </p>
              <p className="text-sm text-content-blue/80">
                You can drag content items from the unscheduled list and drop them onto any calendar day to schedule them!
              </p>
            </div>
          </div>
          <button
            onClick={dismissDragDropHint}
            className="text-content-blue/60 hover:text-content-blue p-1 rounded-lg hover:bg-content-blue/10 transition-colors"
            aria-label="Dismiss hint"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
      
      {/* Calendar Generation Banner */}
      {isCalendarGenerating && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mx-4 mb-4 flex items-center">
          <Clock className="h-5 w-5 text-blue-600 animate-pulse mr-3 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-800">
              Your content calendar is still populating
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Ideas will continue to appear over the next 30 minutes. You can start planning with the items that are already available.
            </p>
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Calendar Grid or List View */}
        <div className="flex-1 overflow-auto"> 
          {isListView || isMobileView ? (
            // List View (always used on mobile)
            <CalendarV2ListView
              scheduledItems={limitedScheduledItems}
              setSelectedItem={(itemId) => navigate(`/dashboard/calendar-v2/${itemId}`)}
              handleNewItem={handleNewItem}
            />
          ) : (
            // Calendar Grid View (desktop only)
            <DndContext 
              sensors={sensors} 
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              modifiers={[restrictToWindowEdges]}
            >
              {viewMode === 'month' ? (
                <div className="grid grid-cols-7 min-h-full">
                  {/* Day headers */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                    <div key={index} className="p-2 text-center text-sm font-medium text-gray-700 border-b border-gray-200 bg-gray-50">
                      <span className="hidden sm:inline">{day}</span>
                      <span className="sm:hidden">{day.charAt(0)}</span>
                    </div>
                  ))}
                  
                  {/* Calendar days */}
                  {daysInMonth.map((date) => (
                    <DroppableCalendarDay 
                      key={date.toString()} 
                      date={date}
                      onDrop={(date, itemId) => {
                        scheduleContent.mutate({ 
                          itemId, 
                          date: format(date, 'yyyy-MM-dd') 
                        });
                      }}
                      onDayClick={handleDayClick}
                    >
                      {getContentForDate(date).map(item => (
                        <DraggableContentItem 
                          key={item.id} 
                          item={item} 
                          onEdit={(itemId) => navigate(`/dashboard/calendar-v2/${itemId}`)} 
                        />
                      ))}
                    </DroppableCalendarDay>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-7 min-h-full">
                  {/* Day headers */}
                  {daysInWeek.map((date, index) => (
                    <div key={index} className="p-2 text-center text-sm font-medium text-gray-700 border-b border-gray-200 bg-gray-50">
                      {format(date, 'EEE, MMM d')}
                      {isToday(date) && (
                        <span className="ml-1 text-xs bg-content-blue/20 text-content-blue px-1.5 py-0.5 rounded-full">
                          Today
                        </span>
                      )}
                    </div>
                  ))}
                  
                  {/* Week days */}
                  {daysInWeek.map((date) => (
                    <DroppableCalendarDay 
                      key={date.toString()} 
                      date={date}
                      onDrop={(date, itemId) => {
                        scheduleContent.mutate({ 
                          itemId, 
                          date: format(date, 'yyyy-MM-dd') 
                        });
                      }}
                      onDayClick={handleDayClick}
                    >
                      {getContentForDate(date).map(item => (
                        <DraggableContentItem 
                          key={item.id} 
                          item={item} 
                          onEdit={(itemId) => navigate(`/dashboard/calendar-v2/${itemId}`)} 
                        />
                      ))}
                    </DroppableCalendarDay>
                  ))}
                </div>
              )}
            </DndContext>
          )}
        </div>
      </div>
    </div>
  );
}

export default CalendarV2;