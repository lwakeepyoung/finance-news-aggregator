'use client';

import { cn } from '@/lib/utils';

interface SkeletonCardProps {
  className?: string;
}

export function SkeletonCard({ className }: SkeletonCardProps) {
  return (
    <div className={cn('border rounded-lg p-5 bg-card', className)}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="h-5 w-16 bg-muted rounded animate-pulse" />
        <div className="flex-1 space-y-1">
          <div className="h-3 w-24 bg-muted rounded animate-pulse" />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3">
        {/* Title */}
        <div className="h-5 w-3/4 bg-muted rounded animate-pulse mb-3" />

        {/* Description lines */}
        <div className="h-3 w-full bg-muted rounded animate-pulse" />
        <div className="h-3 w-5/6 bg-muted rounded animate-pulse" />
        <div className="h-3 w-4/5 bg-muted rounded animate-pulse" />
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t flex justify-between items-center">
        <div className="h-3 w-20 bg-muted rounded animate-pulse" />
        <div className="h-3 w-16 bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}
