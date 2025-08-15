import React from 'react';
import { Lightbulb, Plus, ArrowRight, Calendar, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Link, useOutletContext } from 'react-router-dom';
import { format } from 'date-fns';
import { UpgradeToProButton } from '../UpgradeToProButton';

interface ContentIdeasSectionProps {
  profile: any;
  clientId?: string | null;
  isStarterPlan: boolean;
}

export function ContentIdeasSection({ profile, clientId, isStarterPlan }: ContentIdeasSectionProps) {
  
  // Fetch recent content ideas
  const { data: recentIdeas } = useQuery({
    queryKey: ['recent-content-ideas', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return [];
      
      const { data, error } = await supabase
        .from('content_ideas')
        .select('*')
        .eq('user_id', clientId || profile?.id)
        .order('created_at', { ascending: false })
        .limit(3);
      
      if (error) {
        console.error('Error fetching recent ideas:', error);
        return [];
      }
      
      return data;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 sm:p-3 bg-content-orange/10 rounded-lg">
              <Lightbulb className="h-5 w-5 sm:h-6 sm:w-6 text-content-orange" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Content Ideas</h2>
              <p className="text-sm text-gray-600">Capture your creative thoughts</p>
            </div>
          </div>
          <Link
            to="/dashboard/ideas"
            className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 bg-content-orange text-white rounded-lg hover:bg-content-orange/90 transition-colors shadow-sm text-sm"
          >
            <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">New Idea</span>
            <span className="sm:hidden">New</span>
          </Link>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {recentIdeas && recentIdeas.length > 0 ? (
          <div className="space-y-2 sm:space-y-3">
            {recentIdeas.map((idea: any) => (
              <div key={idea.id} className="bg-gray-50 p-3 sm:p-4 rounded-lg hover:bg-gray-100 transition-all duration-200 border border-gray-200 group">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-sm sm:text-base font-medium text-gray-900 line-clamp-1">{idea.title}</h3>
                  <div className="flex items-center text-xs text-gray-500">
                    <Calendar className="h-3 w-3 mr-1 flex-shrink-0" />
                    {format(new Date(idea.created_at), 'MMM d')}
                  </div>
                </div>
                <div className="mb-3">
                  {idea.description ? (
                    <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">{idea.description}</p>
                  ) : (
                    <p className="text-xs sm:text-sm text-gray-400 italic">No description</p>
                  )}
                </div>
                <Link 
                  to={`/dashboard/ideas?id=${idea.id}`}
                  className="text-xs text-content-orange font-medium flex items-center group-hover:translate-x-1 transition-transform duration-300"
                >
                  View Details
                  <ArrowRight className="ml-1 h-3 w-3 flex-shrink-0" />
                </Link>
              </div>
            ))}
            <Link
              to="/dashboard/ideas"
              className="inline-flex items-center text-content-orange font-medium hover:underline mt-2 text-sm"
            >
              View all ideas
              <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
            </Link>
          </div>
        ) : (
          <div className="bg-gray-50 p-4 sm:p-6 rounded-lg text-center border border-gray-200">
            <Lightbulb className="h-8 w-8 sm:h-10 sm:w-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No ideas yet</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              Start capturing your content ideas to keep track of your creative thoughts.
            </p>
            <Link
              to="/dashboard/ideas"
              className="inline-flex items-center px-3 sm:px-4 py-2 bg-content-orange text-white rounded-lg hover:bg-content-orange/90 transition-colors text-sm"
            >
              <Plus className="h-4 w-4 mr-1 sm:mr-2" />
              Add Your First Idea
            </Link>
          </div>
        )}
        
      </div>
    </div>
  );
}