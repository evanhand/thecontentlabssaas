/*
  # Add unique constraint to audit_analysis user_id column

  1. Changes
    - Add unique constraint to `user_id` column in `audit_analysis` table
    - This allows upsert operations using `onConflict: 'user_id'`

  2. Security
    - No changes to RLS policies
    - Maintains existing table structure and permissions
*/

-- Add unique constraint to user_id column in audit_analysis table
ALTER TABLE audit_analysis 
ADD CONSTRAINT audit_analysis_user_id_unique UNIQUE (user_id);