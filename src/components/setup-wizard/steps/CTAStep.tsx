import React from 'react';
import { Check, Target } from 'lucide-react';
import { SETUP_WIZARD_STEPS } from '../../../constants/setupWizardQuestions';

interface CTAStepProps {
  formData: Record<string, any>;
  updateFormData: (key: string, value: any) => void;
}

export function CTAStep({ formData, updateFormData }: CTAStepProps) {
  const ctaQuestion = SETUP_WIZARD_STEPS.find(step => step.id === 'cta')?.questions[0];
  
  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center mb-6">
        <Target className="h-5 w-5 text-content-blue mr-3" />
        <label className="block text-lg font-medium text-gray-900">
          What is the primary call-to-action you want viewers to take?
        </label>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {ctaQuestion?.options?.map((option) => {
          const isSelected = formData.primary_cta_selection === option.value;
          return (
            <div 
              key={option.value}
              onClick={() => updateFormData('primary_cta_selection', option.value)}
              className={`
                p-4 rounded-lg border cursor-pointer transition-all duration-200
                ${isSelected 
                  ? 'border-content-blue bg-content-blue/5 ring-2 ring-content-blue/20 shadow-md' 
                  : 'border-gray-200 hover:border-content-blue/30 hover:bg-gray-50'
                }
              `}
            >
              <div className="flex items-center">
                <div className={`
                  w-5 h-5 rounded-full border flex items-center justify-center mr-3
                  ${isSelected ? 'border-content-blue bg-content-blue text-white' : 'border-gray-300'}
                `}>
                  {isSelected && <Check className="h-3 w-3" />}
                </div>
                <span className={`text-sm font-medium ${isSelected ? 'text-content-blue' : 'text-gray-700'}`}>
                  {option.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}