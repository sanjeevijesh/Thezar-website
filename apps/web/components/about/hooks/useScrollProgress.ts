'use client';

import { useEffect, useRef, useState } from 'react';

interface ScrollProgressState {
  progress: number;
  headerBottom: number;
}

/**
 * Tracks page scroll progress (0..1) and the bottom offset of the fixed
 * site header so the reading bar hugs the navbar without overlapping it.
 */
export function useScrollProgress(): ScrollProgressState {
  const [state, setState] = useState<ScrollProgressState>({ progress: 0, headerBottom: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const compute = () => {
      rafRef.current = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      const header = document.querySelector('header');
      const headerRect = header ? header.getBoundingClientRect() : null;
      const headerBottom = headerRect ? Math.max(0, Math.round(headerRect.bottom)) : 0;

      setState((prev) =>
        Math.abs(prev.progress - progress) < 0.002 && prev.headerBottom === headerBottom
          ? prev
          : { progress, headerBottom }
      );
    };

    const scheduleCompute = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(compute);
      }
    };

    compute();
    window.addEventListener('scroll', scheduleCompute, { passive: true });
    window.addEventListener('resize', scheduleCompute, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleCompute);
      window.removeEventListener('resize', scheduleCompute);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return state;
}
