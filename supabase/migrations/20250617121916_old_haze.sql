/*
  # Add performance tracking to content strategy calendar

  1. New Columns
    - `instagram_performance` (text) - Stores Instagram performance metrics
    - `tiktok_performance` (text) - Stores TikTok performance metrics
    
  2. Changes
    - Adds performance tracking columns to content_strategy_calendar table
    - Adds check constraints to ensure valid performance values
*/

-- Add performance tracking columns
ALTER TABLE public.content_strategy_calendar
ADD COLUMN instagram_performance text,
ADD COLUMN tiktok_performance text;

-- Add check constraints to ensure valid values
ALTER TABLE public.content_strategy_calendar
ADD CONSTRAINT content_strategy_calendar_instagram_performance_check
CHECK (instagram_performance IS NULL OR instagram_performance IN ('below_average', 'average', 'above_average', 'viral'));

ALTER TABLE public.content_strategy_calendar
ADD CONSTRAINT content_strategy_calendar_tiktok_performance_check
CHECK (tiktok_performance IS NULL OR tiktok_performance IN ('below_average', 'average', 'above_average', 'viral'));