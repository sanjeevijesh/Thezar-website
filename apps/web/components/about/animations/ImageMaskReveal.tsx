'use client';

import React, { useEffect, useRef, useState } from 'react';
import animStyles from '../styles/about-animations.module.css';

interface ImageMaskRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
  isAssetReady?: boolean;
}

/**
 * Reveals an image container via a one-time vertical clip-path expansion.
 * Observes an unclipped outer wrapper so clip-path never prevents IntersectionObserver triggers.
 */
export function ImageMaskReveal({
  children,
  delayMs = 0,
  className = '',
  isAssetReady = true,
}: ImageMaskRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = outerRef.current;
    if (!node || inView) return;

    const checkRect = () => {
      if (!outerRef.current) return false;
      const rect = outerRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.top < window.innerHeight + 120 && rect.bottom > -80) {
        setInView(true);
        return true;
      }
      return false;
    };

    if (checkRect()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: '120px 0px 120px 0px' }
    );

    observer.observe(node);

    const onScroll = () => {
      if (checkRect()) {
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [inView]);

  const visible = inView && isAssetReady;

  return (
    <div ref={outerRef} className={className}>
      <div
        style={{ transitionDelay: `${delayMs}ms` }}
        className={`${animStyles.maskReveal} ${visible ? animStyles.maskRevealVisible : ''}`}
      >
        {children}
      </div>
    </div>
  );
}
