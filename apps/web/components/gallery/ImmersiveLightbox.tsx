'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type { EnrichedGalleryItem } from './GalleryTypes';
import { useReducedMotion } from './hooks/useReducedMotion';
import { LightboxControls } from './LightboxControls';
import { LightboxThumbnailStrip } from './LightboxThumbnailStrip';
import styles from './styles/lightbox.module.css';

export interface LightboxLaunchOrigin {
  rect?: DOMRect | null;
  triggerEl?: HTMLButtonElement | null;
}

interface ImmersiveLightboxProps {
  items: EnrichedGalleryItem[];
  activeIndex: number | null;
  launchOrigin?: LightboxLaunchOrigin | null;
  onChangeIndex: (index: number | null) => void;
}

/**
 * Full-screen immersive lightbox with shared-element FLIP opening/closing,
 * keyboard focus trapping, focus restoration, swipe gestures, zoom, and
 * Fullscreen API support.
 */
export function ImmersiveLightbox({
  items,
  activeIndex,
  launchOrigin,
  onChangeIndex,
}: ImmersiveLightboxProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const mediaFrameRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const pinchStartDist = useRef<number | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const [isZoomed, setIsZoomed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [phase, setPhase] = useState<'closed' | 'opening' | 'open' | 'closing'>('closed');

  const isVisible = activeIndex !== null && Boolean(items[activeIndex]);
  const currentItem = isVisible && activeIndex !== null ? items[activeIndex] : null;

  useEffect(() => {
    setFullscreenSupported(Boolean(document.documentElement.requestFullscreen));
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Animate opening FLIP from clicked tile's bounding rect -> centered stage
  useLayoutEffect(() => {
    if (!isVisible) {
      setPhase('closed');
      return;
    }

    setPhase('opening');
    const frameEl = mediaFrameRef.current;
    const originRect = launchOrigin?.rect;

    if (frameEl && originRect && !prefersReducedMotion) {
      const targetRect = frameEl.getBoundingClientRect();
      if (targetRect.width > 0 && targetRect.height > 0) {
        const dx =
          originRect.left +
          originRect.width / 2 -
          (targetRect.left + targetRect.width / 2);
        const dy =
          originRect.top +
          originRect.height / 2 -
          (targetRect.top + targetRect.height / 2);
        const sx = Math.max(0.15, originRect.width / targetRect.width);
        const sy = Math.max(0.15, originRect.height / targetRect.height);

        frameEl.style.transition = 'none';
        frameEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        frameEl.getBoundingClientRect();
        frameEl.style.transition = 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)';
        frameEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
      }
    }

    const raf = window.requestAnimationFrame(() => setPhase('open'));
    return () => window.cancelAnimationFrame(raf);
  }, [isVisible, prefersReducedMotion]);

  const finishClose = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setIsZoomed(false);
    setPhase('closed');
    const trigger = launchOrigin?.triggerEl;
    onChangeIndex(null);
    if (trigger && document.contains(trigger)) {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, [launchOrigin, onChangeIndex]);

  const handleClose = useCallback(() => {
    if (phase === 'closing') return;
    setIsZoomed(false);

    const frameEl = mediaFrameRef.current;
    const currentId = currentItem?.id;
    const tileWrapper = currentId
      ? document.querySelector(`[data-flip-id="${currentId}"]`)
      : null;
    const destRect = tileWrapper?.getBoundingClientRect();
    const isDestInViewport =
      destRect &&
      destRect.width > 0 &&
      destRect.bottom > 0 &&
      destRect.top < window.innerHeight;

    if (frameEl && isDestInViewport && destRect && !prefersReducedMotion) {
      const srcRect = frameEl.getBoundingClientRect();
      if (srcRect.width > 0 && srcRect.height > 0) {
        const dx =
          destRect.left + destRect.width / 2 - (srcRect.left + srcRect.width / 2);
        const dy =
          destRect.top + destRect.height / 2 - (srcRect.top + srcRect.height / 2);
        const sx = Math.max(0.15, destRect.width / srcRect.width);
        const sy = Math.max(0.15, destRect.height / srcRect.height);

        setPhase('closing');
        frameEl.style.transition = 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)';
        frameEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        window.setTimeout(finishClose, 360);
        return;
      }
    }

    if (prefersReducedMotion) {
      finishClose();
      return;
    }

    setPhase('closing');
    window.setTimeout(finishClose, 260);
  }, [phase, currentItem?.id, prefersReducedMotion, finishClose]);

  const handleNext = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    setIsZoomed(false);
    onChangeIndex((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const handlePrev = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    setIsZoomed(false);
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const handleToggleFullscreen = useCallback(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Scroll lock, keyboard shortcuts, and focus trapping
  useEffect(() => {
    if (!isVisible) return;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isVisible, handleClose, handleNext, handlePrev]);

  if (!isVisible || !currentItem || activeIndex === null) return null;

  const backdropClass =
    phase === 'closing'
      ? `${styles.backdrop} ${styles.backdropClosing}`
      : phase === 'open'
        ? `${styles.backdrop} ${styles.backdropOpen}`
        : styles.backdrop;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${currentItem.title} — Gallery Lightbox`}
      className={backdropClass}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      onTouchStart={(e) => {
        if (e.touches.length === 2) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDist.current = Math.hypot(dx, dy);
          touchStartX.current = null;
        } else if (e.touches.length === 1) {
          touchStartX.current = e.touches[0]?.clientX ?? null;
          pinchStartDist.current = null;
        }
      }}
      onTouchMove={(e) => {
        if (e.touches.length === 2 && pinchStartDist.current !== null) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (dist - pinchStartDist.current > 35) setIsZoomed(true);
          if (pinchStartDist.current - dist > 35) setIsZoomed(false);
        }
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || isZoomed) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        if (endX - touchStartX.current > 50) handlePrev();
        if (touchStartX.current - endX > 50) handleNext();
        touchStartX.current = null;
        pinchStartDist.current = null;
      }}
    >
      <LightboxControls
        activeIndex={activeIndex}
        totalCount={items.length}
        canZoom={currentItem.mediaKind === 'photo'}
        isZoomed={isZoomed}
        isFullscreen={isFullscreen}
        fullscreenSupported={fullscreenSupported}
        closeBtnRef={closeBtnRef}
        onToggleZoom={() => setIsZoomed((z) => !z)}
        onToggleFullscreen={handleToggleFullscreen}
        onClose={handleClose}
      />

      {/* Main Media Stage */}
      <div
        className="relative flex-1 flex items-center justify-center min-h-0 my-3"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous photograph"
            className={`absolute left-0 sm:left-3 z-20 p-3 rounded-full bg-[#171717]/75 hover:bg-[#E9B44C] hover:text-[#171717] text-white border border-white/20 transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center ${styles.controlsChrome}`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          ref={mediaFrameRef}
          className={`${styles.mediaFrame} max-w-5xl max-h-full w-full flex flex-col items-center justify-center px-12 sm:px-16 ${
            isZoomed ? 'overflow-auto' : 'overflow-hidden'
          }`}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          {currentItem.mediaKind === 'video' ? (
            <video
              key={currentItem.id}
              src={currentItem.imageUrl}
              controls
              autoPlay
              className="max-h-[58vh] sm:max-h-[64vh] w-auto rounded-[10px] border border-white/15 shadow-2xl"
            />
          ) : (
            <img
              key={currentItem.id}
              src={currentItem.imageUrl}
              alt={currentItem.title}
              onClick={() => setIsZoomed((z) => !z)}
              className={`max-h-[58vh] sm:max-h-[64vh] w-auto rounded-[10px] border border-white/15 object-contain shadow-2xl transition-transform duration-300 ${
                isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
              }`}
            />
          )}
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next photograph"
            className={`absolute right-0 sm:right-3 z-20 p-3 rounded-full bg-[#171717]/75 hover:bg-[#E9B44C] hover:text-[#171717] text-white border border-white/20 transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center ${styles.controlsChrome}`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Caption Metadata & Thumbnails */}
      <div className={`space-y-3.5 max-w-4xl mx-auto w-full text-center ${styles.controlsChrome}`}>
        <div className="space-y-1">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-white">
            {currentItem.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#CBD5E1] max-w-2xl mx-auto">
            <span className="font-semibold text-[#E9B44C]">{currentItem.eventName}</span>
            <span className="mx-1.5 text-white/40">·</span>
            <span>{currentItem.category}</span>
            {currentItem.caption && (
              <>
                <span className="mx-1.5 text-white/40">·</span>
                <span>{currentItem.caption}</span>
              </>
            )}
          </p>

          {(currentItem.locationName || currentItem.eventDateLabel) && (
            <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs text-[#94A3B8]">
              {currentItem.locationName && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#E9B44C]" />
                  <span>{currentItem.locationName}</span>
                </span>
              )}
              {currentItem.eventDateLabel && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#E9B44C]" />
                  <span>{currentItem.eventDateLabel}</span>
                </span>
              )}
            </div>
          )}
        </div>

        <LightboxThumbnailStrip
          items={items}
          activeIndex={activeIndex}
          onSelect={(idx) => {
            setIsZoomed(false);
            onChangeIndex(idx);
          }}
        />
      </div>
    </div>
  );
}
