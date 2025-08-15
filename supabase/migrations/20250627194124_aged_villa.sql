/*
  # Fix Profile Insert Policy for User Registration

  1. Security Changes
    - Add INSERT policy for profiles table to allow new users to create their own profile during registration
    - Policy ensures users can only insert a profile with their own authenticated user ID
    - This resolves the RLS violation error during user registration

  2. Policy Details
    - Allows authenticated users to INSERT into profiles table
    - WITH CHECK condition ensures auth.uid() = id (users can only create profile for themselves)
    - This is a standard and secure pattern for user profile creation
*/

-- Add INSERT policy for new user registration
CREATE POLICY "Users can insert their own profile during registration"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);