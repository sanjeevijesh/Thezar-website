'use client';

import { useCallback, useMemo, useState } from 'react';
import type { EnrichedGalleryItem } from '../GalleryTypes';

export interface GalleryFilterState {
  eventId: string;
  category: string;
  district: string;
  year: string;
  mediaKind: 'all' | 'photo' | 'video';
}

export const DEFAULT_GALLERY_FILTERS: GalleryFilterState = {
  eventId: 'all',
  category: 'all',
  district: 'all',
  year: 'all',
  mediaKind: 'all',
};

/**
 * Coordinates dynamic event, category, district, year, and media-type filtering
 * over the enriched gallery dataset while resetting incompatible category choices
 * when switching events.
 */
export function useGalleryFilters(enrichedItems: EnrichedGalleryItem[]) {
  const [filters, setFilters] = useState<GalleryFilterState>(DEFAULT_GALLERY_FILTERS);

  const eventOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of enrichedItems) {
      if (item.eventId && !map.has(item.eventId)) {
        map.set(item.eventId, item.eventName);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [enrichedItems]);

  const itemsForEvent = useMemo(() => {
    if (filters.eventId === 'all') return enrichedItems;
    return enrichedItems.filter((item) => item.eventId === filters.eventId);
  }, [enrichedItems, filters.eventId]);

  const categoryOptions = useMemo(
    () => Array.from(new Set(itemsForEvent.map((i) => i.category).filter(Boolean))),
    [itemsForEvent]
  );

  const districtOptions = useMemo(
    () =>
      Array.from(
        new Set(
          itemsForEvent
            .map((i) => i.districtName)
            .filter((d): d is string => Boolean(d))
        )
      ),
    [itemsForEvent]
  );

  const yearOptions = useMemo(
    () =>
      Array.from(
        new Set(
          itemsForEvent
            .map((i) => i.eventYear)
            .filter((y): y is string => Boolean(y))
        )
      ).sort((a, b) => Number(b) - Number(a)),
    [itemsForEvent]
  );

  const hasVideos = useMemo(
    () => itemsForEvent.some((i) => i.mediaKind === 'video'),
    [itemsForEvent]
  );

  const filteredItems = useMemo(() => {
    return enrichedItems.filter((item) => {
      if (filters.eventId !== 'all' && item.eventId !== filters.eventId) return false;
      if (filters.category !== 'all' && item.category !== filters.category) return false;
      if (filters.district !== 'all' && item.districtName !== filters.district) return false;
      if (filters.year !== 'all' && item.eventYear !== filters.year) return false;
      if (filters.mediaKind !== 'all' && item.mediaKind !== filters.mediaKind) return false;
      return true;
    });
  }, [enrichedItems, filters]);

  const hasActiveFilter =
    filters.eventId !== 'all' ||
    filters.category !== 'all' ||
    filters.district !== 'all' ||
    filters.year !== 'all' ||
    filters.mediaKind !== 'all';

  const updateFilters = useCallback(
    (next: GalleryFilterState) => {
      // Reset incompatible secondary filters when switching events
      if (next.eventId !== filters.eventId) {
        const scoped =
          next.eventId === 'all'
            ? enrichedItems
            : enrichedItems.filter((item) => item.eventId === next.eventId);
        const validCategories = new Set(scoped.map((i) => i.category));
        const validDistricts = new Set(
          scoped.map((i) => i.districtName).filter((d): d is string => Boolean(d))
        );
        const validYears = new Set(
          scoped.map((i) => i.eventYear).filter((y): y is string => Boolean(y))
        );
        setFilters({
          ...next,
          category:
            next.category !== 'all' && !validCategories.has(next.category)
              ? 'all'
              : next.category,
          district:
            next.district !== 'all' && !validDistricts.has(next.district)
              ? 'all'
              : next.district,
          year:
            next.year !== 'all' && !validYears.has(next.year) ? 'all' : next.year,
        });
        return;
      }
      setFilters(next);
    },
    [enrichedItems, filters.eventId]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_GALLERY_FILTERS);
  }, []);

  return {
    filters,
    updateFilters,
    resetFilters,
    hasActiveFilter,
    eventOptions,
    categoryOptions,
    districtOptions,
    yearOptions,
    hasVideos,
    filteredItems,
  };
}
