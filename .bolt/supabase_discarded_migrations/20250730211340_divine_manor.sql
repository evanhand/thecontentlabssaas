/*
  # Fix stripe_user_subscriptions view with LATERAL join

  This migration fixes the PostgreSQL error "invalid reference to FROM-clause entry" 
  by properly using a LATERAL join when calling the get_user_info_from_customer function.

  ## Changes
  1. Drop and recreate the stripe_user_subscriptions view with proper LATERAL join syntax
  2. This allows the function to reference columns from the stripe_subscriptions table
*/

-- Drop the existing view
DROP VIEW IF EXISTS public.stripe_user_subscriptions;

-- Recreate the view with proper LATERAL join
CREATE VIEW public.stripe_user_subscriptions
WITH (security_invoker = on) AS
SELECT 
  sc.customer_id,
  ss.subscription_id,
  ss.status AS subscription_status,
  ss.price_id,
  ss.current_period_start,
  ss.current_period_end,
  ss.cancel_at_period_end,
  ss.payment_method_brand,
  ss.payment_method_last4,
  user_info.full_name AS user_name,
  user_info.email AS user_email
FROM stripe_customers sc
LEFT JOIN stripe_subscriptions ss ON sc.customer_id = ss.customer_id
LEFT JOIN LATERAL get_user_info_from_customer(sc.customer_id) AS user_info ON true
WHERE sc.deleted_at IS NULL 
  AND ss.deleted_at IS NULL;