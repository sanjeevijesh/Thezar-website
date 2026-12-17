'use client';

import React from 'react';
import type { EnrichedGalleryItem } from './GalleryTypes';
import { GalleryPhotoTile, type TileAspectVariant } from './GalleryPhotoTile';
import styles from './GalleryHero.module.css';

interface PhotoMarqueeRowProps {
  items: EnrichedGalleryItem[];
  rowIndex: number;
  direction: 'forward' | 'reverse';
  durationSeconds: number;
  delaySeconds: number;
  isPaused: boolean;
  isStatic?: boolean;
  onSelect: (item: EnrichedGalleryItem) => void;
}

const ASPECT_CYCLE: TileAspectVariant[] = ['standard', 'wide', 'compact', 'standard', 'compact'];

/**
 * Renders one continuous diagonal row of photographs with two equal-width
 * groups for seamless -50% marquee looping (or a centered static group for 1–3 photos).
 */
export function PhotoMarqueeRow({
  items,
  rowIndex,
  direction,
  durationSeconds,
  delaySeconds,
  isPaused,
  isStatic = false,
  onSelect,
}: PhotoMarqueeRowProps) {
  if (items.length === 0) return null;

  if (isStatic) {
    return (
      <div className={styles.galleryPhotoRow}>
        <div className={styles.galleryPhotoGroup}>
          {items.map((item, idx) => (
            <GalleryPhotoTile
              key={`static-r${rowIndex}-${idx}-${item.id}`}
              item={item}
              aspectVariant={ASPECT_CYCLE[(rowIndex + idx) % ASPECT_CYCLE.length]}
              priorityLoad
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={styles.galleryPhotoRow}
      data-direction={direction === 'reverse' ? 'reverse' : 'forward'}
    >
      <div
        className={styles.galleryPhotoTrack}
        style={{
          animationDuration: `${durationSeconds}s`,
          animationDelay: `${delaySeconds}s`,
          animationPlayState: isPaused ? 'paused' : 'running',
        }}
      >
        {/* Primary interactive group */}
        <div className={styles.galleryPhotoGroup}>
          {items.map((item, idx) => (
            <GalleryPhotoTile
              key={`r${rowIndex}-g1-${idx}-${item.id}`}
              item={item}
              aspectVariant={ASPECT_CYCLE[(rowIndex + idx) % ASPECT_CYCLE.length]}
              priorityLoad
              onSelect={onSelect}
            />
          ))}
        </div>

        {/* Identical seamless loop clone (hidden from keyboard/screen-reader tree) */}
        <div className={styles.galleryPhotoGroup} aria-hidden="true">
          {items.map((item, idx) => (
            <GalleryPhotoTile
              key={`r${rowIndex}-g2-${idx}-${item.id}`}
              item={item}
              aspectVariant={ASPECT_CYCLE[(rowIndex + idx) % ASPECT_CYCLE.length]}
              isDuplicateLoopItem
              priorityLoad
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
