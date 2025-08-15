/*
  # Add Due Dates to Roadmap Items

  1. Changes
    - Add due_date column to roadmap_items table
    - Add index for due date queries
    - Update existing policies to maintain access control

  2. Security
    - Maintain existing RLS policies
*/

-- Add due_date column to roadmap_items
ALTER TABLE roadmap_items
ADD COLUMN IF NOT EXISTS due_date date;

-- Create index for due date queries
CREATE INDEX IF NOT EXISTS idx_roadmap_items_due_date 
ON roadmap_items(due_date)
WHERE due_date IS NOT NULL;