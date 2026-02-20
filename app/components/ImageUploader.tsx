'use client';

import { useCallback, useState } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import type { UploadedImage } from '../types';

interface ImageUploaderProps {
  onImageSelect: (image: UploadedImage) => void;
  onClear: () => void;
  selectedImage: UploadedImage | null;
  isDisabled?: boolean;
  maxSize?: number;
  acceptedTypes?: string[];
}

export default function ImageUploader({
  onImageSelect,
  onClear,
  selectedImage,
  isDisabled = false,
  maxSize = 10 * 1024 * 1024,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
}: ImageUploaderProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      setError(null);

      if (rejectedFiles.length > 0) {
        const firstError = rejectedFiles[0].errors[0];
        setError(firstError.message);
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        const preview = URL.createObjectURL(file);
        const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        onImageSelect({ file, preview, id });
      }
    },
    [onImageSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>),
    maxSize,
    multiple: false,
    disabled: isDisabled,
  });

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.preview);
    }
    setError(null);
    onClear();
  };

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          relative flex flex-col items-center justify-center w-full min-h-[300px] p-6
          border-2 border-dashed rounded-2xl transition-all duration-200 cursor-pointer
          ${
            isDragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
              : selectedImage
              ? 'border-green-500 bg-green-50/50 dark:bg-green-950/10'
              : 'border-zinc-300 dark:border-zinc-700 hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-900'
          }
          ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />

        {selectedImage ? (
          <div className="relative w-full">
            <button
              onClick={handleClear}
              disabled={isDisabled}
              className="absolute -top-2 -right-2 z-10 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors disabled:opacity-50"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-full h-[300px] overflow-hidden rounded-xl">
                <Image
                  src={selectedImage.preview}
                  alt="Selected"
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {selectedImage.file.name} ({(selectedImage.file.size / 1024).toFixed(1)} KB)
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <div
              className={`p-4 rounded-full ${
                isDragActive
                  ? 'bg-blue-100 dark:bg-blue-900/30'
                  : 'bg-zinc-100 dark:bg-zinc-800'
              }`}
            >
              {isDragActive ? (
                <Upload className="w-8 h-8 text-blue-500" />
              ) : (
                <ImageIcon className="w-8 h-8 text-zinc-400" />
              )}
            </div>
            <div>
              <p className="text-lg font-medium text-zinc-700 dark:text-zinc-200">
                {isDragActive ? 'Drop your image here' : 'Drag & drop an image'}
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                or click to browse
              </p>
            </div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              Supports: JPG, PNG, WebP, GIF (Max {Math.round(maxSize / 1024 / 1024)}MB)
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}
