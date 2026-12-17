'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './hooks/useReducedMotion';
import animStyles from './styles/gallery-animations.module.css';

interface ImageRevealMaskProps {
  staggerMs?: number;
  initiallyRevealed?: boolean;
  onRevealed?: () => void;
  children: React.ReactNode;
}

/**
 * Unveils each photograph once via a vertical clip-path mask when its
 * unclipped outer wrapper enters the viewport. Combines IntersectionObserver
 * with a scroll/mount viewport check so fast scrolling never leaves tiles hidden.
 */
export function ImageRevealMask({
  staggerMs = 0,
  initiallyRevealed = false,
  onRevealed,
  children,
}: ImageRevealMaskProps) {
  const observerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hasRevealed, setHasRevealed] = useState(initiallyRevealed);

  useEffect(() => {
    if (prefersReducedMotion || initiallyRevealed || hasRevealed) {
      if (!hasRevealed) {
        setHasRevealed(true);
        onRevealed?.();
      }
      return;
    }

    const node = observerRef.current;
    if (!node) return;

    const triggerReveal = () => {
      setHasRevealed(true);
      onRevealed?.();
    };

    const checkInViewport = () => {
      const rect = node.getBoundingClientRect();
      if (rect.height > 0 && rect.top < window.innerHeight + 160 && rect.bottom > -120) {
        triggerReveal();
        return true;
      }
      return false;
    };

    if (checkInViewport()) return;

    if (typeof IntersectionObserver === 'undefined') {
      triggerReveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          triggerReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '120px 0px' }
    );
    observer.observe(node);

    const onScrollOrResize = () => {
      if (checkInViewport()) {
        observer.disconnect();
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [prefersReducedMotion, initiallyRevealed, hasRevealed, onRevealed]);

  const isVisible = prefersReducedMotion || hasRevealed;

  return (
    <div ref={observerRef} className="w-full">
      <div
        className={`${animStyles.maskReveal} ${isVisible ? animStyles.maskRevealVisible : ''}`}
        style={
          !prefersReducedMotion && staggerMs > 0
            ? { transitionDelay: `${staggerMs}ms` }
            : undefined
        }
      >
        {children}
      </div>
    </div>
  );
}
