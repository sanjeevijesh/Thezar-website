'use client';

import React from 'react';
import { ChevronDown, Pause, Play } from 'lucide-react';

interface GalleryAnimationControlsProps {
  isPaused: boolean;
  showPlaybackToggle: boolean;
  onTogglePause: () => void;
  onScrollDown: () => void;
}

/**
 * Discreet exhibition playback toggle (top-right) and subtle scroll-down
 * collection label (bottom-center).
 */
export function GalleryAnimationControls({
  isPaused,
  showPlaybackToggle,
  onTogglePause,
  onScrollDown,
}: GalleryAnimationControlsProps) {
  return (
    <>
      {showPlaybackToggle && (
        <button
          type="button"
          onClick={onTogglePause}
          aria-pressed={isPaused}
          aria-label={isPaused ? 'Play photo wall motion' : 'Pause photo wall motion'}
          title={isPaused ? 'Play photo wall motion' : 'Pause photo wall motion'}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white/95 hover:bg-white text-[#292929] border border-[#E2E8F0] hover:border-[#E9B44C] text-[11px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-colors cursor-pointer"
        >
          {isPaused ? (
            <>
              <Play className="w-3.5 h-3.5 text-[#805A12]" />
              <span className="hidden sm:inline">Play</span>
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 text-[#292929]" />
              <span className="hidden sm:inline">Pause</span>
            </>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onScrollDown}
        aria-label="Scroll to THEZAR Memory Collection"
        className="group absolute bottom-3.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[8px] bg-white/95 hover:bg-white border border-[#E2E8F0] hover:border-[#E9B44C] text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#292929] shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition-colors cursor-pointer whitespace-nowrap"
      >
        <span>THEZAR MEMORY COLLECTION</span>
        <ChevronDown className="w-3.5 h-3.5 text-[#805A12] transition-transform duration-200 group-hover:translate-y-0.5" />
      </button>
    </>
  );
}
