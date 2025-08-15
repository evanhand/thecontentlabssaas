/*
  # Fix Health Score Calculation

  1. Changes
    - Updates the health score calculation to properly weight different performance metrics
    - Ensures mixed performance ratings contribute to the overall score
    - Adds proper handling of null values
    - Improves accuracy of health status determination

  2. Technical Details
    - Drops and recreates the update_client_health_score function
    - Adds weighted scoring for different performance levels
    - Updates health status thresholds
*/

-- First drop the existing function
DROP FUNCTION IF EXISTS update_client_health_score(uuid);

-- Create the new function
CREATE OR REPLACE FUNCTION update_client_health_score(p_client_id uuid)
RETURNS void AS $$
DECLARE
    v_below_average integer;
    v_average integer;
    v_above_average integer;
    v_viral integer;
    v_total_posts integer;
    v_health_score numeric;
    v_health_status text;
BEGIN
    -- Count posts by performance level for both Instagram and TikTok
    SELECT 
        COUNT(*) FILTER (WHERE instagram_performance = 'below_average' OR tiktok_performance = 'below_average'),
        COUNT(*) FILTER (WHERE instagram_performance = 'average' OR tiktok_performance = 'average'),
        COUNT(*) FILTER (WHERE instagram_performance = 'above_average' OR tiktok_performance = 'above_average'),
        COUNT(*) FILTER (WHERE instagram_performance = 'viral' OR tiktok_performance = 'viral'),
        COUNT(*)
    INTO 
        v_below_average,
        v_average,
        v_above_average,
        v_viral,
        v_total_posts
    FROM content_calendar
    WHERE user_id = p_client_id
    AND (instagram_performance IS NOT NULL OR tiktok_performance IS NOT NULL);

    -- Calculate weighted health score
    IF v_total_posts > 0 THEN
        v_health_score := (
            (v_below_average * 25) +
            (v_average * 50) +
            (v_above_average * 75) +
            (v_viral * 100)
        )::numeric / v_total_posts;
    ELSE
        v_health_score := 0;
    END IF;

    -- Determine health status
    v_health_status := CASE
        WHEN v_health_score >= 80 THEN 'excellent'
        WHEN v_health_score >= 60 THEN 'good'
        WHEN v_health_score >= 40 THEN 'fair'
        ELSE 'needs_attention'
    END;

    -- Update or insert health score
    INSERT INTO client_health_scores (
        client_id,
        health_score,
        health_status,
        below_average_posts,
        average_posts,
        above_average_posts,
        viral_content_30d
    )
    VALUES (
        p_client_id,
        v_health_score,
        v_health_status,
        v_below_average,
        v_average,
        v_above_average,
        v_viral
    )
    ON CONFLICT (client_id) DO UPDATE
    SET
        health_score = EXCLUDED.health_score,
        health_status = EXCLUDED.health_status,
        below_average_posts = EXCLUDED.below_average_posts,
        average_posts = EXCLUDED.average_posts,
        above_average_posts = EXCLUDED.above_average_posts,
        viral_content_30d = EXCLUDED.viral_content_30d,
        updated_at = now();
END;
$$ LANGUAGE plpgsql;