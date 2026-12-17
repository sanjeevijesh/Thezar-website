'use client';

import React from 'react';
import { Maximize2, Minimize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import styles from './styles/lightbox.module.css';

interface LightboxControlsProps {
  activeIndex: number;
  totalCount: number;
  canZoom: boolean;
  isZoomed: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  closeBtnRef: React.RefObject<HTMLButtonElement | null>;
  onToggleZoom: () => void;
  onToggleFullscreen: () => void;
  onClose: () => void;
}

/**
 * Top bar and utility controls inside the Immersive Lightbox ("THEZAR MEMORY
 * COLLECTION", dynamic image counter, zoom, fullscreen, and close).
 */
export function LightboxControls({
  activeIndex,
  totalCount,
  canZoom,
  isZoomed,
  isFullscreen,
  fullscreenSupported,
  closeBtnRef,
  onToggleZoom,
  onToggleFullscreen,
  onClose,
}: LightboxControlsProps) {
  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalCount).padStart(2, '0');

  return (
    <div className={`flex items-center justify-between gap-4 z-10 ${styles.controlsChrome}`}>
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <span className="hidden sm:inline font-heading text-[11px] font-bold uppercase tracking-[0.22em] text-[#CBD5E1] truncate">
          THEZAR MEMORY COLLECTION
        </span>
        <span className="px-2.5 py-1 rounded-[6px] bg-white/10 border border-white/15 tabular-nums text-xs font-semibold text-[#E9B44C]">
          {formattedCurrent} / {formattedTotal}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {canZoom && (
          <button
            type="button"
            onClick={onToggleZoom}
            aria-pressed={isZoomed}
            aria-label={isZoomed ? 'Zoom out photograph' : 'Zoom in photograph'}
            title={isZoomed ? 'Zoom out' : 'Zoom in'}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer min-w-[42px] min-h-[42px] flex items-center justify-center"
          >
            {isZoomed ? (
              <ZoomOut className="w-[18px] h-[18px]" />
            ) : (
              <ZoomIn className="w-[18px] h-[18px]" />
            )}
          </button>
        )}

        {fullscreenSupported && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer min-w-[42px] min-h-[42px] flex items-center justify-center"
          >
            {isFullscreen ? (
              <Minimize2 className="w-[18px] h-[18px]" />
            ) : (
              <Maximize2 className="w-[18px] h-[18px]" />
            )}
          </button>
        )}

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          title="Close (Esc)"
          className="p-2.5 rounded-full bg-white/10 hover:bg-[#E9B44C] hover:text-[#171717] text-white border border-white/15 transition-colors cursor-pointer min-w-[42px] min-h-[42px] flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
