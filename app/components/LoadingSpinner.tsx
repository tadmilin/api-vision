'use client';

import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  submessage?: string;
}

export default function LoadingSpinner({
  size = 'md',
  message = 'Analyzing...',
  submessage,
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      <div className="relative">
        <Loader2
          className={`${sizeClasses[size]} text-blue-500 animate-spin`}
        />
        <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full animate-pulse" />
      </div>
      <div className="text-center">
        <p className="text-zinc-700 dark:text-zinc-200 font-medium">{message}</p>
        {submessage && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {submessage}
          </p>
        )}
      </div>
    </div>
  );
}
