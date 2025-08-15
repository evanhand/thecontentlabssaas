import React from 'react';
import { Save, Send, Loader2 } from 'lucide-react';

interface OnboardingProgressProps {
  progress: number;
  onSave: (markAsSubmitted?: boolean) => Promise<void>;
  isSaving: boolean;
  readOnly: boolean;
  isSubmitted: boolean;
  onSubmitOnboarding: () => Promise<void>;
}

export function OnboardingProgress({
  progress,
  onSave,
  isSaving,
  readOnly,
  isSubmitted,
  onSubmitOnboarding
}: OnboardingProgressProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Progress</h3>
          <p className="text-sm text-gray-600">
            {progress}% complete ({Math.round((progress / 100) * 100)}% of questions answered)
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-content-blue">{progress}%</div>
        </div>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
        <div 
          className="bg-gradient-to-r from-content-blue to-content-purple h-3 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {!readOnly && (
        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          {/* Save Responses Button */}
          <button
            onClick={() => onSave(false)}
            disabled={isSaving}
            className="inline-flex items-center px-4 py-2 border border-content-blue text-content-blue bg-white rounded-lg hover:bg-content-blue/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isSaving ? (
              <>
                <Loader2 className="animate-spin h-4 w-4 mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Responses
              </>
            )}
          </button>
          
          {/* Submit Onboarding Button */}
          {!isSubmitted && progress >= 80 && (
            <button
              onClick={onSubmitOnboarding}
              disabled={isSaving}
              className="inline-flex items-center px-6 py-2 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
            >
              {isSaving ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Submit Onboarding
                </>
              )}
            </button>
          )}
        </div>
      )}
      
      {isSubmitted && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <Send className="h-4 w-4 text-green-600" />
              </div>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">
                Onboarding Submitted
              </h3>
              <p className="text-sm text-green-700 mt-1">
                Your responses have been submitted successfully.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}