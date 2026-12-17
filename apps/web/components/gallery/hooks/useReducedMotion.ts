'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks the user's OS/browser reduced-motion preference safely without causing
 * SSR hydration mismatches.
 */
export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return prefersReducedMotion;
}
