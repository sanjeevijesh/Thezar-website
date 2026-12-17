'use client';

import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import type { AboutStoryData } from './AboutTypes';
import { OverlappingPhotoCollage } from './OverlappingPhotoCollage';
import { TextReveal } from './animations/TextReveal';
import { AnimatedGoldLine } from './animations/AnimatedGoldLine';
import { MagneticButton } from './animations/MagneticButton';
import styles from './styles/about.module.css';

interface BrandStoryProps {
  data: AboutStoryData;
}

/**
 * Section 02: Overlapping Editorial Brand Story with subtle THEZAR watermark.
 */
export function BrandStory({ data }: BrandStoryProps) {
  const handleScrollToPurpose = () => {
    const target = document.getElementById('our-purpose');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="our-story"
      aria-labelledby="about-story-heading"
      className="relative py-20 sm:py-24 lg:py-32 bg-[#FAFAFA] border-b border-[#E2E8F0] overflow-hidden"
    >
      {/* Subtle editorial watermark behind photography */}
      <div
        aria-hidden="true"
        className={`${styles.storyWatermark} absolute top-8 left-0 right-0 text-center text-[18vw] lg:text-[14vw] whitespace-nowrap`}
      >
        THEZAR
      </div>

      <div className={`${styles.aboutSectionContainer} relative z-10`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Overlapping Photographic Prints */}
          <div className="lg:col-span-6">
            <OverlappingPhotoCollage photos={data.photos} />
          </div>

          {/* Right: Editorial Brand Story Copy */}
          <div className="lg:col-span-6 space-y-6">
            <TextReveal>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#805A12]">
                {data.eyebrow}
              </p>
            </TextReveal>

            <TextReveal delayMs={80}>
              <h2
                id="about-story-heading"
                className="font-heading font-extrabold text-[#171717] tracking-[-0.03em] leading-[1.08]"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.4rem)' }}
              >
                <span className="block">{data.headingLine1}</span>
                <span className="block text-[#805A12]">{data.headingLine2}</span>
              </h2>
              <div className="mt-4">
                <AnimatedGoldLine widthClass="w-16" delayMs={180} />
              </div>
            </TextReveal>

            <TextReveal delayMs={140}>
              <p className="text-lg sm:text-xl font-medium text-[#171717] leading-relaxed">
                {data.primaryParagraph}
              </p>
            </TextReveal>

            <TextReveal delayMs={200} className="space-y-4 text-[15px] sm:text-base text-[#64748B] leading-relaxed">
              <p>{data.secondaryParagraph}</p>
              <p>{data.supportingParagraph}</p>
            </TextReveal>

            <TextReveal delayMs={260}>
              <blockquote className="border-l-2 border-[#E9B44C] pl-5 py-1 text-base sm:text-lg font-semibold text-[#171717] leading-relaxed">
                {data.highlightStatement}
              </blockquote>
            </TextReveal>

            <TextReveal delayMs={320} className="pt-2">
              <MagneticButton maxOffset={6}>
                <button
                  type="button"
                  onClick={handleScrollToPurpose}
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold transition-colors cursor-pointer min-h-[46px]"
                >
                  <span>{data.ctaLabel.replace('↘', '').trim()}</span>
                  <ArrowDownRight className="w-4 h-4 text-[#E9B44C] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </button>
              </MagneticButton>
            </TextReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
