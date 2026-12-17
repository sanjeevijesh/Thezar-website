'use client';

import React from 'react';
import type { CommunityPortraitItem } from './AboutTypes';
import { CommunityPortrait } from './CommunityPortrait';
import { TextReveal } from './animations/TextReveal';
import { AnimatedGoldLine } from './animations/AnimatedGoldLine';
import styles from './styles/about.module.css';

interface CommunityPortraitGalleryProps {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  closingLine: string;
  portraits: CommunityPortraitItem[];
}

/**
 * Section 05: People Behind the Experiences — Staggered 4-column editorial photography.
 */
export function CommunityPortraitGallery({
  eyebrow,
  headingLine1,
  headingLine2,
  description,
  closingLine,
  portraits,
}: CommunityPortraitGalleryProps) {
  return (
    <section
      aria-labelledby="about-people-heading"
      className="py-20 sm:py-24 lg:py-32 bg-[#FAFAFA] border-b border-[#E2E8F0] overflow-hidden"
    >
      <div className={styles.aboutSectionContainer}>
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-16 space-y-4">
          <TextReveal>
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#805A12]">
              {eyebrow}
            </p>
          </TextReveal>

          <TextReveal delayMs={80}>
            <h2
              id="about-people-heading"
              className="font-heading font-extrabold text-[#171717] tracking-[-0.03em] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.25rem)' }}
            >
              <span className="block">{headingLine1}</span>
              <span className="block text-[#805A12]">{headingLine2}</span>
            </h2>
          </TextReveal>

          <div className="flex justify-center pt-1">
            <AnimatedGoldLine centered widthClass="w-14" delayMs={160} />
          </div>

          <TextReveal delayMs={160}>
            <p className="text-[15px] sm:text-[17px] text-[#64748B] leading-relaxed">
              {description}
            </p>
          </TextReveal>
        </div>

        {/* Staggered 4-column portrait showcase */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-7 items-start">
          {portraits.map((portrait, idx) => (
            <CommunityPortrait key={portrait.id} item={portrait} index={idx} />
          ))}
        </div>

        {/* Closing line */}
        <TextReveal delayMs={180} className="mt-14 sm:mt-20 text-center">
          <p className="text-sm sm:text-base font-semibold tracking-wide text-[#292929]">
            {closingLine}
          </p>
        </TextReveal>
      </div>
    </section>
  );
}
