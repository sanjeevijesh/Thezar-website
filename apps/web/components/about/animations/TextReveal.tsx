'use client';

import React, { useEffect, useRef, useState } from 'react';
import animStyles from '../styles/about-animations.module.css';

interface TextRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Reveals headlines and story copy once when scrolled into view (or immediately above the fold).
 */
export function TextReveal({
  children,
  delayMs = 0,
  className = '',
  immediate = false,
}: TextRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (immediate) {
      const id = window.setTimeout(() => setVisible(true), 20);
      return () => window.clearTimeout(id);
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -28px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`${animStyles.textRevealItem} ${visible ? animStyles.textRevealVisible : ''} ${className}`}
    >
      {children}
    </div>
  );
}
