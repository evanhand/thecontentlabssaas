/*
  # Create Default Auth Instance
  
  1. Changes
    - Add default auth instance if none exists
    - Set proper site URL and JWT expiration
    - Add error logging
    
  2. Security
    - Maintains existing security model
*/

-- Create default instance if none exists
DO $$
DECLARE
  v_instance_id uuid;
BEGIN
  -- Check if we have any instances
  SELECT id INTO v_instance_id
  FROM auth.instances
  LIMIT 1;

  -- If no instance exists, create one
  IF v_instance_id IS NULL THEN
    INSERT INTO auth.instances (
      id,
      uuid,
      raw_base_config,
      created_at,
      updated_at
    )
    VALUES (
      gen_random_uuid(),
      gen_random_uuid(),
      '{"site_url": "https://jzhpazqyoceojfvjhpoo.supabase.co", "jwt_exp": 3600}'::jsonb,
      now(),
      now()
    )
    RETURNING id INTO v_instance_id;

    -- Log instance creation
    INSERT INTO auth_audit_log (
      user_id,
      event_type,
      ip_address,
      user_agent
    )
    VALUES (
      auth.uid(),
      'instance_created',
      current_setting('request.headers', true)::json->>'x-real-ip',
      current_setting('request.headers', true)::json->>'user-agent'
    );
  END IF;
END $$;