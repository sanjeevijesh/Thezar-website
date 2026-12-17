'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { EnrichedGalleryItem } from './GalleryTypes';
import { useGalleryParallax } from './hooks/useGalleryParallax';
import { MemoryPhotoTile } from './MemoryPhotoTile';
import styles from './styles/memory-archive.module.css';

interface EditorialMasonryProps {
  items: EnrichedGalleryItem[];
  parallaxEnabled: boolean;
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

const MASONRY_ASPECT_PATTERN = [
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[16/10]',
  'aspect-[3/4]',
  'aspect-square',
  'aspect-[4/5]',
  'aspect-[5/4]',
  'aspect-[4/3]',
];

function computeTargetColumns(width: number, itemCount: number): number {
  if (itemCount <= 1) return 1;
  if (width < 520) return 1;
  if (itemCount === 2) return 2;
  if (itemCount <= 4) return width >= 520 ? 2 : 1;
  if (width < 768) return 2;
  if (itemCount <= 8 || width < 1280) return 3;
  return 4;
}

/**
 * Asymmetric editorial masonry layout with natural varied photographic proportions,
 * smart small-collection balancing, and smooth 60fps scroll-driven column parallax.
 */
export function EditorialMasonry({
  items,
  parallaxEnabled,
  revealedIds,
  onMarkRevealed,
  customCursorActive,
  onCursorEnter,
  onCursorLeave,
  onOpenLightbox,
}: EditorialMasonryProps) {
  const [viewportWidth, setViewportWidth] = useState<number>(1280);

  useEffect(() => {
    const sync = () => setViewportWidth(window.innerWidth || 1280);
    sync();
    window.addEventListener('resize', sync, { passive: true });
    return () => window.removeEventListener('resize', sync);
  }, []);

  const columnCount = computeTargetColumns(viewportWidth, items.length);

  const { containerRef, setColumnRef } = useGalleryParallax({
    enabled: parallaxEnabled,
    columnCount,
  });

  const columns = useMemo(() => {
    const cols: Array<Array<{ item: EnrichedGalleryItem; globalIndex: number }>> =
      Array.from({ length: columnCount }, () => []);

    items.forEach((item, idx) => {
      cols[idx % columnCount].push({ item, globalIndex: idx });
    });
    return cols;
  }, [items, columnCount]);

  if (items.length === 1) {
    const only = items[0];
    return (
      <div ref={containerRef} className="max-w-xl mx-auto">
        <MemoryPhotoTile
          key={only.id}
          item={only}
          aspectClass="aspect-[4/3]"
          staggerMs={0}
          priority
          initiallyRevealed={revealedIds.has(only.id)}
          onRevealed={onMarkRevealed}
          customCursorActive={customCursorActive}
          onCursorEnter={onCursorEnter}
          onCursorLeave={onCursorLeave}
          onOpen={onOpenLightbox}
        />
      </div>
    );
  }

  const wrapperNarrowClass =
    items.length <= 4 && columnCount === 2 ? 'max-w-[1160px] mx-auto' : '';

  return (
    <div ref={containerRef} className={wrapperNarrowClass}>
      <div
        className={styles.masonryGrid}
        style={{
          gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
        }}
      >
        {columns.map((colItems, colIdx) => {
          const staggerTopOffset =
            columnCount >= 3 && colIdx % 2 === 1 ? 'md:pt-6' : '';

          return (
            <div
              key={`masonry-col-${colIdx}`}
              ref={setColumnRef(colIdx)}
              className={`${styles.masonryColumn} ${staggerTopOffset}`}
            >
              {colItems.map(({ item, globalIndex }) => {
                // Deliberately contrast aspect ratios within 2-column 4-item layout
                const aspectClass =
                  items.length <= 4 && columnCount === 2
                    ? ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-[16/10]', 'aspect-[4/5]'][
                        globalIndex % 4
                      ]
                    : MASONRY_ASPECT_PATTERN[globalIndex % MASONRY_ASPECT_PATTERN.length];

                return (
                  <MemoryPhotoTile
                    key={item.id}
                    item={item}
                    aspectClass={aspectClass}
                    staggerMs={(globalIndex % 8) * 70}
                    priority={globalIndex < 6}
                    initiallyRevealed={revealedIds.has(item.id)}
                    onRevealed={onMarkRevealed}
                    customCursorActive={customCursorActive}
                    onCursorEnter={onCursorEnter}
                    onCursorLeave={onCursorLeave}
                    onOpen={onOpenLightbox}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
