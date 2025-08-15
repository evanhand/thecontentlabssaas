/*
  # Add user name and email to stripe_subscriptions table

  1. New Columns
    - `user_name` (text) - User's full name from profiles table
    - `user_email` (text) - User's email from profiles table

  2. Helper Function
    - `get_user_info_from_customer()` - Function to get user info from customer_id

  3. Data Population
    - Populate existing records with user information
    - Add trigger to automatically populate new records

  4. View Update
    - Update stripe_user_subscriptions view to include new fields
*/

-- Add new columns to stripe_subscriptions table
ALTER TABLE stripe_subscriptions 
ADD COLUMN IF NOT EXISTS user_name text,
ADD COLUMN IF NOT EXISTS user_email text;

-- Create function to get user info from customer_id
CREATE OR REPLACE FUNCTION get_user_info_from_customer(customer_id_param text)
RETURNS TABLE(user_name text, user_email text)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.full_name as user_name,
    p.email as user_email
  FROM stripe_customers sc
  JOIN profiles p ON sc.user_id = p.id
  WHERE sc.customer_id = customer_id_param
    AND sc.deleted_at IS NULL;
END;
$$;

-- Populate existing records with user information
UPDATE stripe_subscriptions 
SET 
  user_name = user_info.user_name,
  user_email = user_info.user_email
FROM get_user_info_from_customer(stripe_subscriptions.customer_id) as user_info
WHERE stripe_subscriptions.deleted_at IS NULL;

-- Create trigger function to automatically populate user info
CREATE OR REPLACE FUNCTION populate_subscription_user_info()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  user_info RECORD;
BEGIN
  -- Get user info for the customer
  SELECT * INTO user_info 
  FROM get_user_info_from_customer(NEW.customer_id);
  
  -- Set the user info fields
  NEW.user_name := user_info.user_name;
  NEW.user_email := user_info.user_email;
  
  RETURN NEW;
END;
$$;

-- Create trigger to automatically populate user info on insert/update
DROP TRIGGER IF EXISTS populate_subscription_user_info_trigger ON stripe_subscriptions;
CREATE TRIGGER populate_subscription_user_info_trigger
  BEFORE INSERT OR UPDATE ON stripe_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION populate_subscription_user_info();

-- Update the stripe_user_subscriptions view to include new fields
CREATE OR REPLACE VIEW stripe_user_subscriptions
WITH (security_invoker = true)
AS
SELECT 
  sc.customer_id,
  ss.subscription_id,
  ss.status as subscription_status,
  ss.price_id,
  ss.current_period_start,
  ss.current_period_end,
  ss.cancel_at_period_end,
  ss.payment_method_brand,
  ss.payment_method_last4,
  ss.user_name,
  ss.user_email
FROM stripe_customers sc
JOIN stripe_subscriptions ss ON sc.customer_id = ss.customer_id
WHERE sc.deleted_at IS NULL 
  AND ss.deleted_at IS NULL
  AND sc.user_id = auth.uid();