/*
  # Add FAQs Table
  
  1. New Tables
    - `faqs`
      - `id` (uuid, primary key)
      - `question` (text)
      - `answer` (text)
      - `category` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS
    - Add policies for:
      - Admins can manage all FAQs
      - All authenticated users can view FAQs
*/

-- Create FAQs table
CREATE TABLE faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage all FAQs"
  ON faqs
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "All users can view FAQs"
  ON faqs
  FOR SELECT
  TO authenticated
  USING (true);

-- Create index for faster category lookups
CREATE INDEX idx_faqs_category ON faqs(category);

-- Create trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_faqs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER update_faqs_timestamp
  BEFORE UPDATE ON faqs
  FOR EACH ROW
  EXECUTE FUNCTION update_faqs_updated_at();

-- Insert initial FAQs from the default set
INSERT INTO faqs (question, answer, category)
VALUES
  ('What is a content calendar?', 'A content calendar is a schedule that organizes your upcoming content across different platforms. It helps you plan, create, and publish content consistently while keeping track of important dates, themes, and content types.', 'Content Planning'),
  ('How often should I post on social media?', 'The ideal posting frequency varies by platform and audience. Generally, 3-5 times per week on TikTok and Instagram is recommended for growth. However, quality always trumps quantity—it''s better to post less frequently with high-quality content than to publish low-quality content daily.', 'Content Strategy'),
  ('How do I know if my content is performing well?', 'Performance metrics vary by platform and goals. Key indicators include engagement rate (likes, comments, shares), view duration, follower growth, and conversion metrics if you''re selling products or services. The platform provides performance tracking tools to help you monitor these metrics.', 'Analytics'),
  ('What''s the best video format for TikTok?', 'TikTok performs best with vertical videos (9:16 aspect ratio). The most effective formats include talking head videos with hooks, split-screen reactions, and trending format adaptations. Check our Style Bank for examples of high-performing formats.', 'Video Production'),
  ('How do I create a hook that stops the scroll?', 'Effective hooks create curiosity, promise value, or trigger emotion in the first 3 seconds. Start with a bold statement, surprising fact, controversial opinion, or direct question. Pair this with visually interesting footage or text overlays for maximum impact.', 'Content Creation');