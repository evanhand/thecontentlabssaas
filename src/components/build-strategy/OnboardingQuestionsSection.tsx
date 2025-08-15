import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, CheckCircle, Eye } from 'lucide-react';

interface OnboardingQuestionsSectionProps {
  clientId: string | null;
  profile: any;
}

export function OnboardingQuestionsSection({ clientId, profile }: OnboardingQuestionsSectionProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-content-blue text-white font-bold text-xs sm:text-sm flex-shrink-0">
            1
          </div>
          <div>
            <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Step 1</h3>
            <h4 className="text-lg sm:text-xl font-bold text-gray-900">Onboarding Questions</h4>
            {clientId && (
              <p className="text-xs text-gray-500">Viewing client data</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <CheckCircle className="h-5 w-5 text-green-500" />
          <span className="text-xs sm:text-sm font-medium text-green-600">Completed</span>
        </div>
      </div>

      <p className="text-sm sm:text-base text-gray-600 mb-4">
        Tell us about your business, audience, and content goals to help us create a personalized strategy.
      </p>

      <div className="space-y-2 mb-4 sm:mb-6">
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-blue mr-2">1</span>
          Answer questions about your business and brand
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-blue mr-2">2</span>
          Define your target audience and content goals
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-700">
          <span className="text-content-blue mr-2">3</span>
          Identify your brand voice and call-to-action strategy
        </div>
      </div>

      <Link
        to={`/dashboard/onboarding${clientId ? `?client=${clientId}` : ''}`}
        className="inline-flex items-center px-4 sm:px-6 py-2.5 sm:py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-colors w-full justify-center text-sm sm:text-base"
      >
        <Eye className="h-4 w-4 mr-1.5 sm:mr-2" />
        <span className="hidden sm:inline">View Onboarding Responses</span>
        <span className="sm:hidden">View Responses</span>
      </Link>
    </div>
  );
}