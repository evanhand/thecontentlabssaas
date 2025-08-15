import React from 'react';

interface Question {
  id: string;
  label: string;
  type?: 'text' | 'textarea' | 'multiselect' | 'singleselect';
  options?: { value: string; label: string }[];
  maxSelect?: number;
}

interface Section {
  title: string;
  questions: Question[];
}

interface OnboardingSectionProps {
  section: Section;
  responses: Record<string, string>;
  onResponseChange: (id: string, value: string) => void;
  readOnly?: boolean;
}

export function OnboardingSection({ 
  section, 
  responses, 
  onResponseChange, 
  readOnly = false 
}: OnboardingSectionProps) {
  const renderQuestion = (question: Question) => {
    const questionType = question.type || 'text';
    
    switch (questionType) {
      case 'textarea':
        return (
          <textarea
            id={question.id}
            value={responses[question.id] || ''}
            onChange={(e) => onResponseChange(question.id, e.target.value)}
            rows={6}
            className={`block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm resize-y min-h-[120px] ${
              readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
            }`}
            placeholder="Enter your response..."
            readOnly={readOnly}
          />
        );
        
      case 'multiselect':
        if (!question.options) return null;
        
        let selectedValues: string[] = [];
        try {
          const response = responses[question.id];
          if (response) {
            selectedValues = JSON.parse(response);
          }
        } catch (e) {
          selectedValues = [];
        }
        
        const handleMultiSelectChange = (optionValue: string, checked: boolean) => {
          let newValues = [...selectedValues];
          
          if (checked) {
            if (!newValues.includes(optionValue) && 
                (!question.maxSelect || newValues.length < question.maxSelect)) {
              newValues.push(optionValue);
            }
          } else {
            newValues = newValues.filter(v => v !== optionValue);
          }
          
          onResponseChange(question.id, JSON.stringify(newValues));
        };
        
        return (
          <div className="space-y-3">
            {question.options.map((option) => {
              const isChecked = selectedValues.includes(option.value);
              const isDisabled = readOnly || 
                (!isChecked && question.maxSelect && selectedValues.length >= question.maxSelect);
              
              return (
                <label
                  key={option.value}
                  className={`
                    flex items-center p-3 border rounded-lg cursor-pointer transition-all duration-200
                    ${isChecked 
                      ? 'border-content-blue bg-content-blue/5' 
                      : 'border-gray-200 hover:border-gray-300'
                    }
                    ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => handleMultiSelectChange(option.value, e.target.checked)}
                    disabled={isDisabled}
                    className="h-4 w-4 text-content-blue focus:ring-content-blue border-gray-300 rounded"
                  />
                  <span className="ml-3 text-sm text-gray-700">{option.label}</span>
                  {isChecked && (
                    <div className="ml-auto">
                      <div className="w-5 h-5 bg-content-blue rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  )}
                </label>
              );
            })}
            {question.maxSelect && (
              <p className="text-xs text-gray-500 mt-2">
                Select up to {question.maxSelect} option{question.maxSelect !== 1 ? 's' : ''}
                {selectedValues.length > 0 && ` (${selectedValues.length}/${question.maxSelect} selected)`}
              </p>
            )}
          </div>
        );
        
      case 'singleselect':
        if (!question.options) return null;
        
        const selectedValue = responses[question.id] || '';
        
        return (
          <div className="space-y-3">
            {question.options.map((option) => {
              const isSelected = selectedValue === option.value;
              
              return (
                <label
                  key={option.value}
                  className={`
                    flex items-center p-3 border rounded-lg cursor-pointer transition-all duration-200
                    ${isSelected 
                      ? 'border-content-blue bg-content-blue/5' 
                      : 'border-gray-200 hover:border-gray-300'
                    }
                    ${readOnly ? 'cursor-not-allowed opacity-50' : ''}
                  `}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={option.value}
                    checked={isSelected}
                    onChange={(e) => onResponseChange(question.id, e.target.value)}
                    disabled={readOnly}
                    className="h-4 w-4 text-content-blue focus:ring-content-blue border-gray-300"
                  />
                  <span className="ml-3 text-sm text-gray-700">{option.label}</span>
                  {isSelected && (
                    <div className="ml-auto">
                      <div className="w-5 h-5 bg-content-blue rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  )}
                </label>
              );
            })}
          </div>
        );
        
      case 'text':
      default:
        return (
          <input
            type="text"
            id={question.id}
            value={responses[question.id] || ''}
            onChange={(e) => onResponseChange(question.id, e.target.value)}
            className={`block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm ${
              readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:ring-content-blue focus:border-content-blue'
            }`}
            placeholder="Enter your response..."
            readOnly={readOnly}
          />
        );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <h2 className="text-lg font-medium text-gray-900 mb-6">{section.title}</h2>
      <div className="space-y-6">
        {section.questions.map((question) => (
          <div key={question.id}>
            <label htmlFor={question.id} className="block text-sm font-medium text-gray-700 mb-2">
              {question.label}
            </label>
            {renderQuestion(question)}
          </div>
        ))}
      </div>
    </div>
  );
}