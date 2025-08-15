/*
  # Fix admin comments relationship

  1. Changes
    - Add explicit foreign key names for user_comments table
    - Update RLS policies for better clarity
*/

-- Drop existing foreign key constraints
ALTER TABLE user_comments 
  DROP CONSTRAINT IF EXISTS user_comments_user_id_fkey,
  DROP CONSTRAINT IF EXISTS user_comments_admin_id_fkey;

-- Add explicit foreign key constraints
ALTER TABLE user_comments
  ADD CONSTRAINT user_comments_user_id_fkey 
    FOREIGN KEY (user_id) 
    REFERENCES profiles(id) 
    ON DELETE CASCADE,
  ADD CONSTRAINT user_comments_admin_id_fkey 
    FOREIGN KEY (admin_id) 
    REFERENCES profiles(id) 
    ON DELETE SET NULL;

-- Drop existing policies
DROP POLICY IF EXISTS "Admins have full access to comments" ON user_comments;
DROP POLICY IF EXISTS "Users can view their own comments" ON user_comments;

-- Create clearer policies
CREATE POLICY "Admins can manage all comments"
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

CREATE POLICY "Users can view comments where they are the recipient"
  ON user_comments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());