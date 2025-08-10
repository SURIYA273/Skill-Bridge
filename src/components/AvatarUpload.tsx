import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X } from 'lucide-react';
import { useSupabaseClient } from '@supabase/auth-helpers-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

interface AvatarUploadProps {
  currentAvatarUrl: string | null;
  onUploadComplete: (url: string) => void;
  userId: string;
}

function AvatarUpload({ currentAvatarUrl, onUploadComplete, userId }: AvatarUploadProps) {
  const supabase = useSupabaseClient();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${uuidv4()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      onUploadComplete(publicUrl);
      toast.success('Avatar updated successfully');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('Failed to upload avatar');
    }
  }, [supabase, userId, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024 // 5MB
  });

  const handleRemoveAvatar = async () => {
    try {
      if (currentAvatarUrl) {
        const fileName = currentAvatarUrl.split('/').pop();
        if (fileName) {
          await supabase.storage
            .from('avatars')
            .remove([`${userId}/${fileName}`]);
        }
      }
      onUploadComplete('');
      toast.success('Avatar removed');
    } catch (error) {
      console.error('Remove avatar error:', error);
      toast.error('Failed to remove avatar');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        {currentAvatarUrl && (
          <img
            src={currentAvatarUrl}
            alt="Profile"
            className="h-20 w-20 rounded-full object-cover"
          />
        )}
        <div className="flex-1">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors
              ${isDragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-gray-600 hover:border-indigo-500'}`}
          >
            <input {...getInputProps()} />
            <Upload className="h-6 w-6 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-400">
              {isDragActive
                ? 'Drop the image here'
                : 'Drag & drop an image here, or click to select'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Maximum file size: 5MB
            </p>
          </div>
        </div>
      </div>

      {currentAvatarUrl && (
        <button
          onClick={handleRemoveAvatar}
          className="flex items-center text-red-500 hover:text-red-400 text-sm"
        >
          <X className="h-4 w-4 mr-1" />
          Remove avatar
        </button>
      )}
    </div>
  );
}

export default AvatarUpload;