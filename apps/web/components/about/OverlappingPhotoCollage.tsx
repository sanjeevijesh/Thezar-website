'use client';

import React from 'react';
import type { GalleryImage } from '@/lib/types';
import { ParallaxImage } from './animations/ParallaxImage';
import { ImageMaskReveal } from './animations/ImageMaskReveal';
import { AboutPhoto } from './AboutPhoto';
import styles from './styles/about.module.css';

interface OverlappingPhotoCollageProps {
  photos: GalleryImage[];
}

/**
 * Editorial collage of overlapping physical-print photographs with independent scroll
 * parallax layers, image mask reveals, and hover-to-straighten micro-interactions.
 */
export function OverlappingPhotoCollage({ photos }: OverlappingPhotoCollageProps) {
  const primary = photos[0] || {
    id: 'story-1',
    title: 'Keynote inspiration on the THEZAR stage',
    imageUrl: '/images/events/wib-2026/keynote-speaker-stage.jpg',
    category: 'Keynote & Stage',
  };
  const secondary = photos[1] || {
    id: 'story-2',
    title: 'Community recognition ceremony',
    imageUrl: '/images/events/wib-2026/memento-presentation-01.jpg',
    category: 'Awards & Recognition',
  };
  const detail = photos[2] || {
    id: 'story-3',
    title: 'THEZAR awards and mementos showcase',
    imageUrl: '/images/events/wib-2026/awards-table-display.jpg',
    category: 'Event Highlights',
  };

  return (
    <div className="relative mx-auto w-full max-w-[560px] px-3 sm:px-5 pt-3 pb-10 sm:pb-14 md:pr-6">
      {/* Primary tilted portrait/editorial print */}
      <ParallaxImage strength={-22} className="relative z-10 w-[78%] sm:w-[74%]">
        <ImageMaskReveal delayMs={80}>
          <figure className={`${styles.editorialPrint} ${styles.editorialPrintPrimary}`}>
            <figcaption className="px-2.5 pt-1 pb-2 text-[11px] font-medium text-[#64748B] truncate">
              {primary.title}
            </figcaption>
            <AboutPhoto
              src={primary.imageUrl}
              alt={primary.title}
              className="aspect-[3/4] rounded-[6px]"
              imgClassName="object-center"
            />
          </figure>
        </ImageMaskReveal>
      </ParallaxImage>

      {/* Secondary overlapping landscape print (right lower offset without hiding card 1 caption) */}
      <ParallaxImage
        strength={30}
        className="relative z-20 ml-auto -mt-8 sm:-mt-12 w-[64%] sm:w-[58%]"
      >
        <ImageMaskReveal delayMs={200}>
          <figure className={`${styles.editorialPrint} ${styles.editorialPrintSecondary}`}>
            <AboutPhoto
              src={secondary.imageUrl}
              alt={secondary.title}
              className="aspect-[16/10] rounded-[6px]"
              imgClassName="object-[center_25%]"
            />
          </figure>
        </ImageMaskReveal>
      </ParallaxImage>

      {/* Detail accent print (bottom left) */}
      <ParallaxImage
        strength={-14}
        className="relative z-30 -mt-8 sm:-mt-12 ml-4 sm:ml-8 w-[48%] sm:w-[44%]"
      >
        <ImageMaskReveal delayMs={320}>
          <figure className={`${styles.editorialPrint} ${styles.editorialPrintDetail}`}>
            <AboutPhoto
              src={detail.imageUrl}
              alt={detail.title}
              className="aspect-[4/3] rounded-[6px]"
            />
          </figure>
        </ImageMaskReveal>
      </ParallaxImage>
    </div>
  );
}
