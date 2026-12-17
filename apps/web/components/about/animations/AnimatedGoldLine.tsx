'use client';

import React, { useEffect, useRef, useState } from 'react';
import animStyles from '../styles/about-animations.module.css';

interface AnimatedGoldLineProps {
  widthClass?: string;
  centered?: boolean;
  delayMs?: number;
  immediate?: boolean;
  className?: string;
}

/**
 * Draws a crisp Honey Gold hairline rule once when revealed.
 */
export function AnimatedGoldLine({
  widthClass = 'w-16',
  centered = false,
  delayMs = 200,
  immediate = false,
  className = '',
}: AnimatedGoldLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (immediate) {
      const t = window.setTimeout(() => setVisible(true), 80);
      return () => window.clearTimeout(t);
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
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`${animStyles.goldLineBase} ${centered ? animStyles.goldLineCentered : ''} ${
        visible ? animStyles.goldLineVisible : ''
      } ${widthClass} ${className}`}
    />
  );
}
