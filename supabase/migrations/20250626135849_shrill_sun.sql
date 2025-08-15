/*
  # Create audit_analysis table
  
  1. New Tables
    - `audit_analysis` - Stores analysis data for content audits
      - `id` (uuid, primary key)
      - `audit_id` (text, foreign key to content_audits.id)
      - Various analysis fields (text)
      - `created_at` and `updated_at` timestamps
  
  2. Security
    - Enable RLS on `audit_analysis` table
    - Add policies for admins and users
    
  3. Triggers
    - Add trigger to update timestamp on record changes
*/

-- Create the audit_analysis table
CREATE TABLE IF NOT EXISTS public.audit_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id text REFERENCES public.content_audits(id) ON DELETE CASCADE,
  audit_summary text,
  winning_element text,
  data_evidence text,
  strategic_implication text,
  growth_opportunity text,
  overall_focus text,
  content_pillars_to_implement text,
  hook_strategy text,
  cta_strategy text,
  format_and_editing_plan text,
  caption_strategy text,
  hashtag_strategy text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_audit_analysis_audit_id ON public.audit_analysis(audit_id);

-- Enable Row Level Security
ALTER TABLE public.audit_analysis ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Admins can manage all audit analyses
CREATE POLICY "Admins can manage all audit analyses"
  ON public.audit_analysis
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ));

-- Users can view their own audit analyses
CREATE POLICY "Users can view their own audit analyses"
  ON public.audit_analysis
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.content_audits
      WHERE content_audits.id = audit_analysis.audit_id
      AND content_audits.user_id = auth.uid()
    )
  );

-- Create trigger to update the updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_audit_analysis_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_audit_analysis_timestamp
BEFORE UPDATE ON public.audit_analysis
FOR EACH ROW
EXECUTE FUNCTION public.update_audit_analysis_timestamp();