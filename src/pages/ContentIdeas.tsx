import React from 'react';
import { useSearchParams, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { Lightbulb, Plus, Calendar, Check, Clock, X, Edit2, Save, Download, Trash2, AlertTriangle, FlaskRound as Flask, MessageSquare } from 'lucide-react';
import { UpgradeToProButton } from '../components/UpgradeToProButton';

function ContentIdeas() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client');
  const { isStarterPlan } = useOutletContext<{ isStarterPlan: boolean }>();
  const [showIdeaModal, setShowIdeaModal] = React.useState(false);
  const [showViewModal, setShowViewModal] = React.useState(false);
  const [selectedIdea, setSelectedIdea] = React.useState<any>(null);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editedIdea, setEditedIdea] = React.useState({ title: '', description: '', status: '' });
  const [newIdea, setNewIdea] = React.useState({ title: '', description: '' });
  const [deleteConfirmation, setDeleteConfirmation] = React.useState<string | null>(null);

  const { data: contentIdeas } = useQuery({
    queryKey: ['contentIdeas', profile?.id, clientId],
    queryFn: async () => {
      if (!profile?.id && !clientId) return [];

      const { data, error } = await supabase
        .from('content_ideas')
        .select('*')
        .eq('user_id', clientId || profile?.id)
        .order('created_at', { ascending: false });

      if (error) return [];
      return data;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  const addContentIdea = useMutation({
    mutationFn: async (idea: { title: string; description: string }) => {
      if (!profile?.id) return;

      const { error } = await supabase
        .from('content_ideas')
        .insert([{
          user_id: clientId || profile.id,
          title: idea.title,
          description: idea.description,
          status: 'draft',
          full_name: profile.full_name
        }]);

      if (!error) {
        setShowIdeaModal(false);
        setNewIdea({ title: '', description: '' });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contentIdeas'] });
    }
  });

  const updateContentIdea = useMutation({
    mutationFn: async (params: { id: string, updates: any }) => {
      const { error } = await supabase
        .from('content_ideas')
        .update(params.updates)
        .eq('id', params.id);

      if (!error) {
        setIsEditing(false);
        setShowViewModal(false);
        setSelectedIdea(null);
        setEditedIdea({ title: '', description: '', status: '' });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contentIdeas'] });
    }
  });

  const deleteContentIdea = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('content_ideas')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contentIdeas'] });
      setShowViewModal(false);
      setSelectedIdea(null);
      setDeleteConfirmation(null);
    }
  });

  const handleViewIdea = (idea: any) => {
    setSelectedIdea(idea);
    setEditedIdea({
      title: idea.title,
      description: idea.description,
      status: idea.status
    });
    setShowViewModal(true);
  };

  const handleDeleteIdea = (id: string) => {
    setDeleteConfirmation(id);
  };

  const confirmDelete = () => {
    if (deleteConfirmation) {
      deleteContentIdea.mutate(deleteConfirmation);
    }
  };

  const downloadCsv = () => {
    if (!contentIdeas || contentIdeas.length === 0) return;
    
    // Define CSV headers
    const headers = ['Title', 'Description', 'Status', 'Created At', 'Created By'];
    
    // Convert data to CSV format
    const csvRows = [
      headers.join(','), // Header row
      ...contentIdeas.map(idea => [
        // Escape quotes and commas in text fields
        `"${idea.title.replace(/"/g, '""')}"`,
        `"${idea.description ? idea.description.replace(/"/g, '""') : ''}"`,
        `"${idea.status}"`,
        `"${format(new Date(idea.created_at), 'yyyy-MM-dd HH:mm:ss')}"`,
        `"${idea.full_name || ''}"`,
      ].join(','))
    ];
    
    // Create CSV content
    const csvContent = csvRows.join('\n');
    
    // Create a blob and download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `content-ideas-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] space-y-6 w-full p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-navy/10 rounded-lg">
            <Lightbulb className="h-6 w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Content Ideas</h1>
            <p className="text-sm text-gray-600">Capture and organize your creative thoughts</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {profile?.role === 'admin' && (
            <button
              onClick={downloadCsv}
              className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <Download className="h-5 w-5 mr-2" />
              Export CSV
            </button>
          )}
          <button
            onClick={() => setShowIdeaModal(true)}
            className="inline-flex items-center px-4 py-2 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Idea
          </button>
          <button
            onClick={() => navigate('/dashboard/chatbot?query=Generate+content+ideas+for+my+niche')}
            className="inline-flex items-center px-4 py-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <Flask className="h-5 w-5 mr-2" />
            Generate Ideas with Chemist AI
          </button>
          {isStarterPlan && !clientId && (
            <UpgradeToProButton 
              variant="compact" 
              message="Upgrade for unlimited ideas"
            />
          )}
        </div>
      </div>

      {/* Upgrade banner for Starter Plan users approaching limit */}
      {isStarterPlan && !clientId && contentIdeas && contentIdeas.length >= 40 && (
        <UpgradeToProButton 
          variant="banner" 
          message="Approaching Ideas Limit" 
          feature="unlimited content ideas"
        />
      )}

      {/* Ideas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {contentIdeas?.map((idea) => (
          <div
            key={idea.id}
            className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-content-navy/10 overflow-hidden group hover:border-content-navy/20"
          >
            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-content-navy/10 flex items-center justify-center">
                    <Lightbulb className="h-5 w-5 text-content-navy" />
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-gray-400">
                  <Calendar className="h-4 w-4" />
                  <span className="text-xs">
                    {format(new Date(idea.created_at), 'MMM d, yyyy')}
                  </span>
                </div>
              </div>

              <div onClick={() => handleViewIdea(idea)} className="cursor-pointer">
                <h3 className="text-lg font-medium text-gray-900 group-hover:text-content-navy transition-colors">
                  {idea.title}
                </h3>
                {idea.description && (
                  <p className="mt-2 text-sm text-gray-600 line-clamp-3">
                    {idea.description}
                  </p>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-content-navy/60">
                      Added {format(new Date(idea.created_at), 'h:mm a')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/dashboard/chatbot?query=Refine+this+content+idea:+${encodeURIComponent(idea.title)}`);
                      }}
                      className="p-1.5 text-content-purple hover:text-content-purple/80 hover:bg-content-purple/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Refine with Chemist AI"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </button>
                    {idea.full_name && (
                      <span className="text-xs text-gray-500">
                        by {idea.full_name}
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteIdea(idea.id);
                      }}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete idea"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {(!contentIdeas || contentIdeas.length === 0) && (
          <div className="text-center py-8 col-span-full">
            <Lightbulb className="h-8 w-8 text-content-navy/30 mx-auto" />
            <p className="mt-2 text-sm text-gray-500">No content ideas yet</p>
          </div>
        )}
      </div>

      {/* New Idea Modal */}
      {showIdeaModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-500/50 backdrop-blur-sm">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-xl p-6 animate-fade-in border border-content-navy/10">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-medium text-gray-900">Add New Content Idea</h3>
                <button
                  onClick={() => {
                    setShowIdeaModal(false);
                    setNewIdea({ title: '', description: '' });
                  }}
                  className="text-content-navy/40 hover:text-content-navy/60 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <input
                type="text"
                value={newIdea.title}
                onChange={(e) => setNewIdea({ ...newIdea, title: e.target.value })}
                placeholder="Enter idea title..."
                className="w-full px-4 py-2.5 text-sm border border-content-navy/20 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent mb-4 hover:border-content-navy/30 transition-colors"
              />
              <textarea
                rows={4}
                value={newIdea.description}
                onChange={(e) => setNewIdea({ ...newIdea, description: e.target.value })}
                placeholder="Describe your idea..."
                className="w-full px-4 py-2.5 text-sm border border-content-navy/20 rounded-lg focus:ring-2 focus:ring-content-navy focus:border-transparent resize-none mb-4 hover:border-content-navy/30 transition-colors"
              />
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowIdeaModal(false);
                    setNewIdea({ title: '', description: '' });
                  }}
                  className="px-4 py-2 text-sm font-medium text-content-navy/70 bg-content-navy/5 hover:bg-content-navy/10 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (newIdea.title.trim()) {
                      addContentIdea.mutate(newIdea);
                    }
                  }}
                  disabled={!newIdea.title.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-content-navy rounded-lg hover:bg-content-navy/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-sm hover:shadow-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Idea
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View/Edit Modal */}
      {showViewModal && selectedIdea && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3 relative z-10">
                    <div className="p-2 bg-white/10 backdrop-blur-sm rounded-lg">
                      <Lightbulb className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        Content Idea Details
                      </h3>
                      <p className="text-sm text-white/80">
                        Created {format(new Date(selectedIdea.created_at), 'MMM d, yyyy')}
                        {selectedIdea.full_name && (
                          <span className="ml-2 text-white/60">by {selectedIdea.full_name}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 relative z-10">
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => {
                        setShowViewModal(false);
                        setSelectedIdea(null);
                        setIsEditing(false);
                      }}
                      className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white px-6 py-6">
                <div className="space-y-6">
                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    {isEditing ? (
                      <select
                        value={editedIdea.status}
                        onChange={(e) => setEditedIdea({ ...editedIdea, status: e.target.value })}
                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-content-purple focus:ring-content-purple sm:text-sm"
                      >
                        <option value="draft">Draft</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    ) : (
                      <span className={`
                        inline-flex px-3 py-1 text-sm font-medium rounded-full
                        ${selectedIdea.status === 'draft' ? 'bg-gray-100 text-gray-600' : 
                          selectedIdea.status === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                          'bg-green-100 text-green-600'}
                      `}>
                        {selectedIdea.status}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedIdea.title}
                        onChange={(e) => setEditedIdea({ ...editedIdea, title: e.target.value })}
                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-content-purple focus:ring-content-purple sm:text-sm"
                      />
                    ) : (
                      <p className="text-lg font-medium text-gray-900">{selectedIdea.title}</p>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    {isEditing ? (
                      <textarea
                        rows={6}
                        value={editedIdea.description}
                        onChange={(e) => setEditedIdea({ ...editedIdea, description: e.target.value })}
                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-content-purple focus:ring-content-purple sm:text-sm"
                      />
                    ) : (
                      <div className="prose prose-sm max-w-none">
                        <p className="text-gray-600 whitespace-pre-wrap">
                          {selectedIdea.description || 'No description provided.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-sm text-gray-500 gap-2">
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1.5" />
                          <span>Created on {format(new Date(selectedIdea.created_at), 'MMM d, yyyy')}</span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1.5" />
                          <span>at {format(new Date(selectedIdea.created_at), 'h:mm a')}</span>
                        </div>
                      </div>
                      {selectedIdea.full_name && (
                        <div className="text-sm text-gray-500">
                          by {selectedIdea.full_name}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditedIdea({
                        title: selectedIdea.title,
                        description: selectedIdea.description,
                        status: selectedIdea.status
                      });
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-purple"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    onClick={() => updateContentIdea.mutate({ 
                      id: selectedIdea.id, 
                      updates: editedIdea 
                    })}
                    disabled={!editedIdea.title.trim()}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-content-navy hover:bg-content-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-navy disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </button>
                </div>
              )}

              {!isEditing && (
                <div className="bg-gray-50 px-6 py-4 flex justify-between">
                  <button
                    onClick={() => handleDeleteIdea(selectedIdea.id)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Idea
                  </button>
                  <button
                    onClick={() => {
                      setShowViewModal(false);
                      setSelectedIdea(null);
                      setIsEditing(false);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-purple"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-500/50 backdrop-blur-sm">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl p-6 animate-fade-in border border-red-100">
              <div className="flex items-center mb-5 text-red-600">
                <AlertTriangle className="h-6 w-6 mr-3" />
                <h3 className="text-lg font-medium">Delete Content Idea</h3>
              </div>
              
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete this content idea? This action cannot be undone.
              </p>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setDeleteConfirmation(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors flex items-center"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ContentIdeas;