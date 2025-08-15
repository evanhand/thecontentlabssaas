/*
  # Create Content Strategy Table
  
  1. New Tables
    - `content_strategy`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `overall_analysis_summary` (text)
      - `key_performance_patterns` (jsonb)
      - `repeatable_content_frameworks` (jsonb)
      - `30_day_strategy_recommendations` (jsonb)
      - `30_additional_content_ideas` (jsonb)
      - `caption_and_hashtags` (jsonb)
      - `caveats_or_assumptions` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS
    - Add policies for:
      - Admins can manage all content strategies
      - Users can view their own content strategies
*/

-- Create content_strategy table
CREATE TABLE content_strategy (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  overall_analysis_summary text,
  key_performance_patterns jsonb DEFAULT '[]'::jsonb,
  repeatable_content_frameworks jsonb DEFAULT '[]'::jsonb,
  "30_day_strategy_recommendations" jsonb DEFAULT '{}'::jsonb,
  "30_additional_content_ideas" jsonb DEFAULT '[]'::jsonb,
  caption_and_hashtags jsonb DEFAULT '{}'::jsonb,
  caveats_or_assumptions text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE content_strategy ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all content strategies"
  ON content_strategy
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Users can view their own content strategies"
  ON content_strategy
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_content_strategy_user_id ON content_strategy(user_id);

-- Create trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_content_strategy_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER update_content_strategy_timestamp
  BEFORE UPDATE ON content_strategy
  FOR EACH ROW
  EXECUTE FUNCTION update_content_strategy_timestamp();