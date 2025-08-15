/*
  # Fix Content Strategy RLS Policies

  1. New Policies
    - Enable RLS on content_strategy table if not already enabled
    - Add policy for users to insert their own content strategy
    - Add policy for users to select their own content strategy
    - Add policy for users to update their own content strategy
    - Add policy for admins to manage all content strategies
  
  2. Security
    - Ensure proper user_id checks for all operations
*/

-- First, make sure RLS is enabled on the content_strategy table
ALTER TABLE IF EXISTS public.content_strategy ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Users can insert their own content strategy" ON public.content_strategy;
DROP POLICY IF EXISTS "Users can select their own content strategy" ON public.content_strategy;
DROP POLICY IF EXISTS "Users can update their own content strategy" ON public.content_strategy;
DROP POLICY IF EXISTS "Admins can manage all content strategies" ON public.content_strategy;

-- Create policy for users to insert their own content strategy
CREATE POLICY "Users can insert their own content strategy"
ON public.content_strategy
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Create policy for users to select their own content strategy
CREATE POLICY "Users can select their own content strategy"
ON public.content_strategy
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Create policy for users to update their own content strategy
CREATE POLICY "Users can update their own content strategy"
ON public.content_strategy
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create policy for admins to manage all content strategies
CREATE POLICY "Admins can manage all content strategies"
ON public.content_strategy
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);