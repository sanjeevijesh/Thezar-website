'use client';

import React from 'react';
import { useScrollProgress } from './hooks/useScrollProgress';

/**
 * Thin Honey Gold reading progress indicator anchored cleanly below the sticky navbar.
 */
export function ReadingProgress() {
  const { progress, headerBottom } = useScrollProgress();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 z-40 h-[2.5px] bg-[#E2E8F0]/60 pointer-events-none transition-[top] duration-150"
      style={{ top: `${headerBottom}px` }}
    >
      <div
        className="h-full bg-[#E9B44C] origin-left will-change-transform"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
