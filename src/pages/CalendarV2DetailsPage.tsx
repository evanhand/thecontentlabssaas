import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { 
  X, 
  Edit2, 
  Save, 
  Layers, 
  Zap, 
  FileText, 
  MessageSquare, 
  Settings, 
  Target, 
  FileCheck, 
  Trash2,
  ChevronLeft,
  BarChart3,
  Instagram,
  TrendingUp,
  Check
} from 'lucide-react';
import { ContentStrategyItem, PERFORMANCE_OPTIONS } from '../types/contentStrategyCalendar';

function CalendarV2DetailsPage() {
  const { contentId } = useParams<{ contentId: string }>();
  const [searchParams] = useSearchParams();
  const isEditingParam = searchParams.get('edit') === 'true';
  const dateParam = searchParams.get('date');
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [isEditing, setIsEditing] = useState(isEditingParam);
  const [selectedItem, setSelectedItem] = useState<ContentStrategyItem | null>(null);
  const [editedItem, setEditedItem] = useState<Partial<ContentStrategyItem>>({});
  const [isCreatingNew, setIsCreatingNew] = useState(contentId === 'new');

  // Fetch content item
  const { data: contentItem, isLoading: isLoadingContent } = useQuery({
    queryKey: ['content-strategy-item', contentId],
    queryFn: async () => {
      if (contentId === 'new') {
        // Return a new empty content item
        return {
          user_id: profile?.id,
          date: dateParam || format(new Date(), 'yyyy-MM-dd'),
          idea_number: 1,
          funnel_stage: 'TOF',
          core_topic_angle: '',
          data_backed_frameworks_to_apply: '',
          why_this_idea_works: '',
          suggested_hook_archetype: '',
          hook_examples: [],
          script_outline_talking_points: [],
          suggested_cta_type: '',
          engagement_prompts: [],
          suggested_script: '',
          data_backed_editing_instructions: '',
          data_backed_visual_style_suggestions: '',
          captions_and_hashtags: '',
          instagram_performance: null,
          tiktok_performance: null
        } as ContentStrategyItem;
      }

      const { data, error } = await supabase
        .from('content_strategy_calendar')
        .select('*')
        .eq('id', contentId)
        .single();

      if (error) throw error;
      return data as ContentStrategyItem;
    },
    enabled: Boolean(contentId)
  });

  // Initialize edited content when content item is loaded
  useEffect(() => {
    if (contentItem) {
      setSelectedItem(contentItem);
      setEditedItem(contentItem);
    }
  }, [contentItem]);

  // Save content mutation
  const saveContentItem = useMutation({
    mutationFn: async (item: Partial<ContentStrategyItem>) => {
      if (isCreatingNew) {
        // Create new content
        const { data, error } = await supabase
          .from('content_strategy_calendar')
          .insert([{
            user_id: profile?.id,
            date: item.date,
            idea_number: item.idea_number || 1,
            funnel_stage: item.funnel_stage || 'TOF',
            core_topic_angle: item.core_topic_angle || 'New Content',
            data_backed_frameworks_to_apply: item.data_backed_frameworks_to_apply || '',
            why_this_idea_works: item.why_this_idea_works || '',
            suggested_hook_archetype: item.suggested_hook_archetype || '',
            hook_examples: item.hook_examples || [],
            script_outline_talking_points: item.script_outline_talking_points || [],
            suggested_cta_type: item.suggested_cta_type || '',
            engagement_prompts: item.engagement_prompts || [],
            suggested_script: item.suggested_script || '',
            data_backed_editing_instructions: item.data_backed_editing_instructions || '',
            data_backed_visual_style_suggestions: item.data_backed_visual_style_suggestions || '',
            captions_and_hashtags: item.captions_and_hashtags || '',
            instagram_performance: item.instagram_performance || null,
            tiktok_performance: item.tiktok_performance || null
          }])
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        // Update existing content
        const { data, error } = await supabase
          .from('content_strategy_calendar')
          .update(item)
          .eq('id', contentId)
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy-calendar'] });
      queryClient.invalidateQueries({ queryKey: ['scheduled-content-strategy'] });
      queryClient.invalidateQueries({ queryKey: ['content-strategy-item'] });
      setIsCreatingNew(false);
      setIsEditing(false);
      navigate(`/dashboard/calendar-v2/${data.id}`);
    }
  });

  // Delete content mutation
  const deleteContentItem = useMutation({
    mutationFn: async () => {
      if (!contentId || contentId === 'new') return;
      
      const { error } = await supabase
        .from('content_strategy_calendar')
        .delete()
        .eq('id', contentId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-strategy-calendar'] });
      queryClient.invalidateQueries({ queryKey: ['scheduled-content-strategy'] });
      navigate('/dashboard/calendar-v2');
    }
  });

  // Handle save item
  const handleSaveItem = () => {
    saveContentItem.mutate(editedItem);
  };

  // Handle delete item
  const handleDeleteItem = () => {
    if (window.confirm('Are you sure you want to delete this content item?')) {
      deleteContentItem.mutate();
    }
  };

  // Update performance for a specific platform
  const handleUpdatePerformance = (platform: 'instagram' | 'tiktok', performance: string | null) => {
    // Update local state
    setEditedItem(prev => ({
      ...prev,
      [platform === 'instagram' ? 'instagram_performance' : 'tiktok_performance']: performance
    }));
    
    // Save to database immediately if it's an existing item
    if (contentId && contentId !== 'new') {
      saveContentItem.mutate({
        id: contentId,
        [platform === 'instagram' ? 'instagram_performance' : 'tiktok_performance']: performance
      });
    }
  };

  // Parse frameworks from JSON string to array
  const parseFrameworks = (frameworksStr: string) => {
    if (!frameworksStr) return [];
    
    try {
      // Try to parse as JSON if it looks like a JSON array
      if (frameworksStr.trim().startsWith('[') && frameworksStr.trim().endsWith(']')) {
        const parsed = JSON.parse(frameworksStr);
        return Array.isArray(parsed) ? parsed : [frameworksStr];
      }
      
      // Otherwise, split by commas or return as a single item
      return frameworksStr.includes(',') ? frameworksStr.split(',').map(f => f.trim()) : [frameworksStr];
    } catch (e) {
      // If JSON parsing fails, return as a single item
      return [frameworksStr];
    }
  };

  if (isLoadingContent) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-content-blue"></div>
      </div>
    );
  }

  if (!contentItem && contentId !== 'new') {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Content Not Found</h2>
        <p className="text-gray-600 mb-6">The content item you're looking for doesn't exist or has been removed.</p>
        <button
          onClick={() => navigate('/dashboard/calendar-v2')}
          className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
        >
          <ChevronLeft className="mr-2 h-5 w-5" />
          Back to Calendar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/dashboard/calendar-v2')}
          className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="mr-2 h-5 w-5" />
          Back to Calendar
        </button>

        {!isCreatingNew && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
          >
            <Edit2 className="mr-2 h-5 w-5" />
            Edit Content
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`
                  p-2 rounded-lg
                  ${selectedItem?.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/15 text-[#ff9f1c]' : 
                    selectedItem?.funnel_stage === 'MOF' ? 'bg-[#0099ff]/15 text-[#0099ff]' : 
                    'bg-[#4a2c94]/15 text-[#4a2c94]'}
                `}>
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white">
                    {isEditing ? 'Edit Content Item' : selectedItem?.funnel_stage || 'New Content Item'}
                  </h3>
                  {selectedItem?.created_at && (
                    <p className="text-sm text-white/80">
                      Created: {format(new Date(selectedItem.created_at), 'MMMM d, yyyy')}
                    </p>
                  )}
                </div>
              </div>
            </div>
            
            {isEditing && (
              <div className="mt-4 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    if (selectedItem) {
                      setEditedItem(selectedItem);
                    }
                  }}
                  className="px-3 py-1.5 text-sm font-medium text-white/80 hover:text-white bg-white/10 backdrop-blur-sm rounded-lg hover:bg-white/20 transition-all duration-200 border border-white/20"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveItem}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-content-blue hover:bg-content-blue/90 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Content */}
        <div className="p-6">
          {isEditing ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Funnel Stage
                  </label>
                  <select
                    value={editedItem.funnel_stage || ''}
                    onChange={(e) => setEditedItem({ ...editedItem, funnel_stage: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                  >
                    <option value="">Select Funnel Stage</option>
                    <option value="TOF">Top of Funnel (TOF)</option>
                    <option value="MOF">Middle of Funnel (MOF)</option>
                    <option value="BOF">Bottom of Funnel (BOF)</option>
                  </select>
                </div>
                
                {dateParam && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={editedItem.date || dateParam}
                      onChange={(e) => setEditedItem({ ...editedItem, date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                    />
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Core Topic/Angle
                </label>
                <input
                  type="text"
                  value={editedItem.core_topic_angle || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, core_topic_angle: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data-Backed Frameworks
                </label>
                <textarea
                  value={editedItem.data_backed_frameworks_to_apply || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, data_backed_frameworks_to_apply: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Success Rationale
                </label>
                <textarea
                  value={editedItem.why_this_idea_works || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, why_this_idea_works: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hook Archetype
                </label>
                <input
                  type="text"
                  value={editedItem.suggested_hook_archetype || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, suggested_hook_archetype: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hook Examples (one per line)
                </label>
                <textarea
                  value={(editedItem.hook_examples || []).join('\n')}
                  onChange={(e) => setEditedItem({ 
                    ...editedItem, 
                    hook_examples: e.target.value.split('\n').filter(line => line.trim()) 
                  })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Script Outline Points (one per line)
                </label>
                <textarea
                  value={(editedItem.script_outline_talking_points || []).join('\n')}
                  onChange={(e) => setEditedItem({ 
                    ...editedItem, 
                    script_outline_talking_points: e.target.value.split('\n').filter(line => line.trim()) 
                  })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CTA Type
                </label>
                <input
                  type="text"
                  value={editedItem.suggested_cta_type || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, suggested_cta_type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Engagement Prompts (one per line)
                </label>
                <textarea
                  value={(editedItem.engagement_prompts || []).join('\n')}
                  onChange={(e) => setEditedItem({ 
                    ...editedItem, 
                    engagement_prompts: e.target.value.split('\n').filter(line => line.trim()) 
                  })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Suggested Script
                </label>
                <textarea
                  value={editedItem.suggested_script || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, suggested_script: e.target.value })}
                  rows={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Editing Instructions
                </label>
                <textarea
                  value={editedItem.data_backed_editing_instructions || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, data_backed_editing_instructions: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Visual Style Guidelines
                </label>
                <textarea
                  value={editedItem.data_backed_visual_style_suggestions || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, data_backed_visual_style_suggestions: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Captions & Hashtags
                </label>
                <textarea
                  value={editedItem.captions_and_hashtags || ''}
                  onChange={(e) => setEditedItem({ ...editedItem, captions_and_hashtags: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-content-blue focus:border-content-blue"
                />
              </div>
              
              {/* Performance Tracking Section */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center space-x-2 mb-4">
                  <BarChart3 className="h-5 w-5 text-content-blue" />
                  <h3 className="text-lg font-medium text-gray-900">Performance Metrics</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Instagram Performance */}
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-2 mb-3">
                      <Instagram className="h-5 w-5 text-[#E1306C]" />
                      <h4 className="text-sm font-medium text-gray-900">Instagram Performance</h4>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {PERFORMANCE_OPTIONS.map(option => {
                        const isSelected = editedItem.instagram_performance === option.id;
                        const Icon = option.icon;
                        
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              // If already selected, set to null (deselect)
                              // Otherwise, select this option
                              const newValue = isSelected ? null : option.id;
                              handleUpdatePerformance('instagram', newValue);
                            }}
                            className={`
                              relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                              cursor-pointer hover:shadow-md border
                              ${isSelected 
                                ? `${option.colors.bg} ring-2 ring-offset-2 ${option.colors.ring} border-${option.colors.ring}` 
                                : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200 hover:border-gray-300'}
                            `}
                          >
                            <span className="flex items-center justify-center space-x-1">
                              <Icon className={`h-4 w-4 ${isSelected ? option.colors.text : ''}`} />
                              <span className={isSelected ? option.colors.text : ''}>
                                {option.label}
                              </span>
                            </span>
                            {isSelected && (
                              <div className="absolute -top-1 -right-1 w-4 h-4 bg-content-purple text-white rounded-full flex items-center justify-center text-xs">
                                <Check className="h-3 w-3" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* TikTok Performance */}
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-2 mb-3">
                      <TrendingUp className="h-5 w-5 text-[#ff0050]" />
                      <h4 className="text-sm font-medium text-gray-900">TikTok Performance</h4>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {PERFORMANCE_OPTIONS.map(option => {
                        const isSelected = editedItem.tiktok_performance === option.id;
                        const Icon = option.icon;
                        
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              // If already selected, set to null (deselect)
                              // Otherwise, select this option
                              const newValue = isSelected ? null : option.id;
                              handleUpdatePerformance('tiktok', newValue);
                            }}
                            className={`
                              relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                              cursor-pointer hover:shadow-md border
                              ${isSelected 
                                ? `${option.colors.bg} ring-2 ring-offset-2 ${option.colors.ring} border-${option.colors.ring}` 
                                : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200 hover:border-gray-300'}
                            `}
                          >
                            <span className="flex items-center justify-center space-x-1">
                              <Icon className={`h-4 w-4 ${isSelected ? option.colors.text : ''}`} />
                              <span className={isSelected ? option.colors.text : ''}>
                                {option.label}
                              </span>
                            </span>
                            {isSelected && (
                              <div className="absolute -top-1 -right-1 w-4 h-4 bg-content-purple text-white rounded-full flex items-center justify-center text-xs">
                                <Check className="h-3 w-3" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 text-xs text-gray-600">
                  <p>Track the performance of your content to identify what works best for your audience.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <div className={`
                    p-2 rounded-lg
                    ${selectedItem?.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/15 text-[#ff9f1c]' :
                      selectedItem?.funnel_stage === 'MOF' ? 'bg-[#0099ff]/15 text-[#0099ff]' :
                      'bg-[#4a2c94]/15 text-[#4a2c94]'}
                  `}>
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 flex items-center">
                      {selectedItem?.date && (
                        <span className="mr-2">
                          {format(new Date(selectedItem.date), 'MMMM d, yyyy')}
                        </span>
                      )}
                      <span>-</span>
                      <span className="ml-2">
                        {selectedItem?.funnel_stage || 'No Funnel Stage'}
                      </span>
                    </h3>
                    <div className="text-sm text-gray-500">
                      {selectedItem?.created_at && (
                        <p>
                          Created: {format(new Date(selectedItem.created_at), 'MMMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-2 text-content-blue hover:bg-content-blue/10 rounded-lg transition-colors"
                  >
                    <Edit2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={handleDeleteItem}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Core Topic/Angle</h3>
                <p className="text-gray-700">{selectedItem?.core_topic_angle}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <Target className="h-5 w-5 text-content-blue" />
                    <h3 className="text-lg font-medium text-gray-900">Data-Backed Frameworks</h3>
                  </div>
                  {selectedItem?.data_backed_frameworks_to_apply && (
                    <div>
                      {parseFrameworks(selectedItem.data_backed_frameworks_to_apply).map((framework, index) => (
                        <div key={index} className="mb-2 last:mb-0">
                          <p className="text-gray-700">{framework}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <Zap className="h-5 w-5 text-content-orange" />
                    <h3 className="text-lg font-medium text-gray-900">Success Rationale</h3>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedItem?.why_this_idea_works}</p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center space-x-2 mb-4">
                  <Zap className="h-5 w-5 text-content-purple" />
                  <h3 className="text-lg font-medium text-gray-900">Hook Strategy</h3>
                </div>
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Hook Archetype</h4>
                  <p className="text-gray-700">{selectedItem?.suggested_hook_archetype}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Hook Examples</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    {selectedItem?.hook_examples?.map((hook, index) => (
                      <li key={index} className="text-gray-700">{hook}</li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <FileText className="h-5 w-5 text-content-blue" />
                    <h3 className="text-lg font-medium text-gray-900">Script Outline</h3>
                  </div>
                  <ul className="list-disc pl-5 space-y-1">
                    {selectedItem?.script_outline_talking_points?.map((point, index) => (
                      <li key={index} className="text-gray-700">{point}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <MessageSquare className="h-5 w-5 text-content-purple" />
                    <h3 className="text-lg font-medium text-gray-900">Engagement Strategy</h3>
                  </div>
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">CTA Type</h4>
                    <p className="text-gray-700">{selectedItem?.suggested_cta_type}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Engagement Prompts</h4>
                    <ul className="list-disc pl-5 space-y-1">
                      {selectedItem?.engagement_prompts?.map((prompt, index) => (
                        <li key={index} className="text-gray-700">{prompt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center space-x-2 mb-4">
                  <FileCheck className="h-5 w-5 text-content-navy" />
                  <h3 className="text-lg font-medium text-gray-900">Suggested Script</h3>
                </div>
                <pre className="text-gray-700 whitespace-pre-wrap bg-white p-4 rounded-lg border border-gray-200 text-sm overflow-x-auto">
                  {selectedItem?.suggested_script}
                </pre>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <Settings className="h-5 w-5 text-content-blue" />
                    <h3 className="text-lg font-medium text-gray-900">Production Guidelines</h3>
                  </div>
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Editing Instructions</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem?.data_backed_editing_instructions}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Visual Style Guidelines</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem?.data_backed_visual_style_suggestions}</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <MessageSquare className="h-5 w-5 text-content-orange" />
                    <h3 className="text-lg font-medium text-gray-900">Captions & Hashtags</h3>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedItem?.captions_and_hashtags}</p>
                </div>
              </div>
              
              {/* Performance Metrics Section - Always interactive */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center space-x-2 mb-4">
                  <BarChart3 className="h-5 w-5 text-content-blue" />
                  <h3 className="text-lg font-medium text-gray-900">Performance Metrics</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Instagram Performance */}
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-2 mb-3">
                      <Instagram className="h-5 w-5 text-[#E1306C]" />
                      <h4 className="text-sm font-medium text-gray-900">Instagram Performance</h4>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {PERFORMANCE_OPTIONS.map(option => {
                        const isSelected = selectedItem?.instagram_performance === option.id;
                        const Icon = option.icon;
                        
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              // If already selected, set to null (deselect)
                              // Otherwise, select this option
                              const newValue = isSelected ? null : option.id;
                              handleUpdatePerformance('instagram', newValue);
                            }}
                            className={`
                              relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                              cursor-pointer hover:shadow-md border
                              ${isSelected 
                                ? `${option.colors.bg} ring-2 ring-offset-2 ${option.colors.ring} border-${option.colors.ring}` 
                                : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200 hover:border-gray-300'}
                            `}
                          >
                            <span className="flex items-center justify-center space-x-1">
                              <Icon className={`h-4 w-4 ${isSelected ? option.colors.text : ''}`} />
                              <span className={isSelected ? option.colors.text : ''}>
                                {option.label}
                              </span>
                            </span>
                            {isSelected && (
                              <div className="absolute -top-1 -right-1 w-4 h-4 bg-content-purple text-white rounded-full flex items-center justify-center text-xs">
                                <Check className="h-3 w-3" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* TikTok Performance */}
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-2 mb-3">
                      <TrendingUp className="h-5 w-5 text-[#ff0050]" />
                      <h4 className="text-sm font-medium text-gray-900">TikTok Performance</h4>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {PERFORMANCE_OPTIONS.map(option => {
                        const isSelected = selectedItem?.tiktok_performance === option.id;
                        const Icon = option.icon;
                        
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              // If already selected, set to null (deselect)
                              // Otherwise, select this option
                              const newValue = isSelected ? null : option.id;
                              handleUpdatePerformance('tiktok', newValue);
                            }}
                            className={`
                              relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                              cursor-pointer hover:shadow-md border
                              ${isSelected 
                                ? `${option.colors.bg} ring-2 ring-offset-2 ${option.colors.ring} border-${option.colors.ring}` 
                                : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200 hover:border-gray-300'}
                            `}
                          >
                            <span className="flex items-center justify-center space-x-1">
                              <Icon className={`h-4 w-4 ${isSelected ? option.colors.text : ''}`} />
                              <span className={isSelected ? option.colors.text : ''}>
                                {option.label}
                              </span>
                            </span>
                            {isSelected && (
                              <div className="absolute -top-1 -right-1 w-4 h-4 bg-content-purple text-white rounded-full flex items-center justify-center text-xs">
                                <Check className="h-3 w-3" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 text-xs text-gray-600">
                  <p>Track the performance of your content to identify what works best for your audience.</p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={() => navigate('/dashboard/calendar-v2')}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue"
          >
            Back to Calendar
          </button>
          
          {isEditing && (
            <button
              onClick={handleSaveItem}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-content-blue hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue"
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CalendarV2DetailsPage;