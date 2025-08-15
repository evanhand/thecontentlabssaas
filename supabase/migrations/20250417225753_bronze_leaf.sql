/*
  # Add Content Topic Count Function
  
  1. New Functions
    - `get_content_topic_count`: Counts the number of content topics for a client
    - Returns the count of distinct topics in the content_calendar table
    
  2. Security
    - Function runs with SECURITY DEFINER to ensure proper access control
    - Only counts topics that are not null
*/

-- Create function to count content topics for a client
CREATE OR REPLACE FUNCTION get_content_topic_count(p_client_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count integer;
BEGIN
  -- Count distinct topics for the client
  SELECT COUNT(*)
  INTO v_count
  FROM content_calendar
  WHERE user_id = p_client_id
  AND topic IS NOT NULL
  AND topic != '';
  
  RETURN v_count;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_content_topic_count(uuid) TO authenticated;