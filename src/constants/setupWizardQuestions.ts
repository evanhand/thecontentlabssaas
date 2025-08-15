export interface OnboardingQuestion {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'multiselect' | 'singleselect';
  options?: { value: string; label: string }[];
  maxSelect?: number;
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  questions: OnboardingQuestion[];
}

export const SETUP_WIZARD_STEPS: OnboardingStep[] = [
  {
    id: 'social-media',
    title: 'Social Media Profiles',
    description: 'Connect your social media accounts to help us analyze your content',
    questions: [
      {
        id: 'tiktok_username',
        label: 'TikTok Username',
        type: 'text'
      },
      {
        id: 'instagram_username',
        label: 'Instagram Username',
        type: 'text'
      }
    ]
  },
  {
    id: 'niche',
    title: 'Your Industry/Niche',
    description: 'Tell us about your specific area of focus',
    questions: [
      {
        id: 'niche_description',
        label: 'What is your niche? Please use 1-2 sentences',
        type: 'textarea'
      }
    ]
  },
  {
    id: 'content-pillars',
    title: 'Top 3 Content Pillars',
    description: 'Select up to 3 main themes that your content revolves around',
    questions: [
      {
        id: 'content_pillars_selection',
        label: 'What are your top 3 content pillars?',
        type: 'multiselect',
        maxSelect: 3,
        options: [
          { value: 'education', label: 'Education & How-To' },
          { value: 'entertainment', label: 'Entertainment & Humor' },
          { value: 'inspiration', label: 'Inspiration & Motivation' },
          { value: 'behind_scenes', label: 'Behind-the-Scenes' },
          { value: 'product_showcase', label: 'Product Showcase' },
          { value: 'case_studies', label: 'Case Studies & Results' },
          { value: 'industry_news', label: 'Industry News & Trends' },
          { value: 'personal_story', label: 'Personal Story & Journey' },
          { value: 'lifestyle', label: 'Lifestyle & Culture' },
          { value: 'tips_tricks', label: 'Tips & Tricks' },
          { value: 'q_and_a', label: 'Q&A & FAQs' },
          { value: 'challenges', label: 'Challenges & Competitions' }
        ]
      }
    ]
  },
  {
    id: 'brand-voice',
    title: 'Brand Voice Tone',
    description: 'How would you describe your brand\'s communication style?',
    questions: [
      {
        id: 'brand_voice_tone_selection',
        label: 'How would you describe your brand\'s voice tone?',
        type: 'singleselect',
        options: [
          { value: 'professional', label: 'Professional & Authoritative' },
          { value: 'casual', label: 'Casual & Conversational' },
          { value: 'witty', label: 'Witty & Humorous' },
          { value: 'inspirational', label: 'Inspirational & Motivational' },
          { value: 'educational', label: 'Educational & Informative' },
          { value: 'empathetic', label: 'Empathetic & Supportive' },
          { value: 'bold', label: 'Bold & Provocative' },
          { value: 'friendly', label: 'Friendly & Approachable' }
        ]
      }
    ]
  },
  {
    id: 'cta',
    title: 'Primary Call-to-Action',
    description: 'What action do you want your audience to take most often?',
    questions: [
      {
        id: 'primary_cta_selection',
        label: 'What is the primary call-to-action you want viewers to take?',
        type: 'singleselect',
        options: [
          { value: 'website_visit', label: 'Visit Website' },
          { value: 'dm_message', label: 'Send DM for More Info' },
          { value: 'email_signup', label: 'Join Email List' },
          { value: 'product_purchase', label: 'Purchase Product/Service' },
          { value: 'book_call', label: 'Book a Call/Consultation' },
          { value: 'follow_account', label: 'Follow Account' },
          { value: 'share_content', label: 'Share Content' },
          { value: 'download_resource', label: 'Download Free Resource' },
          { value: 'join_community', label: 'Join Community/Group' }
        ]
      }
    ]
  }
];