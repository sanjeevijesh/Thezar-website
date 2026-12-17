'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import type { GalleryImage } from '@/lib/types';
import { useReducedMotion } from './hooks/useReducedMotion';
import heroStyles from './styles/about-hero.module.css';

interface PhotographicTypographyProps {
  wordmark: string;
  photos: GalleryImage[];
  isPaused: boolean;
}

/**
 * Oversized vector-masked brand wordmark displaying continuously crossfading
 * and gently panning THEZAR event photographs strictly inside the letter shapes.
 */
export function PhotographicTypography({
  wordmark,
  photos,
  isPaused,
}: PhotographicTypographyProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `thezar-wordmask-${uid}`;
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const [revealed, setRevealed] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  const slidePhotos = photos.length > 0
    ? photos.slice(0, 5)
    : [
        {
          id: 'fallback-hero-1',
          title: 'Women in Business Meetup 2026',
          category: 'Event Highlights',
          imageUrl: '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
          isPromotional: true,
          isPublished: true,
          displayOrder: 1,
        },
      ];

  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 40);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const shouldAnimate = !isPaused && !prefersReducedMotion && inView && !tabHidden;

  useEffect(() => {
    if (!shouldAnimate || slidePhotos.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slidePhotos.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [shouldAnimate, slidePhotos.length]);

  const cleanWord = (wordmark || 'THEZAR').toUpperCase();

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className={`${heroStyles.wordmarkStage} ${heroStyles.wordmarkRevealWrap} ${
        revealed ? heroStyles.wordmarkRevealVisible : ''
      }`}
    >
      <svg
        viewBox="0 0 1100 250"
        className="w-full h-auto block select-none overflow-hidden"
        role="presentation"
      >
        <defs>
          <clipPath id={clipId}>
            <text
              x="550"
              y="212"
              textAnchor="middle"
              fontFamily="var(--font-manrope), Manrope, system-ui, sans-serif"
              fontWeight="800"
              fontSize="244"
              letterSpacing="-12"
            >
              {cleanWord}
            </text>
          </clipPath>
        </defs>

        {/* Subtle warm-white stroke fill under the clipped layers while assets load */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="6" y="6" width="1088" height="238" fill="#292929" />
          {slidePhotos.map((photo, index) => {
            const isActive = index === activeIdx % slidePhotos.length;
            const panClass = index % 2 === 0 ? heroStyles.heroPanActiveA : heroStyles.heroPanActiveB;
            return (
              <image
                key={photo.id}
                href={photo.imageUrl}
                x="-6%"
                y="-12%"
                width="112%"
                height="124%"
                preserveAspectRatio="xMidYMid slice"
                style={{
                  opacity: isActive ? 1 : 0,
                  transformOrigin: 'center center',
                }}
                className={`${heroStyles.heroMaskedLayer} ${
                  prefersReducedMotion ? '' : panClass
                } ${!shouldAnimate ? heroStyles.heroPanPaused : ''}`}
              />
            );
          })}
          {/* Gentle contrast scrim inside glyph bounds so letters stay crisp on pure white */}
          <rect x="6" y="6" width="1088" height="238" fill="rgba(23, 23, 23, 0.14)" />
        </g>
      </svg>
    </div>
  );
}
