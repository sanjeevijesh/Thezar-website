'use client';

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { GalleryCategoryFilter } from './GalleryCategoryFilter';
import { GalleryEventTabs } from './GalleryEventTabs';
import { GalleryLayoutSwitcher } from './GalleryLayoutSwitcher';
import type { GalleryFilterState } from './hooks/useGalleryFilters';
import type { GalleryLayoutMode } from './hooks/useGalleryLayout';
import styles from './styles/memory-archive.module.css';

interface GalleryFilterToolbarProps {
  filters: GalleryFilterState;
  hasActiveFilter: boolean;
  eventOptions: Array<{ id: string; name: string }>;
  categoryOptions: string[];
  districtOptions: string[];
  yearOptions: string[];
  hasVideos: boolean;
  totalMatching: number;
  layoutMode: GalleryLayoutMode;
  onFiltersChange: (next: GalleryFilterState) => void;
  onResetFilters: () => void;
  onLayoutChange: (mode: GalleryLayoutMode) => void;
}

/**
 * Sticky minimal white filter toolbar positioned cleanly below the site Navbar
 * without overlapping navigation when scrolling up or down.
 */
export function GalleryFilterToolbar({
  filters,
  hasActiveFilter,
  eventOptions,
  categoryOptions,
  districtOptions,
  yearOptions,
  hasVideos,
  totalMatching,
  layoutMode,
  onFiltersChange,
  onResetFilters,
  onLayoutChange,
}: GalleryFilterToolbarProps) {
  const [stickyTop, setStickyTop] = useState(0);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const syncTop = () => {
      const currentY = window.scrollY;
      const headerEl = document.querySelector('header');
      const navWrapper = headerEl?.parentElement;
      const navHeight = navWrapper ? Math.round(navWrapper.getBoundingClientRect().height) : 0;

      // Mirror Navbar visibility logic so sticky toolbar never sits behind fixed Navbar
      if (currentY < 80 || currentY < lastScrollY.current) {
        setStickyTop(navHeight);
      } else if (currentY > lastScrollY.current && currentY > 140) {
        setStickyTop(0);
      }
      lastScrollY.current = currentY;
    };

    syncTop();
    window.addEventListener('scroll', syncTop, { passive: true });
    window.addEventListener('resize', syncTop, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncTop);
      window.removeEventListener('resize', syncTop);
    };
  }, []);

  const formattedCount = String(totalMatching).padStart(2, '0');

  return (
    <div
      className={styles.stickyToolbar}
      style={{ top: `${stickyTop}px` }}
    >
      <div className="space-y-2 pb-3 pt-1">
        {/* Top Line: Borderless Event Tabs */}
        <div className="border-b border-[#E2E8F0]">
          <GalleryEventTabs
            selectedEventId={filters.eventId}
            eventOptions={eventOptions}
            onSelectEvent={(eventId) => onFiltersChange({ ...filters, eventId })}
          />
        </div>

        {/* Bottom Line: Category Filter, Count, Reset, and Layout Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <GalleryCategoryFilter
              filters={filters}
              categoryOptions={categoryOptions}
              districtOptions={districtOptions}
              yearOptions={yearOptions}
              hasVideos={hasVideos}
              onChange={onFiltersChange}
            />

            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border border-[#E2E8F0] hover:border-[#292929] bg-white text-xs font-semibold text-[#171717] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#805A12]" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <p className="text-xs font-medium text-[#64748B] tabular-nums whitespace-nowrap">
              Showing <strong className="font-semibold text-[#171717]">{formattedCount}</strong>{' '}
              {totalMatching === 1 ? 'captured moment' : 'captured moments'}
            </p>

            <GalleryLayoutSwitcher layoutMode={layoutMode} onChange={onLayoutChange} />
          </div>
        </div>
      </div>
    </div>
  );
}
