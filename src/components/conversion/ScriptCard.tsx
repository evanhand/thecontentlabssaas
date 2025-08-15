import React from 'react';
import { Copy, Check, ArrowRight } from 'lucide-react';

interface Script {
  id: string;
  title: string;
  content: string;
  tags: string[];
}

interface ScriptCardProps {
  script: Script;
  isExpanded: boolean;
  isCopied: boolean;
  onCopy: () => void;
  onToggle: () => void;
}

const ScriptCard: React.FC<ScriptCardProps> = ({ script, isExpanded, isCopied, onCopy, onToggle }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h4 className="font-semibold text-content-navy">{script.title}</h4>
          <button
            onClick={onCopy}
            className="p-2 text-gray-500 hover:text-content-blue hover:bg-content-blue/5 rounded-lg transition-colors"
            title="Copy to clipboard"
          >
            {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        
        <div className="mb-3">
          <div className={`text-gray-600 text-sm ${isExpanded ? '' : 'line-clamp-3'}`}>
            {script.content}
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            {(script.tags || []).map((tag, index) => (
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

export default ScriptCard;