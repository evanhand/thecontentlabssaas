/*
  # Add questions_complete column to onboarding_audit table

  1. New Columns
    - `questions_complete` (boolean) - Tracks whether the user has completed all onboarding questions
*/

-- Add the questions_complete column with default value false
ALTER TABLE public.onboarding_audit 
ADD COLUMN IF NOT EXISTS questions_complete BOOLEAN DEFAULT false;

-- Add an index to improve query performance when filtering by questions_complete
CREATE INDEX IF NOT EXISTS idx_onboarding_audit_questions_complete 
ON public.onboarding_audit(questions_complete);