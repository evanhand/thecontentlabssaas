/*
  # Add index for team member access lookups

  1. Changes
    - Add index on team_member_id and client_id columns
    - This will improve performance of policy checks
    
  2. Security
    - No security changes, just performance optimization
*/

-- Add index to improve team member access lookups
CREATE INDEX IF NOT EXISTS idx_team_member_access_lookup 
ON team_member_access(team_member_id, client_id);

-- Analyze to update statistics
ANALYZE team_member_access;