import React, { useState, useEffect } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import { SETUP_WIZARD_STEPS } from '../../../constants/setupWizardQuestions';
import { useRef } from 'react';

interface ContentPillarsStepProps {
  formData: Record<string, any>;
  updateFormData: (key: string, value: any) => void;
}

export function ContentPillarsStep({ formData, updateFormData }: ContentPillarsStepProps) {
  // Initialize selectedPillars from formData only once
  const [selectedPillars, setSelectedPillars] = useState<string[]>(() => {
    try {
      return formData.content_pillars_selection ? JSON.parse(formData.content_pillars_selection) : [];
    } catch (e) {
      console.error('Error parsing content_pillars_selection:', e);
      return [];
    }
  });
  
  const contentPillarsQuestion = SETUP_WIZARD_STEPS.find(step => step.id === 'content-pillars')?.questions[0];
  const maxSelect = contentPillarsQuestion?.maxSelect || 3;
  const isInitialMount = useRef(true);
  const previousPillarsJSON = useRef<string>(JSON.stringify(selectedPillars));
  
  useEffect(() => {
    // Skip the first render to avoid unnecessary updates
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    
    // Only update if the content has actually changed
    const currentPillarsJSON = JSON.stringify(selectedPillars);
    if (currentPillarsJSON !== previousPillarsJSON.current) {
      previousPillarsJSON.current = currentPillarsJSON;
      updateFormData('content_pillars_selection', currentPillarsJSON);
    }
  }, [selectedPillars, updateFormData]);
  
  const togglePillar = (value: string) => {
    if (selectedPillars.includes(value)) {
      setSelectedPillars(selectedPillars.filter(pillar => pillar !== value));
    } else {
      if (selectedPillars.length < maxSelect) {
        setSelectedPillars([...selectedPillars, value]);
      }
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-50 to-white p-10 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center mb-6">
          <Lightbulb className="h-5 w-5 text-content-orange mr-3" />
          <label className="block text-lg font-medium text-gray-900">
            Select up to {maxSelect} content pillars that best represent your content strategy
          </label>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {contentPillarsQuestion?.options?.map((option) => {
            const isSelected = selectedPillars.includes(option.value);
            return (
              <div 
                key={option.value}
                className={`
                  relative p-4 rounded-lg border ${
                    isSelected 
                      ? 'border-content-blue ring-2 ring-content-blue/20' 
                      : 'border-gray-200 hover:border-content-blue/30'
                    } shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer`}
                onClick={() => togglePillar(option.value)}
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
                
                {isSelected && (
                  <div className="absolute top-1 right-1 w-5 h-5 bg-content-blue text-white rounded-full flex items-center justify-center text-xs font-bold">
                    {selectedPillars.indexOf(option.value) + 1}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        <p className="mt-4 text-sm text-gray-500 flex items-center">
          <Lightbulb className="h-3.5 w-3.5 mr-1.5 text-content-orange/70" />
          Selected: {selectedPillars.length}/{maxSelect}
        </p>
      </div>
    </div>
  );
}