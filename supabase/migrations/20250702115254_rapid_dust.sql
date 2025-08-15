/*
  # Content Strategy Monthly Tracking

  1. New Columns
    - `strategy_month` (text) - Stores the month and year (e.g., '2025-07')
    - `generation_status` (enum) - Tracks the status of strategy generation
    - `error_details` (text) - Stores error messages if generation fails
    - `is_current` (boolean) - Indicates which strategy is currently active

  2. Changes
    - Creates a new ENUM type for generation status
    - Adds all required columns to the content_strategy table
*/

-- Create the new ENUM type for generation_status
CREATE TYPE public.generation_status AS ENUM ('pending', 'in_progress', 'completed', 'failed');

-- Add the new columns to the content_strategy table
ALTER TABLE public.content_strategy
ADD COLUMN strategy_month TEXT,
ADD COLUMN generation_status public.generation_status,
ADD COLUMN error_details TEXT,
ADD COLUMN is_current BOOLEAN DEFAULT FALSE;

-- Create an index on user_id and is_current for faster lookups
CREATE INDEX idx_content_strategy_user_current ON public.content_strategy(user_id, is_current);

-- Create an index on strategy_month for filtering by month
CREATE INDEX idx_content_strategy_month ON public.content_strategy(strategy_month);