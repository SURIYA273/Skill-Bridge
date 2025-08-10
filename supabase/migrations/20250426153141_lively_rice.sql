/*
  # Add career path fields to profiles table

  1. Changes
    - Add career_interests array to store user interests
    - Add recommended_path field for career path suggestions
    
  2. Security
    - Maintain existing RLS policies
*/

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS career_interests text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS recommended_path text;