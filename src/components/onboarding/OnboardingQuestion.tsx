import React from 'react';
import { Instagram, TrendingUp } from 'lucide-react';

interface Question {
  id: string;
  label: string;
}

interface OnboardingQuestionProps {
  question: Question;
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
}

export function OnboardingQuestion({ question, value, onChange, readOnly }: OnboardingQuestionProps) {
  const isTikTokUsername = question.id === 'tiktok_username';
  const isInstagramUsername = question.id === 'instagram_username';
  const isSocialUsername = isTikTokUsername || isInstagramUsername;
  const isTikTokCompetitor = question.id.startsWith('tiktok_competitor_');
  const isInstagramCompetitor = question.id.startsWith('instagram_competitor_');
  const isSocialCompetitor = isTikTokCompetitor || isInstagramCompetitor;

  const getPlaceholder = (id: string) => {
    switch (id) {
      case 'niche':
        return 'e.g., Digital Marketing, Personal Development, Health & Wellness';
      case 'sub_niche':
        return 'e.g., Social Media Marketing, Mindfulness, Weight Loss';
      case 'preferred_formats':
        return 'e.g., "I love doing face-to-camera videos and feel most natural teaching through demonstrations"';
      case 'resonated_most':
        return 'e.g., "My how-to tutorials and behind-the-scenes content get the most engagement"';
      case 'resonated_least':
        return 'e.g., "Product review videos and formal presentations don\'t perform as well"';
      case 'important_metrics':
        return 'e.g., Engagement rate, View duration, Click-through rate, Conversion rate';
      case 'content_goal':
        return 'e.g., "Build brand awareness and establish myself as an authority in my niche"';
      case 'tiktok_username':
        return 'username (without the @)';
      case 'instagram_username':
        return 'username (without the @)';
      case 'tiktok_competitor_1':
      case 'tiktok_competitor_2':
      case 'tiktok_competitor_3':
        return 'username';
      case 'instagram_competitor_1':
      case 'instagram_competitor_2':
      case 'instagram_competitor_3':
        return 'username';
      default:
        return 'Type your answer here...';
    }
  };

  const handleSocialInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove @ symbol if user adds it at the beginning
    let value = e.target.value;
    if (value.startsWith('@')) {
      value = value.substring(1);
    }
    onChange?.(value);
  };

  return (
    <div>
      <label htmlFor={question.id} className="block text-sm font-medium text-gray-700 mb-2">
        {question.label}
      </label>
      {isSocialUsername || isSocialCompetitor ? (
        <div className="relative">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            {(isTikTokUsername || isTikTokCompetitor) ? (
              <TrendingUp className="h-4 w-4 text-[#ff0050]" />
            ) : (
              <Instagram className="h-4 w-4 text-[#E1306C]" />
            )}
          </div>
          <input
            type="text"
            id={question.id}
            className={`block w-full pl-8 pr-3 py-2 border-gray-300 rounded-lg shadow-sm sm:text-sm transition-colors ${
              readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:border-content-blue focus:ring-content-blue'
            }`}
            value={value ? `@${value}` : ''}
            onChange={handleSocialInputChange}
            readOnly={readOnly}
            placeholder={getPlaceholder(question.id)}
          />
        </div>
      ) : (
        <textarea
          id={question.id}
          rows={6}
          className={`block w-full rounded-lg border-gray-300 shadow-sm sm:text-sm resize-vertical transition-colors p-4 ${
            readOnly ? 'bg-gray-50 cursor-not-allowed' : 'focus:border-content-blue focus:ring-content-blue'
          }`}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          readOnly={readOnly}
          placeholder={getPlaceholder(question.id)}
        />
      )}
    </div>
  );
}