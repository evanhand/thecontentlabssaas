/*
  # Initialize Schema

  1. Tables
    - profiles
    - content_calendar
    - content_ideas
    - social_media_stats
    - client_health_scores
    - calendar_comments
    - onboarding_responses
    - sop_categories
    - sops

  2. Security
    - Enable RLS on all tables
    - Create appropriate policies
*/

-- Create user_role enum if it doesn't exist
CREATE TYPE user_role AS ENUM ('admin', 'client', 'editor');

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'client',
  email text NOT NULL,
  full_name text,
  footage_upload_link text,
  footage_upload_enabled boolean DEFAULT false,
  sort_order integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(email)
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create content_calendar table
CREATE TABLE IF NOT EXISTS content_calendar (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  content_type text NOT NULL,
  topic text NOT NULL,
  hooks text[] DEFAULT ARRAY[]::text[],
  talking_points text[] DEFAULT ARRAY[]::text[],
  engagement_prompts text[] DEFAULT ARRAY[]::text[],
  status text CHECK (status IN ('draft', 'review', 'approved', 'published')),
  milestone_type text CHECK (milestone_type IN ('month_1_start', 'month_2_start', 'month_3_start', 'final_day')),
  instagram_performance text CHECK (instagram_performance IN ('below_average', 'average', 'above_average', 'viral')),
  tiktok_performance text CHECK (tiktok_performance IN ('below_average', 'average', 'above_average', 'viral')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;

-- Create content_ideas table
CREATE TABLE IF NOT EXISTS content_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  status text DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;

-- Create social_media_stats table
CREATE TABLE IF NOT EXISTS social_media_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('tiktok', 'instagram', 'facebook', 'youtube')),
  period text NOT NULL CHECK (period IN ('starting', 'month_1', 'month_2', 'final')),
  follower_count integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(client_id, platform, period)
);

-- Enable RLS
ALTER TABLE social_media_stats ENABLE ROW LEVEL SECURITY;

-- Create client_health_scores table
CREATE TABLE IF NOT EXISTS client_health_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  engagement_rate float NOT NULL,
  content_count_30d integer NOT NULL,
  viral_content_30d integer NOT NULL,
  below_average_posts integer DEFAULT 0,
  average_posts integer DEFAULT 0,
  above_average_posts integer DEFAULT 0,
  total_follower_growth integer DEFAULT 0,
  health_score float NOT NULL,
  health_status text NOT NULL CHECK (health_status IN ('excellent', 'good', 'fair', 'needs_attention')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(client_id)
);

-- Enable RLS
ALTER TABLE client_health_scores ENABLE ROW LEVEL SECURITY;

-- Create calendar_comments table
CREATE TABLE IF NOT EXISTS calendar_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid REFERENCES content_calendar(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  comment text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE calendar_comments ENABLE ROW LEVEL SECURITY;

-- Create onboarding_responses table
CREATE TABLE IF NOT EXISTS onboarding_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_submitted boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE onboarding_responses ENABLE ROW LEVEL SECURITY;

-- Create sop_categories table
CREATE TABLE IF NOT EXISTS sop_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sop_categories ENABLE ROW LEVEL SECURITY;

-- Create sops table
CREATE TABLE IF NOT EXISTS sops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES sop_categories(id),
  title text NOT NULL,
  file_url text,
  file_name text,
  file_size bigint,
  file_type text,
  sort_order integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE sops ENABLE ROW LEVEL SECURITY;

-- Create storage bucket for SOPs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('sops', 'sops', true, 52428800, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['application/pdf'];

-- Create basic RLS policies
CREATE POLICY "Users can view their own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'editor')
    )
  );

CREATE POLICY "Admins can manage all profiles"
  ON profiles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Content calendar admin full access"
  ON content_calendar FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Content calendar user view own"
  ON content_calendar FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_content_calendar_user_id ON content_calendar(user_id);
CREATE INDEX IF NOT EXISTS idx_content_calendar_date ON content_calendar(date);
CREATE INDEX IF NOT EXISTS idx_content_ideas_user_id ON content_ideas(user_id);
CREATE INDEX IF NOT EXISTS idx_social_media_stats_client ON social_media_stats(client_id);
CREATE INDEX IF NOT EXISTS idx_calendar_comments_content ON calendar_comments(content_id);
CREATE INDEX IF NOT EXISTS idx_onboarding_responses_user ON onboarding_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_sops_category ON sops(category_id);