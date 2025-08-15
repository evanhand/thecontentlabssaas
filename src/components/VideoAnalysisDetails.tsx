import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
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
  Award,
  ChevronDown,
  ChevronUp,
  User,
  UserCheck,
  FlaskRound as Flask
} from 'lucide-react';
import ThumbnailImage from './ThumbnailImage';

interface VideoAnalysisDetailsProps {
  video: any;
  showHeader?: boolean;
}

const VideoAnalysisDetails: React.FC<VideoAnalysisDetailsProps> = ({ video, showHeader = true }) => {
  const [isTranscriptExpanded, setIsTranscriptExpanded] = useState(false);
  const navigate = useNavigate();
  
  if (!video) return null;

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Invalid date';
    }
  };

  // Format number with commas
  const formatNumber = (num?: number) => {
    if (num === undefined || num === null) return 'N/A';
    return num.toLocaleString();
  };

  // Format hashtags for display
  const formatHashtags = (hashtags: string | null | string[]) => {
    if (!hashtags) return [];
    
    try {
      // If it's already an array, return it
      if (Array.isArray(hashtags)) {
        return hashtags.map(tag => typeof tag === 'object' && tag.name ? tag.name : tag);
      }
      
      // Try to parse as JSON if it looks like a JSON array
      if (typeof hashtags === 'string' && hashtags.startsWith('[') && hashtags.endsWith(']')) {
        const parsed = JSON.parse(hashtags);
        if (Array.isArray(parsed)) {
          return parsed.map(tag => typeof tag === 'object' && tag.name ? tag.name : tag);
        }
      }
      
      // If it's a comma-separated string
      if (typeof hashtags === 'string' && hashtags.includes(',')) {
        return hashtags.split(',').map(tag => tag.trim());
      }
      
      // If it's a single string with hashtags
      if (typeof hashtags === 'string' && hashtags.includes('#')) {
        return hashtags.split(/\s+/).filter(word => word.startsWith('#')).map(tag => tag.substring(1));
      }
      
      // If it's a single hashtag
      return [hashtags];
    } catch (e) {
      // If JSON parsing fails, just return as a single item
      return [hashtags];
    }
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
          const parsed = JSON.parse(arrayStr.replace(/\\/g, '\\\\'));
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
      console.error('Error parsing array string:', e);
      // If all parsing fails, return as a single item
      return [arrayStr];
    }
  };

  // Get platform icon
  const getPlatformIcon = (platform?: string) => {
    switch (platform?.toLowerCase()) {
      case 'tiktok':
        return <TrendingUp className="h-5 w-5 text-white" />;
      case 'instagram':
        return <Instagram className="h-5 w-5 text-white" />;
      default:
        return <Film className="h-5 w-5 text-white" />;
    }
  };

  // Get platform name
  const getPlatformName = (platform?: string) => {
    switch (platform?.toLowerCase()) {
      case 'tiktok':
        return 'TikTok';
      case 'instagram':
        return 'Instagram';
      default:
        return 'Content';
    }
  };

  return (
    <div className="space-y-8">
      {/* Post Identification & Preview Section */}
      <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-purple rounded-xl shadow-xl overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=2070&auto=format&fit=crop')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
        
        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Video Thumbnail */}
            <div className="md:w-1/3 aspect-video rounded-xl overflow-hidden shadow-xl border-2 border-white/20 bg-gray-900 flex items-center justify-center">
              <ThumbnailImage 
                src={video.videothumbnail} 
                alt="Video thumbnail" 
                platform={video.platform || video.preferred_platform || 'default'}
                className="h-full max-h-full w-auto"
              />
            </div>
            
            {/* Content Info */}
            <div className="md:w-2/3">
              {showHeader && (
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm mr-3">
                    {getPlatformIcon(video.platform || video.preferred_platform)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      {getPlatformName(video.platform || video.preferred_platform)} Performance Analysis
                    </h2>
                    <p className="text-white/80 text-sm">
                      {video.client_name && `${video.client_name}`}
                      {video.client_name && video.name && ' • '}
                      {video.name && `@${video.name}`}
                      {(video.client_name || video.name) && video.duration && ' • '}
                      {video.duration && `${video.duration} video`}
                      {(video.client_name || video.name || video.duration) && video.created_at && ' • '}
                      {video.created_at && `Analyzed on ${formatDate(video.created_at)}`}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-4">
                <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                  <div className="flex items-center mb-1">
                    <Eye className="h-4 w-4 text-white/70 mr-1.5" />
                    <span className="text-xs font-medium text-white/70">Views</span>
                  </div>
                  <p className="text-lg font-bold text-white">{formatNumber(video.views || video.playcount)}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                  <div className="flex items-center mb-1">
                    <Heart className="h-4 w-4 text-white/70 mr-1.5" />
                    <span className="text-xs font-medium text-white/70">Likes</span>
                  </div>
                  <p className="text-lg font-bold text-white">{formatNumber(video.likes || video.likecount)}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                  <div className="flex items-center mb-1">
                    <MessageCircle className="h-4 w-4 text-white/70 mr-1.5" />
                    <span className="text-xs font-medium text-white/70">Comments</span>
                  </div>
                  <p className="text-lg font-bold text-white">{formatNumber(video.comments || video.commentcount)}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                  <div className="flex items-center mb-1">
                    <Share2 className="h-4 w-4 text-white/70 mr-1.5" />
                    <span className="text-xs font-medium text-white/70">Shares</span>
                  </div>
                  <p className="text-lg font-bold text-white">{formatNumber(video.shares || video.sharecount)}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                  <div className="flex items-center mb-1">
                    <Bookmark className="h-4 w-4 text-white/70 mr-1.5" />
                    <span className="text-xs font-medium text-white/70">Saves</span>
                  </div>
                  <p className="text-lg font-bold text-white">{formatNumber(video.saves || video.collectcount)}</p>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                {video.webvideourl && (
                  <a 
                    href={video.webvideourl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm border border-white/10"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Original Video
                  </a>
                )}
                
                <button
                  onClick={() => {
                    const prompt = `Please analyze video (ID: ${video.id}) and help me recreate a similar video for my own niche and expertise. 

Here's what I know about this video:
${video.core_content_idea ? `- Core idea: ${video.core_content_idea}` : ''}
${video.hook_text ? `- Hook used: "${video.hook_text}"` : ''}
${video.hook_archetype ? `- Hook type: ${video.hook_archetype}` : ''}
${video.format_type ? `- Format: ${video.format_type}` : ''}
${video.primary_emotional_trigger ? `- Emotional trigger: ${video.primary_emotional_trigger}` : ''}

Please help me adapt these successful elements to create content that fits my brand and audience while maintaining what makes this video effective.`;
                    
                    navigate(`/dashboard/chatbot?query=${encodeURIComponent(prompt)}`);
                  }}
                  className="inline-flex items-center px-4 py-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors backdrop-blur-sm border border-white/10"
                >
                  <Flask className="h-4 w-4 mr-2" />
                  Recreate This Video
                </button>
              </div>
            </div>
          </div>
          
          {/* Performance Section */}
          {(video.engagement_rate || video.performance_score) && (
            <div className="mt-4 bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/10">
              <div className="flex items-center mb-2">
                <Award className="h-5 w-5 text-white/80 mr-2" />
                <h4 className="text-sm font-medium text-white">Performance Rating</h4>
              </div>
              <p className="text-xl font-bold text-white">{video.engagement_rate || video.performance_score || 'N/A'}</p>
              <p className="text-xs text-white/70 mt-1">
                {video.performance_score === 'Good. This post generated enough activity to promote it to the For You page' ? 
                  'This post generated enough activity to promote it to the For You page' : 
                  'Based on engagement metrics and content quality'}
              </p>
            </div>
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
            Visual / Editing Notes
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
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-700 whitespace-pre-wrap">{video.caption}</p>
                </div>
              </div>
            )}
            
            {video.hashtags && (
              <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <Hash className="h-4 w-4 mr-2 text-content-blue" />
                  Hashtags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {formatHashtags(video.hashtags).map((tag, index) => (
                    <span key={index} className="bg-content-blue/10 text-content-blue px-3 py-1.5 rounded-full text-sm">
                      #{tag}
                    </span>
                  ))}
                  {formatHashtags(video.hashtags).length === 0 && (
                    <p className="text-gray-500 italic">No hashtags found</p>
                  )}
                </div>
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
      
      {/* Transcript with Collapse/Expand */}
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
          
          {/* Action Buttons */}
          {video.transcript && (
            <div className="mt-4">
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/dashboard/build-strategy"
                  className="inline-flex items-center px-6 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-all duration-300 shadow-sm"
                >
                  Go to Calendar V2
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoAnalysisDetails;