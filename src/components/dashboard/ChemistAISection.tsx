import React, { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { FlaskRound as Flask, MessageSquare, Zap, ArrowRight, Send } from 'lucide-react';
import { UpgradeToProButton } from '../UpgradeToProButton';

interface ChemistAISectionProps {
  isStarterPlan: boolean;
}

export function ChemistAISection({ isStarterPlan }: ChemistAISectionProps) {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      // Navigate to chatbot page with the query as a URL parameter
      navigate(`/dashboard/chatbot?query=${encodeURIComponent(inputValue.trim())}`);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 sm:p-3 bg-content-purple/10 rounded-lg">
              <Flask className="h-5 w-5 sm:h-6 sm:w-6 text-content-purple" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">The Chemist AI</h2>
              <p className="text-sm text-gray-600">Your intelligent content assistant</p>
            </div>
          </div>
          <Link
            to="/dashboard/chatbot"
            className="text-content-purple hover:underline flex items-center text-xs sm:text-sm font-medium"
          >
            <span className="hidden sm:inline">Open Full Chat</span>
            <span className="sm:hidden">Chat</span>
            <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
          </Link>
        </div>
      </div>
      
      <div className="p-4 sm:p-6">
        <div className="bg-gradient-to-br from-content-navy/5 to-content-purple/5 rounded-xl p-4 sm:p-6 border border-content-purple/10">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">Ask The Chemist AI</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
            Get instant answers about content creation, strategy, or optimization. The Chemist AI is trained on data from thousands of successful content creators.
          </p>
          
          <form onSubmit={handleSubmit} className="relative">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything about content creation..."
              className="w-full pl-3 sm:pl-4 pr-10 sm:pr-12 py-2.5 sm:py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-purple focus:border-transparent shadow-sm text-sm sm:text-base"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="absolute right-1.5 sm:right-2 top-1.5 sm:top-2 p-1.5 sm:p-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </form>
          
          <div className="mt-3 sm:mt-4 flex flex-wrap gap-1.5 sm:gap-2">
            <button 
              onClick={() => navigate('/dashboard/chatbot?query=' + encodeURIComponent('Generate hook ideas for my next video'))}
              className="text-xs bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Generate hook ideas
            </button>
            <button 
              onClick={() => navigate('/dashboard/chatbot?query=' + encodeURIComponent('How can I improve my video retention'))}
              className="text-xs bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <span className="hidden sm:inline">Improve video retention</span>
              <span className="sm:hidden">Video retention</span>
            </button>
            <button 
              onClick={() => navigate('/dashboard/chatbot?query=' + encodeURIComponent('What content performs best on TikTok'))}
              className="text-xs bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <span className="hidden sm:inline">Best TikTok content</span>
              <span className="sm:hidden">TikTok tips</span>
            </button>
          </div>
        </div>
        
        {isStarterPlan && (
          <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200">
            <UpgradeToProButton 
              variant="inline" 
              message="Upgrade for priority AI responses"
            />
          </div>
        )}
      </div>
    </div>
  );
}