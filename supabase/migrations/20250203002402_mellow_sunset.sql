/*
  # Add calendar comments

  1. New Tables
    - `calendar_comments`
      - `id` (uuid, primary key)
      - `content_id` (uuid, references content_calendar)
      - `user_id` (uuid, references profiles)
      - `comment` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `calendar_comments` table
    - Add policies for authenticated users
*/

-- Create calendar comments table
CREATE TABLE calendar_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid REFERENCES content_calendar(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  comment text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE calendar_comments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view comments on their content"
  ON calendar_comments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM content_calendar
      WHERE id = content_id
      AND (
        user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      )
    )
  );

CREATE POLICY "Users can add comments to their content"
  ON calendar_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM content_calendar
      WHERE id = content_id
      AND (
        user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      )
    )
  );

-- Create indexes
CREATE INDEX idx_calendar_comments_content_id ON calendar_comments(content_id);
CREATE INDEX idx_calendar_comments_user_id ON calendar_comments(user_id);