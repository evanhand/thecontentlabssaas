/*
  # Create waitlist_entries table

  1. New Tables
    - `waitlist_entries`
      - `id` (uuid, primary key)
      - `name` (text, optional)
      - `email` (text, unique, required)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `waitlist_entries` table
    - Add policy for anonymous users to insert entries
    - Add policy for admins to view all entries
*/

-- Create the waitlist_entries table
CREATE TABLE IF NOT EXISTS public.waitlist_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security (RLS) on the table
ALTER TABLE public.waitlist_entries ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow anonymous users to insert new entries
CREATE POLICY "Allow anon insert for waitlist"
ON public.waitlist_entries
FOR INSERT
TO anon
WITH CHECK (true);

-- Create a policy to allow admins to view all waitlist entries
CREATE POLICY "Allow admin select for waitlist"
ON public.waitlist_entries
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Create an index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_waitlist_entries_email ON public.waitlist_entries(email);

-- Create an index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_waitlist_entries_created_at ON public.waitlist_entries(created_at);