import React from 'react';
import { Copy, Check, ArrowRight, Lightbulb, CheckCircle2 } from 'lucide-react';

interface Section {
  title: string;
  content: string;
}

interface Tactic {
  id: string;
  title: string;
  description: string;
  sections?: Section[];
  tips?: string[];
  tags: string[];
}

interface TacticCardProps {
  tactic: Tactic;
  isExpanded: boolean;
  isCopied: boolean;
  onCopy: () => void;
  onToggle: () => void;
}

const TacticCard: React.FC<TacticCardProps> = ({ tactic, isExpanded, isCopied, onCopy, onToggle }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h4 className="font-semibold text-content-navy">{tactic.title}</h4>
          <button
            onClick={onCopy}
            className="p-2 text-gray-500 hover:text-content-blue hover:bg-content-blue/5 rounded-lg transition-colors"
            title="Copy to clipboard"
          >
            {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-gray-600 text-sm mb-3">{tactic.description}</p>
          
          {isExpanded && (
            <div className="space-y-4 animate-fade-in">
              {tactic.sections && tactic.sections.map((section, index) => (
                <div key={index} className="space-y-2">
                  <h5 className="font-medium text-content-navy">{section.title}:</h5>
                  <div className="bg-gradient-to-r from-gray-50 to-white rounded-lg p-4 border border-gray-100 shadow-sm">
                    <div className="whitespace-pre-line text-gray-800 text-sm">
                      {section.content}
                    </div>
                  </div>
                </div>
              ))}
              
              {tactic.tips && (
                <div className="bg-content-blue/5 rounded-lg p-4 border border-content-blue/10">
                  <h5 className="font-medium text-content-navy flex items-center mb-2">
                    <Lightbulb className="h-4 w-4 mr-2 text-content-blue" />
                    Pro Tips:
                  </h5>
                  <ul className="space-y-2">
                    {tactic.tips.map((tip, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle2 className="h-4 w-4 text-content-blue mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            {(tactic.tags || []).map((tag, index) => (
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

export default TacticCard;