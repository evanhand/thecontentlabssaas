import React, { useState, useEffect } from 'react';
import { Calendar, MessageSquare, Loader2, X, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { v4 as uuidv4 } from 'uuid';

interface ChatSession {
  id: string;
  date: string;
  preview: string;
}

interface ChatHistorySidebarProps {
  activeSessionId: string | null;
  setActiveSessionId: (sessionId: string | null) => void;
  onClose?: () => void;
  onClose?: () => void;
}

export function ChatHistorySidebar({ activeSessionId, setActiveSessionId, onClose }: ChatHistorySidebarProps) {
  const { profile } = useAuth();
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

  // Refresh sessions when activeSessionId changes or when new messages might be added
  useEffect(() => {
    const fetchChatSessions = async () => {
      if (!profile?.id) return;

      try {
        setIsLoadingSessions(true);

        // Get all messages, including those without session_id (treat them as one session)
        const { data: sessionData, error: sessionError } = await supabase
          .from('chat_messages')
          .select('session_id, content, created_at, sender')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: true }); // Order by created_at to get the first message

        if (sessionError) {
          console.error('Error fetching chat sessions:', sessionError);
          setIsLoadingSessions(false);
          return;
        }

        // Group by session_id (treat null session_id as 'default')
        const sessionsMap = new Map<string, ChatSession>();

        sessionData?.forEach(item => {
          const sessionKey = item.session_id || 'default';
          
          if (!sessionsMap.has(sessionKey)) {
            sessionsMap.set(sessionKey, {
              id: sessionKey,
              date: item.created_at,
              preview: 'New conversation', // Default preview
            });
          }
          // Update preview with the first user message if available
          const currentSession = sessionsMap.get(sessionKey);
          if (currentSession && item.sender === 'user' && currentSession.preview === 'New conversation') {
            currentSession.preview = item.content.substring(0, 50) + (item.content.length > 50 ? '...' : '');
          }
        });

        // Convert map values to array and sort by date (most recent first)
        const sortedSessions = Array.from(sessionsMap.values()).sort((a, b) => {
          // Always put the active session at the top
          if (a.id === (activeSessionId || 'default')) return -1;
          if (b.id === (activeSessionId || 'default')) return 1;
          
          // Then sort by date (most recent first)
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return dateB - dateA;
        });

        setChatSessions(sortedSessions);
        setIsLoadingSessions(false);
      } catch (err) {
        console.error('Error in fetchChatSessions:', err);
        setIsLoadingSessions(false);
      }
    };

    fetchChatSessions();
    
    // Set up a polling interval to refresh sessions periodically
    const interval = setInterval(fetchChatSessions, 5000); // Refresh every 5 seconds
    
    return () => clearInterval(interval);
  }, [profile?.id, activeSessionId]);

  const handleSessionClick = (sessionId: string) => {
    // Handle the 'default' session (messages without session_id)
    setActiveSessionId(sessionId === 'default' ? null : sessionId);
  };

  const handleStartNewChat = () => {
    const newSessionId = uuidv4();
    setActiveSessionId(newSessionId);
  };

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the session click
    
    if (!window.confirm('Are you sure you want to delete this conversation? This action cannot be undone.')) {
      return;
    }
    
    setDeletingSessionId(sessionId);
    
    try {
      // Delete all messages for this session
      const { error } = await supabase
        .from('chat_messages')
        .delete()
        .eq('user_id', profile?.id)
        .eq('session_id', sessionId === 'default' ? null : sessionId);
      
      if (error) {
        console.error('Error deleting conversation:', error);
        alert('Failed to delete conversation. Please try again.');
        return;
      }
      
      // Remove from local state
      setChatSessions(prev => prev.filter(session => session.id !== sessionId));
      
      // If we deleted the active session, switch to a new one
      if (activeSessionId === sessionId || (activeSessionId === null && sessionId === 'default')) {
        const newSessionId = uuidv4();
        setActiveSessionId(newSessionId);
      }
    } catch (err) {
      console.error('Error deleting conversation:', err);
      alert('Failed to delete conversation. Please try again.');
    } finally {
      setDeletingSessionId(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // Less than a week
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="bg-gray-50 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-content-navy to-content-purple flex items-center">
        <h3 className="font-medium text-white flex items-center flex-1">
          <Calendar className="h-4 w-4 mr-2 text-content-blue" />
          Previous Conversations
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Start New Chat Button */}
      <div className="p-3 border-b border-gray-200">
        <button
          onClick={handleStartNewChat}
          className="w-full flex items-center justify-center px-4 py-3 bg-content-blue text-white rounded-lg hover:bg-content-blue/90 transition-all duration-200 shadow-sm hover:shadow-md"
        >
          <Plus className="h-4 w-4 mr-2" />
          Start New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {chatSessions.length > 0 ? (
          <div className="space-y-2">
            {chatSessions.map((session) => (
              <div
                key={session.id}
                onClick={() => handleSessionClick(session.id)}
                className={
                  'p-3 rounded-lg cursor-pointer transition-colors group relative ' +
                  (activeSessionId === session.id
                    ? 'bg-content-blue/10 border border-content-blue/20'
                    : 'hover:bg-gray-100 border border-transparent')
                }
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500">{formatDate(session.date)}</span>
                  <div className="flex items-center space-x-1">
                  {activeSessionId === session.id && (
                    <span className="text-xs bg-content-blue/20 text-content-blue px-2 py-0.5 rounded-full">Active</span>
                  )}
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      disabled={deletingSessionId === session.id}
                      className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-all duration-200 disabled:opacity-50"
                      title="Delete conversation"
                    >
                      {deletingSessionId === session.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-700 line-clamp-2">{session.preview}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <MessageSquare className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No previous conversations</p>
          </div>
        )}
      </div>
    </div>
  );
}