import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SetupWizardStepWrapperProps {
  children: React.ReactNode;
  title: string;
  description: string;
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onBack: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  isNextDisabled?: boolean;
}

export function SetupWizardStepWrapper({
  children,
  title,
  description,
  currentStep,
  totalSteps,
  onNext,
  onBack,
  isFirstStep,
  isLastStep,
  isNextDisabled = false
}: SetupWizardStepWrapperProps) {
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Progress bar */}
      <div className="w-full bg-gray-100 h-2">
        <div 
          className="bg-gradient-to-r from-content-blue to-content-purple h-2 transition-all duration-300"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
      
      {/* Header */}
      <div className="p-8 border-b border-gray-100 bg-gradient-to-br from-gray-50 to-white">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <span className="text-sm font-medium px-3 py-1 bg-content-blue/10 text-content-blue rounded-full">
            Step {currentStep} of {totalSteps}
          </span>
        </div>
        <p className="text-gray-600">{description}</p>
      </div>
      
      {/* Content */}
      <div className="p-8 bg-white">
        {children}
      </div>
      
      {/* Navigation */}
      <div className="p-8 border-t border-gray-100 bg-gradient-to-br from-gray-50 to-white flex justify-between">
        {!isFirstStep ? (
          <button
            onClick={onBack}
            className="inline-flex items-center px-5 py-3 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue transition-all duration-200"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back
          </button>
        ) : (
          <div></div> // Empty div to maintain flex spacing
        )}
        
        <button
          onClick={onNext}
          disabled={isNextDisabled}
          className={`inline-flex items-center px-5 py-3 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-gradient-to-r from-content-blue to-content-purple hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue transition-all duration-200 ${isNextDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`}
        >
          {isLastStep ? 'Complete' : 'Next'}
          {!isLastStep && <ChevronRight className="h-4 w-4 ml-2" />}
        </button>
      </div>
    </div>
  );
}