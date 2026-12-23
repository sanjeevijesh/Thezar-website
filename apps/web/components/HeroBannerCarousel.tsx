'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type {
  District,
  HeroBanner,
  HeroSettings,
  PlatformCategory,
  ThezarEvent,
} from '@/lib/types';

export interface HeroFallbackCms {
  heading?: string | null;
  subheading?: string | null;
  description?: string | null;
  desktopImageUrl?: string | null;
  mobileImageUrl?: string | null;
  imageAlt?: string | null;
  buttonText?: string | null;
  buttonHref?: string | null;
  secondaryButtonText?: string | null;
  secondaryButtonHref?: string | null;
}

interface HeroBannerCarouselProps {
  events: ThezarEvent[];
  districts: District[];
  platformCategories: PlatformCategory[];
  heroBanners?: HeroBanner[];
  heroSettings?: HeroSettings | null;
  fallbackCms: HeroFallbackCms;
  lang?: 'en' | 'ta';
  allowDevSampleSlides?: boolean;
}

interface GallerySlideItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  imageUrl: string;
  href: string;
  isFeatured?: boolean;
}

const AUTOPLAY_MS = 3000;

const CATEGORY_FALLBACK_SLIDES: GallerySlideItem[] = [
  {
    id: 'showcase-cultural',
    title: 'Cultural & Stage Festivals',
    subtitle: 'Across Tamil Nadu',
    badge: 'Showcase',
    imageUrl: '/images/categories/cultural-events.jpg',
    href: '/categories/cultural-events',
  },
  {
    id: 'showcase-womens',
    title: "Women's Gatherings & Meetups",
    subtitle: 'Community Chapters',
    badge: 'Showcase',
    imageUrl: '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
    href: '/categories/womens-events',
  },
  {
    id: 'showcase-food',
    title: 'Food Festivals & Culinary Shows',
    subtitle: 'Curated Experiences',
    badge: 'Showcase',
    imageUrl: '/images/cake-thiruvila/hero-cake.jpg',
    href: '/categories/food-festivals',
  },
  {
    id: 'showcase-business',
    title: 'Business & Leadership Summits',
    subtitle: 'Founders & Creators',
    badge: 'Showcase',
    imageUrl: '/images/events/wib-2026/founders-table-discussion.jpg',
    href: '/categories/business-events',
  },
  {
    id: 'showcase-competitions',
    title: 'Talent & Stage Competitions',
    subtitle: 'District & State Stages',
    badge: 'Showcase',
    imageUrl: '/images/events/wib-2026/dual-achievers-stage.jpg',
    href: '/categories/talent-competitions',
  },
  {
    id: 'showcase-workshops',
    title: 'Hands-On Workshops',
    subtitle: 'Skill & Craft Sessions',
    badge: 'Showcase',
    imageUrl: '/images/events/wib-2026/interactive-forum-session.jpg',
    href: '/categories/workshops',
  },
];

function splitHeadlineWithEmphasis(text: string): { lead: string; emphasis: string } {
  const words = text.trim().split(/\s+/);
  if (words.length <= 2) {
    return { lead: '', emphasis: text.trim() };
  }
  const emphasisCount = words.length >= 5 ? 2 : 1;
  return {
    lead: words.slice(0, words.length - emphasisCount).join(' '),
    emphasis: words.slice(words.length - emphasisCount).join(' '),
  };
}

function withAssetVersion(url: string): string {
  if ((url.startsWith('/images/categories/') || url === '/hero-stage.jpg') && !url.includes('?')) {
    return `${url}?v=2`;
  }
  return url;
}

function getCircularOffset(idx: number, active: number, total: number): number {
  let rel = (idx - active + total) % total;
  if (rel > Math.floor(total / 2)) {
    rel -= total;
  }
  return rel;
}

function getSlotLayoutClasses(rel: number): string {
  if (rel === -1) {
    return 'left-[2%] sm:left-[0%] w-[21%] sm:w-[20%] h-[74%] sm:h-[75%] opacity-90 z-10 border border-[#E2E8F0]';
  }
  if (rel === 0) {
    return 'left-[26%] sm:left-[22%] w-[48%] sm:w-[33%] h-[94%] sm:h-[96%] opacity-100 z-30 border-2 border-[#E9B44C] shadow-[0_22px_48px_rgba(23,23,23,0.2)]';
  }
  if (rel === 1) {
    return 'left-[77%] sm:left-[57%] w-[21%] sm:w-[23%] h-[80%] sm:h-[83%] opacity-95 z-20 border border-[#E2E8F0]';
  }
  if (rel === 2) {
    return 'left-[104%] sm:left-[82%] w-[20%] sm:w-[18%] h-[72%] sm:h-[73%] opacity-0 sm:opacity-85 z-10 border border-[#E2E8F0] pointer-events-none sm:pointer-events-auto';
  }
  if (rel <= -2) {
    return 'left-[-28%] sm:left-[-24%] w-[20%] sm:w-[18%] h-[68%] opacity-0 z-0 border border-transparent pointer-events-none';
  }
  return 'left-[106%] sm:left-[104%] w-[20%] sm:w-[18%] h-[68%] opacity-0 z-0 border border-transparent pointer-events-none';
}

export function HeroBannerCarousel({
  events,
  districts,
  platformCategories,
  heroBanners = [],
  heroSettings = null,
  fallbackCms,
  lang = 'en',
  allowDevSampleSlides = false,
}: HeroBannerCarouselProps) {
  const districtMap = useMemo(() => {
    const map = new Map<string, District>();
    districts.forEach((d) => map.set(d.id, d));
    return map;
  }, [districts]);

  const slides: GallerySlideItem[] = useMemo(() => {
    const allowedStatuses = new Set(['PUBLISHED', 'SCHEDULED', 'POSTPONED', 'COMPLETED']);
    const publicEvents = events
      .filter((e) => e.visibility === 'PUBLIC' && !e.isArchived && allowedStatuses.has(e.lifecycleStatus))
      .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

    const eventSlides: GallerySlideItem[] = publicEvents.map((evt) => {
      const dist = evt.districtId ? districtMap.get(evt.districtId) : undefined;
      const feeText =
        evt.isFree || evt.registrationFeePaise === 0
          ? 'Free Entry'
          : `₹${Math.round(evt.registrationFeePaise / 100)}`;
      return {
        id: evt.id,
        title: lang === 'ta' && evt.tamilName ? evt.tamilName : evt.name,
        subtitle: evt.venueName || dist?.name || 'Tamil Nadu',
        badge: evt.isFeatured ? `Featured • ${feeText}` : feeText,
        imageUrl: withAssetVersion(
          evt.desktopBannerUrl ||
            evt.coverImageUrl ||
            evt.thumbnailUrl ||
            fallbackCms.desktopImageUrl ||
            '/hero-stage.jpg'
        ),
        href: `/events/${evt.slug}`,
        isFeatured: evt.isFeatured,
      };
    });

    const catSlides: GallerySlideItem[] = platformCategories
      .filter((c) => c.isActive && c.imageUrl)
      .map((c) => ({
        id: `cat-${c.id}`,
        title: lang === 'ta' && c.tamilName ? c.tamilName : c.name,
        subtitle: 'Event Category',
        badge: 'Explore',
        imageUrl: withAssetVersion(c.imageUrl!),
        href: `/categories/${c.slug}`,
      }));

    const customBannerSlides: GallerySlideItem[] = heroBanners
      .filter((b) => b.status === 'PUBLISHED' && b.isVisible && b.desktopImageUrl)
      .map((b) => ({
        id: `banner-${b.id}`,
        title: b.title,
        subtitle: b.subtitle || 'THEZAR Showcase',
        badge: b.isFeatured ? 'Featured' : b.bannerType.replace(/_/g, ' '),
        imageUrl: withAssetVersion(b.desktopImageUrl),
        href: b.ctaHref || '/events',
        isFeatured: b.isFeatured,
      }));

    const combined = [...customBannerSlides];
    for (const es of eventSlides) {
      if (!combined.some((x) => x.imageUrl === es.imageUrl || x.href === es.href)) {
        combined.push(es);
      }
    }
    for (const cs of catSlides) {
      if (combined.length >= 6) break;
      if (!combined.some((x) => x.imageUrl === cs.imageUrl)) {
        combined.push(cs);
      }
    }

    if (allowDevSampleSlides || combined.length < 6) {
      for (const fallback of CATEGORY_FALLBACK_SLIDES) {
        if (combined.length >= 6) break;
        const versionedUrl = withAssetVersion(fallback.imageUrl);
        if (!combined.some((x) => x.imageUrl === versionedUrl)) {
          combined.push({ ...fallback, imageUrl: versionedUrl });
        }
      }
    }

    return combined;
  }, [heroBanners, events, districts, platformCategories, fallbackCms.desktopImageUrl, lang, allowDevSampleSlides, districtMap]);

  const count = slides.length;
  const [navState, setNavState] = useState({ index: 0, prevIndex: 0, tick: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = count > 0 ? navState.index % count : 0;
  const safePrevIndex = count > 0 ? navState.prevIndex % count : 0;

  const goToIndex = useCallback(
    (targetIdx: number, manual = true) => {
      if (count <= 1) return;
      const normalized = ((targetIdx % count) + count) % count;
      setNavState((prev) => ({
        index: normalized,
        prevIndex: prev.index % count,
        tick: manual ? prev.tick + 1 : prev.tick,
      }));
    },
    [count]
  );

  const stepSlide = useCallback(
    (delta: 1 | -1, manual = true) => {
      if (count <= 1) return;
      setNavState((prev) => {
        const cur = prev.index % count;
        const next = (cur + delta + count) % count;
        return {
          index: next,
          prevIndex: cur,
          tick: manual ? prev.tick + 1 : prev.tick,
        };
      });
    },
    [count]
  );

  const autoplayEnabled = heroSettings?.autoplayEnabled ?? true;
  const intervalMs = heroSettings?.autoplayIntervalMs ?? AUTOPLAY_MS;
  const pauseOnHover = heroSettings?.pauseOnHover ?? true;

  useEffect(() => {
    if (count <= 1 || !autoplayEnabled || (pauseOnHover && isHovered)) return;
    const timer = setInterval(() => {
      stepSlide(1, false);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [count, autoplayEnabled, pauseOnHover, isHovered, intervalMs, navState.tick, stepSlide]);

  const rawHeading = fallbackCms.heading || 'Bringing People Together Through Extraordinary Events.';
  const { lead, emphasis } = splitHeadlineWithEmphasis(rawHeading);
  const badgeLabel = fallbackCms.subheading || 'THEZAR EVENTS • MULTI-DISTRICT PLATFORM';
  const description =
    fallbackCms.description ||
    'From competitions to celebrations, we create experiences that inspire, connect and entertain across Tamil Nadu.';
  const primaryLabel = fallbackCms.buttonText || 'Explore Our Events';
  const primaryHref = fallbackCms.buttonHref || '/events';
  const secondaryLabel = fallbackCms.secondaryButtonText || 'About THEZAR';
  const secondaryHref = fallbackCms.secondaryButtonHref || '/about';

  const heroCtaButtons = (
    <>
      <Link
        href={primaryHref}
        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold min-h-[44px] sm:min-h-[48px] transition-colors shadow-sm whitespace-nowrap"
      >
        <span>{primaryLabel}</span>
        <ArrowRight className="w-4 h-4 text-[#E9B44C]" />
      </Link>

      <Link
        href={secondaryHref}
        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full border border-[#CBD5E1] bg-white hover:bg-[#FAFAFA] hover:border-[#292929] text-[#171717] text-sm font-semibold min-h-[44px] sm:min-h-[48px] transition-colors whitespace-nowrap"
      >
        <span>{secondaryLabel}</span>
      </Link>
    </>
  );

  return (
    <section
      aria-label="THEZAR Events Hero Showcase"
      className="relative w-full min-h-0 lg:min-h-[calc(100svh-104px)] flex items-center overflow-x-clip bg-gradient-to-b from-white via-[#FAFAFA]/60 to-white text-[#171717] border-b border-[#E2E8F0]"
    >
      <div className="relative w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20 py-7 sm:py-10 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* Left Column: Clean Editorial Copy + Pill CTAs */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5 xl:space-y-6 hero-animate min-w-0">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#805A12] border-l-2 border-[#E9B44C] pl-3">
              {badgeLabel}
            </p>

            <h1
              className="font-heading font-extrabold tracking-tight text-[#171717] leading-[1.08]"
              style={{ fontSize: 'clamp(1.85rem, 3.6vw, 4rem)' }}
            >
              {lead && <span>{lead} </span>}
              <span className="italic font-bold text-[#292929] underline decoration-[#E9B44C] decoration-[3px] underline-offset-[6px]">
                {emphasis}
              </span>
            </h1>

            <p className="text-sm sm:text-base xl:text-[17px] text-[#64748B] leading-relaxed max-w-xl">
              {description}
            </p>

            {/* Desktop CTAs (below description) */}
            <div className="hidden lg:flex flex-wrap items-center gap-3 pt-1">
              {heroCtaButtons}
            </div>
          </div>

          {/* Right Column: Continuous Smooth Sliding Slanted Photo-Strip Carousel */}
          <div
            className="lg:col-span-7 relative flex flex-col items-center lg:items-end min-w-0"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(dx) > 40) {
                stepSlide(dx < 0 ? 1 : -1, true);
              }
            }}
          >
            {/* Stage Container: overflow-x-clip keeps offscreen cards invisible without clipping vertical shadow */}
            <div className="relative w-full h-[250px] sm:h-[360px] md:h-[400px] lg:h-[clamp(390px,56vh,560px)] overflow-x-clip overflow-y-visible">
              {slides.map((slide, idx) => {
                const rel = count === 1 ? 0 : getCircularOffset(idx, safeIndex, count);
                const prevRel = count === 1 ? 0 : getCircularOffset(idx, safePrevIndex, count);
                const isWrapJump = Math.abs(rel - prevRel) > 2;
                const isSpotlight = rel === 0;
                const slotClasses = getSlotLayoutClasses(rel);

                return (
                  <Link
                    key={slide.id}
                    href={isSpotlight ? slide.href : '#'}
                    onClick={(e) => {
                      if (!isSpotlight) {
                        e.preventDefault();
                        goToIndex(idx, true);
                      }
                    }}
                    aria-hidden={rel < -1 || rel > 2}
                    tabIndex={rel < -1 || rel > 2 ? -1 : 0}
                    aria-label={isSpotlight ? `Explore ${slide.title}` : `Focus ${slide.title}`}
                    style={{
                      transform: 'translateY(-50%) skewX(-9deg)',
                      transition: isWrapJump
                        ? 'none'
                        : 'left 700ms cubic-bezier(0.22, 1, 0.36, 1), width 700ms cubic-bezier(0.22, 1, 0.36, 1), height 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 550ms ease, border-color 450ms ease, box-shadow 500ms ease',
                      willChange: 'left, width, height, opacity',
                    }}
                    className={`group absolute top-1/2 rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[#171717] motion-reduce:!transition-none ${slotClasses}`}
                  >
                    {/* Counter-skewed crisp upright photograph inside slanted frame */}
                    <div
                      className="w-full h-full"
                      style={{ transform: 'skewX(9deg) scale(1.24)' }}
                    >
                      <img
                        src={slide.imageUrl}
                        alt={slide.title}
                        loading="eager"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Subtle localized bottom readability gradient */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#171717]/90 via-[#171717]/35 to-transparent"
                    />

                    {/* Spotlight Info Overlay (fades & glides in smoothly when reaching center) */}
                    <div
                      className={`absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-5 space-y-1 z-10 transition-all duration-500 ${
                        isSpotlight
                          ? 'opacity-100'
                          : 'opacity-0 pointer-events-none'
                      }`}
                      style={{
                        transform: isSpotlight
                          ? 'skewX(9deg) translateY(0px)'
                          : 'skewX(9deg) translateY(10px)',
                      }}
                    >
                      {slide.badge && (
                        <span className="inline-block px-2 py-0.5 rounded-[5px] bg-[#E9B44C] text-[#171717] text-[10px] font-bold uppercase tracking-wider">
                          {slide.badge}
                        </span>
                      )}
                      <p className="font-heading text-xs sm:text-sm lg:text-base font-bold text-white leading-tight line-clamp-2">
                        {slide.title}
                      </p>
                      <p className="hidden sm:flex items-center gap-1 text-[11px] text-[#E2E8F0] truncate">
                        <MapPin className="w-3 h-3 text-[#E9B44C] shrink-0" />
                        <span className="truncate">{slide.subtitle}</span>
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Bottom-Right Arrow Controls & Pagination Dots */}
            {count > 1 && (
              <div className="w-full flex items-center justify-between sm:justify-end gap-2.5 pt-3 px-1 sm:px-0 sm:pr-4">
                <div className="flex items-center gap-1.5 mr-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToIndex(idx, true)}
                      aria-label={`Select slide ${idx + 1}: ${s.title}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === safeIndex
                          ? 'w-6 bg-[#E9B44C]'
                          : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepSlide(-1, true)}
                    aria-label="Previous slide"
                    className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] hover:border-[#292929] text-[#292929] flex items-center justify-center shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSlide(1, true)}
                    aria-label="Next slide"
                    className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] hover:border-[#292929] text-[#292929] flex items-center justify-center shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile & Tablet CTAs (placed cleanly directly below Carousel) */}
          <div className="flex lg:hidden flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            {heroCtaButtons}
          </div>
        </div>
      </div>
    </section>
  );
}
