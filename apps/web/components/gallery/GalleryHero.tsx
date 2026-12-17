'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DiagonalPhotoWall } from './DiagonalPhotoWall';
import { GalleryAnimationControls } from './GalleryAnimationControls';
import { GalleryHeroContent, type GalleryHeroCmsOverrides } from './GalleryHeroContent';
import type { EnrichedGalleryItem } from './GalleryTypes';
import styles from './GalleryHero.module.css';

interface GalleryHeroProps {
  images: EnrichedGalleryItem[];
  isLightboxOpen: boolean;
  heroCms?: GalleryHeroCmsOverrides & { animationEnabled?: boolean };
  onOpenLightbox: (item: EnrichedGalleryItem, activePool: EnrichedGalleryItem[]) => void;
  onDiscoverCollection: () => void;
  onResetFilters?: () => void;
}

/**
 * Full-width Diagonal Infinite Photo Wall Gallery Hero on a crisp white canvas.
 * Pauses GPU marquee animations automatically when offscreen, when the browser
 * tab is inactive, while the lightbox is open, or when prefers-reduced-motion is set.
 */
export function GalleryHero({
  images,
  isLightboxOpen,
  heroCms,
  onOpenLightbox,
  onDiscoverCollection,
  onResetFilters,
}: GalleryHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [manualPaused, setManualPaused] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const photoItems = useMemo(
    () => images.filter((item) => item.mediaKind === 'photo'),
    [images]
  );

  useEffect(() => {
    const onVisibility = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const node = heroRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInViewport(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const isAnimationPaused =
    manualPaused ||
    isLightboxOpen ||
    !inViewport ||
    !tabVisible ||
    prefersReducedMotion ||
    heroCms?.animationEnabled === false;

  const hasAnimatedWall = photoItems.length >= 4 && !prefersReducedMotion;

  return (
    <section
      ref={heroRef}
      aria-label="THEZAR Diagonal Infinite Photo Wall Gallery"
      className={styles.galleryHero}
    >
      {/* Layer 1: Alternating Diagonal Infinite Photo Wall */}
      <DiagonalPhotoWall
        photos={photoItems}
        isPaused={isAnimationPaused}
        onSelectPhoto={(selected) => onOpenLightbox(selected, photoItems)}
      />

      {/* Layer 2: Soft Radial White Readability Overlay */}
      {photoItems.length > 0 && (
        <div className={styles.galleryReadabilityOverlay} aria-hidden="true" />
      )}

      {/* Layer 3: Stationary Central Typography & CTA */}
      <GalleryHeroContent
        hasPhotos={photoItems.length > 0}
        heroCms={heroCms}
        onDiscoverCollection={onDiscoverCollection}
        onResetFilters={onResetFilters}
      />

      {/* Layer 4: Discreet Playback Toggle & Collection Scroll Cue */}
      {photoItems.length > 0 && (
        <GalleryAnimationControls
          isPaused={manualPaused}
          showPlaybackToggle={hasAnimatedWall}
          onTogglePause={() => setManualPaused((p) => !p)}
          onScrollDown={onDiscoverCollection}
        />
      )}
    </section>
  );
}
