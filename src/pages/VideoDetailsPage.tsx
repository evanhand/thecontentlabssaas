import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { 
  ChevronLeft,
  Film,
  TrendingUp,
  Instagram
} from 'lucide-react';
import VideoAnalysisDetails from '../components/VideoAnalysisDetails';
import { TikTokEmbed } from '../components/TikTokEmbed';
import { InstagramEmbed } from '../components/InstagramEmbed';

// Utility function to format dates
function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Unknown date';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (error) {
    return 'Invalid date';
  }
}

function VideoDetailsPage() {
  const { auditId } = useParams<{ auditId: string }>();
  const navigate = useNavigate();
  
  // Fetch video details
  const { data: video, isLoading } = useQuery({
    queryKey: ['content-audit-details', auditId],
    queryFn: async () => {
      if (!auditId) return null;
      
      const { data, error } = await supabase
        .from('content_audits')
        .select('*')
        .eq('id', auditId)
        .single();
      
      if (error) {
        console.error('Error fetching audit details:', error);
        throw error;
      }
      
      return data;
    },
    enabled: Boolean(auditId)
  });
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-content-blue"></div>
      </div>
    );
  }
  
  if (!video) {
    return (
      <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 text-center">
        <Film className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Video Not Found</h3>
        <p className="text-gray-600 mb-6">
          The video you're looking for doesn't exist or has been removed.
        </p>
        <Link 
          to="/dashboard/content-audit" 
          className="inline-flex items-center px-4 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Content Audit
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-purple/10 rounded-lg">
            <Film className="h-6 w-6 text-content-purple" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Video Analysis</h1>
            <p className="text-sm text-gray-600">Detailed insights for your content</p>
          </div>
        </div>
        
        <Link 
          to="/dashboard/content-audit" 
          className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Content Audit
        </Link>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 px-6 py-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
          <div className="flex items-center space-x-3 relative z-10">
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
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="space-y-8">
            <VideoAnalysisDetails video={video} showHeader={false} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoDetailsPage;