'use client';

import React from 'react';
import styles from './styles/memory-archive.module.css';

interface GallerySkeletonProps {
  count?: number;
}

/**
 * Lightweight placeholder grid preserving layout stability while photos load.
 */
export function GallerySkeleton({ count = 4 }: GallerySkeletonProps) {
  return (
    <div className={styles.uniformGrid} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="relative aspect-[4/3] rounded-[10px] overflow-hidden border border-[#E2E8F0] bg-[#FAFAFA]"
        >
          <div className={styles.skeletonShimmer} />
        </div>
      ))}
    </div>
  );
}
