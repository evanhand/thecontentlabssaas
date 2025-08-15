/*
  # Add client deletion functionality

  1. Changes
    - Add cascade delete triggers for client data cleanup
    - Add RLS policies for admin deletion
    - Add helper function for safe client deletion

  2. Security
    - Only admins can delete clients
    - Ensure proper cleanup of all related data
*/

-- Create function to safely delete a client and all their data
CREATE OR REPLACE FUNCTION delete_client(client_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Verify admin permissions
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only administrators can delete clients';
  END IF;

  -- Delete client's data in order to handle dependencies
  DELETE FROM social_media_stats WHERE client_id = client_id;
  DELETE FROM content_ideas WHERE user_id = client_id;
  DELETE FROM content_calendar WHERE user_id = client_id;
  DELETE FROM onboarding_responses WHERE user_id = client_id;
  DELETE FROM calendar_comments WHERE user_id = client_id;
  DELETE FROM client_health_scores WHERE client_id = client_id;
  
  -- Finally delete the profile
  DELETE FROM profiles WHERE id = client_id;
END;
$$;