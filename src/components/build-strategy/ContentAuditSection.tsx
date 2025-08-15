import React from 'react';
import { Link } from 'react-router-dom';
import { FileCheck, CheckCircle, Clock, ArrowRight, BarChart3 } from 'lucide-react';

interface ContentAuditSectionProps {
  monthlyAuditCompleted: boolean;
  isLoadingAudit: boolean;
  clientId: string | null;
  profile: any;
  isStrategyCompleted: boolean;
}

export function ContentAuditSection({ 
  monthlyAuditCompleted, 
  isLoadingAudit, 
  clientId, 
  profile,
  isStrategyCompleted
}: ContentAuditSectionProps) {
  // Show as completed if either the monthly audit is completed OR if strategy generation is completed
  // (since strategy generation requires a completed audit)
  const isAuditCompleted = monthlyAuditCompleted || isStrategyCompleted;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-content-orange text-white font-bold text-xs sm:text-sm flex-shrink-0">
            2
          </div>
          <div>
            <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Step 2</h3>
            <h4 className="text-lg sm:text-xl font-bold text-gray-900">Content Audit</h4>
            {clientId && (
              <p className="text-xs text-gray-500">Viewing client data</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          {isLoadingAudit ? (
            <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-content-purple"></div>
          ) : isAuditCompleted ? (
            <>
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-xs sm:text-sm font-medium text-green-600">Completed</span>
            </>
          ) : (
            <>
              <Clock className="h-5 w-5 text-gray-400" />
              <span className="text-xs sm:text-sm font-medium text-gray-500">Not Completed</span>
            </>
          )}
        </div>
      </div>

      <p className="text-sm sm:text-base text-gray-600 mb-4">
        We'll analyze your social media content from August 2025 to identify patterns, strengths, and opportunities for improvement.
      </p>

      <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-orange-500 mr-2">1</span>
          Connect your social media accounts
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-orange-500 mr-2">2</span>
          Our AI analyzes your content performance
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-orange-500 mr-2">3</span>
          Receive detailed insights and recommendations for this month
        </div>
      </div>

      {isAuditCompleted ? (
        <Link
          to={`/dashboard/content-audit${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-orange text-white rounded-lg hover:bg-content-orange/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <BarChart3 className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">View Audit Results</span>
          <span className="sm:hidden">View Results</span>
        </Link>
      ) : (
        <Link
          to={`/dashboard/confirm-social-media${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-orange text-white rounded-lg hover:bg-content-orange/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <BarChart3 className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">Start Content Audit</span>
          <span className="sm:hidden">Start Audit</span>
        </Link>
      )}
    </div>
  );
}