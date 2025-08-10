/*
  # Add Mentor Communities Schema

  1. New Tables
    - `communities`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `tags` (text[])
      - `color` (text)
      - `icon` (text)
      - `is_private` (boolean)
      - `created_by` (uuid, references auth.users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `community_members`
      - `id` (uuid, primary key)
      - `community_id` (uuid, references communities)
      - `user_id` (uuid, references auth.users)
      - `role` (text)
      - `joined_at` (timestamptz)
      - `last_seen_at` (timestamptz)

    - `community_messages`
      - `id` (uuid, primary key)
      - `community_id` (uuid, references communities)
      - `user_id` (uuid, references auth.users)
      - `content` (text)
      - `is_pinned` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for:
      - Public can view public communities
      - Members can view private communities they belong to
      - Members can send messages in their communities
      - Mentors can pin messages
*/

-- Create communities table
CREATE TABLE IF NOT EXISTS communities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  tags text[] DEFAULT '{}',
  color text NOT NULL,
  icon text NOT NULL,
  is_private boolean DEFAULT false,
  created_by uuid REFERENCES auth.users NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create community_members table
CREATE TABLE IF NOT EXISTS community_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid REFERENCES communities ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  role text NOT NULL CHECK (role IN ('member', 'mentor', 'admin')),
  joined_at timestamptz DEFAULT now(),
  last_seen_at timestamptz DEFAULT now(),
  UNIQUE(community_id, user_id)
);

-- Create community_messages table
CREATE TABLE IF NOT EXISTS community_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid REFERENCES communities ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  content text NOT NULL,
  is_pinned boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_messages ENABLE ROW LEVEL SECURITY;

-- Policies for communities
CREATE POLICY "Anyone can view public communities"
  ON communities
  FOR SELECT
  USING (NOT is_private);

CREATE POLICY "Members can view private communities"
  ON communities
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM community_members
      WHERE community_members.community_id = communities.id
      AND community_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create communities"
  ON communities
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

-- Policies for community_members
CREATE POLICY "Anyone can view community members"
  ON community_members
  FOR SELECT
  USING (true);

CREATE POLICY "Users can join communities"
  ON community_members
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave communities"
  ON community_members
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Policies for community_messages
CREATE POLICY "Members can view community messages"
  ON community_messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM community_members
      WHERE community_members.community_id = community_messages.community_id
      AND community_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Members can send messages"
  ON community_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM community_members
      WHERE community_members.community_id = community_messages.community_id
      AND community_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Mentors can pin messages"
  ON community_messages
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM community_members
      WHERE community_members.community_id = community_messages.community_id
      AND community_members.user_id = auth.uid()
      AND community_members.role IN ('mentor', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM community_members
      WHERE community_members.community_id = community_messages.community_id
      AND community_members.user_id = auth.uid()
      AND community_members.role IN ('mentor', 'admin')
    )
  );

-- Add updated_at triggers
CREATE TRIGGER update_communities_updated_at
  BEFORE UPDATE ON communities
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_community_messages_updated_at
  BEFORE UPDATE ON community_messages
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- Insert sample communities
INSERT INTO communities (name, description, tags, color, icon, created_by) VALUES
(
  'Solar Energy Innovators',
  'Connect with mentors and peers in the solar energy industry. Share knowledge, discuss latest technologies, and grow together.',
  ARRAY['Solar Energy', 'Renewable Energy', 'Engineering'],
  'emerald',
  'sun',
  (SELECT id FROM auth.users LIMIT 1)
),
(
  'Sustainable Fashion Hub',
  'A community for sustainable fashion designers, entrepreneurs, and enthusiasts. Learn about eco-friendly materials and ethical production.',
  ARRAY['Fashion', 'Sustainability', 'Design'],
  'purple',
  'scissors',
  (SELECT id FROM auth.users LIMIT 1)
),
(
  'Green Tech Developers',
  'Software developers working on environmental and sustainability projects. Share code, discuss green tech, and collaborate.',
  ARRAY['Technology', 'Software Development', 'Green Tech'],
  'blue',
  'code',
  (SELECT id FROM auth.users LIMIT 1)
);