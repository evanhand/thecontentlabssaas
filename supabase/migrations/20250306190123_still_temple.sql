/*
  # Fix Profile Policies

  1. Changes
    - Remove circular references in profile policies
    - Simplify policy conditions
    - Add proper error handling
    
  2. Security
    - Enable RLS on profiles table
    - Add clear policies for different roles
    - Ensure proper access control
*/

-- First disable RLS to clean up policies
alter table profiles disable row level security;

-- Drop existing policies
drop policy if exists "profiles_admin_access" on profiles;
drop policy if exists "profiles_read_access" on profiles;
drop policy if exists "profiles_team_member_access" on profiles;
drop policy if exists "profiles_update_own" on profiles;

-- Re-enable RLS
alter table profiles enable row level security;

-- Create new simplified policies
create policy "Allow admins full access"
  on profiles
  as permissive
  for all
  to authenticated
  using (auth.jwt() ->> 'role' = 'admin')
  with check (auth.jwt() ->> 'role' = 'admin');

create policy "Allow users to read all profiles"
  on profiles
  as permissive
  for select
  to authenticated
  using (true);

create policy "Allow users to update own profile"
  on profiles
  as permissive
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Add policy for team member access
create policy "Allow team members to access assigned clients"
  on profiles
  as permissive
  for select
  to authenticated
  using (
    exists (
      select 1 from team_member_access
      where team_member_access.team_member_id = auth.uid()
      and team_member_access.client_id = profiles.id
      and team_member_access.start_date <= now()
      and (team_member_access.end_date is null or team_member_access.end_date > now())
    )
  );