import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Users, CheckCircle, Clock, AlertTriangle, ArrowRight, RefreshCw, Triangle as ExclamationTriangle } from 'lucide-react';
import { UpgradeToProButton } from '../UpgradeToProButton';

interface CompetitorAnalysisSectionProps {
  analysisStatus: any;
  isLoadingAnalysisStatus: boolean;
  competitors: {
    tiktok: any[];
    instagram: any[];
    total: number;
  };
  requiredCompetitors: {
    total: number;
    tiktok: number;
    instagram: number;
    planName: string;
  };
  canRegenerate: boolean;
  clientId: string | null;
  profile: any;
  billingPeriod: any;
  isContentAuditCompleted: boolean;
}

export function CompetitorAnalysisSection({
  analysisStatus,
  isLoadingAnalysisStatus,
  competitors,
  requiredCompetitors,
  canRegenerate,
  clientId,
  profile,
  billingPeriod,
  isContentAuditCompleted
}: CompetitorAnalysisSectionProps) {
  const { isStarterPlan } = useOutletContext<{ isStarterPlan: boolean }>();
  const isAnalysisInProgress = analysisStatus?.status === 'in_progress';
  const isAnalysisCompleted = analysisStatus?.status === 'completed';
  const isAnalysisFailed = analysisStatus?.status === 'failed';
  const hasEnoughCompetitors = competitors?.total >= requiredCompetitors.total;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-content-blue text-white font-bold text-xs sm:text-sm flex-shrink-0">
            3
          </div>
          <div>
            <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Step 3</h3>
            <h4 className="text-lg sm:text-xl font-bold text-gray-900">Competitor Analysis</h4>
            {clientId && (
              <p className="text-xs text-gray-500">Viewing client data</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          {isLoadingAnalysisStatus ? (
            <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-content-orange"></div>
          ) : isAnalysisCompleted ? (
            <>
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-xs sm:text-sm font-medium text-green-600">Completed</span>
            </>
          ) : isAnalysisInProgress ? (
            <>
              <Clock className="h-5 w-5 text-blue-500 animate-pulse" />
              <span className="text-xs sm:text-sm font-medium text-blue-600">In Progress</span>
            </>
          ) : isAnalysisFailed ? (
            <>
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <span className="text-xs sm:text-sm font-medium text-red-600">Failed</span>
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
        Learn from successful content in your niche by analyzing your competitors' top-performing videos from August 2025.
      </p>

      {/* Show step dependency warning if content audit not completed */}
      {!isContentAuditCompleted ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex items-center">
            <ExclamationTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 mr-2 flex-shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-medium text-red-800">Step 2 Required</p>
              <p className="text-xs sm:text-sm text-red-600">
                Complete your content audit (Step 2) before accessing competitor analysis.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-blue mr-2">1</span>
          Select competitors to analyze
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-blue mr-2">2</span>
          Our AI identifies successful patterns
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-blue mr-2">3</span>
          Get actionable insights to apply to your content this month
        </div>
      </div>

      {!isContentAuditCompleted ? (
        <button
          disabled
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed w-full justify-center text-sm sm:text-base"
        >
          Complete Step 2 First
        </button>
      ) : isAnalysisCompleted ? (
        <Link
          to={`/dashboard/competitor-analysis${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Users className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">View Analysis Results</span>
          <span className="sm:hidden">View Results</span>
        </Link>
      ) : isAnalysisInProgress ? (
        <Link
          to={`/dashboard/competitor-analysis${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Clock className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">View Progress</span>
          <span className="sm:hidden">View Progress</span>
        </Link>
      ) : (
        <Link
          to={`/dashboard/build-strategy/competitor-analysis${clientId ? `?client=${clientId}` : ''}`}
          className={`inline-flex items-center px-6 py-3 rounded-lg transition-colors w-full justify-center ${
            hasEnoughCompetitors
              ? 'bg-content-blue text-white hover:bg-content-blue/90 text-sm sm:text-base'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          onClick={(e) => {
            if (!hasEnoughCompetitors) {
              e.preventDefault();
            }
          }}
        >
          <Users className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">Start Competitor Analysis</span>
          <span className="sm:hidden">Start Analysis</span>
        </Link>
      )}

      {/* Upgrade prompt for Starter Plan users */}
      {isStarterPlan && !clientId && (
        <div className="mt-3 sm:mt-4 p-3 sm:p-4 border-t border-gray-200">
          <UpgradeToProButton 
            variant="banner" 
            message="Upgrade for More Competitor Analysis" 
            feature="6 competitors (60 videos) vs 4 competitors (40 videos)"
          />
        </div>
      )}
    </div>
  );
}