import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskRound as Flask } from 'lucide-react';

export function FloatingChatbot() {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate('/dashboard/chatbot')}
      className="fixed bottom-6 right-6 z-50 p-4 text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center group animate-pulse-slow border-2 border-white bg-gradient-to-r from-content-navy to-content-purple"
      aria-label="Open Chemist AI Chat"
    >
      <div className="relative">
        <Flask className="h-8 w-8 group-hover:scale-110 transition-transform duration-300" />
        <span className="absolute -top-2 -right-2 flex h-4 w-4 bg-red-500 rounded-full border border-white"></span>
      </div>
    </button>
  );
}