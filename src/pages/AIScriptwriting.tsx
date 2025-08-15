import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format, addDays, isSameDay, startOfDay, subDays } from 'date-fns';
import { Calendar as CalendarIcon, FileText, MessageSquare, Lightbulb, Plus, Check, Clock, X, Edit2, Save, Bot, Calendar, Copy, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';

import { ContentStrategyItem } from '../types/contentStrategyCalendar';

function AIScriptwriting() {
  const { profile } = useAuth();
  const [selectedDate, setSelectedDate] = React.useState<Date>(new Date());
  const [copied, setCopied] = React.useState(false);
  const [copySuccess, setCopySuccess] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedDay, setSelectedDay] = React.useState<string | null>(null);

  // Fetch user's niche from onboarding responses
  const { data: onboardingData } = useQuery({
    queryKey: ['onboarding-responses', profile?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('onboarding_responses')
        .select('responses')
        .eq('user_id', profile?.id)
        .single();
      return data;
    },
    enabled: Boolean(profile?.id)
  });

  // Fetch content for the next 7 days
  const { data: contentItems } = useQuery({
    queryKey: ['content-for-scripts', selectedDate],
    queryFn: async () => {
      const startDate = format(subDays(selectedDate, 7), 'yyyy-MM-dd');
      const endDate = format(addDays(selectedDate, 6), 'yyyy-MM-dd');

      const { data, error } = await supabase
        .from('content_strategy_calendar')
        .select('date, hook_examples, script_outline_talking_points, engagement_prompts, suggested_script')
        .eq('user_id', profile?.id)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true });

      if (error) throw error;
      return data as ContentStrategyItem[];
    },
    enabled: Boolean(profile?.id)
  });

  const generatePrompt = (date?: string) => {
    if (!contentItems?.length) {
      return 'No content scheduled for the next 7 days';
    }

    // Get user's niche from onboarding responses
    const niche = onboardingData?.responses?.niche || 'your niche';

    let items = contentItems;
    if (date) {
      items = contentItems.filter(item => item.date === date);
    }

    const contentDetails = items.map(item => `
Date: ${format(new Date(item.date), 'MMMM d, yyyy')}

Hooks:
${item.hook_examples.map(hook => `- ${hook}`).join('\n')}

Talking Points:
${item.script_outline_talking_points.map(point => `- ${point}`).join('\n')}

Engagement Prompts:
${item.engagement_prompts.map(prompt => `- ${prompt}`).join('\n')}

${item.suggested_script ? `Example Script:
${item.suggested_script}` : ''}
`).join('\n\n---\n\n');

    return `Please write me 3 45-60 second short form video scripts based on the frameworks in your knowledge base. Please follow these hooks, talking points, and engagement prompts for each in the niche of ${niche} and craft a perfected script around these.

The scripts should evoke some sort of emotion for the viewer, and prompt them to engage with the video in some way shape or form.

Your output should clearly label what scripting framework was used and why that script works.

Here is the information for the videos:

${contentDetails}`;
  };

  const handleCopy = async (date?: string) => {
    try {
      await navigator.clipboard.writeText(generatePrompt(date));
      setCopySuccess(date || 'all');
      setTimeout(() => {
        setCopySuccess(null);
      }, 2000);
    } catch (err) {
      setError('Failed to copy to clipboard');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleDateChange = (direction: 'prev' | 'next') => {
    setSelectedDate(prev => {
      if (direction === 'prev') {
        return subDays(prev, 7);
      } else {
        return addDays(prev, 7);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-content-blue/10 rounded-lg">
            <Bot className="h-6 w-6 text-content-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">AI Scriptwriting</h1>
            <p className="text-sm text-gray-600">Generate custom scripts using AI</p>
          </div>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => handleDateChange('prev')}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous Week
          </button>
          <span className="text-sm font-medium text-gray-600">
            {format(selectedDate, 'MMM d')} - {format(addDays(selectedDate, 6), 'MMM d, yyyy')}
          </span>
          <button
            onClick={() => handleDateChange('next')}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue"
          >
            Next Week
            <ChevronRight className="h-4 w-4 ml-1" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 space-y-6">
          {/* GPT Link Section */}
          <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 p-6 rounded-xl text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-bold text-white mb-4">Content Labs Script Generator</h2>
              <p className="mb-4 text-white/90">
                Access our custom GPT designed specifically for content script generation. This custom GPT is trained on THOUSANDS of viral videos and content frameworks across every industry & niche. This thing is a GOLD MINE. 
              </p>
              <a
                href="https://chatgpt.com/g/g-67a21f901854819187cadb676c63e941-content-labs-scripts"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-8 py-4 bg-content-blue text-white font-bold text-lg rounded-xl hover:bg-content-blue/90 transition-all duration-200 shadow-xl hover:shadow-2xl border-2 border-white/30 animate-pulse-slow"
              >
                <Bot className="h-6 w-6 mr-3" />
                Open Script Generator
              </a>
            </div>
          </div>

          {/* Content Calendar Data */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Your Content Calendar Data</h3>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                {error}
              </div>
            )}

            {/* Individual Day Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contentItems?.length === 0 && (
                <div className="col-span-full bg-gray-50 rounded-xl border border-gray-200 p-8 text-center">
                  <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Upcoming Content</h3>
                  <p className="text-gray-600">
                    There is no content scheduled for today or the upcoming days.
                  </p>
                </div>
              )}
              {contentItems?.map((item) => {
                const isToday = format(new Date(item.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                return (
                  <div
                    key={item.date}
                    className={`rounded-xl border overflow-hidden hover:shadow-md transition-all duration-200 ${
                      isToday 
                        ? 'bg-content-blue/5 border-content-blue/20' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className={`p-4 border-b ${
                      isToday 
                        ? 'bg-content-blue/10 border-content-blue/20' 
                        : 'bg-gray-100 border-gray-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <h4 className={`font-medium ${isToday ? 'text-content-blue' : 'text-gray-900'}`}>
                          {format(new Date(item.date), 'MMMM d, yyyy')}
                          {isToday && (
                            <span className="ml-2 text-xs bg-content-blue/20 text-content-blue px-2 py-0.5 rounded-full">
                              Today
                            </span>
                          )}
                        </h4>
                        <button
                          onClick={() => handleCopy(item.date)}
                          className="inline-flex items-center px-4 py-2 text-sm font-medium text-content-blue bg-content-blue/10 rounded-lg hover:bg-content-blue/20 transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                          {copySuccess === item.date ? (
                            <>
                              <Check className="h-4 w-4 mr-1.5" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-1.5" />
                              Copy Prompt
                            </>
                          )}
                        </button>
                      </div>
                      {copySuccess === item.date && (
                        <div className="mt-2 text-sm text-green-600 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200 animate-fade-in">
                          Prompt copied to clipboard!
                        </div>
                      )}
                    </div>
                    <div className="p-4 space-y-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Hooks</h5>
                        <ul className="space-y-1">
                          {item.hooks.map((hook, index) => (
                            <li key={index} className="text-sm text-gray-600">• {hook}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Talking Points</h5>
                        <ul className="space-y-1">
                          {item.talking_points.map((point, index) => (
                            <li key={index} className="text-sm text-gray-600">• {point}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Engagement Prompts</h5>
                        <ul className="space-y-1">
                          {item.engagement_prompts.map((prompt, index) => (
                            <li key={index} className="text-sm text-gray-600">• {prompt}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIScriptwriting;