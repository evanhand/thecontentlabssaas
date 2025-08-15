/*
  # Fix client sorting function v2

  1. Changes
    - Fix ambiguous column reference for client_id
    - Improve sorting logic to handle null cases
    - Add proper table aliases to avoid ambiguity
    - Optimize query performance with better joins

  2. Function Details
    - Returns client IDs sorted by:
      1. No content (these appear first)
      2. Remaining days of content (ascending)
      3. Client creation date (most recent first)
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
      MAX(cc.date) as last_content_date,
      CASE
        WHEN MAX(cc.date) IS NULL THEN NULL
        ELSE (MAX(cc.date) - CURRENT_DATE)::integer
      END as days_remaining
    FROM content_calendar cc
    WHERE cc.user_id = ANY(client_ids)
      AND cc.date >= CURRENT_DATE
    GROUP BY cc.user_id
  )
  SELECT 
    p.id as client_id,
    CASE 
      WHEN lc.last_content_date IS NOT NULL THEN true
      ELSE false
    END as has_content,
    COALESCE(lc.days_remaining, 0) as remaining_days
  FROM unnest(client_ids) AS cids(id)
  JOIN profiles p ON p.id = cids.id
  LEFT JOIN latest_content lc ON lc.user_id = p.id
  ORDER BY 
    has_content ASC, -- No content first
    remaining_days ASC NULLS FIRST, -- Then by fewest days remaining
    p.created_at DESC; -- Finally by newest clients first
END;
$$ LANGUAGE plpgsql;