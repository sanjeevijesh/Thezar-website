'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { AboutCtaData } from './AboutTypes';
import { TextReveal } from './animations/TextReveal';
import { AnimatedGoldLine } from './animations/AnimatedGoldLine';
import { MagneticButton } from './animations/MagneticButton';
import styles from './styles/about.module.css';

interface AboutCTAProps {
  data: AboutCtaData;
}

/**
 * Section 06: Final Cinematic Brand CTA on dark graphite transitioning into Footer.
 */
export function AboutCTA({ data }: AboutCTAProps) {
  return (
    <section
      aria-labelledby="about-cta-heading"
      className="relative py-24 sm:py-28 lg:py-32 bg-[#292929] text-white overflow-hidden"
    >
      {/* Subtle monochrome photographic texture & background wordmark */}
      {data.accentImageUrl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07] pointer-events-none select-none"
        >
          <img
            src={data.accentImageUrl}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover grayscale"
          />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#292929] via-[#292929]/90 to-[#292929] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-8 inset-x-0 text-center font-heading font-extrabold tracking-[-0.06em] text-white/[0.03] text-[22vw] lg:text-[16vw] leading-none pointer-events-none select-none"
      >
        THEZAR
      </div>

      <div className={`${styles.aboutSectionContainer} relative z-10`}>
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <TextReveal>
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.24em] text-[#E9B44C]">
              {data.eyebrow}
            </p>
          </TextReveal>

          <TextReveal delayMs={80}>
            <h2
              id="about-cta-heading"
              className="font-heading font-extrabold text-white tracking-[-0.035em] leading-[1.06]"
              style={{ fontSize: 'clamp(2.3rem, 4.5vw, 4rem)' }}
            >
              <span className="block">{data.headingLine1}</span>
              <span className="block text-[#E9B44C]">{data.headingLine2}</span>
            </h2>
          </TextReveal>

          <div className="flex justify-center pt-1">
            <AnimatedGoldLine centered widthClass="w-16" delayMs={180} />
          </div>

          <TextReveal delayMs={160}>
            <p className="text-base sm:text-lg text-[#E2E8F0] max-w-2xl mx-auto leading-relaxed">
              {data.description}
            </p>
          </TextReveal>

          <TextReveal delayMs={240} className="pt-3">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <MagneticButton maxOffset={6}>
                <Link
                  href={data.primaryHref}
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm sm:text-[15px] font-bold transition-colors min-h-[48px]"
                >
                  <span>{data.primaryLabel.replace('→', '').trim()}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </MagneticButton>

              <MagneticButton maxOffset={6}>
                <Link
                  href={data.secondaryHref}
                  className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-[8px] border border-white/25 hover:border-[#E9B44C]/70 text-white hover:bg-white/10 text-sm sm:text-[15px] font-semibold transition-colors min-h-[48px]"
                >
                  <span>{data.secondaryLabel.replace('↗', '').trim()}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#E9B44C] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </MagneticButton>
            </div>
          </TextReveal>

          <TextReveal delayMs={320} className="pt-8 border-t border-white/10 space-y-1.5">
            <p className="text-sm text-[#CBD5E1]">{data.closingStatement}</p>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E9B44C]">
              {data.closingSignature}
            </p>
          </TextReveal>
        </div>
      </div>
    </section>
  );
}
