/*
  # Add Roadmap Items Table

  1. New Tables
    - `roadmap_items`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `section` (text)
      - `title` (text)
      - `completed` (boolean)
      - `sort_order` (integer)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Add policies for:
      - Admins can manage all items
      - Users can manage their own items
*/

-- Create roadmap items table
CREATE TABLE roadmap_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  section text NOT NULL,
  title text NOT NULL,
  completed boolean DEFAULT false,
  sort_order integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE roadmap_items ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage their own roadmap items"
  ON roadmap_items
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage all roadmap items"
  ON roadmap_items
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  ));

-- Create indexes
CREATE INDEX idx_roadmap_items_user_id ON roadmap_items(user_id);
CREATE INDEX idx_roadmap_items_section ON roadmap_items(section);
CREATE INDEX idx_roadmap_items_sort_order ON roadmap_items(sort_order);