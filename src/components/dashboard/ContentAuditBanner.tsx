import React from 'react';
import { FileCheck, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Link } from 'react-router-dom';

interface ContentAuditBannerProps {
  profile: any;
  clientId?: string | null;
}

export function ContentAuditBanner({ profile, clientId }: ContentAuditBannerProps) {
  // Query to check onboarding audit status
  const { data: setupWizardAudit } = useQuery({
    queryKey: ['setup-wizard-analysis-status', clientId || profile?.id],
    queryFn: async () => {
      if (!profile?.id && !clientId) return null;
      const { data, error } = await supabase
        .from('setup_wizard_analysis')
        .select('status')
        .eq('user_id', clientId || profile.id)
        .maybeSingle();
      if (error) {
        console.error('Error fetching setup wizard audit:', error);
        return null;
      }
      return data;
    },
    enabled: Boolean(profile?.id || clientId)
  });

  if (setupWizardAudit?.status !== 'completed') {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-content-blue/10 to-content-purple/10 rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-start sm:items-center space-x-3 sm:space-x-4">
          <div className="p-2 sm:p-3 bg-content-purple/20 rounded-lg flex-shrink-0">
            <FileCheck className="h-5 w-5 sm:h-6 sm:w-6 text-content-purple" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Content Audit Results Available</h2>
            <p className="text-sm text-gray-600 mt-1">Your content has been analyzed. View the results to see insights and recommendations.</p>
          </div>
        </div>
        <div className="flex-shrink-0">
          <Link
            to="/dashboard/setup-wizard-results" 
            className="inline-flex items-center justify-center w-full sm:w-auto px-4 py-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors shadow-md text-sm font-medium"
          >
            View Audit Results
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}