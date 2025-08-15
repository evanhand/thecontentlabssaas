import React from 'react';
import { Check, MessageSquare } from 'lucide-react';
import { SETUP_WIZARD_STEPS } from '../../../constants/setupWizardQuestions';

interface BrandVoiceStepProps {
  formData: Record<string, any>;
  updateFormData: (key: string, value: any) => void;
}

export function BrandVoiceStep({ formData, updateFormData }: BrandVoiceStepProps) {
  const brandVoiceQuestion = SETUP_WIZARD_STEPS.find(step => step.id === 'brand-voice')?.questions[0];
  
  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center mb-6">
        <MessageSquare className="h-5 w-5 text-content-purple mr-3" />
        <label className="block text-lg font-medium text-gray-900">
          How would you describe your brand's voice tone?
        </label>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {brandVoiceQuestion?.options?.map((option) => {
          const isSelected = formData.brand_voice_tone_selection === option.value;
          return (
            <div 
              key={option.value}
              onClick={() => updateFormData('brand_voice_tone_selection', option.value)}
              className={`
                p-4 rounded-lg border cursor-pointer transition-all duration-200
                ${isSelected 
                  ? 'border-content-purple bg-content-purple/5 ring-2 ring-content-purple/20 shadow-md' 
                  : 'border-gray-200 hover:border-content-purple/30 hover:bg-gray-50'
                }
              `}
            >
              <div className="flex items-center">
                <div className={`
                  w-5 h-5 rounded-full border flex items-center justify-center mr-3
                  ${isSelected ? 'border-content-purple bg-content-purple text-white' : 'border-gray-300'}
                `}>
                  {isSelected && <Check className="h-3 w-3" />}
                </div>
                <span className={`text-sm font-medium ${isSelected ? 'text-content-purple' : 'text-gray-700'}`}>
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