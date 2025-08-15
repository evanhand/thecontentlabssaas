import React, { useState, useEffect, useRef } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { v4 as uuidv4 } from 'uuid';
import { 
  FlaskRound as Flask, 
  RefreshCw, 
  MessageSquare, 
  ChevronRight, 
  Search,
  ArrowRight,
  Lightbulb,
  History,
  Lock
} from 'lucide-react';
import { Chatbot, ChatbotRef } from '../components/Chatbot';
import { EXAMPLE_PROMPTS } from '../constants/examplePrompts';

interface OutletContext {
  activeSessionId: string | null;
  setActiveSessionId: (sessionId: string | null) => void;
  isHistorySidebarOpen: boolean;
  setIsHistorySidebarOpen: (open: boolean) => void;
}

function ChatbotDemo() {
  const { profile } = useAuth();
  const { 
    activeChatSessionId: activeSessionId, 
    setActiveChatSessionId: setActiveSessionId,
    isHistorySidebarOpen,
    setIsHistorySidebarOpen
  } = useOutletContext<OutletContext>();
  const [chatInputValue, setChatInputValue] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const [isScrolled, setIsScrolled] = useState(false); // This state is not used in the current ChatbotDemo.tsx
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const chatbotRef = React.useRef<ChatbotRef>(null);

  // Check subscription status
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stripe_user_subscriptions') 
        .select('subscription_status, price_id')
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: Boolean(profile?.id)
  });


  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Initialize session ID if not provided
  useEffect(() => {
    if (!activeSessionId) {
      setActiveSessionId(uuidv4());
    }
  }, [activeSessionId, setActiveSessionId]);

  // Filter prompts based on search term and selected category
  const filteredPrompts = React.useMemo(() => {
    let filtered = EXAMPLE_PROMPTS;
    
    if (selectedCategory) {
      filtered = filtered.filter(category => category.id === selectedCategory);
    }
    
    if (searchTerm) {
      return filtered.map(category => ({
        ...category,
        prompts: category.prompts.filter(prompt => 
          prompt.text.toLowerCase().includes(searchTerm.toLowerCase())
        )
      })).filter(category => category.prompts.length > 0);
    }
    
    return filtered;
  }, [searchTerm, selectedCategory]);

  const handlePromptClick = (promptText: string) => {
    setChatInputValue(promptText);
    setActiveTab('chat');
    
    // Use a timeout to ensure the tab switch and input value update happen first
    setTimeout(() => {
      if (chatbotRef.current) {
        chatbotRef.current.sendMessage();
      }
    }, 100);
  };

  return (
    <div className="flex flex-col h-screen">
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 bg-white">
          <button
            onClick={() => setIsHistorySidebarOpen(!isHistorySidebarOpen)}
            className={`
              flex-shrink-0 px-4 sm:px-6 py-3 sm:py-4 text-center font-medium text-sm transition-all duration-200 
              border-r border-gray-200 min-h-[60px] flex items-center justify-center
              ${isHistorySidebarOpen 
                ? 'bg-content-purple text-white' 
                : 'text-content-purple hover:text-content-purple/80 hover:bg-content-purple/5 bg-content-purple/10'
              }
            `}
          >
            <div className="flex flex-col items-center justify-center space-y-1">
              <History className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-xs font-medium">History</span>
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-all duration-200 ${
              activeTab === 'chat'
                ? 'text-content-navy border-b-2 border-content-navy'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-center">
              <MessageSquare className="h-4 w-4 mr-2" />
              <span>Chat with The Chemist</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('examples')}
            className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-all duration-200 ${
              activeTab === 'examples'
                ? 'text-content-navy border-b-2 border-content-navy'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-center">
              <Lightbulb className="h-4 w-4 mr-2" />
              <span>Example Prompts</span>
            </div>
          </button>
        </div>

        {/* Main content area */}
        <div className="flex-1 min-h-0 flex flex-col relative">
          {activeTab === 'chat' ? (
            <Chatbot 
              ref={chatbotRef}
              activeSessionId={activeSessionId} 
              setActiveSessionId={setActiveSessionId}
              inputValue={chatInputValue}
              setInputValue={setChatInputValue}
            />
          ) : (
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Search and Filter */}
              <div className="px-3 sm:px-6 pt-3 sm:pt-4 pb-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search example prompts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-purple focus:border-transparent shadow-sm text-sm sm:text-base"
                  />
                </div>
              </div>
              
              {/* Category Pills */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2 px-3 sm:px-6 pb-3 sm:pb-4 overflow-x-auto scrollbar-thin">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === null
                      ? 'bg-content-navy text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All Categories
                </button>
                {EXAMPLE_PROMPTS.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors flex items-center whitespace-nowrap ${
                      selectedCategory === category.id
                        ? `${category.bgColor} ${category.color}`
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <category.icon className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    {category.title}
                  </button>
                ))}
              </div>
              
              {/* Prompt Categories */}
              <div className="flex-1 overflow-y-auto">
                <div className="px-3 sm:px-6 pb-16 sm:pb-20">
                  <div className="space-y-8">
                    {filteredPrompts.length > 0 ? (
                      filteredPrompts.map((category) => (
                        <div key={category.id} className="space-y-3 sm:space-y-4">
                          <div className="flex items-center">
                            <div className={`p-1.5 sm:p-2 rounded-lg ${category.bgColor} ${category.color} mr-2 sm:mr-3`}>
                              <category.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                            </div>
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">{category.title}</h3>
                          </div>
                        
                          <div className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-2">
                            {category.prompts.map((prompt, index) => (
                              <button
                                key={index}
                                onClick={() => handlePromptClick(prompt.text)}
                                className="text-left p-3 sm:p-4 bg-white border border-gray-200 rounded-lg hover:border-content-purple/30 hover:shadow-md transition-all duration-200 group"
                              >
                                <p className="text-sm sm:text-base text-gray-800 mb-2 leading-snug">{prompt.text}</p>
                                <div className="text-content-purple text-xs sm:text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                                  Use this prompt
                                  <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4 group-hover:translate-x-1 transition-transform" />
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 sm:py-12 mb-16 sm:mb-20">
                        <div className="bg-gray-100 p-3 sm:p-4 rounded-full inline-flex mb-3 sm:mb-4">
                          <Search className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No prompts found</h3>
                        <p className="text-sm sm:text-base text-gray-600 mb-4">
                          Try adjusting your search or filter criteria
                        </p>
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setSelectedCategory(null);
                          }}
                          className="px-4 py-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors text-sm sm:text-base"
                        >
                          Clear filters
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}

export default ChatbotDemo;