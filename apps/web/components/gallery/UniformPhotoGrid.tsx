'use client';

import React from 'react';
import type { EnrichedGalleryItem } from './GalleryTypes';
import { MemoryPhotoTile } from './MemoryPhotoTile';
import styles from './styles/memory-archive.module.css';

interface UniformPhotoGridProps {
  items: EnrichedGalleryItem[];
  revealedIds: Set<string>;
  onMarkRevealed: (id: string) => void;
  customCursorActive: boolean;
  onCursorEnter: (clientX: number, clientY: number) => void;
  onCursorLeave: () => void;
  onOpenLightbox: (
    item: EnrichedGalleryItem,
    rect: DOMRect,
    triggerEl: HTMLButtonElement
  ) => void;
}

/**
 * Compact, evenly aligned Grid view sharing identical tile keys and
 * data-flip-id attributes so Masonry <-> Grid transitions glide smoothly.
 */
export function UniformPhotoGrid({
  items,
  revealedIds,
  onMarkRevealed,
  customCursorActive,
  onCursorEnter,
  onCursorLeave,
  onOpenLightbox,
}: UniformPhotoGridProps) {
  return (
    <div className={styles.uniformGrid}>
      {items.map((item, idx) => (
        <MemoryPhotoTile
          key={item.id}
          item={item}
          aspectClass="aspect-[4/3]"
          staggerMs={(idx % 8) * 60}
          priority={idx < 8}
          initiallyRevealed={revealedIds.has(item.id)}
          onRevealed={onMarkRevealed}
          customCursorActive={customCursorActive}
          onCursorEnter={onCursorEnter}
          onCursorLeave={onCursorLeave}
          onOpen={onOpenLightbox}
        />
      ))}
    </div>
  );
}
