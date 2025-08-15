import { ThumbsDown, ThumbsUp, Target, Rocket } from 'lucide-react';

export interface ContentStrategyItem {
  id: string;
  user_id: string;
  idea_number: number;
  funnel_stage: string;
  core_topic_angle: string;
  data_backed_frameworks_to_apply: string;
  why_this_idea_works: string;
  suggested_hook_archetype: string;
  hook_examples: string[];
  script_outline_talking_points: string[];
  suggested_cta_type: string;
  engagement_prompts: string[];
  suggested_script: string;
  data_backed_editing_instructions: string;
  data_backed_visual_style_suggestions: string;
  created_at: string;
  updated_at: string;
  date?: string;
  captions_and_hashtags?: string;
  instagram_performance?: 'below_average' | 'average' | 'above_average' | 'viral' | null;
  tiktok_performance?: 'below_average' | 'average' | 'above_average' | 'viral' | null;
}

// Performance options for tracking
export const PERFORMANCE_OPTIONS = [
  {
    id: 'below_average',
    label: 'Below Average',
    icon: ThumbsDown,
    colors: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      ring: 'ring-red-500'
    }
  },
  {
    id: 'average',
    label: 'Average',
    icon: Target,
    colors: {
      bg: 'bg-orange-100',
      text: 'text-orange-800',
      ring: 'ring-orange-500'
    }
  },
  {
    id: 'above_average',
    label: 'Above Average',
    icon: ThumbsUp,
    colors: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      ring: 'ring-green-500'
    }
  },
  {
    id: 'viral',
    label: 'Viral (100k+ views)',
    icon: Rocket,
    colors: {
      bg: 'bg-content-purple/10',
      text: 'text-content-purple',
      ring: 'ring-content-purple'
    }
  }
];