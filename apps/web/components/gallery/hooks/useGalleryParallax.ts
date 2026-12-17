'use client';

import { useEffect, useRef } from 'react';

export const PARALLAX_STRENGTH = [-24, 16, -16, 24] as const;

interface UseGalleryParallaxOptions {
  enabled: boolean;
  columnCount: number;
}

/**
 * Applies smooth 60fps scroll-linked vertical parallax directly onto column refs
 * using requestAnimationFrame with zero React re-renders per scroll frame.
 * Automatically resets transforms when disabled (mobile, reduced-motion, or lightbox open).
 */
export function useGalleryParallax({
  enabled,
  columnCount,
}: UseGalleryParallaxOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const columnRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rafRef = useRef<number | null>(null);
  const inViewportRef = useRef(true);

  useEffect(() => {
    const resetColumns = () => {
      for (const col of columnRefs.current) {
        if (col) col.style.transform = '';
      }
    };

    if (!enabled || columnCount <= 1) {
      resetColumns();
      return;
    }

    const desktopQuery = window.matchMedia('(min-width: 768px)');
    let isDesktop = desktopQuery.matches;

    const updateTransforms = () => {
      rafRef.current = null;
      const container = containerRef.current;
      if (!container || !isDesktop || !inViewportRef.current || document.visibilityState !== 'visible') {
        return;
      }

      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Normalized progress [-1, 1] as section passes through viewport center
      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      const maxSpan = (vh + rect.height) / 2 || 1;
      const progress = Math.max(-1, Math.min(1, centerOffset / maxSpan));
      const scale = window.innerWidth >= 1024 ? 1 : 0.6;

      for (let i = 0; i < columnCount; i++) {
        const col = columnRefs.current[i];
        if (!col) continue;
        const strength = PARALLAX_STRENGTH[i % PARALLAX_STRENGTH.length] * scale;
        const y = Number((progress * strength).toFixed(2));
        col.style.transform = `translate3d(0, ${y}px, 0)`;
      }
    };

    const scheduleUpdate = () => {
      if (!isDesktop) {
        resetColumns();
        return;
      }
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(updateTransforms);
    };

    const onMediaChange = () => {
      isDesktop = desktopQuery.matches;
      if (!isDesktop) {
        resetColumns();
      } else {
        scheduleUpdate();
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined' && containerRef.current
        ? new IntersectionObserver(
            (entries) => {
              inViewportRef.current = entries[0]?.isIntersecting ?? true;
              if (inViewportRef.current) scheduleUpdate();
            },
            { rootMargin: '120px 0px' }
          )
        : null;

    if (observer && containerRef.current) {
      observer.observe(containerRef.current);
    }

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    desktopQuery.addEventListener('change', onMediaChange);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      observer?.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      desktopQuery.removeEventListener('change', onMediaChange);
      resetColumns();
    };
  }, [enabled, columnCount]);

  const setColumnRef = (index: number) => (el: HTMLDivElement | null) => {
    columnRefs.current[index] = el;
  };

  return { containerRef, setColumnRef };
}
