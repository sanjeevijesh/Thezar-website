'use client';

import React from 'react';
import { useMagneticInteraction } from '../hooks/useMagneticInteraction';

interface MagneticButtonProps {
  children: React.ReactNode;
  maxOffset?: number;
  className?: string;
}

/**
 * Subtle pointer-following magnetic wrapper (4-8px) reserved for key About CTAs.
 */
export function MagneticButton({ children, maxOffset = 6, className = '' }: MagneticButtonProps) {
  const { ref, style } = useMagneticInteraction({ maxOffset });

  return (
    <div ref={ref} style={style} className={`inline-block ${className}`}>
      {children}
    </div>
  );
}
