/*
  # Fix Audit Analysis RLS Policies

  1. Security
    - Add policies to allow users to insert and update their own audit analysis records
    - Fix RLS policy to use auth.uid() instead of uid()
*/

-- Drop existing conflicting policies if they exist
DROP POLICY IF EXISTS "Users can insert their own audit analyses" ON audit_analysis;
DROP POLICY IF EXISTS "Users can update their own audit analyses" ON audit_analysis;

-- Allow users to insert their own audit analysis records
CREATE POLICY "Users can insert their own audit analyses"
  ON audit_analysis
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Allow users to update their own audit analysis records
CREATE POLICY "Users can update their own audit analyses"
  ON audit_analysis
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());