import React from 'react';
import { X, Edit2, Save, Layers, Zap, FileText, MessageSquare, Settings, Target, FileCheck, Trash2, FlaskRound as Flask } from 'lucide-react';
import { ContentStrategyItem } from '../../types/contentStrategyCalendar';
import { PerformanceTrackingSection } from './PerformanceTrackingSection';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface ContentItemDetailsModalProps {
  selectedItem: ContentStrategyItem | null;
  isEditing: boolean;
  editedItem: Partial<ContentStrategyItem>;
  setEditedItem: React.Dispatch<React.SetStateAction<Partial<ContentStrategyItem>>>;
  handleSaveItem: () => void;
  handleDeleteItem: () => void;
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedItem: React.Dispatch<React.SetStateAction<ContentStrategyItem | null>>;
  handleUpdatePerformance: (platform: 'instagram' | 'tiktok', performance: string | null) => void;
}

export function ContentItemDetailsModal({
  selectedItem,
  isEditing,
  editedItem,
  setEditedItem,
  handleSaveItem,
  handleDeleteItem,
  setIsEditing,
  setSelectedItem,
  handleUpdatePerformance
}: ContentItemDetailsModalProps) {
  if (!selectedItem) return null;
  
  const navigate = useNavigate();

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

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[100vh] sm:max-h-[90vh] flex flex-col">
        <div className="p-4 sm:p-6 border-b border-gray-200 flex justify-between items-start">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {isEditing ? 'Edit Content Item' : 'Content Item Details'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {isEditing ? 'Make changes to this content item' : 'View content item details'}
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedItem(null);
              setIsEditing(false);
            }}
            className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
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
              <PerformanceTrackingSection 
                editedItem={editedItem} 
                onUpdatePerformance={handleUpdatePerformance} 
              />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`
                    p-2 rounded-lg
                    ${selectedItem.funnel_stage === 'TOF' ? 'bg-[#ff9f1c]/15 text-[#ff9f1c]' :
                      selectedItem.funnel_stage === 'MOF' ? 'bg-[#0099ff]/15 text-[#0099ff]' :
                      'bg-[#4a2c94]/15 text-[#4a2c94]'}
                  `}>
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 flex items-center">
                      {selectedItem.date && (
                        <span className="mr-2">
                          {format(new Date(selectedItem.date), 'MMMM d, yyyy')}
                        </span>
                      )}
                      <span>-</span>
                      <span className="ml-2">
                        {selectedItem.funnel_stage || 'No Funnel Stage'}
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
                    onClick={() => {
                      const query = `Generate a script for this content: ${selectedItem.core_topic_angle}. Funnel stage: ${selectedItem.funnel_stage}. Hook: ${selectedItem.suggested_hook_archetype}`;
                      navigate(`/dashboard/chatbot?query=${encodeURIComponent(query)}`);
                    }}
                    className="p-2 text-content-purple hover:bg-content-purple/10 rounded-lg transition-colors"
                    title="Generate Script with Chemist AI"
                  >
                    <Flask className="h-5 w-5" />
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
                <p className="text-gray-700">{selectedItem.core_topic_angle}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <Target className="h-5 w-5 text-content-blue" />
                    <h3 className="text-lg font-medium text-gray-900">Data-Backed Frameworks</h3>
                  </div>
                  {selectedItem.data_backed_frameworks_to_apply && (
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
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.why_this_idea_works}</p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-xl">
                <div className="flex items-center space-x-2 mb-4">
                  <Zap className="h-5 w-5 text-content-purple" />
                  <h3 className="text-lg font-medium text-gray-900">Hook Strategy</h3>
                </div>
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Hook Archetype</h4>
                  <p className="text-gray-700">{selectedItem.suggested_hook_archetype}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Hook Examples</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    {selectedItem.hook_examples?.map((hook, index) => (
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
                    {selectedItem.script_outline_talking_points?.map((point, index) => (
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
                    <p className="text-gray-700">{selectedItem.suggested_cta_type}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Engagement Prompts</h4>
                    <ul className="list-disc pl-5 space-y-1">
                      {selectedItem.engagement_prompts?.map((prompt, index) => (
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
                  {selectedItem.suggested_script}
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
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.data_backed_editing_instructions}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Visual Style Guidelines</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.data_backed_visual_style_suggestions}</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <MessageSquare className="h-5 w-5 text-content-orange" />
                    <h3 className="text-lg font-medium text-gray-900">Captions & Hashtags</h3>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedItem.captions_and_hashtags}</p>
                </div>
              </div>
              
              {/* Performance Metrics Section - Always interactive */}
              <PerformanceTrackingSection 
                editedItem={editedItem} 
                onUpdatePerformance={handleUpdatePerformance} 
              />
            </div>
          )}
        </div>
        
        <div className="p-4 sm:p-6 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={() => {
              setSelectedItem(null);
              setIsEditing(false);
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue"
          >
            Cancel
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