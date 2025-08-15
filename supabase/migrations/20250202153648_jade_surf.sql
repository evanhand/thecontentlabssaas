/*
  # Add user comments functionality
  
  1. New Tables
    - `user_comments`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `admin_id` (uuid, references profiles)
      - `content` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
      - `is_read` (boolean)
  
  2. Security
    - Enable RLS on `user_comments` table
    - Add policies for admin creation and user viewing
*/

-- Create user comments table
CREATE TABLE user_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  admin_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  content text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_comments ENABLE ROW LEVEL SECURITY;

-- Admins can do everything
CREATE POLICY "Admins have full access to comments"
  ON user_comments
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can only view their own comments
CREATE POLICY "Users can view their own comments"
  ON user_comments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());