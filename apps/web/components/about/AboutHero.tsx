'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, Pause, Play } from 'lucide-react';
import type { AboutHeroData } from './AboutTypes';
import { PhotographicTypography } from './PhotographicTypography';
import { FloatingHeroPhoto, type FloatingPhotoConfig } from './FloatingHeroPhoto';
import { AboutPhoto } from './AboutPhoto';
import { TextReveal } from './animations/TextReveal';
import { AnimatedGoldLine } from './animations/AnimatedGoldLine';
import { MagneticButton } from './animations/MagneticButton';
import { useReducedMotion } from './hooks/useReducedMotion';
import styles from './styles/about.module.css';
import heroStyles from './styles/about-hero.module.css';

interface AboutHeroProps {
  data: AboutHeroData;
}

const DESKTOP_FLOATING_LAYOUT: FloatingPhotoConfig[] = [
  // Left Column (3 primary across md/lg/xl, staggered with zero face/caption overlap)
  {
    id: 'float-01',
    numberLabel: '01',
    side: 'left',
    positionClass: 'hidden md:block top-[2.5%] left-[1.5%] lg:left-[2%] xl:left-[2.2%]',
    widthClass: 'w-[120px] lg:w-[162px] xl:w-[184px] 2xl:w-[218px]',
    aspectClass: 'aspect-[3/4]',
    rotationDeg: -4,
    depth: 16,
    floatDurationSec: 7.4,
    floatDelaySec: 0,
    entranceDelayMs: 120,
    scrollOutwardSign: -1,
    scrollVerticalSign: -1,
    defaultCaption: 'Celebrating creativity',
    zClass: 'z-10',
  },
  {
    id: 'float-02',
    numberLabel: '02',
    side: 'left',
    positionClass: 'hidden lg:block top-[44%] left-[1.2%] xl:left-[1.8%] 2xl:left-[2.5%]',
    widthClass: 'w-[168px] xl:w-[196px] 2xl:w-[232px]',
    aspectClass: 'aspect-[4/3]',
    rotationDeg: 4,
    depth: 9,
    floatDurationSec: 8.6,
    floatDelaySec: -2.2,
    entranceDelayMs: 220,
    scrollOutwardSign: -1,
    scrollVerticalSign: 1,
    defaultCaption: 'Shared celebrations',
    zClass: 'z-20',
  },
  {
    id: 'float-03',
    numberLabel: '03',
    side: 'left',
    positionClass: 'hidden md:block bottom-[2.5%] left-[2%] lg:left-[3.5%] xl:left-[4%]',
    widthClass: 'w-[120px] lg:w-[166px] xl:w-[190px] 2xl:w-[228px]',
    aspectClass: 'aspect-[5/4]',
    rotationDeg: -4,
    depth: 14,
    floatDurationSec: 6.9,
    floatDelaySec: -4.1,
    entranceDelayMs: 320,
    scrollOutwardSign: -1,
    scrollVerticalSign: 1,
    defaultCaption: 'Artisan craftsmanship',
    zClass: 'z-10',
  },
  // Right Column (3 primary across md/lg/xl)
  {
    id: 'float-04',
    numberLabel: '04',
    side: 'right',
    positionClass: 'hidden md:block top-[2.5%] right-[1.5%] lg:right-[2%] xl:right-[2.2%]',
    widthClass: 'w-[120px] lg:w-[162px] xl:w-[184px] 2xl:w-[218px]',
    aspectClass: 'aspect-[3/4]',
    rotationDeg: 4,
    depth: 18,
    floatDurationSec: 8.0,
    floatDelaySec: -1.4,
    entranceDelayMs: 170,
    scrollOutwardSign: 1,
    scrollVerticalSign: -1,
    defaultCaption: 'Voices of leadership',
    zClass: 'z-10',
  },
  {
    id: 'float-05',
    numberLabel: '05',
    side: 'right',
    positionClass: 'hidden lg:block top-[44%] right-[1.2%] xl:right-[1.8%] 2xl:right-[2.5%]',
    widthClass: 'w-[164px] xl:w-[186px] 2xl:w-[220px]',
    aspectClass: 'aspect-[4/3]',
    rotationDeg: -5,
    depth: 6,
    floatDurationSec: 9.2,
    floatDelaySec: -3.5,
    entranceDelayMs: 270,
    scrollOutwardSign: 1,
    scrollVerticalSign: 1,
    defaultCaption: 'Passion in every detail',
    zClass: 'z-20',
  },
  {
    id: 'float-06',
    numberLabel: '06',
    side: 'right',
    positionClass: 'hidden md:block bottom-[2.5%] right-[2%] lg:right-[3.5%] xl:right-[4%]',
    widthClass: 'w-[128px] lg:w-[174px] xl:w-[202px] 2xl:w-[240px]',
    aspectClass: 'aspect-[16/10]',
    rotationDeg: 4,
    depth: 12,
    floatDurationSec: 7.7,
    floatDelaySec: -5.0,
    entranceDelayMs: 360,
    scrollOutwardSign: 1,
    scrollVerticalSign: 1,
    defaultCaption: 'Moments of connection',
    zClass: 'z-10',
  },
  // Secondary Inner Layered Accents (>= 1400px screens, tucked cleanly clear of faces & captions)
  {
    id: 'float-07',
    numberLabel: '07',
    side: 'left',
    positionClass: `${heroStyles.innerCollagePrint} top-[55%] left-[15.5%] 2xl:left-[16.5%]`,
    widthClass: 'w-[144px] 2xl:w-[166px]',
    aspectClass: 'aspect-[4/3]',
    rotationDeg: 5,
    depth: 5,
    floatDurationSec: 8.8,
    floatDelaySec: -1.8,
    entranceDelayMs: 420,
    scrollOutwardSign: -1,
    scrollVerticalSign: -1,
    defaultCaption: 'Founders & creators',
    zClass: 'z-20',
  },
  {
    id: 'float-08',
    numberLabel: '08',
    side: 'right',
    positionClass: `${heroStyles.innerCollagePrint} top-[55%] right-[15.5%] 2xl:right-[16.5%]`,
    widthClass: 'w-[144px] 2xl:w-[166px]',
    aspectClass: 'aspect-[4/3]',
    rotationDeg: -4,
    depth: 7,
    floatDurationSec: 9.4,
    floatDelaySec: -2.9,
    entranceDelayMs: 460,
    scrollOutwardSign: 1,
    scrollVerticalSign: 1,
    defaultCaption: 'Extraordinary experiences',
    zClass: 'z-20',
  },
];

/**
 * Section 01: Luxury Brand Collage Hero with Photographic THEZAR Typography,
 * Surrounding Floating Prints, Pointer 3D Depth, Dotted Texture & Golden Details.
 */
export function AboutHero({ data }: AboutHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [isPaused, setIsPaused] = useState(false);
  const [canHoverPointer, setCanHoverPointer] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);

  const pointerRaf = useRef<number | null>(null);
  const scrollRaf = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHoverPointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const canParallax = canHoverPointer && !prefersReducedMotion && inView && !tabHidden;

  useEffect(() => {
    if (prefersReducedMotion || !canHoverPointer) {
      setScrollProgress(0);
      return;
    }

    const updateScroll = () => {
      scrollRaf.current = null;
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height * 0.85);
      const passed = Math.max(0, Math.min(1, -rect.top / total));
      setScrollProgress(passed);
    };

    const scheduleScroll = () => {
      if (scrollRaf.current === null) {
        scrollRaf.current = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', scheduleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleScroll);
      if (scrollRaf.current !== null) window.cancelAnimationFrame(scrollRaf.current);
    };
  }, [prefersReducedMotion, canHoverPointer]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canParallax || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;

    if (pointerRaf.current !== null) window.cancelAnimationFrame(pointerRaf.current);
    pointerRaf.current = window.requestAnimationFrame(() => {
      setPointerOffset({
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      });
    });
  };

  const handleMouseLeave = () => {
    if (pointerRaf.current !== null) window.cancelAnimationFrame(pointerRaf.current);
    setPointerOffset({ x: 0, y: 0 });
  };

  const handleScrollToStory = () => {
    const target = document.getElementById('our-story');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const collage = data.collagePhotos || [];
  const effectivePaused = isPaused || !inView || tabHidden;
  // Prefer naturally landscape/square photos for mobile 4:3 polaroid strips so heads aren't cropped
  const landscapeForMobile = collage.filter((item) => {
    const u = item.imageUrl.toLowerCase();
    return (
      !u.includes('women-entrepreneurs-trio') &&
      !u.includes('stage-leadership-address') &&
      !u.includes('keynote-speaker-stage') &&
      !u.includes('cohosts-on-stage') &&
      !u.includes('celebration-cake-vertical') &&
      !u.includes('memento-portrait-stage') &&
      !u.includes('audience-candid-portraits')
    );
  });
  const mobilePool = landscapeForMobile.length >= 4 ? landscapeForMobile : collage;
  const mobileTopPhotos = mobilePool.slice(0, 2);
  const mobileBottomPhotos = mobilePool.slice(2, 4);

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-labelledby="about-hero-heading"
      className={`${heroStyles.aboutHeroSection} border-b border-[#E2E8F0]`}
    >
      {/* Background subtle dotted texture (masked clear at center) */}
      <div aria-hidden="true" className={heroStyles.heroTextureOverlay} />

      {/* Minimal golden outline accents behind outer collage regions */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute top-[12%] left-[8%] w-40 h-40 rounded-full border border-[#E9B44C]/25 pointer-events-none z-0"
      />
      <div
        aria-hidden="true"
        className="hidden lg:block absolute bottom-[12%] right-[8%] w-48 h-48 rounded-full border border-[#E9B44C]/20 pointer-events-none z-0"
      />
      <span
        aria-hidden="true"
        className="hidden lg:inline-block absolute top-[35%] left-[12%] text-[#E9B44C]/55 text-xs font-light select-none pointer-events-none z-0"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="hidden lg:inline-block absolute top-[28%] right-[12%] text-[#E9B44C]/55 text-xs font-light select-none pointer-events-none z-0"
      >
        +
      </span>

      {/* Desktop & Tablet Surrounding Floating Collage */}
      {DESKTOP_FLOATING_LAYOUT.slice(0, collage.length).map((cfg, idx) => {
        const photo = collage[idx];
        if (!photo) return null;
        return (
          <FloatingHeroPhoto
            key={cfg.id}
            photo={photo}
            config={cfg}
            pointerOffset={pointerOffset}
            scrollProgress={scrollProgress}
            isPaused={effectivePaused}
            prefersReducedMotion={prefersReducedMotion}
            canParallax={canParallax}
          />
        );
      })}

      {/* Central Stationary Editorial Brand Composition (pointer-events-none keeps outer floating prints clickable) */}
      <div className={`${styles.aboutSectionContainer} relative z-20 pointer-events-none`}>
        {/* Mobile Top Asymmetric Photo Strip */}
        {mobileTopPhotos.length > 0 && (
          <div className="pointer-events-auto flex md:hidden items-center justify-center gap-3 mb-5">
            {mobileTopPhotos.map((photo, idx) => (
              <Link
                key={photo.id}
                href="/gallery#memory-archive"
                aria-label={`View ${photo.title} in gallery`}
                style={{ transform: `rotate(${idx === 0 ? -4 : 4}deg)` }}
                className="w-[126px] bg-white p-1 rounded-[8px] border border-[#E2E8F0] shadow-md block shrink-0"
              >
                <AboutPhoto
                  src={photo.imageUrl}
                  alt={photo.title}
                  priority
                  className="aspect-[4/3] rounded-[4px]"
                  imgClassName="object-center"
                />
              </Link>
            ))}
          </div>
        )}

        <div
          style={
            canParallax
              ? {
                  transform: `translate3d(0, ${(scrollProgress * 14).toFixed(1)}px, 0)`,
                  opacity: Math.max(0.82, 1 - scrollProgress * 0.18),
                }
              : undefined
          }
          className="pointer-events-auto mx-auto max-w-[490px] lg:max-w-[660px] xl:max-w-[740px] 2xl:max-w-[800px] flex flex-col items-center text-center"
        >
          <TextReveal immediate delayMs={40}>
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-[#805A12] mb-2.5 sm:mb-3">
              {data.eyebrow}
            </p>
          </TextReveal>

          <span className="sr-only">{data.wordmark} Events &amp; Experiences</span>

          <PhotographicTypography
            wordmark={data.wordmark}
            photos={data.photos}
            isPaused={effectivePaused}
          />

          {/* Uninterrupted Brand Subtitle */}
          <TextReveal immediate delayMs={220}>
            <p className="mt-1 sm:mt-1.5 text-xs sm:text-[13px] font-semibold uppercase tracking-[0.3em] text-[#64748B]">
              {data.subtitle}
            </p>
          </TextReveal>

          <div className="my-3.5 sm:my-4 flex justify-center">
            <AnimatedGoldLine immediate centered widthClass="w-14" delayMs={320} />
          </div>

          <TextReveal immediate delayMs={360}>
            <h1
              id="about-hero-heading"
              className="font-heading font-extrabold text-[#171717] tracking-[-0.035em] leading-[1.06]"
              style={{ fontSize: 'clamp(2.1rem, 4.1vw, 4.05rem)' }}
            >
              <span className="block">{data.headlineLine1}</span>
              <span className="block text-[#805A12]">{data.headlineLine2}</span>
            </h1>
          </TextReveal>

          <TextReveal immediate delayMs={460}>
            <p className="mt-3 sm:mt-3.5 text-[14px] sm:text-[16px] text-[#64748B] max-w-[560px] mx-auto leading-relaxed">
              {data.description}
            </p>
            {data.tamilLine && (
              <p className="mt-1.5 font-tamil text-xs sm:text-sm text-[#64748B]/90">
                {data.tamilLine}
              </p>
            )}
          </TextReveal>

          <TextReveal immediate delayMs={560} className="mt-5 sm:mt-6">
            <MagneticButton maxOffset={6}>
              <button
                type="button"
                onClick={handleScrollToStory}
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm sm:text-[15px] font-semibold shadow-sm transition-colors cursor-pointer min-h-[46px]"
              >
                <span>{data.ctaLabel.replace('↓', '').trim()}</span>
                <ArrowDown className="w-4 h-4 text-[#E9B44C] transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </MagneticButton>
          </TextReveal>

          {/* Editorial Brand Pillar Statement */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#805A12]">
            {data.brandPillars.map((word, idx) => (
              <React.Fragment key={word}>
                <TextReveal immediate delayMs={480 + idx * 90}>
                  <span>{word}</span>
                </TextReveal>
                {idx < data.brandPillars.length - 1 && (
                  <span aria-hidden="true" className="text-[#E9B44C]">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Mobile Bottom Asymmetric Photo Strip */}
        {mobileBottomPhotos.length > 0 && (
          <div className="pointer-events-auto flex md:hidden items-center justify-center gap-3 mt-6">
            {mobileBottomPhotos.map((photo, idx) => (
              <Link
                key={photo.id}
                href="/gallery#memory-archive"
                aria-label={`View ${photo.title} in gallery`}
                style={{ transform: `rotate(${idx === 0 ? 4 : -4}deg)` }}
                className="w-[126px] bg-white p-1 rounded-[8px] border border-[#E2E8F0] shadow-md block shrink-0"
              >
                <AboutPhoto
                  src={photo.imageUrl}
                  alt={photo.title}
                  priority
                  className="aspect-[4/3] rounded-[4px]"
                  imgClassName="object-center"
                />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Discreet Lower-Right Play/Pause Animation Control (offset clear of fixed floating action buttons) */}
      <button
        type="button"
        onClick={() => setIsPaused((prev) => !prev)}
        aria-pressed={isPaused}
        aria-label={isPaused ? 'Resume hero animations' : 'Pause hero animations'}
        title={isPaused ? 'Resume animations' : 'Pause animations'}
        className="absolute bottom-4 right-[76px] sm:bottom-6 sm:right-[84px] z-30 w-9 h-9 rounded-full border border-[#E2E8F0] bg-white/95 hover:border-[#E9B44C] text-[#64748B] hover:text-[#171717] shadow-sm inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B44C]"
      >
        {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
      </button>
    </section>
  );
}
