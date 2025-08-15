/*
  # Add PDF support to SOPs table

  1. Changes
    - Add file_url column for storing PDF URLs
    - Add file_name column for original file names
    - Add file_size column for file sizes
    - Add file_type column for MIME types
    - Add metadata JSONB column for additional file info

  2. Security
    - Update RLS policies to handle file access
*/

-- Add new columns to sops table
ALTER TABLE sops
ADD COLUMN IF NOT EXISTS file_url text,
ADD COLUMN IF NOT EXISTS file_name text,
ADD COLUMN IF NOT EXISTS file_size bigint,
ADD COLUMN IF NOT EXISTS file_type text,
ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}'::jsonb;

-- Create categories table if it doesn't exist
CREATE TABLE IF NOT EXISTS sop_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add category relationship to sops
ALTER TABLE sops
ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES sop_categories(id);

-- Enable RLS on categories
ALTER TABLE sop_categories ENABLE ROW LEVEL SECURITY;

-- Categories viewable by all authenticated users
CREATE POLICY "Categories viewable by authenticated users"
  ON sop_categories FOR SELECT
  TO authenticated
  USING (true);

-- Categories manageable by admins
CREATE POLICY "Categories manageable by admins"
  ON sop_categories FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );