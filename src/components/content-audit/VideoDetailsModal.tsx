import React from 'react';
import { 
  X, 
  ExternalLink, 
  Eye, 
  Heart, 
  MessageCircle, 
  Share2, 
  Bookmark, 
  Clock, 
  FileText, 
  Lightbulb, 
  Zap, 
  Target, 
  Film, 
  Settings, 
  Users, 
  Hash,
  TrendingUp,
  Instagram,
  ChevronDown,
  ChevronUp,
  User,
  Award,
  UserCheck
} from 'lucide-react';
import ThumbnailImage from '../ThumbnailImage';

interface VideoDetailsModalProps {
  video: any;
  onClose: () => void;
}

export function VideoDetailsModal({ video, onClose }: VideoDetailsModalProps) {
  const [isTranscriptExpanded, setIsTranscriptExpanded] = React.useState(false);
  
  if (!video) return null;

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format number with commas
  const formatNumber = (num?: number) => {
    if (num === undefined || num === null) return 'N/A';
    return num.toLocaleString();
  };

  // Format array-like strings for display
  const formatArrayString = (arrayStr: string | null | string[] | undefined) => {
    if (!arrayStr) return [];
    
    try {
      // If it's already an array, return it
      if (Array.isArray(arrayStr)) {
        return arrayStr;
      }
      
      // Try to parse as JSON if it looks like a JSON array
      if (typeof arrayStr === 'string' && arrayStr.startsWith('[') && arrayStr.endsWith(']')) {
        try {
          const parsed = JSON.parse(arrayStr);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        } catch (e) {
          // If parsing fails, continue with other methods
        }
      }
      
      // Handle the format ["item1","item2"]
      if (typeof arrayStr === 'string' && arrayStr.includes('","')) {
        return arrayStr
          .replace(/^\["|"\]$/g, '')
          .split('","');
      }
      
      // Handle comma-separated format without quotes
      if (typeof arrayStr === 'string' && arrayStr.includes(',')) {
        return arrayStr
          .replace(/^\[|\]$/g, '')
          .split(',')
          .map(item => item.trim());
      }
      
      // If it's just a single string, return it as a single-item array
      return [arrayStr];
    } catch (e) {
      // If all parsing fails, return as a single item
      return [arrayStr];
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-4 relative overflow-hidden rounded-t-xl">
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/10 backdrop-blur-sm rounded-lg">
                {video.platform === 'tiktok' ? (
                  <TrendingUp className="h-5 w-5 text-white" />
                ) : video.platform === 'instagram' ? (
                  <Instagram className="h-5 w-5 text-white" />
                ) : (
                  <Film className="h-5 w-5 text-white" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {video.client_name || 'Content Analysis'}
                </h3>
                <p className="text-sm text-white/80">
                  {formatDate(video.created_at)}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-8">
            {/* Video Preview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="aspect-video rounded-lg overflow-hidden shadow-md bg-gray-900 flex items-center justify-center">
                <ThumbnailImage 
                  src={video.videothumbnail} 
                  alt="Video thumbnail" 
                  platform={video.platform || 'default'}
                  className="h-full max-h-full w-auto"
                />
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center mb-1">
                      <Eye className="h-4 w-4 text-gray-500 mr-1.5" />
                      <span className="text-xs font-medium text-gray-700">Views</span>
                    </div>
                    <p className="text-lg font-bold text-content-blue">{formatNumber(video.views)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center mb-1">
                      <Heart className="h-4 w-4 text-gray-500 mr-1.5" />
                      <span className="text-xs font-medium text-gray-700">Likes</span>
                    </div>
                    <p className="text-lg font-bold text-content-blue">{formatNumber(video.likes)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center mb-1">
                      <MessageCircle className="h-4 w-4 text-gray-500 mr-1.5" />
                      <span className="text-xs font-medium text-gray-700">Comments</span>
                    </div>
                    <p className="text-lg font-bold text-content-blue">{formatNumber(video.comments)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center mb-1">
                      <Share2 className="h-4 w-4 text-gray-500 mr-1.5" />
                      <span className="text-xs font-medium text-gray-700">Shares</span>
                    </div>
                    <p className="text-lg font-bold text-content-blue">{formatNumber(video.shares)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center mb-1">
                      <Bookmark className="h-4 w-4 text-gray-500 mr-1.5" />
                      <span className="text-xs font-medium text-gray-700">Saves</span>
                    </div>
                    <p className="text-lg font-bold text-content-blue">{formatNumber(video.saves)}</p>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center mb-1">
                      <Clock className="h-4 w-4 text-gray-500 mr-1.5" />
                      <span className="text-xs font-medium text-gray-700">Duration</span>
                    </div>
                    <p className="text-lg font-bold text-content-blue">{video.duration || 'N/A'}</p>
                  </div>
                </div>
                
                {video.webvideourl && (
                  <a 
                    href={video.webvideourl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Original Video
                  </a>
                )}
              </div>
            </div>
            
            {/* Creator Profile Stats */}
            {(video.following !== undefined || video.fans !== undefined || video.heart !== undefined) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-content-blue" />
                  Creator Profile Stats
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {video.following !== undefined && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <UserCheck className="h-4 w-4 mr-2 text-content-blue" />
                        Following
                      </h4>
                      <p className="text-lg font-bold text-content-blue">{formatNumber(video.following)}</p>
                    </div>
                  )}
                  
                  {video.fans !== undefined && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <Users className="h-4 w-4 mr-2 text-content-purple" />
                        Fans/Followers
                      </h4>
                      <p className="text-lg font-bold text-content-purple">{formatNumber(video.fans)}</p>
                    </div>
                  )}
                  
                  {video.heart !== undefined && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                        <Heart className="h-4 w-4 mr-2 text-red-500" />
                        Total Hearts/Likes
                      </h4>
                      <p className="text-lg font-bold text-red-500">{formatNumber(video.heart)}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Content Analysis */}
            {(video.core_content_idea || video.idea_type || video.idea_strength_notes || video.idea_replicability) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Lightbulb className="h-5 w-5 mr-2 text-content-orange" />
                  Core Idea & Concept Strength
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {video.core_content_idea && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">Core Content Idea</h4>
                      <p className="text-gray-700">{video.core_content_idea}</p>
                    </div>
                  )}
                  
                  {video.idea_type && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Idea Type</h4>
                      <p className="text-gray-700">{video.idea_type}</p>
                    </div>
                  )}
                  
                  {video.idea_strength_notes && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Idea Strength Notes</h4>
                      <p className="text-gray-700">{video.idea_strength_notes}</p>
                    </div>
                  )}
                  
                  {video.idea_replicability && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">Idea Replicability</h4>
                      <p className="text-gray-700">{video.idea_replicability}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Hook Analysis */}
            {(video.hook_text || video.hook_archetype || video.hook_effectiveness_notes) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-content-purple" />
                  Hook Analysis
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {video.hook_text && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">Hook Text</h4>
                      <p className="text-gray-700">{video.hook_text}</p>
                    </div>
                  )}
                  
                  {video.hook_archetype && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Hook Archetype</h4>
                      <p className="text-gray-700">{video.hook_archetype}</p>
                    </div>
                  )}
                  
                  {video.hook_effectiveness_notes && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Hook Effectiveness Notes</h4>
                      <p className="text-gray-700">{video.hook_effectiveness_notes}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Script Analysis */}
            {(video.scripting_structure || video.script_notes || video.info_density_rating_1_to_5 || video.emotional_flow) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-content-blue" />
                  Script & Pacing
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {video.scripting_structure && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">Scripting Structure</h4>
                      <p className="text-gray-700">{video.scripting_structure}</p>
                    </div>
                  )}
                  
                  {video.script_notes && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">Script Notes</h4>
                      <p className="text-gray-700">{video.script_notes}</p>
                    </div>
                  )}
                  
                  {video.info_density_rating_1_to_5 !== undefined && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Info Density Rating</h4>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-content-blue h-2.5 rounded-full" 
                            style={{ width: `${(video.info_density_rating_1_to_5 / 5) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-700">{video.info_density_rating_1_to_5}/5</span>
                      </div>
                    </div>
                  )}
                  
                  {video.emotional_flow && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Emotional Flow</h4>
                      <p className="text-gray-700">{video.emotional_flow}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Production Analysis */}
            {(video.format_type || video.camera_style || video.editing_notes || video.sound_design_notes) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Settings className="h-5 w-5 mr-2 text-content-navy" />
                  Production Analysis
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {video.format_type && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Format Type</h4>
                      <p className="text-gray-700">{video.format_type}</p>
                    </div>
                  )}
                  
                  {video.camera_style && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Camera Style</h4>
                      <p className="text-gray-700">{video.camera_style}</p>
                    </div>
                  )}
                  
                  {video.editing_notes && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Editing Notes</h4>
                      <p className="text-gray-700">{video.editing_notes}</p>
                    </div>
                  )}
                  
                  {video.sound_design_notes && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Sound Design Notes</h4>
                      <p className="text-gray-700">{video.sound_design_notes}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Audience & Emotional Analysis */}
            {(video.primary_emotional_trigger || video.target_audience_identity || video.x_factor_elements || video.creator_persona) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Users className="h-5 w-5 mr-2 text-content-orange" />
                  Audience & Emotional Triggers
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {video.primary_emotional_trigger && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Primary Emotional Trigger</h4>
                      <p className="text-gray-700">{video.primary_emotional_trigger}</p>
                    </div>
                  )}
                  
                  {video.target_audience_identity && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Target Audience Identity</h4>
                      <p className="text-gray-700">{video.target_audience_identity}</p>
                    </div>
                  )}
                  
                  {video.creator_persona && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Creator Persona</h4>
                      <p className="text-gray-700">{video.creator_persona}</p>
                    </div>
                  )}
                  
                  {video.x_factor_elements && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">X-Factor Elements</h4>
                      <div className="space-y-1">
                        {formatArrayString(video.x_factor_elements).map((item, index) => (
                          <p key={index} className="text-gray-700">• {item}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Call-to-Action & Replicability */}
            {(video.cta_type || video.repeatable_elements || video.remix_opportunities) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Target className="h-5 w-5 mr-2 text-content-blue" />
                  Call-to-Action & Repeatability
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {video.cta_type && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">CTA Type</h4>
                      <p className="text-gray-700">{video.cta_type}</p>
                    </div>
                  )}
                  
                  {video.repeatable_elements && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">Repeatable Elements</h4>
                      <div className="space-y-1">
                        {formatArrayString(video.repeatable_elements).map((item, index) => (
                          <p key={index} className="text-gray-700">• {item}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {video.remix_opportunities && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm md:col-span-2">
                      <h4 className="font-medium text-gray-900 mb-2">Remix Opportunities</h4>
                      <div className="space-y-1">
                        {formatArrayString(video.remix_opportunities).map((item, index) => (
                          <p key={index} className="text-gray-700">• {item}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Caption & Hashtags */}
            {(video.caption || video.hashtags || video.caption_strategy) && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-content-purple" />
                  Caption & Hashtags
                </h3>
                
                <div className="space-y-4">
                  {video.caption && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Caption</h4>
                      <p className="text-gray-700 whitespace-pre-wrap">{video.caption}</p>
                    </div>
                  )}
                  
                  {video.hashtags && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Hashtags</h4>
                      <p className="text-gray-700">{video.hashtags}</p>
                    </div>
                  )}
                  
                  {video.caption_strategy && (
                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-2">Caption Strategy</h4>
                      <p className="text-gray-700">{video.caption_strategy}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Transcript */}
            {video.transcript && (
              <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-content-blue" />
                    Transcript
                  </h3>
                  <button 
                    onClick={() => setIsTranscriptExpanded(!isTranscriptExpanded)}
                    className="inline-flex items-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
                  >
                    {isTranscriptExpanded ? (
                      <>
                        <ChevronUp className="h-4 w-4 mr-1.5" />
                        Collapse
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4 mr-1.5" />
                        Expand
                      </>
                    )}
                  </button>
                </div>
                
                <div className={`bg-white p-4 rounded-lg border border-gray-100 shadow-sm ${isTranscriptExpanded ? '' : 'max-h-40 overflow-hidden relative'}`}>
                  <p className="text-gray-700 whitespace-pre-wrap">{video.transcript}</p>
                  
                  {!isTranscriptExpanded && (
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent"></div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Footer */}
        <div className="border-t border-gray-200 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default VideoDetailsModal;