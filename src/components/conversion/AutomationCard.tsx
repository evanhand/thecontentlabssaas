import React from 'react';
import { Copy, Check, ArrowRight } from 'lucide-react';

interface Automation {
  id: string;
  title: string;
  description: string;
  steps?: string[];
  example?: string;
  tags: string[];
}

interface AutomationCardProps {
  automation: Automation;
  isExpanded: boolean;
  isCopied: boolean;
  onCopy: () => void;
  onToggle: () => void;
}

const AutomationCard: React.FC<AutomationCardProps> = ({ automation, isExpanded, isCopied, onCopy, onToggle }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h4 className="font-semibold text-content-navy">{automation.title}</h4>
          <button
            onClick={onCopy}
            className="p-2 text-gray-500 hover:text-content-blue hover:bg-content-blue/5 rounded-lg transition-colors"
            title="Copy to clipboard"
          >
            {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-gray-600 text-sm mb-3">{automation.description}</p>
          
          {isExpanded && (
            <div className="space-y-4 animate-fade-in">
              {automation.steps && automation.steps.length > 0 && (
                <div className="space-y-3">
                  <h5 className="font-medium text-content-navy">Steps:</h5>
                  <div className="space-y-2">
                    {automation.steps.map((step, index) => (
                      <div key={index} className="flex items-start">
                        <div className="flex-shrink-0 w-6 h-6 bg-content-blue/10 rounded-full flex items-center justify-center text-content-blue font-medium text-sm mr-3 mt-0.5">
                          {index + 1}
                        </div>
                        <div className="text-gray-700 text-sm">{step}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {automation.example && (
                <div className="bg-gray-50 rounded-lg p-4 mb-3 whitespace-pre-line text-gray-800 font-mono text-sm">
                  {automation.example}
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            {automation.tags && automation.tags.length > 0 && automation.tags.map((tag, index) => (
              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                {tag}
              </span>
            ))}
          </div>
          <button
            onClick={onToggle}
            className="text-content-blue text-sm font-medium hover:underline flex items-center"
          >
            {isExpanded ? 'Show less' : 'Show more'}
            <ArrowRight className="h-3 w-3 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutomationCard;