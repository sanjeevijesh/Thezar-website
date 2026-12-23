'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { GalleryImage } from '@/lib/types';
import { AboutPhoto } from './AboutPhoto';
import heroStyles from './styles/about-hero.module.css';

export interface FloatingPhotoConfig {
  id: string;
  numberLabel: string;
  side: 'left' | 'right';
  positionClass: string;
  widthClass: string;
  aspectClass: string;
  rotationDeg: number;
  depth: number;
  floatDurationSec: number;
  floatDelaySec: number;
  entranceDelayMs: number;
  scrollOutwardSign: -1 | 1;
  scrollVerticalSign: -1 | 1;
  defaultCaption: string;
  zClass?: string;
}

interface FloatingHeroPhotoProps {
  photo: GalleryImage;
  config: FloatingPhotoConfig;
  pointerOffset: { x: number; y: number };
  scrollProgress: number;
  isPaused: boolean;
  prefersReducedMotion: boolean;
  canParallax: boolean;
}

/**
 * Interactive floating photographic print surrounding the hero typography.
 * Separates entrance, scroll parallax, pointer depth parallax, gentle float,
 * and hover rotation into distinct nested layers.
 */
export function FloatingHeroPhoto({
  photo,
  config,
  pointerOffset,
  scrollProgress,
  isPaused,
  prefersReducedMotion,
  canParallax,
}: FloatingHeroPhotoProps) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), config.entranceDelayMs);
    return () => window.clearTimeout(t);
  }, [config.entranceDelayMs]);

  const scrollOutX = canParallax ? scrollProgress * 26 * config.scrollOutwardSign : 0;
  const scrollY = canParallax ? scrollProgress * 22 * config.scrollVerticalSign : 0;
  const pointerX = canParallax ? pointerOffset.x * config.depth : 0;
  const pointerY = canParallax ? pointerOffset.y * config.depth : 0;

  const targetHref = photo.eventId ? `/gallery?event=${photo.eventId}#memory-archive` : '/gallery';
  const shortCaption = photo.title || config.defaultCaption;

  return (
    <div
      className={`${heroStyles.floatingWrapper} absolute ${config.positionClass} ${
        config.zClass || 'z-10'
      }`}
    >
      {/* Layer 1: Initial side entrance + subtle scroll outward drift */}
      <div
        className={`${heroStyles.floatingEntrance} ${
          config.side === 'left'
            ? heroStyles.floatingEntranceFromLeft
            : heroStyles.floatingEntranceFromRight
        } ${entered ? heroStyles.floatingEntranceVisible : ''}`}
      >
        <div
          style={{
            transform: canParallax
              ? `translate3d(${scrollOutX.toFixed(1)}px, ${scrollY.toFixed(1)}px, 0)`
              : undefined,
            transition: 'transform 180ms ease-out',
          }}
        >
          {/* Layer 2: Mouse-follow 3D depth parallax */}
          <div
            style={{
              transform: canParallax
                ? `translate3d(${pointerX.toFixed(1)}px, ${pointerY.toFixed(1)}px, 0)`
                : undefined,
              transition: 'transform 220ms ease-out',
            }}
          >
            {/* Layer 3: Continuous gentle float */}
            <div
              style={
                !prefersReducedMotion
                  ? {
                      animationDuration: `${config.floatDurationSec}s`,
                      animationDelay: `${config.floatDelaySec}s`,
                    }
                  : undefined
              }
              className={`${!prefersReducedMotion ? heroStyles.floatingLayer : ''} ${
                isPaused ? heroStyles.floatingPaused : ''
              }`}
            >
              {/* Layer 4: Physical print card + tilt + hover straighten */}
              <Link
                href={targetHref}
                aria-label={`View "${shortCaption}" in gallery`}
                style={{ '--print-rotate': `${config.rotationDeg}deg` } as React.CSSProperties}
                className={`${heroStyles.floatingPrintCard} ${config.widthClass} group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B44C]`}
              >
                <div className="relative overflow-hidden rounded-[5px]">
                  <AboutPhoto
                    src={photo.imageUrl}
                    alt={shortCaption}
                    priority
                    className={`${config.aspectClass} w-full`}
                    imgClassName="object-[center_24%]"
                  />
                  {/* Editorial number pill top-left */}
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-white/90 text-[9px] font-bold tracking-[0.14em] text-[#805A12] shadow-sm"
                  >
                    {config.numberLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 px-1.5 pt-1.5 pb-0.5">
                  <span className="text-[10px] font-medium text-[#64748B] group-hover:text-[#171717] truncate transition-colors">
                    {shortCaption}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[10px] text-[#805A12] opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ↗
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
