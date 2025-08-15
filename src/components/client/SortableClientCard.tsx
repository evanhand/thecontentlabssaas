import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Lightbulb, TrendingUp, Settings, ClipboardList, UserPlus, Pencil, Trash2, GripVertical, Clock, Map, CheckSquare, RefreshCw, Instagram, BarChart3, Send, Layers, Rocket, Users, AlertTriangle, Loader2, CheckCircle } from 'lucide-react';
import { Client } from '../../types/client';
import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { ClientMetrics } from './ClientMetrics'; 

// Step Status Indicator Component
interface StepStatusIndicatorProps {
  label: string;
  status: string | null;
  icon: React.ElementType;
  isLoading: boolean;
  isError: boolean;
  onClick?: () => void;
}

function StepStatusIndicator({ label, status, icon: Icon, isLoading, isError, onClick }: StepStatusIndicatorProps) {
  const getStatusDisplay = () => {
    if (isLoading) {
      return {
        icon: Loader2,
        color: 'text-gray-400',
        bgColor: 'bg-gray-100',
        text: 'Loading...',
        iconClass: 'animate-spin'
      };
    }
    
    if (isError) {
      return {
        icon: AlertTriangle,
        color: 'text-red-500',
        bgColor: 'bg-red-100',
        text: 'Error',
        iconClass: ''
      };
    }
    
    switch (status) {
      case 'completed':
      case 'skipped':
      case true:
        return {
          icon: CheckCircle,
          color: 'text-green-500',
          bgColor: 'bg-green-100',
          text: 'Completed',
          iconClass: ''
        };
      case 'in_progress':
        return {
          icon: Clock,
          color: 'text-blue-500',
          bgColor: 'bg-blue-100',
          text: 'In Progress',
          iconClass: 'animate-pulse'
        };
      case 'failed':
        return {
          icon: AlertTriangle,
          color: 'text-red-500',
          bgColor: 'bg-red-100',
          text: 'Failed',
          iconClass: ''
        };
      case 'pending':
      case null:
      case false:
      default:
        return {
          icon: Clock,
          color: 'text-gray-400',
          bgColor: 'bg-gray-100',
          text: 'Not Started',
          iconClass: ''
        };
    }
  };
  
  const statusDisplay = getStatusDisplay();
  const StatusIcon = statusDisplay.icon;
  
  return (
    <div 
      className={`flex items-center space-x-2 p-2 rounded-lg border transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-sm' : ''
      } ${statusDisplay.bgColor} border-gray-200`}
      onClick={onClick}
    >
      <div className={`p-1 rounded-full ${statusDisplay.bgColor}`}>
        <Icon className={`h-3 w-3 ${statusDisplay.color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-900 truncate">{label}</p>
        <div className="flex items-center space-x-1">
          <StatusIcon className={`h-3 w-3 ${statusDisplay.color} ${statusDisplay.iconClass}`} />
          <span className={`text-xs ${statusDisplay.color}`}>{statusDisplay.text}</span>
        </div>
      </div>
    </div>
  );
}

interface SortableClientCardProps {
  client: Client;
  profile: any;
  setSelectedClientId: (id: string | null) => void;
  setShowAssignEditorModal: (show: boolean) => void;
  navigate: (path: string) => void;
  onViewIdeas: (id: string) => void;
  onViewContent: (id: string) => void;
  onViewOnboarding: (id: string) => void;
  onMarkCompleted: (client: Client) => void;
  onReactivateClient: (client: Client) => void;
  onViewRoadmap: (id: string) => void;
  editingClientId: string | null;
  editingName: string;
  editingTiktokUsername: string;
  editingInstagramUsername: string;
  onEdit: (id: string, name: string, tiktok_username?: string, instagram_username?: string) => void;
  editingUploadLink: string | null;
  setEditingUploadLink: (id: string | null) => void;
  updateFootageUpload: { mutate: (params: { clientId: string; link: string | null; enabled?: boolean }) => void };
  editorAssignments?: any[];
  totalFollowersGained: number;
  onOpenStatsModal: (client: { id: string; name: string }) => void;
  onDelete: (client: Client) => void;
  contentExpiration?: {
    last_content_date: string;
    remaining_days: number;
  };
  onSendOnboardingData: (clientId: string) => void;
}

export function SortableClientCard({
  client,
  profile,
  navigate,
  onViewIdeas,
  onViewContent,
  onViewOnboarding,
  onMarkCompleted,
  onSendOnboardingData,
  onReactivateClient,
  onViewRoadmap,
  contentExpiration,
  editingClientId,
  editingName,
  editingTiktokUsername,
  editingInstagramUsername,
  onEdit,
  editingUploadLink,
  setEditingUploadLink,
  updateFootageUpload,
  totalFollowersGained,
  onOpenStatsModal,
  onDelete,
  setSelectedClientId,
  setShowAssignEditorModal,
  editorAssignments,
}: SortableClientCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: client.id });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Query to get content topic count from both content_calendar and content_strategy_calendar
  const { data: contentTopicCount } = useQuery({
    queryKey: ['content-topic-count', client.id],
    queryFn: async () => {
      if (!client.id) return 0;
      
      try {
        // Get count from content_calendar
        const { data: calendarData, error: calendarError } = await supabase
          .from('content_calendar')
          .select('id')
          .eq('user_id', client.id)
          .not('topic', 'is', null)
          .not('topic', 'eq', '');
        
        if (calendarError) {
          console.error('Error fetching calendar content:', calendarError);
          return 0;
        }
        
        // Get count from content_strategy_calendar
        const { data: strategyData, error: strategyError } = await supabase
          .from('content_strategy_calendar')
          .select('id')
          .eq('user_id', client.id)
          .not('core_topic_angle', 'is', null)
          .not('core_topic_angle', 'eq', '');
        
        if (strategyError) {
          console.error('Error fetching strategy content:', strategyError);
          return 0;
        }
        
        // Combine counts from both tables
        const calendarCount = calendarData?.length || 0;
        const strategyCount = strategyData?.length || 0;
        
        return calendarCount + strategyCount;
      } catch (error) {
        console.error('Network error fetching content counts:', error);
        return 0;
      }
    },
    enabled: Boolean(client.id),
    retry: 1,
    retryDelay: 1000,
    staleTime: 30000
  });
  
  // Calculate completion percentage
  const topicsFilled = contentTopicCount || 0;
  const completionPercentage = Math.min(Math.round((topicsFilled / 90) * 100), 100);

  // Step 1: Onboarding Questions Status
  const { data: onboardingStatus, isLoading: isLoadingOnboarding, isError: isErrorOnboarding } = useQuery({
    queryKey: ['onboarding-status', client.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('onboarding_responses')
        .select('is_submitted')
        .eq('user_id', client.id)
        .maybeSingle();
      
      if (error) throw error;
      return data?.is_submitted || false;
    },
    enabled: Boolean(client.id),
    retry: 1,
    staleTime: 30000
  });

  // Step 2: Content Audit Status
  const { data: auditStatus, isLoading: isLoadingAudit, isError: isErrorAudit } = useQuery({
    queryKey: ['audit-status', client.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_analysis')
        .select('status')
        .eq('user_id', client.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data?.status || null;
    },
    enabled: Boolean(client.id),
    retry: 1,
    staleTime: 30000,
    refetchInterval: (data) => data?.status === 'in_progress' ? 5000 : false
  });

  // Step 3: Competitor Analysis Status
  const { data: competitorStatus, isLoading: isLoadingCompetitor, isError: isErrorCompetitor } = useQuery({
    queryKey: ['competitor-status', client.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('competitor_analysis_status')
        .select('status')
        .eq('user_id', client.id)
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data?.status || null;
    },
    enabled: Boolean(client.id),
    retry: 1,
    staleTime: 30000,
    refetchInterval: (data) => data?.status === 'in_progress' ? 5000 : false
  });

  // Step 4: Content Strategy Status
  const { data: strategyStatus, isLoading: isLoadingStrategy, isError: isErrorStrategy } = useQuery({
    queryKey: ['strategy-status', client.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('content_strategy')
        .select('generation_status')
        .eq('user_id', client.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data?.generation_status || null;
    },
    enabled: Boolean(client.id),
    retry: 1,
    staleTime: 30000,
    refetchInterval: (data) => data?.generation_status === 'in_progress' ? 5000 : false
  });

  // Step 5: Calendar Generation Status
  const { data: calendarStatus, isLoading: isLoadingCalendar, isError: isErrorCalendar } = useQuery({
    queryKey: ['calendar-status', client.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('calendar_generation_status')
        .select('status')
        .eq('user_id', client.id)
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data?.status || null;
    },
    enabled: Boolean(client.id),
    retry: 1,
    staleTime: 30000,
    refetchInterval: (data) => data?.status === 'in_progress' ? 5000 : false
  });

  const isAdmin = profile?.role === 'admin';
  const isEditor = profile?.role === 'editor';

  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) {
      return (Math.sign(num) * (Math.abs(num) / 1000000)).toFixed(1) + 'M';
    }
    if (Math.abs(num) >= 1000) {
      return (Math.sign(num) * (Math.abs(num) / 1000)).toFixed(1) + 'k';
    }
    return num.toLocaleString();
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 border border-gray-100/50 p-4 sm:p-6 relative overflow-visible">
        <div className={`absolute inset-0 bg-gradient-to-br ${
          client.is_completed 
            ? 'from-green-50/50 via-transparent to-transparent' 
            : 'from-gray-50/50 via-transparent to-transparent'
          } opacity-0 transition-opacity duration-300 pointer-events-none`}></div>
        
        {client.is_completed && (
          <div className="absolute top-3 right-3 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium flex items-center">
            <CheckSquare className="h-3 w-3 mr-1" />
            Completed
          </div>
        )}
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div {...attributes} {...listeners} className="cursor-grab hover:bg-gray-50 p-2 rounded-lg transition-colors">
              <GripVertical className="h-5 w-5 text-gray-400" />
            </div>
            <ClientAvatar client={client} />
            <ClientInfo 
              client={client}
              contentExpiration={contentExpiration}
              editingClientId={editingClientId}
              editingName={editingName}
              editingTiktokUsername={editingTiktokUsername}
              editingInstagramUsername={editingInstagramUsername}
              onEdit={onEdit}
              editorAssignments={editorAssignments}
              profile={profile}
              totalFollowersGained={totalFollowersGained}
              topicsFilled={topicsFilled}
              completionPercentage={completionPercentage}
            />
          </div>
          {profile?.role === 'admin' && (
            <button
              onClick={() => onDelete(client)}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Step Progress Section */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <h4 className="text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider">Progress Overview</h4>
          <div className="grid grid-cols-1 gap-2">
            <StepStatusIndicator
              label="1. Onboarding Questions"
              status={onboardingStatus}
              icon={ClipboardList}
              isLoading={isLoadingOnboarding}
              isError={isErrorOnboarding}
              onClick={() => navigate(`/dashboard/onboarding?client=${client.id}`)}
            />
            <StepStatusIndicator
              label="2. Content Audit"
              status={auditStatus}
              icon={BarChart3}
              isLoading={isLoadingAudit}
              isError={isErrorAudit}
              onClick={() => navigate(`/dashboard/content-audit?client=${client.id}`)}
            />
            <StepStatusIndicator
              label="3. Competitor Analysis"
              status={competitorStatus}
              icon={Users}
              isLoading={isLoadingCompetitor}
              isError={isErrorCompetitor}
              onClick={() => navigate(`/dashboard/competitor-analysis?client=${client.id}`)}
            />
            <StepStatusIndicator
              label="4. Content Strategy"
              status={strategyStatus}
              icon={Layers}
              isLoading={isLoadingStrategy}
              isError={isErrorStrategy}
              onClick={() => navigate(`/dashboard/content-strategy?client=${client.id}`)}
            />
            <StepStatusIndicator
              label="5. Content Calendar"
              status={calendarStatus}
              icon={Calendar}
              isLoading={isLoadingCalendar}
              isError={isErrorCalendar}
              onClick={() => navigate(`/dashboard/calendar-v2?client=${client.id}`)}
            />
          </div>
        </div>

        <div className="flex flex-col space-y-3">
          <ClientActions 
            client={client}
            profile={profile}
            navigate={navigate}
            editingUploadLink={editingUploadLink}
            setEditingUploadLink={setEditingUploadLink}
            updateFootageUpload={updateFootageUpload}
            onOpenStatsModal={onOpenStatsModal}
            setSelectedClientId={setSelectedClientId}
            setShowAssignEditorModal={setShowAssignEditorModal}
            onSendOnboardingData={onSendOnboardingData}
          />
          
          {/* Mark as Completed / Reactivate Button */}
          {profile?.role === 'admin' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (client.is_completed) {
                  if (window.confirm(`Are you sure you want to reactivate ${client.full_name || 'this client'}?`)) {
                    onReactivateClient(client);
                  }
                } else {
                  if (window.confirm(`Are you sure you want to mark ${client.full_name || 'this client'} as completed?`)) {
                    onMarkCompleted(client);
                  }
                }
              }}
              className={`flex items-center px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 hover:shadow-sm ml-auto mb-2 ${
                client.is_completed 
                  ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {client.is_completed ? (
                <>
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Reactivate Client
                </>
              ) : (
                <>
                  <CheckSquare className="h-3 w-3 mr-1" />
                  Mark as Completed
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ClientAvatar({ client }: { client: Client }) {
  // Generate a consistent color based on the client's ID
  const getClientColor = (id: string) => {
    // Use the first 6 characters of the ID as a hex color
    const colorHash = id.substring(0, 6);
    
    // Define a set of pastel colors to choose from
    const colors = [
      'bg-blue-100', 'bg-green-100', 'bg-yellow-100', 'bg-purple-100', 
      'bg-pink-100', 'bg-indigo-100', 'bg-red-100', 'bg-orange-100',
      'bg-teal-100', 'bg-cyan-100', 'bg-lime-100', 'bg-emerald-100',
      'bg-sky-100', 'bg-violet-100', 'bg-fuchsia-100', 'bg-rose-100'
    ];
    
    // Use the sum of character codes to select a color
    const sum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colorIndex = sum % colors.length;
    
    return colors[colorIndex];
  };

  // Get color based on client ID
  const avatarColor = getClientColor(client.id);

  return (
    <div className={`
      h-12 w-12 rounded-xl flex items-center justify-center
      ${avatarColor}
      group-hover:scale-110 transition-all duration-200
    `}>
      <span className="text-content-navy font-medium text-lg">
        {client.full_name?.[0] || client.email[0].toUpperCase()}
      </span>
    </div>
  );
}

function ClientInfo({ 
  client, 
  contentExpiration,
  editingClientId, 
  editingName,
  editingTiktokUsername,
  editingInstagramUsername,
  onEdit,
  editorAssignments,
  profile,
  totalFollowersGained,
  topicsFilled,
  completionPercentage
}: { 
  client: Client;
  contentExpiration?: {
    last_content_date: string;
    remaining_days: number;
  };
  editingClientId: string | null;
  editingName: string;
  editingTiktokUsername: string;
  editingInstagramUsername: string;
  onEdit: (id: string, name: string, tiktok_username?: string, instagram_username?: string) => void;
  editorAssignments?: any[];
  profile: any;
  totalFollowersGained: number;
  topicsFilled: number;
  completionPercentage: number;
}) {
  return (
    <div className="flex-1 min-w-0">
      <div className="mb-3">
        <ClientMetrics 
          client={client} 
          totalFollowersGained={totalFollowersGained}
          contentExpiration={contentExpiration}
          profile={profile}
          editorAssignments={editorAssignments}
          topicsFilled={topicsFilled}
          completionPercentage={completionPercentage}
        />
      </div>

      {editingClientId === client.id ? (
        <EditableClientName 
          client={client}
          editingName={editingName}
          editingTiktokUsername={editingTiktokUsername}
          editingInstagramUsername={editingInstagramUsername}
          onEdit={onEdit}
        />
      ) : (
        <DisplayClientName 
          client={client}
          onEdit={onEdit}
          editorAssignments={editorAssignments}
          profile={profile}
        />
      )}
    </div>
  );
}

function EditableClientName({ 
  client, 
  editingName,
  editingTiktokUsername,
  editingInstagramUsername,
  onEdit 
}: { 
  client: Client;
  editingName: string;
  editingTiktokUsername: string;
  editingInstagramUsername: string;
  onEdit: (id: string, name: string, tiktok_username?: string, instagram_username?: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <input
          type="text"
          value={editingName}
          onChange={(e) => onEdit(client.id, e.target.value, editingTiktokUsername, editingInstagramUsername)}
          className="text-sm font-medium border-b border-content-navy/20 focus:border-content-navy bg-transparent px-1 py-0.5 focus:outline-none"
          placeholder="Enter client name"
        />
        <button
          onClick={() => onEdit(client.id, editingName, editingTiktokUsername, editingInstagramUsername)}
          className="text-content-navy hover:text-content-navy/80"
        >
          <Pencil className="h-3 w-3" />
        </button>
      </div>
      
      <div className="flex items-center space-x-2">
        <TrendingUp className="h-3.5 w-3.5 text-[#ff0050]" />
        <input
          type="text"
          value={editingTiktokUsername}
          onChange={(e) => onEdit(client.id, editingName, e.target.value, editingInstagramUsername)}
          className="text-xs border-b border-[#ff0050]/20 focus:border-[#ff0050] bg-transparent px-1 py-0.5 focus:outline-none"
          placeholder="TikTok username"
        />
      </div>
      
      <div className="flex items-center space-x-2">
        <Instagram className="h-3.5 w-3.5 text-[#E1306C]" />
        <input
          type="text"
          value={editingInstagramUsername}
          onChange={(e) => onEdit(client.id, editingName, editingTiktokUsername, e.target.value)}
          className="text-xs border-b border-[#E1306C]/20 focus:border-[#E1306C] bg-transparent px-1 py-0.5 focus:outline-none"
          placeholder="Instagram username"
        />
      </div>
    </div>
  );
}

function DisplayClientName({ 
  client, 
  onEdit,
  editorAssignments,
  profile
}: { 
  client: Client;
  onEdit: (id: string, name: string, tiktok_username?: string, instagram_username?: string) => void;
  editorAssignments?: any[];
  profile: any;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center space-x-2">
        <h3 className="text-sm font-medium text-gray-900 truncate flex items-center space-x-2">
          {client.full_name || 'Unnamed Client'}
        </h3>
        <button
          onClick={() => onEdit(client.id, client.full_name || '', client.tiktok_username || '', client.instagram_username || '')}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-content-navy"
        >
          <Pencil className="h-3 w-3" />
        </button>
      </div>
      
      <div className="flex flex-wrap items-center gap-2 mt-1">
        {client.tiktok_username && (
          <a 
            href={`https://tiktok.com/@${client.tiktok_username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#ff0050] hover:underline flex items-center"
          >
            <TrendingUp className="h-3 w-3 mr-1" />
            @{client.tiktok_username}
          </a>
        )}
        
        {client.instagram_username && (
          <a 
            href={`https://instagram.com/${client.instagram_username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#E1306C] hover:underline flex items-center"
          >
            <Instagram className="h-3 w-3 mr-1" />
            @{client.instagram_username}
          </a>
        )}
      </div>
      
      <p className="text-xs text-gray-500">{client.email}</p>
      {client.plan_name && (
        <div className="mt-1">
          <span className={`
            inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
            ${client.plan_name === 'No Active Plan' ? 'bg-red-100 text-red-800' :
              client.plan_name === 'Starter Plan' ? 'bg-blue-100 text-blue-800' :
              client.plan_name === 'Pro Plan' ? 'bg-purple-100 text-purple-800' :
              'bg-gray-100 text-gray-800'}
          `}>
            {client.plan_name}
          </span>
        </div>
      )}
    </div>
  );
}

function ClientActions({
  client,
  profile,
  navigate,
  editingUploadLink,
  setEditingUploadLink,
  updateFootageUpload,
  onOpenStatsModal,
  setSelectedClientId,
  setShowAssignEditorModal,
  onSendOnboardingData,
}: {
  client: Client;
  profile: any;
  navigate: (path: string) => void;
  editingUploadLink: string | null;
  setEditingUploadLink: (id: string | null) => void;
  updateFootageUpload: { mutate: (params: { clientId: string; link: string | null; enabled?: boolean }) => void };
  onOpenStatsModal: (client: { id: string; name: string }) => void;
  setSelectedClientId: (id: string | null) => void;
  setShowAssignEditorModal: (show: boolean) => void;
  onSendOnboardingData: (clientId: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/dashboard/calendar?client=${client.id}`);
        }}
        className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-br from-content-navy via-content-navy/95 to-content-navy/90 text-white rounded-lg transition-all duration-200 text-sm font-medium hover:shadow-lg group/btn relative z-10"
      >
        <Calendar className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
        View Content Calendar
      </button>

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/dashboard/calendar-v2?client=${client.id}`);
        }}
        className="w-full flex items-center justify-center px-4 py-3 bg-content-purple text-white rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-purple/90 hover:shadow-md group/btn relative z-10"
      >
        <Calendar className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
        View Calendar V2
      </button>

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/dashboard/roadmap?client=${client.id}`);
        }}
        className="w-full flex items-center justify-center px-4 py-3 bg-content-blue text-white rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-blue/90 hover:shadow-md group/btn relative z-10"
      >
        <Map className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
        View Roadmap
      </button>

      {profile?.role === 'admin' && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/dashboard/content-strategy?client=${client.id}`);
          }}
          className="w-full flex items-center justify-center px-4 py-3 bg-content-orange text-white rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-orange/90 hover:shadow-md group/btn relative z-10"
        >
          <Layers className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
          View Content Strategy
        </button>
      )}

      {profile?.role === 'admin' && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/dashboard/build-strategy?client=${client.id}`);
          }}
          className="w-full flex items-center justify-center px-4 py-3 bg-content-blue text-white rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-blue/90 hover:shadow-md group/btn relative z-10"
        >
          <Rocket className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
          Manage Strategy
        </button>
      )}

      {profile?.role === 'admin' && 
        <FootageUploadSection 
          client={client}
          editingUploadLink={editingUploadLink}
          setEditingUploadLink={setEditingUploadLink}
          updateFootageUpload={updateFootageUpload}
        />
      }

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/dashboard/ideas?client=${client.id}`);
        }}
        className="w-full flex items-center justify-center px-4 py-3 bg-white border border-content-navy/10 text-content-navy rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-navy/5 hover:border-content-navy/30 hover:shadow-md group/btn relative z-10"
      >
        <Lightbulb className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
        View Content Ideas
      </button>

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/dashboard/onboarding?client=${client.id}`);
        }}
        className="w-full flex items-center justify-center px-4 py-2.5 bg-white border border-content-navy/20 text-content-navy rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-navy/5 hover:border-content-navy/30 relative z-10"
      >
        <ClipboardList className="h-4 w-4 mr-2" />
        View Onboarding
      </button>

      {profile?.role === 'admin' && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenStatsModal({ 
              id: client.id, 
              name: client.full_name || client.email 
              });
            }}
            className="w-full flex items-center justify-center px-4 py-2.5 bg-white border border-content-navy/20 text-content-navy rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-navy/5 hover:border-content-navy/30 relative z-10"
          >
            <Settings className="h-4 w-4 mr-2" />
            Social Media Stats
          </button>

          {client.footage_upload_enabled && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedClientId(client.id);
                setShowAssignEditorModal(true);
              }}
              className="w-full flex items-center justify-center px-4 py-2.5 bg-white border border-content-navy/20 text-content-navy rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-navy/5 hover:border-content-navy/30 relative z-10"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Assign Editor
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSendOnboardingData(client.id);
            }}
            className="w-full flex items-center justify-center px-4 py-2.5 bg-white border border-content-navy/20 text-content-navy rounded-lg transition-all duration-200 text-sm font-medium hover:bg-content-navy/5 hover:border-content-navy/30 relative z-10"
          >
            <Send className="h-4 w-4 mr-2" />
            Send Onboarding Data
          </button>
        </>
      )}
    </div>
  );
}

function FootageUploadSection({
  client,
  editingUploadLink,
  setEditingUploadLink,
  updateFootageUpload
}: {
  client: Client;
  editingUploadLink: string | null;
  setEditingUploadLink: (id: string | null) => void;
  updateFootageUpload: { mutate: (params: { clientId: string; link: string | null; enabled?: boolean }) => void };
}) {
  return (
    <div className="p-4 bg-gray-50 rounded-lg space-y-3 col-span-1 sm:col-span-2">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-content-navy">Footage Upload</h4>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={client.footage_upload_enabled || false}
            onChange={(e) => {
              updateFootageUpload.mutate({
                clientId: client.id,
                link: client.footage_upload_link,
                enabled: e.target.checked
              });
            }}
          />
          <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-content-navy/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-content-navy"></div>
        </label>
      </div>
      {editingUploadLink === client.id ? (
        <div className="space-y-2">
          <input
            type="url"
            value={client.footage_upload_link || ''}
            onChange={(e) => {
              updateFootageUpload.mutate({
                clientId: client.id,
                link: e.target.value,
                enabled: client.footage_upload_enabled
              });
            }}
            placeholder="Enter footage upload link"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent bg-white shadow-sm"
          />
          <button
            onClick={() => setEditingUploadLink(null)}
            className="text-xs text-content-navy hover:text-content-navy/80"
          >
            Done
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div className="truncate flex-1">
            {client.footage_upload_link ? (
              <a
                href={client.footage_upload_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-content-navy hover:text-content-navy/80 truncate"
              >
                {client.footage_upload_link}
              </a>
            ) : (
              <span className="text-sm text-gray-500">No upload link set</span>
            )}
          </div>
          <button
            onClick={() => setEditingUploadLink(client.id)}
            className="ml-2 text-xs text-content-navy hover:text-content-navy/80"
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
}

export default SortableClientCard;