'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './hooks/useReducedMotion';
import archiveStyles from './styles/memory-archive.module.css';
import animStyles from './styles/gallery-animations.module.css';

/**
 * Centered editorial header for "THE MEMORY ARCHIVE" featuring a scroll-triggered
 * entrance and animated Honey Gold accent underline on "Remembering.".
 */
export function GallerySectionHeader() {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setRevealed(true);
      return;
    }
    const node = headerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={headerRef}
      className={`text-center max-w-3xl mx-auto space-y-4 ${animStyles.headerReveal} ${
        revealed ? animStyles.headerRevealVisible : ''
      }`}
    >
      <p className="text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.22em] text-[#805A12]">
        THE MEMORY ARCHIVE
      </p>

      <h2 className={`font-heading ${archiveStyles.sectionHeading}`}>
        Moments Worth{' '}
        <span className={animStyles.headingHighlight}>
          Remembering.
          <span className={animStyles.headingUnderline} aria-hidden="true" />
        </span>
      </h2>

      <p className="font-sans text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl mx-auto">
        Every photograph tells a story. Explore the celebrations, creativity and extraordinary
        experiences that bring the world of THEZAR to life.
      </p>
    </div>
  );
}
