'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { EnrichedGalleryItem } from './GalleryTypes';
import styles from './GalleryHero.module.css';

export type TileAspectVariant = 'standard' | 'wide' | 'compact';

interface GalleryPhotoTileProps {
  item: EnrichedGalleryItem;
  aspectVariant: TileAspectVariant;
  isDuplicateLoopItem?: boolean;
  priorityLoad?: boolean;
  onSelect: (item: EnrichedGalleryItem) => void;
}

/**
 * Single full-colour photographic tile inside a diagonal marquee row.
 * Duplicate loop clones remain mouse-clickable while staying hidden from keyboard
 * focus order and screen readers so navigation is never duplicated.
 */
export function GalleryPhotoTile({
  item,
  aspectVariant,
  isDuplicateLoopItem = false,
  priorityLoad = false,
  onSelect,
}: GalleryPhotoTileProps) {
  const captionTitle = item.title || item.eventName;
  const sublabel = item.eventName && item.eventName !== captionTitle ? item.eventName : item.category;

  const content = (
    <>
      <img
        src={item.imageUrl}
        alt={isDuplicateLoopItem ? '' : `${captionTitle} | ${item.eventName}`}
        loading={priorityLoad ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className={styles.galleryPhotoImage}
      />

      <span className={styles.galleryTileCaptionOverlay} aria-hidden="true">
        <span className={styles.galleryTileCaptionInner}>
          {sublabel && (
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E9B44C] line-clamp-1">
              {sublabel}
            </span>
          )}
          <span className="font-heading text-xs sm:text-sm font-bold text-white leading-tight line-clamp-2">
            {captionTitle}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 pt-0.5">
            <span>View Memory</span>
            <ArrowUpRight className="w-3 h-3 text-[#E9B44C]" />
          </span>
        </span>
      </span>
    </>
  );

  if (isDuplicateLoopItem) {
    return (
      <div
        role="presentation"
        aria-hidden="true"
        data-aspect={aspectVariant}
        onClick={() => onSelect(item)}
        className={styles.galleryPhotoTile}
      >
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      data-aspect={aspectVariant}
      onClick={() => onSelect(item)}
      aria-label={`View memory: ${captionTitle} (${item.eventName})`}
      className={styles.galleryPhotoTile}
    >
      {content}
    </button>
  );
}
