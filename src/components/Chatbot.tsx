import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Send, Loader2, Bot, User, Copy, Check, RefreshCw, FlaskRound as Flask, Calendar, ArrowUp, ArrowDown, MessageSquare, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useSearchParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

interface ChatbotProps {
  activeSessionId: string | null;
  setActiveSessionId: (sessionId: string | null) => void;
  inputValue: string;
  setInputValue: (value: string) => void;
  onSendMessage?: () => void;
}

export interface ChatbotRef {
  sendMessage: () => void;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ChatMessage {
  id: string;
  user_id: string;
  sender: 'user' | 'bot';
  content: string;
  created_at: string;
  session_id?: string;
}

interface ChatSession {
  id: string;
  date: string;
  messages: Message[];
  preview: string;
}

export const Chatbot = forwardRef<ChatbotRef, ChatbotProps>(({ activeSessionId, setActiveSessionId, inputValue, setInputValue }: ChatbotProps, ref) => {
  const { profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('query');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // This state is for the message sending process
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentPopupMessage, setCurrentPopupMessage] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const inputAreaRef = useRef<HTMLDivElement>(null);
  const [inputAreaHeight, setInputAreaHeight] = useState(0);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const chatContainerRef = React.useRef<HTMLDivElement>(null);

  const [isScrolledToBottom, setIsScrolledToBottom] = useState(true);
  const initialQueryProcessedRef = useRef<boolean>(false);
  
  // Update the input value when it changes from parent
  useEffect(() => {
    if (inputValue !== undefined) {
      // Input value is controlled by parent
    }
  }, [inputValue]);
  
  // Memoize handleSendMessage to prevent unnecessary re-renders
  const handleSendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;

    if (!profile?.id) {
      // Handle case where user is not logged in
      alert("Please log in to send messages");
      return;
    }
    
    // Add user message to chat
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue(''); // Clear the input after sending
    setIsLoading(true);
    
    // Clear the query parameter if this was triggered by initialQuery
    const wasInitialQuery = initialQuery && !initialQueryProcessedRef.current;
    if (wasInitialQuery) {
      initialQueryProcessedRef.current = true;
      setSearchParams(params => {
        params.delete('query');
        return params;
      });
    }
    
    // Save user message to Supabase
    try {
      const { error: insertError } = await supabase
        .from('chat_messages')
        .insert({
          user_id: profile.id,
          sender: 'user',
          content: userMessage.text, 
          session_id: activeSessionId || null
        });
        
      if (insertError) {
        console.error('Error saving user message:', insertError);
      }
    } catch (err) { 
      console.error('Error in saving user message:', err);
    }
    
    try {
      // Get the current session to extract the access token
      const { data: sessionData } = await supabase.auth.getSession();
      const sessionId = sessionData?.session?.access_token || null;
      
      // Create an AbortController with a 4-minute timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 240000); // 4 minutes in milliseconds
      
      // Direct call to n8n webhook
      const webhookUrl = "https://evhand.app.n8n.cloud/webhook/6f5809a8-d9ad-4326-9e4e-5606748f45bd";
      
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.text,
          timestamp: new Date().toISOString(),
          source: "content-labs-web",
          userId: profile?.id || null,
          userEmail: profile?.email || null,
          userName: profile?.full_name || null,
          sessionId: activeSessionId
        }),
        signal: controller.signal
      });
      
      // Clear the timeout since the request completed
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Webhook returned ${response.status}: ${await response.text()}`);
      }
      
      // Get response as plain text instead of JSON
      const responseText = await response.text();
      
      // Add bot response to chat
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText || "Sorry, I couldn't process your request.",
        sender: 'bot',
        timestamp: new Date(),
      };
      
      // Save bot message to Supabase
      try {
        const { error: insertError } = await supabase
          .from('chat_messages')
          .insert({
            user_id: profile.id,
            sender: 'bot',
            content: botMessage.text, 
            session_id: activeSessionId || null
          });
          
        if (insertError) {
          console.error('Error saving bot message:', insertError);
        }
      } catch (err) {
        console.error('Error in saving bot message:', err);
      }
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Check if this is an abort error (timeout)
      let errorMessage = "Sorry, there was an error processing your message. Please try again later.";
      
      if (error instanceof DOMException && error.name === 'AbortError') {
        errorMessage = "The request took too long to complete. This might be due to high server load or connectivity issues. Please try again later.";
      } else if (error instanceof Error) {
        console.error('Error details:', error.message);
      }
      
      // Add error message
      const botErrorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: errorMessage,
        sender: 'bot',
        timestamp: new Date(),
      }; 
      
      setMessages(prev => [...prev, botErrorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, initialQuery, profile, setSearchParams, activeSessionId]);
  
  // Expose the send message function to parent components
  useImperativeHandle(ref, () => ({
    sendMessage: () => {
      if (inputValue.trim()) {
        // Create a proper synthetic event
        const syntheticEvent = {
          preventDefault: () => {},
          stopPropagation: () => {},
          target: null,
          currentTarget: null,
          type: 'submit'
        } as React.FormEvent;
        handleSendMessage(syntheticEvent);
      }
    }
  }), [inputValue, handleSendMessage]);
  
  // Initialize inputValue from initialQuery if provided
  useEffect(() => {
    if (initialQuery && !initialQueryProcessedRef.current) {
      setInputValue(initialQuery);
    }
  }, [initialQuery, setInputValue]);
  
  // Ensure the chat container takes full height on mobile
  useEffect(() => {
    const adjustHeight = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };
    
    adjustHeight();
    window.addEventListener('resize', adjustHeight);
    return () => window.removeEventListener('resize', adjustHeight);
  }, []);
  
  // Array of popup messages to cycle through
  const popupMessages = [
    "Searching the database...",
    "Pulling best performing videos...",
    "Analyzing content patterns...",
    "Examining hook strategies...",
    "Reviewing engagement metrics...",
    "Identifying viral trends...",
    "Extracting script structures...",
    "Evaluating audience reactions...",
    "Checking performance data...",
    "Finding similar content examples...",
    "Comparing with top creators...",
    "Calculating engagement rates...",
    "Assessing content frameworks...",
    "Determining optimal formats...",
    "Analyzing caption strategies...",
    "Evaluating hashtag performance...",
    "Checking content pillars...",
    "Formulating recommendations...",
    "Crafting personalized advice...",
    "Generating data-backed insights..."
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 10;
      setIsScrolledToBottom(isAtBottom);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Measure input area height dynamically
  useEffect(() => {
    const measureInputHeight = () => {
      if (inputAreaRef.current) {
        const height = inputAreaRef.current.offsetHeight;
        setInputAreaHeight(height);
      }
    };

    // Initial measurement
    measureInputHeight();

    // Set up ResizeObserver to watch for changes in input area size
    const resizeObserver = new ResizeObserver(() => {
      measureInputHeight();
    });

    if (inputAreaRef.current) {
      resizeObserver.observe(inputAreaRef.current);
    }

    // Also measure on window resize
    window.addEventListener('resize', measureInputHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measureInputHeight);
    };
  }, []);

  // Re-measure when input value changes (textarea height might change)
  useEffect(() => {
    const measureInputHeight = () => {
      if (inputAreaRef.current) {
        const height = inputAreaRef.current.offsetHeight;
        setInputAreaHeight(height);
      }
    };

    // Small delay to ensure textarea has adjusted its height
    const timeoutId = setTimeout(measureInputHeight, 10);
    return () => clearTimeout(timeoutId);
  }, [inputValue]);

  // Fetch chat history on component mount
  useEffect(() => {
    const fetchChatHistory = async () => {
      if (!profile?.id) return;
      
      try {
        let query;
        
        if (activeSessionId) {
          // Fetch messages for specific session
          query = supabase
            .from('chat_messages')
            .select('*')
            .eq('user_id', profile.id)
            .eq('session_id', activeSessionId)
            .order('created_at', { ascending: true });
        } else {
          // Fetch messages without session_id (default session)
          query = supabase
            .from('chat_messages')
            .select('*')
            .eq('user_id', profile.id)
            .is('session_id', null)
            .order('created_at', { ascending: true });
        }
        
        setIsLoadingHistory(true);
        
        const { data, error } = await query;
        
        if (error) {
          console.error('Error fetching chat history:', error);
          setIsLoadingHistory(false);
          return;
        }
        
        if (data && data.length > 0) {
          // Convert Supabase data to Message format
          const formattedMessages: Message[] = data.map((msg: ChatMessage) => ({
            id: msg.id,
            text: msg.content,
            sender: msg.sender as 'user' | 'bot',
            timestamp: new Date(msg.created_at),
          }));
          
          setMessages(formattedMessages);
        } else {
          // No messages found, show welcome message
          setMessages([{
            id: 'welcome',
            text: "Hi there! I'm The Chemist AI, your content creation assistant. How can I help you today? Ask me about content strategy, hook ideas, or audience growth tactics.",
            sender: 'bot',
            timestamp: new Date(),
          }]);
        }
      } catch (err) {
        console.error('Error in fetchChatHistory:', err);
        // Show welcome message on error
        setMessages([{
          id: 'welcome',
          text: "Hi there! I'm The Chemist AI, your content creation assistant. How can I help you today? Ask me about content strategy, hook ideas, or audience growth tactics.",
          sender: 'bot',
          timestamp: new Date(),
        }]);
      } finally {
        setIsLoadingHistory(false);
      }
    };
    
    fetchChatHistory();
  }, [profile?.id, activeSessionId]);

  // Auto-resize textarea as user types
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const adjustHeight = () => {
      // Reset height to auto first to get accurate scrollHeight
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    };
    
    textarea.addEventListener('input', adjustHeight);
    
    // Initial adjustment
    adjustHeight();
    
    return () => {
      textarea.removeEventListener('input', adjustHeight);
    };
  }, [inputValue]);
  
  // Add scroll event listener to chat container
  useEffect(() => {
    const container = chatContainerRef.current;
    if (container) container.addEventListener('scroll', handleScroll);
    return () => { if (container) container.removeEventListener('scroll', handleScroll); };
  }, []);
  
  // Auto-submit the initial query if provided 
  useEffect(() => {
    if (initialQuery && !isLoading && !initialQueryProcessedRef.current && inputValue === initialQuery) {
      handleSendMessage(new Event('submit') as React.FormEvent);
    }
  }, [initialQuery, isLoading, handleSendMessage, inputValue]);

  // Popup message cycling effect
  useEffect(() => {
    let intervalId: number | null = null;
    
    if (isLoading) {
      setShowPopup(true);
      setCurrentPopupMessage(popupMessages[0]);
      setMessageIndex(0);
      
      intervalId = window.setInterval(() => {
        setMessageIndex(prevIndex => {
          const nextIndex = (prevIndex + 1) % popupMessages.length;
          setCurrentPopupMessage(popupMessages[nextIndex]);
          return nextIndex;
        });
      }, 2000); // Change message every 2 seconds
    } else {
      setShowPopup(false);
    }
    
    return () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
    };
  }, [isLoading]);

  const handleCopyMessage = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Format message text to convert **text** to bold, *text* to italic, and [text](url) to hyperlinks
  const formatMessageText = (text: string) => {
    // First, handle bold text
    let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Then, handle italic text (single asterisks)
    formattedText = formattedText.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Then, handle headings (### Heading)
    formattedText = formattedText.replace(/###\s+(.*?)(?:\n|$)/g, '<h3 class="text-lg font-bold my-2">$1</h3>');
    
    // Finally, handle hyperlinks [text](url)
    formattedText = formattedText.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-content-blue hover:underline">$1</a>');
    
    return formattedText;
  };

  const handleReset = () => {
    const newSessionId = uuidv4(); // Generate a new session ID for a fresh start
    setActiveSessionId(newSessionId);
    setMessages([
      {
        id: 'welcome',
        text: "Hi there! I'm The Chemist AI, your content creation assistant. How can I help you today? Ask me about content strategy, hook ideas, or audience growth tactics.",
        sender: 'bot',
        timestamp: new Date(),
      }
    ]);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 to-white relative overflow-hidden" data-chatbot-component>

      {/* Chat header */}
      <div className="bg-gradient-to-r from-content-navy to-content-purple text-white p-4 sm:p-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/30">
            <Flask className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-base sm:text-lg text-white">The Chemist AI</h3>
            <p className="text-xs text-white/70">Transforming ideas into content formulas</p>
          </div>
        </div>
        <button 
          onClick={handleReset}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
          title="Reset conversation"
        >
          <RefreshCw className="h-5 w-5 text-white/80 hover:text-white" />
        </button>
      </div>

      {/* Messages container - scrollable middle section */}
      <div 
        ref={chatContainerRef} 
        className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gradient-to-br from-gray-50 to-white" 
        style={{ paddingBottom: `${inputAreaHeight + 16}px` }}
        onScroll={handleScroll}
      >
        <div className="space-y-6 sm:space-y-8">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} group`}
                >
                  <div className={`flex items-start max-w-[90%] sm:max-w-[85%] ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center mt-1 mx-2
                      ${message.sender === 'user' 
                        ? 'bg-content-navy text-white' 
                        : 'bg-content-purple/10 text-content-purple border border-content-purple/20'}`}
                    >
                      {message.sender === 'user' ? (
                        <User className="h-4 w-4 sm:h-5 sm:w-5" />
                      ) : (
                        <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
                      )}
                    </div>
                    
                    <div
                      className={`relative rounded-2xl p-3 sm:p-5 shadow-md ${
                        message.sender === 'user'
                          ? 'bg-content-navy text-white rounded-tr-none'
                          : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                      }`}
                    >
                      <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleCopyMessage(message.text, message.id)}
                          className={`p-1.5 rounded-full -mt-2 -mr-2 ${
                            message.sender === 'user' 
                              ? 'bg-white/20 hover:bg-white/30 text-white' 
                              : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                          }`}
                          title="Copy message"
                        >
                          {copiedId === message.id ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      
                      <div 
                        className="text-sm sm:text-base whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{ __html: formatMessageText(message.text) }}
                      />
                      
                      <div className="mt-2 flex justify-between items-center">
                        <span className={`text-xs ${message.sender === 'user' ? 'text-white/60' : 'text-gray-500'}`}>
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Loading message bubble */}
              {isLoadingHistory && (
                <div className="flex justify-center my-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-content-blue"></div>
                </div>
              )}
              
              {showPopup && (
                <div className="flex justify-start group">
                  <div className="flex items-start max-w-[90%] sm:max-w-[85%]">
                    <div className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center mt-1 mx-2 bg-content-purple/10 text-content-purple border border-content-purple/20">
                      <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="relative rounded-2xl p-3 sm:p-5 shadow-md bg-white border border-gray-200 text-gray-800 rounded-tl-none">
                      <div className="flex items-center space-x-3">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-400/20 border-t-gray-600"></div>
                        <p className="text-sm sm:text-base">{currentPopupMessage}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
              
              {/* Scroll to bottom button */}
              {!isScrolledToBottom && messages.length > 5 && (
                <button 
                  onClick={scrollToBottom}
                  className="fixed bottom-28 right-8 p-3 bg-content-blue text-white rounded-full shadow-lg hover:bg-content-blue/90 transition-colors z-10"
                >
                  <ArrowDown className="h-5 w-5" />
                </button>
              )}
        </div>
      </div>
      
      {/* Input area - fixed at bottom with shadow */}
      <div ref={inputAreaRef} className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 border-t border-gray-200 bg-white shadow-lg z-20">
        <form onSubmit={handleSendMessage} className="relative">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask The Chemist AI anything about content creation..."
            className="w-full border border-gray-300 rounded-lg pl-4 sm:pl-5 pr-12 sm:pr-16 py-3 sm:py-4 focus:outline-none focus:ring-2 focus:ring-content-purple focus:border-transparent shadow-sm resize-none min-h-[48px] sm:min-h-[56px] max-h-[250px] overflow-y-auto text-sm sm:text-base"
            disabled={isLoading}
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!isLoading && inputValue.trim()) {
                  handleSendMessage(e);
                }
              }
            }}
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-content-navy to-content-purple text-white p-2 sm:p-2.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
            ) : (
              <Send className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </button>
        </form>
        <p className="text-xs text-gray-500 mt-3 sm:mt-4 text-center">
          The Chemist AI is trained on data from thousands of successful content creators to provide you with data-backed recommendations.
        </p>
      </div>
    </div>
  );
});