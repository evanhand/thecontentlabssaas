/*
  # Add Client Completion Feature

  1. New Columns
    - `is_completed` (boolean) - Flag to mark clients as completed
    - `completion_date` (timestamptz) - Date when client was marked as completed
    - `completion_notes` (text) - Optional notes about the completion

  2. Security
    - Update RLS policies to maintain proper access control
    - Only admins can mark clients as completed
*/

-- Add completion-related columns to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS is_completed boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS completion_date timestamptz,
ADD COLUMN IF NOT EXISTS completion_notes text;

-- Create index for faster lookups of completed clients
CREATE INDEX IF NOT EXISTS idx_profiles_is_completed 
ON profiles(is_completed)
WHERE is_completed = true;

-- Create function to mark client as completed
CREATE OR REPLACE FUNCTION mark_client_as_completed(
  p_client_id uuid,
  p_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verify admin permissions
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only administrators can mark clients as completed';
  END IF;

  -- Update client profile
  UPDATE profiles
  SET 
    is_completed = true,
    completion_date = now(),
    completion_notes = p_notes
  WHERE id = p_client_id AND role = 'client';
END;
$$;

-- Create function to reactivate a completed client
CREATE OR REPLACE FUNCTION reactivate_client(
  p_client_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verify admin permissions
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only administrators can reactivate clients';
  END IF;

  -- Update client profile
  UPDATE profiles
  SET 
    is_completed = false,
    completion_date = NULL,
    completion_notes = NULL
  WHERE id = p_client_id AND role = 'client';
END;
$$;

-- Update RLS policies to ensure proper access control
CREATE POLICY "Admins can update client completion status"
  ON profiles
  FOR UPDATE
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