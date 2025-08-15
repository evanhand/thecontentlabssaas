/*
  # Add admin access to content ideas

  1. Changes
    - Add policy for admin access to content ideas
    - Add index for better query performance
*/

-- Add policy for admins to view all content ideas
CREATE POLICY "Admins can view all content ideas"
  ON content_ideas
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Add composite index for better performance
CREATE INDEX IF NOT EXISTS idx_content_ideas_user_status 
ON content_ideas(user_id, status);