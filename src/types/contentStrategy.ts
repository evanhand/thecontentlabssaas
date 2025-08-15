export interface KeyPerformancePattern {
  pattern_name?: string;
  name?: string;
  observed_fields?: string[];
  description?: string;
  effectiveness?: string;
  effectiveness_and_relevance?: string;
  relevance_to_user?: string;
}

export interface RepeatableContentFramework {
  framework_name: string;
  description: string;
  combines: string[];
  common_emotional_flow: string;
  format_type: string;
  camera_style: string;
  editing_notes: string;
  primary_emotion: string;
  application_for_user?: string;
  application_to_user?: string;
  applies_to_user_context?: string;
}

export interface FrameworkDistribution {
  [key: string]: {
    percentage: string;
    description: string;
  };
}

export interface StrategyRecommendations {
  content_pillars: string[];
  suggested_frequency_and_framework_usage: {
    overall_posting_frequency: string;
    framework_distribution: FrameworkDistribution;
    hook_type_mix: string | { [key: string]: string };
    cta_strategy: string | { [key: string]: string };
  };
  incorporating_unique_value_and_offerings: string;
  lead_generation_integration: string;
}

export interface CaptionAndHashtags {
  caption_strategy?: string;
  caption_recommendation?: string;
  hashtags?: string[] | string;
  hashtag_recommendations?: string[] | string;
}

export interface ContentStrategy {
  id: string;
  user_id: string;
  overall_analysis_summary: string;
  key_performance_patterns: KeyPerformancePattern[];
  repeatable_content_frameworks: RepeatableContentFramework[];
  "30_day_strategy_recommendations": StrategyRecommendations;
  caveats_or_assumptions: string;
  created_at: string;
  updated_at: string;
  
  // New fields
  overall_focus?: string;
  content_pillars_focus?: string;
  framework_frequency?: string;
  hook_type_emphasis?: string;
  cta_strategy?: string;
  visual_style_consistency?: string;
  unique_value_integration?: string;
  caption_recommendation?: string;
  hashtag_recommendations?: string;
}