/*
  # Add unique constraint to content_strategy table

  1. Database Changes
    - Add unique constraint on `user_id` and `strategy_month` columns in `content_strategy` table
    - This enables proper upsert operations using ON CONFLICT

  2. Purpose
    - Allows the application to safely upsert content strategy records
    - Prevents duplicate strategies for the same user and month
    - Enables proper conflict resolution in database operations
*/

-- Add unique constraint to content_strategy table for user_id and strategy_month
ALTER TABLE content_strategy 
ADD CONSTRAINT unique_user_month_strategy UNIQUE (user_id, strategy_month);