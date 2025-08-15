/*
  # Add Editor Role to User Role Enum

  1. Changes
    - Add 'editor' to user_role enum type
*/

BEGIN;
  -- Add editor to user_role enum
  ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'editor';
COMMIT;