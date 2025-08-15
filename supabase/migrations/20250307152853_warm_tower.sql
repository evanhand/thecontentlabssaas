/*
  # Editor Assignments System

  1. New Tables
    - `editor_assignments`
      - `id` (uuid, primary key)
      - `editor_id` (uuid, references profiles)
      - `client_id` (uuid, references profiles)
      - `created_at` (timestamp)
      - `created_by` (uuid, references profiles)

  2. Security
    - Enable RLS on `editor_assignments` table
    - Add policies for:
      - Admins: Full access
      - Editors: View their own assignments
      - Clients: No access

  3. Constraints
    - Unique constraint on editor_id + client_id to prevent duplicate assignments
    - Foreign key constraints with cascading deletes
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can manage editor assignments" ON editor_assignments;
DROP POLICY IF EXISTS "Editors can view their assignments" ON editor_assignments;
DROP POLICY IF EXISTS "admin_access_all" ON editor_assignments;

-- Create editor assignments table if it doesn't exist
CREATE TABLE IF NOT EXISTS editor_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  editor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES profiles(id),
  UNIQUE(editor_id, client_id)
);

-- Enable RLS
ALTER TABLE editor_assignments ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_editor_assignments_editor_id ON editor_assignments(editor_id);
CREATE INDEX IF NOT EXISTS idx_editor_assignments_client_id ON editor_assignments(client_id);

-- RLS Policies
CREATE POLICY "admin_access_all" 
  ON editor_assignments
  FOR ALL 
  TO authenticated 
  USING (is_admin());

CREATE POLICY "editors_view_assignments" 
  ON editor_assignments
  FOR SELECT 
  TO authenticated 
  USING (
    editor_id = auth.uid() AND 
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'editor'
    )
  );