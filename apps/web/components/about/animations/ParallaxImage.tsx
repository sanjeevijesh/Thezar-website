'use client';

import React from 'react';
import { useParallaxOffset } from '../hooks/useParallaxOffset';

interface ParallaxImageProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Wraps child content in an independent GPU-translated parallax layer so scroll
 * movement never conflicts with child reveal masks or hover transforms.
 */
export function ParallaxImage({ children, strength = 20, className = '' }: ParallaxImageProps) {
  const parallaxRef = useParallaxOffset(strength);

  return (
    <div ref={parallaxRef} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
