-- Reset health scores for all clients
DO $$ 
DECLARE
  r_client RECORD;
BEGIN
  -- Delete all existing health scores
  DELETE FROM client_health_scores;

  -- Get all clients
  FOR r_client IN (
    SELECT id FROM profiles WHERE role = 'client'
  ) LOOP
    -- Recalculate health score for each client
    PERFORM update_client_health_score(r_client.id);
  END LOOP;
END $$;