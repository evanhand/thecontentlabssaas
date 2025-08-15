import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GripVertical, Calendar, TrendingUp, Instagram, Lightbulb, BarChart3 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { arrayMove } from '@dnd-kit/sortable';
import { ClientList } from '../components/client/ClientList';
import { ClientHeader } from '../components/client/ClientHeader';
import { ClientModals } from '../components/client/ClientModals';
import { Client } from '../types/client';
import { useClientActions } from '../hooks/useClientActions';
import { useClientData } from '../hooks/useClientData';
import { getProductByPriceId } from '../stripe-config';

// Function to reset health scores
const resetHealthScores = async () => {
  try {
    const { error } = await supabase.rpc('update_all_client_health_scores');
    
    if (error) {
      throw error;
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error resetting health scores:', error);
    return { success: false, error };
  }
};

function Clients() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showTeamMemberModal, setShowTeamMemberModal] = React.useState(false);
  const [showAssignEditorModal, setShowAssignEditorModal] = React.useState(false);
  const [selectedClientForTeamMember, setSelectedClientForTeamMember] = React.useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [editingClientId, setEditingClientId] = React.useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = React.useState<string | null>(null);
  const [editingName, setEditingName] = React.useState('');
  const [editingTiktokUsername, setEditingTiktokUsername] = React.useState('');
  const [editingInstagramUsername, setEditingInstagramUsername] = React.useState('');
  const [editingUploadLink, setEditingUploadLink] = React.useState<string | null>(null);
  const [showStatsModal, setShowStatsModal] = React.useState(false);
  const [selectedStatsClient, setSelectedStatsClient] = React.useState<{ id: string; name: string } | null>(null);
  const [showCompletedClients, setShowCompletedClients] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [assignmentError, setAssignmentError] = React.useState<string | null>(null);
  const [showCompletionModal, setShowCompletionModal] = React.useState(false);
  const [clientToComplete, setClientToComplete] = React.useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const isEditor = profile?.role === 'editor';

  // Improved onboarding data sending function with direct API call
  const sendOnboardingData = useMutation({
    mutationFn: async (clientId: string) => {
      try {
        // First fetch the onboarding data
        const { data: onboardingData, error: fetchError } = await supabase
          .from('onboarding_responses')
          .select('responses')
          .eq('user_id', clientId)
          .single();
        
        if (fetchError) throw fetchError;
        if (!onboardingData?.responses) throw new Error('No onboarding data found');
        
        // Then get client info
        const { data: clientData, error: clientError } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', clientId)
          .single();
        
        if (clientError) throw clientError;
        
        // Prepare the data for the webhook
        const webhookData = {
          clientId,
          clientName: clientData.full_name || clientData.email,
          onboardingResponses: onboardingData.responses
        };
        
        console.log('Preparing to send data to webhook:', webhookData);
        
        // Make a direct API call to the webhook URL
        const response = await fetch('https://evhand.app.n8n.cloud/webhook/cb41b6ea-f297-46a9-9f53-0c355cad5d36', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'ContentLabs/1.0',
            'Accept': 'application/json'
          },
          body: JSON.stringify(webhookData),
          // Add timeout to prevent hanging requests
          signal: AbortSignal.timeout(30000)
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Webhook request failed with status ${response.status}: ${errorText}`);
        }
        
        let responseData;
        try {
          responseData = await response.json();
          console.log('Webhook response:', responseData);
        } catch (e) {
          console.log('Webhook response was not JSON:', await response.text());
        }
        
        return { success: true };
      } catch (error) {
        console.error('Error sending onboarding data:', error instanceof Error ? error.message : error);
        throw error;
      }
    },
    onSuccess: () => {
      console.log('Onboarding data sent successfully');
      alert('Onboarding data sent successfully!');
    },
    onError: (error) => {
      console.error('Failed to send onboarding data:', error instanceof Error ? error.message : 'Unknown error');
      alert(`Failed to send onboarding data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });

  // Function to handle sending onboarding data
  const handleSendOnboardingData = (clientId: string) => {
    if (window.confirm('Are you sure you want to send this client\'s onboarding data?')) {
      sendOnboardingData.mutate(clientId);
    }
  };

  const assignEditor = useMutation({
    mutationFn: async ({ editorId, clientId }: { editorId: string; clientId: string }) => {
      setAssignmentError(null);
      
      // Check if assignment already exists
      const { data: existingAssignment } = await supabase
        .from('editor_assignments')
        .select('id')
        .eq('editor_id', editorId)
        .eq('client_id', clientId)
        .single();

      if (existingAssignment) {
        throw new Error('This editor is already assigned to this client');
      }

      const { error } = await supabase
        .from('editor_assignments')
        .insert([{
          editor_id: editorId,
          client_id: clientId,
          created_by: profile?.id
        }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['editor_assignments'] });
      setShowAssignEditorModal(false);
      setSelectedClientId(null);
      setAssignmentError(null);
    },
    onError: (error) => {
      setAssignmentError(error instanceof Error ? error.message : 'Failed to assign editor');
    }
  });

  const { updateClientName, updateFootageUpload } = useClientActions();
  const { allSocialMediaStats, contentExpiration } = useClientData(null, null);

  const deleteClient = useMutation({
    mutationFn: async (clientId: string) => {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', clientId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const markClientCompleted = useMutation({
    mutationFn: async ({ clientId, notes }: { clientId: string; notes?: string }) => {
      const { error } = await supabase.rpc('mark_client_as_completed', {
        p_client_id: clientId,
        p_notes: notes || null
      });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowCompletionModal(false);
      setClientToComplete(null);
    }
  });

  const reactivateClient = useMutation({
    mutationFn: async (clientId: string) => {
      const { error } = await supabase.rpc('reactivate_client', {
        p_client_id: clientId
      });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const updateClientOrder = useMutation({
    mutationFn: async (clients: Client[]) => {
      const updates = clients.map((client, index) => ({
        id: client.id,
        sort_order: index + 1
      }));

      const { error } = await supabase
        .from('profiles')
        .upsert(updates, { onConflict: 'id' });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  // Fetch editor assignments
  const { data: editorAssignments } = useQuery({
    queryKey: ['editor-assignments'],
    queryFn: async () => {      
      const { data } = await supabase
        .from('editor_assignments')
        .select(`
          client_id,
          editor:profiles!editor_assignments_editor_id_fkey(
            full_name,
            email
          )
        `)
        .not('editor_id', 'is', null)
        .not('client_id', 'is', null);
      return data;
    },
    enabled: Boolean(profile?.role === 'admin' && profile?.id),
    retry: false
  });

  // Fetch clients
  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {      
      let query;
      
      if (profile?.role === 'admin') {
        // Admin sees all clients
        query = await supabase
          .from('profiles')
          .select(`
            id,
            email,
            full_name,
            footage_upload_link,
            footage_upload_enabled,
            sort_order,
            is_completed,
            completion_date,
            completion_notes,
            tiktok_username,
            instagram_username,
            client_health_scores (
              health_score,
              health_status
            )
          `)
          .eq('role', 'client')
          .order('sort_order', { ascending: true });
      } else {
        // Editors only see assigned clients
        query = await supabase
          .from('editor_assignments')
          .select(`
            client:profiles!editor_assignments_client_id_fkey (
              id,
              email,
              full_name,
              footage_upload_link,
              footage_upload_enabled,
              sort_order,
              is_completed,
              completion_date,
              completion_notes,
              tiktok_username,
              instagram_username,
              client_health_scores (
                health_score,
                health_status
              )
            )
          `)
          .eq('editor_id', profile?.id || '00000000-0000-0000-0000-000000000000');
      }

      if (query.error) throw query.error;
      
      // For editors, transform the data to match the expected format
      const clients = profile?.role === 'admin' ? 
        query.data : 
        query.data?.map(assignment => assignment.client);

      // For admin users, fetch subscription data for each client
      if (profile?.role === 'admin' && clients?.length) {
        // Get subscription data for all clients
        const clientIds = clients.map(c => c.id);
        
        // Fetch customer IDs for all clients
        const { data: customerData, error: customerError } = await supabase
          .from('stripe_customers')
          .select('user_id, customer_id')
          .in('user_id', clientIds)
          .is('deleted_at', null);
        
        if (!customerError && customerData) {
          // Fetch subscription data for all customers
          const customerIds = customerData.map(c => c.customer_id);
          
          const { data: subscriptionData, error: subscriptionError } = await supabase
            .from('stripe_user_subscriptions')
            .select('customer_id, price_id, subscription_status')
            .in('customer_id', customerIds);
          
          if (!subscriptionError && subscriptionData) {
            // Create a map of user_id to subscription data
            const subscriptionMap = new Map();
            
            customerData.forEach(customer => {
              const subscription = subscriptionData.find(sub => sub.customer_id === customer.customer_id);
              if (subscription) {
                subscriptionMap.set(customer.user_id, subscription);
              }
            });
            
            // Add plan names to clients
            clients.forEach(client => {
              const subscription = subscriptionMap.get(client.id);
              if (subscription && subscription.subscription_status === 'active') {
                const product = getProductByPriceId(subscription.price_id);
                client.plan_name = product?.name || 'Unknown Plan';
              } else {
                client.plan_name = 'No Active Plan';
              }
            });
          }
        }
      }

      // Get sorted clients
      if (clients?.length) {
        const { data: sortedClients } = await supabase
          .rpc('sort_clients_by_content', {
            client_ids: clients.map(c => c.id)
          });

        // Reorder clients based on sorting function results
        return sortedClients?.map(sc => 
          clients.find(c => c.id === sc.client_id)
        ).filter(Boolean) as Client[];
      }

      return clients as Client[];
    },
    enabled: Boolean(profile?.id)
  });

  // Filter clients based on completion status
  const filteredClients = React.useMemo(() => {
    const completionFiltered = clients?.filter(client => 
      showCompletedClients ? client.is_completed : !client.is_completed
    ) || [];
    
    // Apply search filter
    if (!searchTerm.trim()) {
      return completionFiltered;
    }
    
    return completionFiltered.filter(client => {
      const searchLower = searchTerm.toLowerCase();
      return (
        client.full_name?.toLowerCase().includes(searchLower) ||
        client.email.toLowerCase().includes(searchLower)
      );
    });
  }, [clients, showCompletedClients, searchTerm]);

  const handleOpenStatsModal = (client: { id: string; name: string }) => {
    setSelectedStatsClient(client);
    setShowStatsModal(true);
  };

  const handleDeleteClient = (client: Client) => {
    if (window.confirm(`Are you sure you want to delete ${client.full_name || 'this client'}? This action cannot be undone.`)) {
      deleteClient.mutate(client.id);
    }
  };

  const handleMarkCompleted = (client: Client) => {
    setClientToComplete(client);
    setShowCompletionModal(true);
  };

  const handleConfirmCompletion = (notes: string) => {
    if (clientToComplete) {
      markClientCompleted.mutate({
        clientId: clientToComplete.id,
        notes: notes.trim() || null
      });
    }
  };

  const handleReactivateClient = (client: Client) => {
    reactivateClient.mutate(client.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id || !clients) return;
    
    const oldIndex = clients.findIndex(client => client.id === active.id);
    const newIndex = clients.findIndex(client => client.id === over.id);
    
    const newClients = arrayMove(clients, oldIndex, newIndex);
    updateClientOrder.mutate(newClients);
  };

  // Fetch editors for assignment modal
  const { data: editors } = useQuery({
    queryKey: ['editors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'editor');
      
      if (error) throw error;
      return data;
    },
    enabled: Boolean(profile?.role === 'admin')
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <ClientHeader 
        profile={profile}
        showCompletedClients={showCompletedClients}
        setShowCompletedClients={setShowCompletedClients}
        setShowCreateModal={setShowCreateModal}
        viewMode={viewMode}
        setViewMode={setViewMode}
        isEditor={isEditor}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {/* Client List */}
      {viewMode === 'grid' ? (
        <ClientList
          clients={filteredClients}
          profile={profile}
          navigate={navigate}
          editorAssignments={editorAssignments || []}
          editingClientId={editingClientId}
          editingName={editingName}
          editingTiktokUsername={editingTiktokUsername}
          editingInstagramUsername={editingInstagramUsername}
          onEdit={(id, name, tiktok_username, instagram_username) => {
            if (editingClientId === id && name.trim()) {
              updateClientName.mutate({ 
                clientId: id, 
                name: name.trim(),
                tiktok_username,
                instagram_username
              });
              setEditingClientId(null);
            } else {
              setEditingClientId(id);
              setEditingName(name);
              setEditingTiktokUsername(tiktok_username || '');
              setEditingInstagramUsername(instagram_username || '');
            }
          }}
          editingUploadLink={editingUploadLink}
          setEditingUploadLink={setEditingUploadLink}
          updateFootageUpload={updateFootageUpload}
          socialMediaStats={allSocialMediaStats || {}}
          onOpenStatsModal={handleOpenStatsModal}
          onDelete={handleDeleteClient}
          onMarkCompleted={handleMarkCompleted}
          onReactivateClient={handleReactivateClient}
          setSelectedClientId={setSelectedClientId}
          setShowAssignEditorModal={setShowAssignEditorModal}
          contentExpiration={contentExpiration}
          editorAssignments={editorAssignments || []}
          onDragEnd={handleDragEnd}
          onSendOnboardingData={handleSendOnboardingData}
          onViewIdeas={(id) => navigate(`/dashboard/ideas?client=${id}`)}
          onViewContent={(id) => navigate(`/dashboard/calendar?client=${id}`)}
          onViewOnboarding={(id) => navigate(`/dashboard/onboarding?client=${id}`)}
          onViewRoadmap={(id) => navigate(`/dashboard/roadmap?client=${id}`)}
        />
      ) : (
        <div className="bg-white shadow-sm rounded-lg border border-gray-100 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="w-10 px-3 py-3">
                  {profile?.role === 'admin' && <span></span>}
                </th>
                <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th scope="col" className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Days Remaining
                </th>
                <th scope="col" className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Growth
                </th>
                <th scope="col" className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Social Media
                </th>
                <th scope="col" className="w-32 px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClients?.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                  <td className="w-10 px-3 py-4">
                    {profile?.role === 'admin' && (
                      <div className="cursor-grab hover:bg-gray-100 p-1 rounded">
                        <GripVertical className="h-4 w-4 text-gray-400" />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className={`
                        h-10 w-10 rounded-lg flex items-center justify-center
                        ${client.client_health_scores?.[0]?.health_status === 'excellent' ? 'bg-green-100' :
                          client.client_health_scores?.[0]?.health_status === 'good' ? 'bg-blue-100' :
                          client.client_health_scores?.[0]?.health_status === 'fair' ? 'bg-yellow-100' :
                          client.client_health_scores?.[0]?.health_status === 'needs_attention' ? 'bg-red-100' :
                          'bg-content-navy/10'}
                      `}>
                        <span className="text-content-navy font-medium">
                          {client.full_name?.[0] || client.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {client.full_name || 'Unnamed Client'}
                        </div>
                        <div className="text-sm text-gray-500">{client.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="w-32 px-3 py-4 whitespace-nowrap">
                    {contentExpiration?.[client.id] && (
                      <span className={`
                        inline-flex items-center px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap
                        ${contentExpiration[client.id].remaining_days <= 0 ? 'bg-red-100 text-red-800' :
                          contentExpiration[client.id].remaining_days <= 7 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'}
                      `}>
                        <Calendar className="h-3 w-3 mr-1.5" />
                        {contentExpiration[client.id].remaining_days <= 0 
                          ? 'No content' 
                          : `${contentExpiration[client.id].remaining_days}d remaining`}
                      </span>
                    )}
                  </td>
                  <td className="w-32 px-3 py-4 whitespace-nowrap">
                    {typeof allSocialMediaStats?.[client.id] === 'number' && (
                      <span className={`
                        inline-flex items-center px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap
                        ${allSocialMediaStats[client.id] > 0 ? 'bg-green-100 text-green-800' : 
                          allSocialMediaStats[client.id] < 0 ? 'bg-red-100 text-red-800' : 
                          'bg-gray-100 text-gray-600'}
                      `}>
                        <TrendingUp className="h-3 w-3 mr-1.5" />
                        {allSocialMediaStats[client.id] > 0 ? '+' : ''}
                        {formatNumber(allSocialMediaStats[client.id])}
                      </span>
                    )}
                  </td>
                  <td className="w-32 px-3 py-4 whitespace-nowrap">
                    <div className="flex space-x-2">
                      {client.tiktok_username && (
                        <a 
                          href={`https://tiktok.com/@${client.tiktok_username}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#ff0050] hover:text-[#ff0050]/80"
                          title={`@${client.tiktok_username} on TikTok`}
                        >
                          <TrendingUp className="h-5 w-5" />
                        </a>
                      )}
                      {client.instagram_username && (
                        <a 
                          href={`https://instagram.com/${client.instagram_username}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#E1306C] hover:text-[#E1306C]/80"
                          title={`@${client.instagram_username} on Instagram`}
                        >
                          <Instagram className="h-5 w-5" />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="w-32 px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => navigate(`/dashboard/calendar?client=${client.id}`)}
                        className="text-content-navy hover:text-content-navy/80 p-1 rounded-md hover:bg-content-navy/5"
                      >
                        <Calendar className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => navigate(`/dashboard/ideas?client=${client.id}`)}
                        className="text-content-navy hover:text-content-navy/80 p-1 rounded-md hover:bg-content-navy/5"
                      >
                        <Lightbulb className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleViewAnalytics(client.id)}
                        className="text-content-navy hover:text-content-navy/80 p-1 rounded-md hover:bg-content-navy/5"
                      >
                        <BarChart3 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      <ClientModals
        showCreateModal={showCreateModal}
        setShowCreateModal={setShowCreateModal}
        showStatsModal={showStatsModal}
        setShowStatsModal={setShowStatsModal}
        selectedStatsClient={selectedStatsClient}
        showCompletionModal={showCompletionModal}
        setShowCompletionModal={setShowCompletionModal}
        clientToComplete={clientToComplete}
        handleConfirmCompletion={handleConfirmCompletion}
        showAssignEditorModal={showAssignEditorModal}
        setShowAssignEditorModal={setShowAssignEditorModal}
        selectedClientId={selectedClientId}
        editors={editors}
        assignmentError={assignmentError}
        assignEditor={assignEditor}
        showTeamMemberModal={showTeamMemberModal}
        setShowTeamMemberModal={setShowTeamMemberModal}
        selectedClientForTeamMember={selectedClientForTeamMember}
      />
    </div>
  );
}

// Helper function to format numbers with K/M suffix
const formatNumber = (num: number) => {
  if (Math.abs(num) >= 1000000) {
    return (Math.sign(num) * (Math.abs(num) / 1000000)).toFixed(1) + 'M';
  }
  if (Math.abs(num) >= 1000) {
    return (Math.sign(num) * (Math.abs(num) / 1000)).toFixed(1) + 'k';
  }
  return num.toLocaleString();
};

export default Clients;