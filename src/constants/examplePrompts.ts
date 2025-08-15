import { 
  Lightbulb, 
  Target, 
  Zap, 
  MessageSquare, 
  TrendingUp, 
  Users, 
  Calendar, 
  FileText, 
  BarChart3, 
  Sparkles, 
  Hash, 
  Video
} from 'lucide-react';

export interface ExamplePrompt {
  text: string;
}

export interface PromptCategory {
  id: string;
  title: string;
  icon: any;
  color: string;
  bgColor: string;
  prompts: ExamplePrompt[];
}

export const EXAMPLE_PROMPTS: PromptCategory[] = [
  {
    id: 'content-strategy',
    title: 'Content Strategy',
    icon: Lightbulb,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    prompts: [
      { text: "What's the ideal content mix for a fitness coach?" },
      { text: "How should I balance educational vs. entertaining content?" },
      { text: "What content pillars work best for SaaS businesses?" },
      { text: "How can I create a content strategy that converts followers to customers?" },
      { text: "What's the optimal posting frequency for my niche?" },
      { text: "How do I identify my unique value proposition for content?" }
    ]
  },
  {
    id: 'hooks-and-scripts',
    title: 'Hooks & Scripts',
    icon: Zap,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    prompts: [
      { text: "Generate 5 hook ideas for a video about productivity tools" },
      { text: "Write a script for a 60-second video on email marketing" },
      { text: "What are the most effective hook types for B2B content?" },
      { text: "How do I create a pattern interrupt in my videos?" },
      { text: "Give me examples of story-based hooks that convert" },
      { text: "Script a before/after transformation video for my product" }
    ]
  },
  {
    id: 'audience-growth',
    title: 'Audience Growth',
    icon: TrendingUp,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    prompts: [
      { text: "What are the best growth strategies for TikTok in 2025?" },
      { text: "How can I increase my engagement rate on Instagram?" },
      { text: "What content types are most likely to go viral in my niche?" },
      { text: "How do I optimize my profile for more followers?" },
      { text: "What metrics should I focus on to measure growth?" },
      { text: "How can I leverage trends to grow my audience?" }
    ]
  },
  {
    id: 'content-optimization',
    title: 'Content Optimization',
    icon: BarChart3,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    prompts: [
      { text: "How can I improve my video retention rate?" },
      { text: "What's the ideal video length for my platform?" },
      { text: "How should I format my captions for maximum engagement?" },
      { text: "What are the best practices for hashtag strategy?" },
      { text: "How can I repurpose my content across platforms?" },
      { text: "What editing techniques increase watch time?" }
    ]
  },
  {
    id: 'monetization',
    title: 'Monetization',
    icon: Target,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    prompts: [
      { text: "What are the best ways to monetize my content?" },
      { text: "How do I create content that sells without being salesy?" },
      { text: "What's the ideal content-to-offer ratio?" },
      { text: "How can I use content to drive leads to my business?" },
      { text: "What types of offers convert best from short-form video?" },
      { text: "How do I structure a content funnel that converts?" }
    ]
  },
  {
    id: 'content-ideas',
    title: 'Content Ideas',
    icon: Sparkles,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100',
    prompts: [
      { text: "Generate 10 content ideas for my real estate business" },
      { text: "What are some trending topics in the wellness space?" },
      { text: "Give me ideas for behind-the-scenes content" },
      { text: "What are some creative ways to showcase customer testimonials?" },
      { text: "Generate ideas for a day-in-the-life content series" },
      { text: "What content themes would work for my seasonal business?" }
    ]
  }
];