/*
  # Create FAQs Table
  
  1. New Tables
    - `faqs`
      - `id` (uuid, primary key)
      - `question` (text, not null)
      - `answer` (text, not null)
      - `category` (text, not null)
      - `created_at` (timestamp with time zone)
      - `updated_at` (timestamp with time zone)
  
  2. Security
    - Enable RLS on `faqs` table
    - Add policies for:
      - Admins can manage all FAQs
      - All users can view FAQs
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
  ('How do I create a hook that stops the scroll?', 'Effective hooks create curiosity, promise value, or trigger emotion in the first 3 seconds. Start with a bold statement, surprising fact, controversial opinion, or direct question. Pair this with visually interesting footage or text overlays for maximum impact.', 'Content Creation'),
  ('How can I repurpose my content across platforms?', 'Start by creating your primary content, then adapt it for each platform. For example, a TikTok video can be shared on Instagram Reels, key points can become tweets or LinkedIn posts, and the full content can be expanded for a blog post or YouTube video. Adjust aspect ratios, length, and tone for each platform.', 'Content Strategy'),
  ('What equipment do I need to create professional content?', 'You can start with just a smartphone with a good camera. As you grow, consider investing in a ring light or basic lighting, a simple microphone for better audio, and a tripod for stability. Software needs include basic editing apps like CapCut or more advanced options like Adobe Premiere Pro.', 'Video Production'),
  ('How do I find trending sounds and hashtags?', 'Explore the Discover page on TikTok and Instagram to find trending sounds and hashtags. Follow creators in your niche to stay updated on trends. Tools like TikTok Creative Center also provide insights into trending sounds, effects, and hashtags relevant to your audience.', 'Content Strategy'),
  ('What''s the ideal video length for social media?', 'Optimal video length varies by platform: TikTok (15-60 seconds), Instagram Reels (15-90 seconds), YouTube Shorts (60 seconds or less). However, platforms are increasingly supporting longer content. The key is to keep content engaging throughout—only make it as long as needed to deliver value.', 'Video Production'),
  ('How do I increase my engagement rate?', 'Boost engagement by asking questions, creating content that encourages comments, responding to comments quickly, using calls-to-action, and creating content around trending topics in your niche. Consistency and authenticity also play major roles in building an engaged community.', 'Content Strategy'),
  ('How do I upload footage for editing?', 'You can upload your raw footage through the dedicated upload link provided in your dashboard. Make sure your files are properly named and organized in folders by date or content type for easier processing. Our team will then edit and prepare your content according to your content calendar.', 'Platform Usage'),
  ('Can I change my content calendar after it''s been created?', 'Yes, you can modify your content calendar at any time. Simply navigate to the Calendar section, select the content you wish to modify, and make your changes. Remember that significant last-minute changes may affect production timelines.', 'Platform Usage');