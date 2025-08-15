export const SECTIONS = [
  {
    title: '1. Business Overview',
    questions: [
      { id: 'business_overview', label: 'Tell us (In detail) about your business or brand (What you do, who you serve, your mission, and what makes you unique)', type: 'textarea' },
      { id: 'brand_story', label: 'What inspired you to start this business? Tell us your story and journey', type: 'textarea' },
      { id: 'core_offerings', label: 'What are your main products, services, or key offerings?', type: 'textarea' }
    ]
  },
  {
    title: '2. Target Audience',
    questions: [
      { id: 'ideal_customer', label: 'Who is your ideal customer? (Age, location, interests, pain points)', type: 'textarea' },
      { id: 'common_objections', label: 'What objections or questions does your audience commonly have about your business?', type: 'textarea' },
      { id: 'audience_pain_points', label: "What are your audience's biggest pain points?", type: 'textarea' }
    ]
  },
  {
    title: '3. Content Strategy',
    questions: [
      { id: 'niche', label: 'What is your niche?', type: 'textarea' },
      { id: 'sub_niche', label: 'What is your sub-niche?', type: 'textarea' },
      { id: 'niche_description', label: 'What is your niche? Please use 1-2 sentences', type: 'textarea' },
      { id: 'resonated_most', label: 'What topics or themes have resonated most with your audience?', type: 'textarea' },
      { id: 'resonated_least', label: 'What topics or themes have resonated least with your audience?', type: 'textarea' },
      { id: 'content_goal', label: 'What is the overall goal of your content?', type: 'textarea' }
    ]
  },
  {
    title: '4. Content Pillars',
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
    title: '5. Business Goals',
    questions: [
      { id: 'primary_goal', label: 'What is your primary business goal for the next 3 months? (e.g., more sales, brand awareness, lead generation)', type: 'textarea' },
      { id: 'products_to_promote', label: 'Are there specific products, services, or offers you want to promote through content?', type: 'textarea' }
    ]
  },
  {
    title: '6. Brand Voice',
    questions: [
      { id: 'brand_voice', label: 'How would you describe your brand\'s voice? (e.g., professional, casual, witty, empathetic)', type: 'textarea' },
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
      },
      { id: 'avoid_content', label: 'Are there specific words, phrases, or tones you want to avoid in your content?', type: 'textarea' },
      { id: 'unique_value', label: 'What makes your business unique compared to competitors? How do you want that reflected in your content?', type: 'textarea' }
    ]
  },
  {
    title: '7. Conversion Strategy',
    questions: [
      { id: 'next_steps', label: 'What\'s the next step you want viewers to take after engaging with your content? (e.g., visit a website, sign up for a newsletter, DM you)', type: 'textarea' },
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
      },
      { id: 'existing_funnels', label: 'Do you have any existing funnels or campaigns we should align with? (e.g., email automation, lead magnets)', type: 'textarea' }
    ]
  },
  // Removed Challenges section to shorten onboarding
];