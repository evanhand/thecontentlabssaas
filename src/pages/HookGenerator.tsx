import React, { useState, useRef, useEffect } from 'react';
import { Lightbulb, ExternalLink, Copy, Check, ArrowRight, RefreshCw, Send, MessageSquare } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { v4 as uuidv4 } from 'uuid';
import { useOutletContext, useNavigate, Link } from 'react-router-dom';

interface OutletContext {
  activeChatSessionId: string | null;
  setActiveChatSessionId: (sessionId: string | null) => void;
}

function HookGenerator() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { activeChatSessionId, setActiveChatSessionId } = useOutletContext<OutletContext>();

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [promptSentMessage, setPromptSentMessage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Ensure activeChatSessionId is initialized
  useEffect(() => {
    if (!activeChatSessionId) {
      setActiveChatSessionId(uuidv4());
    }
  }, [activeChatSessionId, setActiveChatSessionId]);

  const handleSendMessage = async (promptText: string) => {
    if (!promptText.trim()) return;

    if (!profile?.id) {
      setPromptSentMessage("Please log in to send messages.");
      setTimeout(() => setPromptSentMessage(null), 3000);
      return;
    }

    setIsLoading(true);
    setPromptSentMessage(null); // Clear previous messages

    try {
      // Save user message to Supabase
      const userMessage = {
        user_id: profile.id,
        sender: 'user',
        content: promptText,
        session_id: activeChatSessionId || uuidv4() // Use current session or new one
      };

      const { error: insertError } = await supabase
        .from('chat_messages')
        .insert(userMessage);

      if (insertError) {
        console.error('Error saving user message:', insertError);
        throw new Error('Failed to save message to database.');
      }

      // Call n8n webhook for Chemist AI
      const webhookUrl = "https://evhand.app.n8n.cloud/webhook/6f5809a8-d9ad-4326-9e4e-5606748f45bd"; // Chemist AI webhook

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: promptText,
          timestamp: new Date().toISOString(),
          source: "content-labs-web-hook-generator",
          userId: profile?.id || null,
          userEmail: profile?.email || null,
          userName: profile?.full_name || null,
          sessionId: activeChatSessionId
        }),
      });

      if (!response.ok) {
        throw new Error(`Webhook returned ${response.status}: ${await response.text()}`);
      }

      // No need to process bot response here, it will be in the main chat
      setInputValue('');
      setPromptSentMessage("Prompt sent! Check 'The Chemist AI' chat for the response.");
      setTimeout(() => setPromptSentMessage(null), 5000);

    } catch (error) {
      console.error('Error sending prompt:', error);
      setPromptSentMessage(`Error sending prompt: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setTimeout(() => setPromptSentMessage(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const adjustHeight = () => {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    };
    textarea.addEventListener('input', adjustHeight);
    adjustHeight(); // Initial adjustment
    return () => textarea.removeEventListener('input', adjustHeight);
  }, [inputValue]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-content-orange/10 rounded-lg">
          <Lightbulb className="h-6 w-6 text-content-orange" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Hook Generator</h1>
          <p className="text-sm text-gray-600">Create attention-grabbing hooks for your content</p>
        </div>
      </div>

      {/* Prompt Chemist AI Section */}
      <div className="bg-gradient-to-br from-content-orange/5 to-content-purple/5 rounded-xl p-6 border border-content-purple/10">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Generate Hooks with The Chemist AI</h3>
        <p className="text-gray-600 mb-4">
          Describe your content topic, niche, and target audience, and our AI will generate attention-grabbing hooks for you.
          The full response will be available in the <Link to="/dashboard/chatbot" className="text-content-purple hover:underline">Chemist AI chat</Link>.
        </p>
        
        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }} className="relative">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="e.g., 'Generate 5 hook ideas for a video about productivity tools for busy entrepreneurs.'"
            className="w-full pl-4 pr-12 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-content-purple focus:border-transparent shadow-sm resize-none min-h-[48px] max-h-[200px] overflow-y-auto"
            disabled={isLoading}
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!isLoading && inputValue.trim()) {
                 handleSendMessage(inputValue);
                }
              }
            }}
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="absolute right-2 top-2 p-2 bg-content-purple text-white rounded-lg hover:bg-content-purple/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </form>
        
        {promptSentMessage && (
          <div className={`mt-4 p-3 rounded-lg text-sm ${promptSentMessage.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {promptSentMessage}
          </div>
        )}
      </div>

      {/* Example Hooks Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Example Hook Frameworks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              title: "The Contrarian",
              example: "Everyone says you need [common advice], but that's actually killing your [desired outcome].",
              color: "bg-content-orange/10",
              textColor: "text-content-orange"
            },
            {
              title: "The Mistake Revealer",
              example: "The #1 mistake most [target audience] make with [topic] is [common mistake].",
              color: "bg-content-blue/10",
              textColor: "text-content-blue"
            },
            {
              title: "The Secret Sharer",
              example: "I discovered a little-known way to [achieve result] without [common pain point].",
              color: "bg-content-purple/10",
              textColor: "text-content-purple"
            },
            {
              title: "The Curiosity Gap",
              example: "There are 3 types of [topic]. The third one is why most people fail at [goal].",
              color: "bg-content-navy/10",
              textColor: "text-content-navy"
            }
          ].map((hook, index) => (
            <div key={index} className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-200 group">
              <div className="flex justify-between items-start mb-3">
                <div className={`px-3 py-1 ${hook.color} ${hook.textColor} rounded-full text-sm font-medium`}>
                  {hook.title}
                </div>
                <button
                  onClick={() => handleSendMessage(`Generate a hook using the "${hook.title}" framework for: "${hook.example}"`)}
                  className="p-2 text-gray-500 hover:text-content-purple hover:bg-content-purple/5 rounded-lg transition-colors"
                  title="Use this prompt"
                >
                  <MessageSquare className="h-4 w-4" />
                </button>
              </div>
              <p className="text-gray-700 font-medium">{hook.example}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tips Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Hook Writing Tips</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="p-3 bg-content-orange/10 rounded-lg w-fit">
              <Lightbulb className="h-6 w-6 text-content-orange" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Create Curiosity</h3>
            <p className="text-gray-600">Open a loop that viewers need to close by watching your video. Hint at valuable information without giving it all away.</p>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-content-blue/10 rounded-lg w-fit">
              <RefreshCw className="h-6 w-6 text-content-blue" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Leverage Trends</h3>
            <p className="text-gray-600">Incorporate trending sounds, formats, or topics to increase discoverability and relevance.</p>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-content-purple/10 rounded-lg w-fit">
              <Send className="h-6 w-6 text-content-purple" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Direct Address</h3>
            <p className="text-gray-600">Speak directly to your audience's pain points or desires in the first few seconds to grab their attention.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HookGenerator;