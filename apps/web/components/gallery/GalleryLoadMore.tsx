'use client';

import React from 'react';
import { ArrowDown, Loader2 } from 'lucide-react';

interface GalleryLoadMoreProps {
  remainingCount: number;
  isLoading: boolean;
  onLoadMore: () => void;
}

/**
 * Editorial "Discover More Memories" pagination button appended beneath the
 * gallery when additional published photographs remain.
 */
export function GalleryLoadMore({
  remainingCount,
  isLoading,
  onLoadMore,
}: GalleryLoadMoreProps) {
  if (remainingCount <= 0) return null;

  return (
    <div className="flex flex-col items-center gap-2 pt-4">
      <button
        type="button"
        onClick={onLoadMore}
        disabled={isLoading}
        className="group inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-[8px] border border-[#E2E8F0] hover:border-[#292929] bg-white hover:bg-[#FAFAFA] text-sm font-semibold text-[#171717] shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors cursor-pointer disabled:opacity-60"
      >
        <span>Discover More Memories</span>
        {isLoading ? (
          <Loader2 className="w-4 h-4 text-[#805A12] animate-spin" />
        ) : (
          <ArrowDown className="w-4 h-4 text-[#805A12] transition-transform duration-200 group-hover:translate-y-0.5" />
        )}
      </button>
      <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
        {remainingCount} more {remainingCount === 1 ? 'moment' : 'moments'} available
      </span>
    </div>
  );
}
