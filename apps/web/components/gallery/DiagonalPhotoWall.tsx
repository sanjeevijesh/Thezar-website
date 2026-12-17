'use client';

import React, { useMemo } from 'react';
import type { EnrichedGalleryItem } from './GalleryTypes';
import { PhotoMarqueeRow } from './PhotoMarqueeRow';
import styles from './GalleryHero.module.css';

interface DiagonalPhotoWallProps {
  photos: EnrichedGalleryItem[];
  isPaused: boolean;
  onSelectPhoto: (item: EnrichedGalleryItem) => void;
}

interface RowSpec {
  direction: 'forward' | 'reverse';
  duration: number;
  delay: number;
}

const ROW_CONFIGS: RowSpec[] = [
  { direction: 'forward', duration: 35, delay: -4 },
  { direction: 'reverse', duration: 42, delay: -19 },
  { direction: 'forward', duration: 38, delay: -11 },
  { direction: 'reverse', duration: 45, delay: -27 },
  { direction: 'forward', duration: 34, delay: -8 },
  { direction: 'reverse', duration: 40, delay: -22 },
];

const HERO_PHOTO_CAP = 36;
const MIN_TILES_PER_GROUP = 12;

/**
 * Builds a deterministic, staggered sequence for a given row so adjacent rows
 * never align identical photos vertically, and repeats cleanly enough for
 * gapless infinite scrolling up to ultra-wide desktop screens.
 */
function buildRowSequence(
  pool: EnrichedGalleryItem[],
  rowIndex: number,
  isStatic: boolean
): EnrichedGalleryItem[] {
  const n = pool.length;
  if (n === 0) return [];

  // Deterministic coprime stride + offset per row to avoid repetitive columns
  const stepOptions = [1, 3, 5, 7];
  const stride =
    stepOptions.find((s) => s < n && gcd(s, n) === 1) || 1;
  const startOffset = (rowIndex * 2 + (rowIndex % 2)) % n;

  const permuted: EnrichedGalleryItem[] = [];
  for (let i = 0; i < n; i++) {
    permuted.push(pool[(startOffset + i * stride) % n]);
  }
  if (rowIndex % 2 === 1 && permuted.length > 2) {
    permuted.reverse();
  }

  if (isStatic) {
    // Minimal repetition for 1–3 photos in static editorial mode
    const targetLen = n === 1 ? 3 : n === 2 ? 4 : 5;
    const out: EnrichedGalleryItem[] = [];
    for (let i = 0; i < targetLen; i++) {
      out.push(permuted[i % permuted.length]);
    }
    return out;
  }

  const out: EnrichedGalleryItem[] = [];
  while (out.length < MIN_TILES_PER_GROUP) {
    for (const item of permuted) {
      out.push(item);
    }
  }
  return out;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * Full-bleed -15deg diagonal photographic wall composed of dynamically
 * balanced alternating marquee rows (6 rows for 10+ photos, 4 rows for 4–9,
 * static 3-row editorial framing for 1–3).
 */
export function DiagonalPhotoWall({
  photos,
  isPaused,
  onSelectPhoto,
}: DiagonalPhotoWallProps) {
  const heroPool = useMemo(() => photos.slice(0, HERO_PHOTO_CAP), [photos]);

  const rowCount = useMemo(() => {
    if (heroPool.length === 0) return 0;
    if (heroPool.length <= 3) return 3;
    if (heroPool.length <= 9) return 4;
    return 6;
  }, [heroPool.length]);

  const isStatic = heroPool.length > 0 && heroPool.length <= 3;

  const rows = useMemo(() => {
    return Array.from({ length: rowCount }, (_, rowIdx) => ({
      spec: ROW_CONFIGS[rowIdx % ROW_CONFIGS.length],
      items: buildRowSequence(heroPool, rowIdx, isStatic),
    }));
  }, [heroPool, rowCount, isStatic]);

  if (rowCount === 0) return null;

  return (
    <div className={styles.galleryWallPositioner} aria-label="Diagonal photographic exhibition">
      <div
        data-rows={String(rowCount)}
        className={`${styles.galleryPhotoWall} ${isStatic ? styles.galleryPhotoWallStatic : ''}`}
      >
        {rows.map((row, idx) => (
          <PhotoMarqueeRow
            key={`wall-row-${idx}`}
            items={row.items}
            rowIndex={idx}
            direction={row.spec.direction}
            durationSeconds={row.spec.duration}
            delaySeconds={row.spec.delay}
            isPaused={isPaused}
            isStatic={isStatic}
            onSelect={onSelectPhoto}
          />
        ))}
      </div>
    </div>
  );
}
