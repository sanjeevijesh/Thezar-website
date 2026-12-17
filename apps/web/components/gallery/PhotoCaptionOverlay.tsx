'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import styles from './styles/memory-archive.module.css';

interface PhotoCaptionOverlayProps {
  eventName: string;
  title: string;
  category: string;
}

/**
 * Animated localized hover caption overlay on desktop pointer devices,
 * paired with a clean persistent editorial caption footer on touch/mobile.
 */
export function PhotoCaptionOverlay({
  eventName,
  title,
  category,
}: PhotoCaptionOverlayProps) {
  return (
    <div className={styles.captionOverlay} aria-hidden="true">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E9B44C] truncate">
            {eventName}
          </p>
          <p className="font-heading text-sm sm:text-[15px] font-bold text-white leading-snug line-clamp-1">
            {title}
          </p>
          <p className="text-[11px] font-medium text-[#E2E8F0]/90 truncate">{category}</p>
        </div>

        <span className="inline-flex w-7 h-7 rounded-full bg-[#E9B44C] text-[#171717] items-center justify-center shrink-0">
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}
