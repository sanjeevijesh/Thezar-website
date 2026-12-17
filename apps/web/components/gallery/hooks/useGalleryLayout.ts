'use client';

import { useCallback, useEffect, useState } from 'react';

export type GalleryLayoutMode = 'masonry' | 'grid';

const STORAGE_KEY = 'thezar-gallery-layout';

/**
 * Manages Masonry (default) vs Uniform Grid view switching with hydration-safe
 * localStorage persistence.
 */
export function useGalleryLayout() {
  const [layoutMode, setLayoutModeState] = useState<GalleryLayoutMode>('masonry');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'masonry' || saved === 'grid') {
        setLayoutModeState(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const setLayoutMode = useCallback((mode: GalleryLayoutMode) => {
    setLayoutModeState(mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  return { layoutMode, setLayoutMode };
}
