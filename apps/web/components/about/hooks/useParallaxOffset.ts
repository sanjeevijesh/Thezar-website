'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Applies smooth scroll-linked vertical parallax directly via GPU transform
 * without triggering React re-renders on every scroll tick.
 */
export function useParallaxOffset(strength = 20) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const desktopMq = window.matchMedia('(min-width: 768px)');
    if (prefersReducedMotion || !desktopMq.matches || strength === 0) {
      el.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    let rafId: number | null = null;
    let isInView = false;

    const update = () => {
      rafId = null;
      if (!el || document.hidden) return;
      if (!desktopMq.matches) {
        el.style.transform = 'translate3d(0, 0, 0)';
        return;
      }
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight || 900;
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(-1, Math.min(1, (center - viewH / 2) / (viewH * 0.75)));
      const y = normalized * strength;
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };

    const schedule = () => {
      if (isInView && rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView) schedule();
      },
      { rootMargin: '120px 0px' }
    );

    observer.observe(el);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, strength]);

  return ref;
}
