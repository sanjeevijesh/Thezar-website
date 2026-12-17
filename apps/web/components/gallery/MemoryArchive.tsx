'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { EnrichedGalleryItem } from './GalleryTypes';
import { EditorialMasonry } from './EditorialMasonry';
import { GalleryEmptyState } from './GalleryEmptyState';
import { GalleryFilterToolbar } from './GalleryFilterToolbar';
import { GalleryLoadMore } from './GalleryLoadMore';
import { GallerySectionHeader } from './GallerySectionHeader';
import { MagneticCursor } from './MagneticCursor';
import { UniformPhotoGrid } from './UniformPhotoGrid';
import type { GalleryFilterState } from './hooks/useGalleryFilters';
import type { GalleryLayoutMode } from './hooks/useGalleryLayout';
import { useMagneticCursor } from './hooks/useMagneticCursor';
import { useReducedMotion } from './hooks/useReducedMotion';
import styles from './styles/memory-archive.module.css';

interface MemoryArchiveProps {
  totalAllCount: number;
  filteredItems: EnrichedGalleryItem[];
  filters: GalleryFilterState;
  hasActiveFilter: boolean;
  eventOptions: Array<{ id: string; name: string }>;
  categoryOptions: string[];
  districtOptions: string[];
  yearOptions: string[];
  hasVideos: boolean;
  layoutMode: GalleryLayoutMode;
  isLightboxOpen: boolean;
  onFiltersChange: (next: GalleryFilterState) => void;
  onResetFilters: () => void;
  onLayoutChange: (mode: GalleryLayoutMode) => void;
  onOpenLightbox: (
    item: EnrichedGalleryItem,
    pool: EnrichedGalleryItem[],
    rect?: DOMRect,
    triggerEl?: HTMLButtonElement
  ) => void;
}

const INITIAL_BATCH = 12;
const BATCH_STEP = 12;

/**
 * Interactive Memory Archive section: centered editorial header, sticky minimal
 * toolbar, FLIP-animated Masonry/Grid switching & filtering, column parallax,
 * clip-path reveals, progressive loading, magnetic cursor, and load more.
 */
export function MemoryArchive({
  totalAllCount,
  filteredItems,
  filters,
  hasActiveFilter,
  eventOptions,
  categoryOptions,
  districtOptions,
  yearOptions,
  hasVideos,
  layoutMode,
  isLightboxOpen,
  onFiltersChange,
  onResetFilters,
  onLayoutChange,
  onOpenLightbox,
}: MemoryArchiveProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_BATCH);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const revealedIdsRef = useRef<Set<string>>(new Set());

  const handleMarkRevealed = (id: string) => {
    revealedIdsRef.current.add(id);
  };

  const {
    cursorRef,
    isSupported: cursorSupported,
    isHoveringPhoto,
    handlePhotoEnter,
    handlePhotoLeave,
  } = useMagneticCursor({
    enabled: !prefersReducedMotion && !isLightboxOpen,
  });

  const capturePositions = () => {
    if (prefersReducedMotion || !stageRef.current) return;
    const map = new Map<string, DOMRect>();
    const nodes = stageRef.current.querySelectorAll<HTMLElement>('[data-flip-id]');
    nodes.forEach((node) => {
      const id = node.dataset.flipId;
      if (id) map.set(id, node.getBoundingClientRect());
    });
    prevRectsRef.current = map;
  };

  // FLIP transition whenever filters, layoutMode, or pagination update
  useLayoutEffect(() => {
    if (prefersReducedMotion || !stageRef.current || prevRectsRef.current.size === 0) {
      prevRectsRef.current.clear();
      return;
    }

    const prevMap = prevRectsRef.current;
    prevRectsRef.current = new Map();
    const nodes = stageRef.current.querySelectorAll<HTMLElement>('[data-flip-id]');

    nodes.forEach((node) => {
      const id = node.dataset.flipId;
      if (!id) return;
      const prevRect = prevMap.get(id);
      if (!prevRect) return;

      const nextRect = node.getBoundingClientRect();
      const dx = prevRect.left - nextRect.left;
      const dy = prevRect.top - nextRect.top;
      const sx = nextRect.width > 0 ? prevRect.width / nextRect.width : 1;
      const sy = nextRect.height > 0 ? prevRect.height / nextRect.height : 1;

      if (
        Math.abs(dx) < 1 &&
        Math.abs(dy) < 1 &&
        Math.abs(sx - 1) < 0.01 &&
        Math.abs(sy - 1) < 0.01
      ) {
        return;
      }

      node.style.transition = 'none';
      node.style.transformOrigin = 'top left';
      node.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
      node.getBoundingClientRect();
      node.style.transition = 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)';
      node.style.transform = 'translate3d(0, 0, 0) scale(1)';

      const cleanup = () => {
        node.style.transition = '';
        node.style.transform = '';
        node.style.transformOrigin = '';
      };
      node.addEventListener('transitionend', cleanup, { once: true });
    });
  }, [filteredItems, layoutMode, visibleLimit, prefersReducedMotion]);

  const handleFilterUpdate = (next: GalleryFilterState) => {
    capturePositions();
    setVisibleLimit(INITIAL_BATCH);
    onFiltersChange(next);
  };

  const handleReset = () => {
    capturePositions();
    setVisibleLimit(INITIAL_BATCH);
    onResetFilters();
  };

  const handleLayoutSwitch = (mode: GalleryLayoutMode) => {
    if (mode === layoutMode) return;
    capturePositions();
    onLayoutChange(mode);
  };

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    window.setTimeout(() => {
      capturePositions();
      setVisibleLimit((prev) => prev + BATCH_STEP);
      setIsLoadingMore(false);
    }, 140);
  };

  const displayedItems = filteredItems.slice(0, visibleLimit);
  const remainingCount = Math.max(0, filteredItems.length - displayedItems.length);

  return (
    <section
      id="memory-archive"
      aria-label="The Memory Archive"
      className={`scroll-mt-20 ${styles.archiveSection}`}
    >
      <div className={`${styles.archiveContainer} space-y-10 sm:space-y-12`}>
        <Breadcrumbs items={[{ label: 'Gallery' }]} />

        {/* Editorial Centered Header */}
        <GallerySectionHeader />

        {/* Minimal Sticky Filter & Layout Toolbar */}
        {totalAllCount > 0 && (
          <GalleryFilterToolbar
            filters={filters}
            hasActiveFilter={hasActiveFilter}
            eventOptions={eventOptions}
            categoryOptions={categoryOptions}
            districtOptions={districtOptions}
            yearOptions={yearOptions}
            hasVideos={hasVideos}
            totalMatching={filteredItems.length}
            layoutMode={layoutMode}
            onFiltersChange={handleFilterUpdate}
            onResetFilters={handleReset}
            onLayoutChange={handleLayoutSwitch}
          />
        )}

        {/* Gallery Collection Stage */}
        <div ref={stageRef}>
          {totalAllCount === 0 ? (
            <GalleryEmptyState variant="empty" />
          ) : displayedItems.length === 0 ? (
            <GalleryEmptyState variant="filtered" onResetFilters={handleReset} />
          ) : layoutMode === 'masonry' ? (
            <EditorialMasonry
              items={displayedItems}
              parallaxEnabled={!prefersReducedMotion && !isLightboxOpen}
              revealedIds={revealedIdsRef.current}
              onMarkRevealed={handleMarkRevealed}
              customCursorActive={cursorSupported}
              onCursorEnter={handlePhotoEnter}
              onCursorLeave={handlePhotoLeave}
              onOpenLightbox={(item, rect, triggerEl) => {
                handlePhotoLeave();
                onOpenLightbox(item, filteredItems, rect, triggerEl);
              }}
            />
          ) : (
            <UniformPhotoGrid
              items={displayedItems}
              revealedIds={revealedIdsRef.current}
              onMarkRevealed={handleMarkRevealed}
              customCursorActive={cursorSupported}
              onCursorEnter={handlePhotoEnter}
              onCursorLeave={handlePhotoLeave}
              onOpenLightbox={(item, rect, triggerEl) => {
                handlePhotoLeave();
                onOpenLightbox(item, filteredItems, rect, triggerEl);
              }}
            />
          )}
        </div>

        {/* Progressive Load More */}
        <GalleryLoadMore
          remainingCount={remainingCount}
          isLoading={isLoadingMore}
          onLoadMore={handleLoadMore}
        />

        {/* Editorial Closing Footnote */}
        {displayedItems.length > 0 && (
          <p className="text-center text-xs sm:text-[13px] font-medium text-[#64748B] tracking-wide pt-2">
            Captured with passion. Remembered forever.
          </p>
        )}
      </div>

      {/* Shared Magnetic Custom Cursor (fine-pointer devices only) */}
      {cursorSupported && (
        <MagneticCursor cursorRef={cursorRef} visible={isHoveringPhoto} />
      )}
    </section>
  );
}
