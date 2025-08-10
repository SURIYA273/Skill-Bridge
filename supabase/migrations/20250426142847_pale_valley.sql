/*
  # Create avatars storage bucket

  1. Storage
    - Creates a new storage bucket named 'avatars' for storing user profile pictures
  
  2. Security
    - Enables public access to read avatar images
    - Allows authenticated users to upload their own avatars
    - Allows users to delete their own avatars
*/

-- Create the avatars bucket
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true);

-- Policy to allow public access to avatars (read-only)
create policy "Avatars are publicly accessible"
on storage.objects for select
to public
using ( bucket_id = 'avatars' );

-- Policy to allow authenticated users to upload their own avatar
create policy "Users can upload their own avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy to allow users to update their own avatar
create policy "Users can update their own avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
) 
with check (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy to allow users to delete their own avatar
create policy "Users can delete their own avatar"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);