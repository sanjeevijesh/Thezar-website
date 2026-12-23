'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { PlatformCategory, ThezarEvent } from '@/lib/types';

interface CategoryExplorerShowcaseProps {
  heading?: string;
  subheading?: string;
  description?: string;
  viewAllLabel?: string;
  viewAllHref?: string;
  platformCategories: PlatformCategory[];
  events: ThezarEvent[];
  lang?: 'en' | 'ta';
}

const FALLBACK_CATEGORY_IMAGES: Record<string, string> = {
  'food-festivals': '/images/cake-thiruvila/hero-cake.jpg',
  'womens-events': '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
  'cultural-events': '/images/categories/cultural-events.jpg',
  'business-events': '/images/events/wib-2026/founders-table-discussion.jpg',
  workshops: '/images/events/wib-2026/interactive-forum-session.jpg',
  exhibitions: '/images/events/wib-2026/awards-table-display.jpg',
  'educational-events': '/images/events/wib-2026/welcome-briefing-stage.jpg',
  'talent-competitions': '/images/events/wib-2026/dual-achievers-stage.jpg',
  'community-gatherings': '/images/events/wib-2026/community-cake-celebration.jpg',
  conferences: '/images/events/wib-2026/engaged-audience-session.jpg',
};

const CATEGORY_EDITORIAL_TAGS: Record<string, string> = {
  'food-festivals': 'Culinary & Taste',
  'womens-events': 'Leadership & Community',
  'cultural-events': 'Heritage & Arts',
  'business-events': 'Founders & Trade',
  workshops: 'Hands-On Mastery',
  exhibitions: 'Curated Showcases',
  'educational-events': 'Youth & Summits',
  'talent-competitions': 'Stage & Craft',
  'community-gatherings': 'Local Circles',
  conferences: 'Keynotes & Panels',
};

function resolveCategoryImage(cat: PlatformCategory): string {
  const rawImg = cat.imageUrl || FALLBACK_CATEGORY_IMAGES[cat.slug] || '/hero-stage.jpg';
  if (
    (rawImg.startsWith('/images/categories/') || rawImg === '/hero-stage.jpg') &&
    !rawImg.includes('?')
  ) {
    return `${rawImg}?v=2`;
  }
  return rawImg;
}

export function CategoryExplorerShowcase({
  heading,
  subheading,
  description,
  viewAllLabel,
  viewAllHref,
  platformCategories,
  events,
  lang = 'en',
}: CategoryExplorerShowcaseProps) {
  const categories = useMemo(
    () =>
      [...platformCategories]
        .filter((c) => c.isActive !== false)
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [platformCategories]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const categoryEventStats = useMemo(() => {
    const map = new Map<string, { count: number; featuredEventName?: string }>();
    for (const evt of events) {
      if (
        evt.visibility !== 'PUBLIC' ||
        evt.lifecycleStatus === 'DRAFT' ||
        evt.lifecycleStatus === 'CANCELLED'
      ) {
        continue;
      }
      if (!evt.platformCategoryId) continue;
      const existing = map.get(evt.platformCategoryId) || { count: 0 };
      const isHighlight = evt.isFeatured || evt.lifecycleStatus === 'PUBLISHED';
      map.set(evt.platformCategoryId, {
        count: existing.count + 1,
        featuredEventName:
          existing.featuredEventName || (isHighlight ? evt.name : undefined),
      });
    }
    return map;
  }, [events]);

  if (categories.length === 0) return null;

  const safeIndex = Math.min(activeIndex, categories.length - 1);
  const activeCategory = categories[safeIndex];
  const activeStats = categoryEventStats.get(activeCategory.id);
  const activeTitle =
    lang === 'ta' && activeCategory.tamilName ? activeCategory.tamilName : activeCategory.name;
  const activeDescription =
    lang === 'ta' && activeCategory.tamilDescription
      ? activeCategory.tamilDescription
      : activeCategory.description ||
        'Discover thoughtfully curated gatherings, showcases, and live experiences across Tamil Nadu.';
  const activeTag = CATEGORY_EDITORIAL_TAGS[activeCategory.slug] || 'Event Category';

  const handleHoverEnter = (idx: number) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (idx === safeIndex) return;
    hoverTimerRef.current = setTimeout(() => {
      setActiveIndex(idx);
    }, 60);
  };

  const handleHoverLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const stepCategory = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + categories.length) % categories.length);
  };

  return (
    <section
      aria-label={heading || 'Event Categories'}
      className="py-14 sm:py-16 lg:py-20 bg-[#FAFAFA] text-[#171717] border-b border-[#E2E8F0]"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-14 xl:px-20 space-y-9 lg:space-y-11">
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#805A12]">
              {subheading || 'EVENT CATEGORIES'}
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-[-0.025em] text-[#171717] leading-[1.12]">
              {heading || 'Experiences Across Every Interest'}
            </h2>
            {description && (
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                {description}
              </p>
            )}
          </div>

          <Link
            href={viewAllHref || '/categories'}
            className="group inline-flex items-center justify-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-[8px] bg-white hover:bg-[#171717] text-[#171717] hover:text-white border border-[#E2E8F0] hover:border-[#171717] text-sm font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors duration-200 shrink-0"
          >
            <span>{viewAllLabel || 'Browse Categories'}</span>
            <ArrowRight className="w-4 h-4 text-[#D9A339] transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Editorial Split-View: Feature Preview + Category Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* LEFT: Clean Unobstructed Feature Preview */}
          <div className="lg:col-span-5 flex min-w-0">
            <article className="relative w-full min-h-[300px] sm:min-h-[420px] lg:min-h-[480px] rounded-[16px] overflow-hidden bg-[#171717] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] flex flex-col justify-end">
              {categories.map((cat, idx) => {
                const isCurrent = idx === safeIndex;
                return (
                  <img
                    key={cat.id}
                    src={resolveCategoryImage(cat)}
                    alt={cat.name}
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    aria-hidden={!isCurrent}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                      isCurrent ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                );
              })}

              {/* Clean bottom readability gradient */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/55 to-transparent"
              />

              {/* Bottom Editorial Caption */}
              <div className="relative z-10 p-6 sm:p-7 space-y-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E9B44C]">
                    {activeTag}
                    {activeStats && activeStats.count > 0
                      ? ` · ${activeStats.count} Event${activeStats.count > 1 ? 's' : ''}`
                      : ''}
                  </p>

                  <h3 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight">
                    {activeTitle}
                  </h3>

                  {activeCategory.tamilName && lang !== 'ta' && (
                    <p className="font-tamil text-xs text-[#CBD5E1]">
                      {activeCategory.tamilName}
                    </p>
                  )}

                  <p className="text-sm text-[#E2E8F0] leading-relaxed line-clamp-2 pt-1 max-w-md">
                    {activeDescription}
                  </p>

                  {activeStats?.featuredEventName && (
                    <p className="text-xs font-medium text-[#FCF1D9] pt-1">
                      Featured: {activeStats.featuredEventName}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-3">
                  <Link
                    href={`/events?category=${activeCategory.slug}`}
                    className="group/cta inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs sm:text-sm font-bold transition-colors"
                  >
                    <span>Explore {activeCategory.name}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                  </Link>

                  {categories.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepCategory(-1)}
                        aria-label="Previous category"
                        className="w-9 h-9 rounded-[8px] bg-[#171717]/75 hover:bg-[#171717] border border-white/25 text-white flex items-center justify-center transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepCategory(1)}
                        aria-label="Next category"
                        className="w-9 h-9 rounded-[8px] bg-[#171717]/75 hover:bg-[#171717] border border-white/25 text-white flex items-center justify-center transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          </div>

          {/* RIGHT: Clean 2-Column Category Grid */}
          <div
            className="lg:col-span-7 grid grid-cols-1 min-[440px]:grid-cols-2 gap-2.5 sm:gap-3 min-w-0"
            onMouseLeave={handleHoverLeave}
          >
            {categories.map((cat, idx) => {
              const isActive = idx === safeIndex;
              const imgSrc = resolveCategoryImage(cat);
              const stats = categoryEventStats.get(cat.id);
              const catName = lang === 'ta' && cat.tamilName ? cat.tamilName : cat.name;

              return (
                <Link
                  key={cat.id}
                  href={`/events?category=${cat.slug}`}
                  onMouseEnter={() => handleHoverEnter(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`group flex items-center gap-3.5 p-3 rounded-[12px] border transition-colors duration-200 ${
                    isActive
                      ? 'bg-[#292929] text-white border-[#292929] shadow-[0_6px_20px_rgba(23,23,23,0.12)]'
                      : 'bg-white text-[#171717] border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                  }`}
                >
                  <div className="w-14 h-14 rounded-[8px] overflow-hidden shrink-0 bg-[#F1F5F9]">
                    <img
                      src={imgSrc}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`font-heading text-[15px] font-bold leading-snug truncate ${
                          isActive ? 'text-white' : 'text-[#171717]'
                        }`}
                      >
                        {catName}
                      </h3>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isActive ? 'text-[#E9B44C]' : 'text-[#94A3B8] group-hover:text-[#171717]'
                        }`}
                      />
                    </div>

                    {cat.description && (
                      <p
                        className={`text-xs truncate ${
                          isActive ? 'text-[#CBD5E1]' : 'text-[#64748B]'
                        }`}
                      >
                        {cat.description}
                      </p>
                    )}

                    {stats && stats.count > 0 && (
                      <p
                        className={`text-[11px] font-semibold ${
                          isActive ? 'text-[#E9B44C]' : 'text-[#805A12]'
                        }`}
                      >
                        {stats.count} Event{stats.count > 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
