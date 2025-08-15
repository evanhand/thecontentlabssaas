/*
  # Add client sorting function

  1. New Functions
    - `sort_clients_by_content`: Orders clients by content status and remaining days
      - Clients with no content appear first
      - Then orders by fewest days remaining to most days remaining

  2. Changes
    - Adds a new stored procedure for consistent client sorting
    - Ensures clients without content appear at the top of lists
    - Orders remaining clients by ascending days of content remaining
*/

CREATE OR REPLACE FUNCTION sort_clients_by_content(client_ids uuid[])
RETURNS TABLE (
  client_id uuid,
  has_content boolean,
  remaining_days integer
) AS $$
BEGIN
  RETURN QUERY
  WITH client_content AS (
    SELECT 
      p.id as client_id,
      CASE 
        WHEN COUNT(cc.id) > 0 THEN true
        ELSE false
      END as has_content,
      COALESCE(
        (
          SELECT 
            CASE 
              WHEN MAX(date) IS NULL THEN 0
              ELSE EXTRACT(DAY FROM (MAX(date) - CURRENT_DATE))::integer
            END
          FROM content_calendar cc2
          WHERE cc2.user_id = p.id
            AND cc2.date >= CURRENT_DATE
        ),
        0
      ) as remaining_days
    FROM unnest(client_ids) AS cid
    JOIN profiles p ON p.id = cid
    LEFT JOIN content_calendar cc ON cc.user_id = p.id
    GROUP BY p.id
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