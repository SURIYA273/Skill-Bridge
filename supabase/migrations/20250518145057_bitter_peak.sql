/*
  # Add INSERT policy for profiles table

  1. Changes
    - Add new RLS policy to allow authenticated users to create their own profiles
    
  2. Security
    - Only allows users to create profiles with their own user_id
    - Maintains existing security policies
*/

-- Add INSERT policy for authenticated users
CREATE POLICY "Users can create own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);