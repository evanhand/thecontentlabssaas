/*
  # Allow null engagement rate

  1. Changes
    - Modify client_health_scores table to allow null values for engagement_rate column
    - This fixes the error when admins edit calendar content which was failing due to the not-null constraint

  2. Security
    - No changes to RLS policies
*/

ALTER TABLE client_health_scores 
  ALTER COLUMN engagement_rate DROP NOT NULL;