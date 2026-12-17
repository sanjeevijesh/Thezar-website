'use client';

import React from 'react';
import { Columns3, LayoutGrid } from 'lucide-react';
import type { GalleryLayoutMode } from './hooks/useGalleryLayout';

interface GalleryLayoutSwitcherProps {
  layoutMode: GalleryLayoutMode;
  onChange: (mode: GalleryLayoutMode) => void;
}

/**
 * Icon-based Masonry vs Uniform Grid toggle with subtle Honey Gold active highlight.
 */
export function GalleryLayoutSwitcher({
  layoutMode,
  onChange,
}: GalleryLayoutSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Gallery layout view"
      className="inline-flex items-center p-0.5 rounded-[8px] border border-[#E2E8F0] bg-white"
    >
      <button
        type="button"
        onClick={() => onChange('masonry')}
        aria-pressed={layoutMode === 'masonry'}
        aria-label="Masonry view"
        title="Masonry view"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer ${
          layoutMode === 'masonry'
            ? 'bg-[#FCF1D9] text-[#805A12]'
            : 'text-[#64748B] hover:text-[#171717]'
        }`}
      >
        <Columns3 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Masonry</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('grid')}
        aria-pressed={layoutMode === 'grid'}
        aria-label="Grid view"
        title="Grid view"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer ${
          layoutMode === 'grid'
            ? 'bg-[#FCF1D9] text-[#805A12]'
            : 'text-[#64748B] hover:text-[#171717]'
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Grid</span>
      </button>
    </div>
  );
}
