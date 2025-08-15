/*
  # Fix client sorting function

  1. New Functions
    - `sort_clients_by_content`: Orders clients by content status and remaining days
      - Clients with no content appear first
      - Then orders by fewest days remaining to most days remaining

  2. Changes
    - Fixes date calculation to properly handle remaining days
    - Ensures proper type casting and date arithmetic
    - Maintains consistent sorting order
*/

CREATE OR REPLACE FUNCTION sort_clients_by_content(client_ids uuid[])
RETURNS TABLE (
  client_id uuid,
  has_content boolean,
  remaining_days integer
) AS $$
BEGIN
  RETURN QUERY
  WITH latest_content AS (
    SELECT 
      cc.user_id,
      MAX(cc.date) as last_content_date
    FROM content_calendar cc
    WHERE cc.user_id = ANY(client_ids)
      AND cc.date >= CURRENT_DATE
    GROUP BY cc.user_id
  ),
  client_content AS (
    SELECT 
      p.id as client_id,
      CASE 
        WHEN lc.user_id IS NOT NULL THEN true
        ELSE false
      END as has_content,
      CASE
        WHEN lc.last_content_date IS NULL THEN 0
        ELSE (lc.last_content_date - CURRENT_DATE)::integer
      END as remaining_days
    FROM unnest(client_ids) AS cid
    JOIN profiles p ON p.id = cid
    LEFT JOIN latest_content lc ON lc.user_id = p.id
  )
  SELECT 
    client_id,
    has_content,
    remaining_days
  FROM client_content
  ORDER BY 
    has_content ASC, -- No content first
    remaining_days ASC; -- Then by fewest days remaining
END;
$$ LANGUAGE plpgsql;