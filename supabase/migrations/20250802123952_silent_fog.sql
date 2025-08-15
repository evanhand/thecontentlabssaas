/*
  # Fix content strategy unique constraint

  1. Database Changes
    - Add partial unique index on content_strategy table for user_id where is_current = true
    - This ensures only one current strategy per user can exist
    - Allows the upsert operation with onConflict: 'user_id' to work correctly

  2. Security
    - No RLS changes needed as existing policies remain valid
*/

-- Add partial unique index to ensure only one current strategy per user
CREATE UNIQUE INDEX IF NOT EXISTS content_strategy_user_current_unique 
ON content_strategy (user_id) 
WHERE is_current = true;