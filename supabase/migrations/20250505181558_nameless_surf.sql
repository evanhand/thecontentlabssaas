/*
  # Add Function to Get All Clients' Social Media Growth
  
  1. New Functions
    - `get_all_clients_growth`: Returns social media growth data for all clients
    - Returns platform, username, starting followers, current followers, and growth
    
  2. Security
    - Function runs with SECURITY DEFINER to ensure proper access control
    - Only returns data for clients the user has access to
*/

-- Create function to get social media growth for all clients
CREATE OR REPLACE FUNCTION get_all_clients_growth()
RETURNS TABLE (
  client_id uuid,
  platform text,
  username text,
  starting_followers integer,
  current_followers integer,
  follower_growth integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if user is admin
  IF EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  ) THEN
    -- Admin can see all clients' stats
    RETURN QUERY
    SELECT
      s.client_id,
      s.platform,
      s.username,
      COALESCE(s.starting_followers, 0) as starting_followers,
      COALESCE(
        s.final_followers,
        s.month_2_followers,
        s.month_1_followers,
        s.starting_followers,
        0
      ) as current_followers,
      COALESCE(
        s.final_followers,
        s.month_2_followers,
        s.month_1_followers,
        s.starting_followers,
        0
      ) - COALESCE(s.starting_followers, 0) as follower_growth
    FROM
      social_media_stats s;
  ELSE
    -- Regular users can only see their own stats
    RETURN QUERY
    SELECT
      s.client_id,
      s.platform,
      s.username,
      COALESCE(s.starting_followers, 0) as starting_followers,
      COALESCE(
        s.final_followers,
        s.month_2_followers,
        s.month_1_followers,
        s.starting_followers,
        0
      ) as current_followers,
      COALESCE(
        s.final_followers,
        s.month_2_followers,
        s.month_1_followers,
        s.starting_followers,
        0
      ) - COALESCE(s.starting_followers, 0) as follower_growth
    FROM
      social_media_stats s
    WHERE
      s.client_id = auth.uid();
  END IF;
END;
$$;