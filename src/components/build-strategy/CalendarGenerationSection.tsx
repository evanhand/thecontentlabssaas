import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Calendar, CheckCircle, Clock, AlertTriangle, ArrowRight, RefreshCw, Triangle as ExclamationTriangle } from 'lucide-react';
import { UpgradeToProButton } from '../UpgradeToProButton';

interface CalendarGenerationSectionProps {
  calendarGenerationStatus: any;
  isCalendarGenerating: boolean;
  isCalendarGenerationFailed: boolean;
  clientId: string | null;
  profile: any;
  canRegenerate: boolean;
  billingPeriod: any;
  navigate: (path: string) => void;
  onGenerateCalendar: () => void;
  isStrategyCompleted: boolean;
  isStarterPlanProp: boolean;
}

export function CalendarGenerationSection({
  calendarGenerationStatus,
  isCalendarGenerating,
  isCalendarGenerationFailed,
  clientId,
  profile,
  canRegenerate,
  billingPeriod,
  navigate,
  onGenerateCalendar,
  isStrategyCompleted,
  isStarterPlanProp
}: CalendarGenerationSectionProps) {
  const isStarterPlan = !!isStarterPlanProp;
  const isCompleted = calendarGenerationStatus?.status === 'completed';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-content-navy text-white font-bold text-xs sm:text-sm flex-shrink-0">
            5
          </div>
          <div>
            <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Step 5</h3>
            <h4 className="text-lg sm:text-xl font-bold text-gray-900">Content Calendar</h4>
            {clientId && (
              <p className="text-xs text-gray-500">Viewing client data</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          {isCompleted ? (
            <>
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-xs sm:text-sm font-medium text-green-600">Completed</span>
            </>
          ) : isCalendarGenerating ? (
            <>
              <Clock className="h-5 w-5 text-blue-500 animate-pulse" />
              <span className="text-xs sm:text-sm font-medium text-blue-600">In Progress</span>
            </>
          ) : isCalendarGenerationFailed ? (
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
        Plan and schedule your content for August 2025 with our intuitive calendar interface based on your strategy.
      </p>

      {/* Show step dependency warning if strategy not completed */}
      {!isStrategyCompleted ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex items-center">
            <ExclamationTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 mr-2 flex-shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-medium text-red-800">Step 4 Required</p>
              <p className="text-xs sm:text-sm text-red-600">
                Complete your strategy generation (Step 4) before creating your content calendar.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-navy mr-2">1</span>
          View your content strategy recommendations
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-navy mr-2">2</span>
          Schedule content on your calendar
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-navy mr-2">3</span>
          Track performance and adjust as needed
        </div>
      </div>

      {!isStrategyCompleted ? (
        <button
          disabled
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed w-full justify-center text-sm sm:text-base"
        >
          Complete Step 4 First
        </button>
      ) : isCompleted ? (
        <Link
          to={`/dashboard/calendar-v2${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Calendar className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">View Calendar</span>
          <span className="sm:hidden">View Calendar</span>
        </Link>
      ) : isCalendarGenerating ? (
        <Link
          to={`/dashboard/calendar-generation-status${clientId ? `?client=${clientId}` : ''}`}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Clock className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">View Progress</span>
          <span className="sm:hidden">View Progress</span>
        </Link>
      ) : (
        <button
          onClick={onGenerateCalendar}
          className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-navy text-white rounded-lg hover:bg-content-navy/90 transition-colors w-full justify-center text-sm sm:text-base"
        >
          <Calendar className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">Generate Calendar</span>
          <span className="sm:hidden">Generate</span>
        </button>
      )}
      
      {/* Upgrade prompt for Starter Plan users */}
      {isStarterPlan && !clientId && isCompleted && (
        <div className="mt-3 sm:mt-4 p-3 sm:p-4 border-t border-gray-200">
          <UpgradeToProButton 
            variant="banner" 
            message="Want More Calendar Content?" 
            feature="30 calendar items vs 21 on Starter"
          />
        </div>
      )}
    </div>
  );
}