'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import styles from './GalleryHero.module.css';

export interface GalleryHeroCmsOverrides {
  eyebrow?: string | null;
  heading?: string | null;
  description?: string | null;
  ctaLabel?: string | null;
}

interface GalleryHeroContentProps {
  hasPhotos: boolean;
  heroCms?: GalleryHeroCmsOverrides;
  onDiscoverCollection: () => void;
  onResetFilters?: () => void;
}

/**
 * Stationary central editorial typography positioned cleanly above the
 * diagonal photographic wall and its subtle radial white fade.
 */
export function GalleryHeroContent({
  hasPhotos,
  heroCms,
  onDiscoverCollection,
  onResetFilters,
}: GalleryHeroContentProps) {
  const eyebrow = heroCms?.eyebrow || 'THE WORLD OF THEZAR';
  const headingLines = heroCms?.heading ? heroCms.heading.split('\n') : null;
  const line1 = headingLines?.[0] || 'More Moments.';
  const line2 = headingLines?.[1] || 'More Memories.';
  const descText =
    heroCms?.description ||
    'Every photograph holds a story. Every experience leaves a memory. Discover the extraordinary moments that brought us together.';
  const ctaLabel = heroCms?.ctaLabel || 'Discover the Collection';

  return (
    <div className={styles.galleryHeroContent}>
      <div className="space-y-4 sm:space-y-5">
        {/* Eyebrow with minimal Honey Gold hairline separators */}
        <div className="inline-flex items-center justify-center gap-3">
          <span className="w-5 sm:w-7 h-px bg-[#E9B44C]" aria-hidden="true" />
          <p className="font-sans text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.22em] text-[#805A12]">
            {eyebrow}
          </p>
          <span className="w-5 sm:w-7 h-px bg-[#E9B44C]" aria-hidden="true" />
        </div>

        {/* Two-line display heading */}
        <h1 className={`font-heading ${styles.galleryHeroTitle}`}>
          <span className="block text-[#171717]">{line1}</span>
          <span className="block text-[#805A12]">{line2}</span>
        </h1>

        {/* Supporting description */}
        <p className="font-sans text-[15px] sm:text-[17px] text-[#475569] leading-relaxed max-w-xl mx-auto">
          {hasPhotos
            ? descText
            : 'Beautiful memories are coming soon. Moments from upcoming THEZAR events and celebrations across districts will appear here once published.'}
        </p>

        {/* Primary CTA + Supporting microcopy */}
        <div className="pt-1 flex flex-col items-center gap-3">
          {hasPhotos ? (
            <button
              type="button"
              onClick={onDiscoverCollection}
              className="group inline-flex items-center justify-center gap-2.5 bg-[#292929] hover:bg-[#171717] text-white rounded-[8px] px-6 py-3.5 sm:px-7 sm:py-4 text-[15px] sm:text-[16px] font-semibold shadow-[0_6px_20px_rgba(23,23,23,0.12)] transition-colors duration-200 cursor-pointer"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 text-[#E9B44C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center justify-center px-5 py-3 rounded-[8px] border border-[#E2E8F0] bg-white hover:border-[#292929] text-[#171717] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Show All Memories
                </button>
              )}
              <Link
                href="/events"
                className="group inline-flex items-center justify-center gap-2 bg-[#292929] hover:bg-[#171717] text-white rounded-[8px] px-6 py-3.5 text-[15px] font-semibold transition-colors"
              >
                <span>Explore Upcoming Events</span>
                <ArrowUpRight className="w-4 h-4 text-[#E9B44C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          )}

          <p className="font-sans text-[12px] sm:text-[13px] font-medium text-[#64748B] tracking-wide">
            Captured with passion. Remembered forever.
          </p>
        </div>
      </div>
    </div>
  );
}
