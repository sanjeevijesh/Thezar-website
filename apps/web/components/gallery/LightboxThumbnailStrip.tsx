'use client';

import React from 'react';
import type { EnrichedGalleryItem } from './GalleryTypes';

interface LightboxThumbnailStripProps {
  items: EnrichedGalleryItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

/**
 * Horizontal thumbnail scrubber inside the full-screen lightbox.
 */
export function LightboxThumbnailStrip({
  items,
  activeIndex,
  onSelect,
}: LightboxThumbnailStripProps) {
  if (items.length <= 1) return null;

  return (
    <div
      className="flex items-center justify-center gap-2 overflow-x-auto py-1 px-2"
      role="group"
      aria-label="Lightbox image thumbnails"
    >
      {items.map((thumb, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <button
            key={thumb.id}
            type="button"
            onClick={() => onSelect(idx)}
            aria-current={isCurrent ? 'true' : undefined}
            aria-label={`View image ${idx + 1}: ${thumb.title}`}
            className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-[8px] overflow-hidden shrink-0 transition-all cursor-pointer ${
              isCurrent
                ? 'ring-2 ring-[#E9B44C] opacity-100 scale-105'
                : 'opacity-45 hover:opacity-85 border border-white/15'
            }`}
          >
            <img
              src={thumb.imageUrl}
              alt={thumb.title}
              className="w-full h-full object-cover"
            />
          </button>
        );
      })}
    </div>
  );
}
