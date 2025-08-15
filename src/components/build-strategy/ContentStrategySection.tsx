import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Layers, CheckCircle, Clock, AlertTriangle, ArrowRight, RefreshCw, ChevronDown, Triangle as ExclamationTriangle } from 'lucide-react';
import { UpgradeToProButton } from '../UpgradeToProButton';

interface ContentStrategySectionProps {
  contentStrategy: any;
  isGenerating: boolean;
  hasFailed: boolean;
  isLoading: boolean;
  clientId: string | null;
  profile: any;
  selectedMonth: string;
  availableMonths: string[];
  formatMonth: (month: string) => string;
  showMonthSelector: boolean;
  setShowMonthSelector: (show: boolean) => void;
  setSelectedMonth: (month: string) => void;
  billingPeriod: any;
  canRegenerate: boolean;
  onGenerateStrategy: () => void;
  isAnalysisCompleted: boolean;
  isStarterPlanProp: boolean;
}

export function ContentStrategySection({
  contentStrategy,
  isGenerating,
  hasFailed,
  isLoading,
  clientId,
  profile,
  selectedMonth,
  availableMonths,
  formatMonth,
  showMonthSelector,
  setShowMonthSelector,
  setSelectedMonth,
  billingPeriod,
  canRegenerate,
  onGenerateStrategy,
  isAnalysisCompleted,
  isStarterPlanProp
}: ContentStrategySectionProps) {
  const isStarterPlan = !!isStarterPlanProp;
  const isCompleted = contentStrategy?.generation_status === 'completed';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-content-purple text-white font-bold text-xs sm:text-sm flex-shrink-0">
            4
          </div>
          <div>
            <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Step 4</h3>
            <h4 className="text-lg sm:text-xl font-bold text-gray-900">Generate Strategy</h4>
            {clientId && (
              <p className="text-xs text-gray-500">Viewing client data</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 sm:space-x-4 self-start sm:self-auto">
          <div className="flex items-center space-x-1 sm:space-x-2">
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-content-blue"></div>
            ) : isCompleted ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-xs sm:text-sm font-medium text-green-600">Completed</span>
              </>
            ) : isGenerating ? (
              <>
                <Clock className="h-5 w-5 text-blue-500 animate-pulse" />
                <span className="text-xs sm:text-sm font-medium text-blue-600">In Progress</span>
              </>
            ) : hasFailed ? (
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
      </div>

      <p className="text-sm sm:text-base text-gray-600 mb-4">
        Generate a personalized content strategy for August 2025 based on your audit results and competitor insights.
      </p>

      {/* Show step dependency warning if competitor analysis not completed */}
      {!isAnalysisCompleted ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex items-center">
            <ExclamationTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 mr-2 flex-shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-medium text-red-800">Step 3 Required</p>
              <p className="text-xs sm:text-sm text-red-600">
                Complete your competitor analysis (Step 3) before generating your strategy.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-purple mr-2">1</span>
          AI combines all insights and data
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-purple mr-2">2</span>
          Creates a 30-day content strategy
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-purple mr-2">3</span>
          Includes frameworks, hooks, and captions
        </div>
      </div>

      {!isAnalysisCompleted ? (
        <button
          disabled
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed w-full justify-center text-sm sm:text-base"
        >
          Complete Step 3 First
        </button>
      ) : isCompleted ? (
        <Link
          to={`/dashboard/content-strategy${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Layers className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">View Your Content Strategy Recommendations</span>
          <span className="sm:hidden">View Strategy</span>
        </Link>
      ) : isGenerating ? (
        <Link
          to={`/dashboard/content-strategy${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Clock className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">View Progress</span>
          <span className="sm:hidden">View Progress</span>
        </Link>
      ) : (
        <button
          onClick={onGenerateStrategy}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Layers className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">Generate Strategy</span>
          <span className="sm:hidden">Generate</span>
        </button>
      )}
    </div>
  );
}