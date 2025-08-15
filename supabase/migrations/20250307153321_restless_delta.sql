/*
  # Editor Assignments Schema

  1. New Tables
    - `editor_assignments`
      - `id` (uuid, primary key)
      - `editor_id` (uuid, references profiles)
      - `client_id` (uuid, references profiles) 
      - `created_at` (timestamptz)
      - `created_by` (uuid, references profiles)

  2. Security
    - Enable RLS on editor_assignments table
    - Add policies for:
      - Editors to view their assignments
      - Admins to manage all assignments

  3. Performance
    - Add indexes for editor_id and client_id lookups
*/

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

-- Drop existing policies if they exist
DO $$ BEGIN
  DROP POLICY IF EXISTS "Admins can manage editor assignments" ON editor_assignments;
  DROP POLICY IF EXISTS "Editors can view their assignments" ON editor_assignments;
EXCEPTION
  WHEN undefined_object THEN
    NULL;
END $$;

-- Create RLS Policies
CREATE POLICY "Admins can manage editor assignments"
  ON editor_assignments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Editors can view their assignments"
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