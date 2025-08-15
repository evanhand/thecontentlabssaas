/*
  # Add unique constraint to onboarding_audit user_id

  1. Changes
    - Add unique constraint on `user_id` column in `onboarding_audit` table
    - This enables upsert operations using `onConflict: 'user_id'`
    - Ensures each user can only have one onboarding audit record

  2. Security
    - No changes to RLS policies
    - Maintains existing access controls
*/

-- Add unique constraint to user_id column in onboarding_audit table
ALTER TABLE onboarding_audit 
ADD CONSTRAINT onboarding_audit_user_id_unique UNIQUE (user_id);