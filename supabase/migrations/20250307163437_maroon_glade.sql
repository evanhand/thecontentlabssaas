/*
  # Add Content Expiration Tracking

  1. New Functions
    - `get_client_content_expiration`: Calculates when a client's content pipeline will be depleted
      - Returns remaining days of content and last content date
      - Takes into account scheduled content pieces

  2. Changes
    - Adds function to calculate content expiration dates
    - Helps identify clients needing content replenishment
*/

-- Function to get content expiration info for a client
CREATE OR REPLACE FUNCTION get_client_content_expiration(client_id uuid)
RETURNS TABLE (
  last_content_date date,
  remaining_days integer
) AS $$
BEGIN
  RETURN QUERY
  WITH latest_content AS (
    SELECT 
      MAX(date) as last_date,
      COUNT(*) as content_count
    FROM content_calendar
    WHERE user_id = client_id
    AND date >= CURRENT_DATE
  )
  SELECT 
    last_date::date,
    CASE 
      WHEN last_date IS NULL THEN 0
      ELSE (last_date - CURRENT_DATE)::integer
    END as days_remaining
  FROM latest_content;
END;
$$ LANGUAGE plpgsql;