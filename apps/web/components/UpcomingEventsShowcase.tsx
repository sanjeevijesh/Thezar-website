'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  MapPin,
  Plus,
} from 'lucide-react';
import type {
  AdvertisementCampaign,
  District,
  PlatformCategory,
  ThezarEvent,
} from '@/lib/types';

interface UpcomingEventsShowcaseProps {
  heading: string;
  subheading?: string;
  description?: string;
  viewAllLabel: string;
  viewAllHref: string;
  events: ThezarEvent[];
  districts: District[];
  platformCategories?: PlatformCategory[];
  inlineBanners: AdvertisementCampaign[];
  themeCls: string;
}

const MAX_DISPLAY_PANELS = 5;
const HOVER_EXPAND_DELAY_MS = 200;

const PANEL_FALLBACK_IMAGES = [
  '/images/cake-thiruvila/hero-cake.jpg',
  '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
  '/images/events/wib-2026/dual-achievers-stage.jpg',
  '/images/events/wib-2026/founders-table-discussion.jpg',
  '/images/events/wib-2026/interactive-forum-session.jpg',
  '/images/events/wib-2026/community-cake-celebration.jpg',
];

function isVideoMedia(url?: string | null) {
  if (!url) return false;
  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url);
}

function formatEventDate(evt: ThezarEvent) {
  if (evt.dateTba || !evt.eventDate) return 'Date to be announced';
  return new Date(evt.eventDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: evt.timezone || 'Asia/Kolkata',
  });
}

function formatEventLocation(evt: ThezarEvent, districtMap: Map<string, District>) {
  const district = evt.districtId ? districtMap.get(evt.districtId) : undefined;
  const parts = [evt.venueName, district?.name].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Venue to be announced';
}

function formatEntryPrice(evt: ThezarEvent) {
  if (evt.isFree || evt.registrationFeePaise === 0) return 'Free Entry';
  return `₹${Math.round(evt.registrationFeePaise / 100)} Entry`;
}

function getRegistrationStatusText(evt: ThezarEvent): string {
  if (evt.lifecycleStatus === 'COMPLETED' || evt.isArchived) return 'Past Event';
  if (evt.lifecycleStatus === 'POSTPONED') return 'Postponed';
  if (evt.registrationAvailability === 'OPEN' && evt.registrationEnabled) return 'Registration Open';
  if (evt.registrationAvailability === 'SOLD_OUT') return 'Sold Out';
  if (evt.registrationAvailability === 'WAITLIST_OPEN') return 'Waitlist Open';
  if (evt.registrationAvailability === 'NOT_YET_OPEN') return 'Opening Soon';
  return 'Registration Closed';
}

function getActiveFlexWeight(totalPanels: number): number {
  if (totalPanels <= 1) return 1;
  if (totalPanels === 2) return 2.2;
  if (totalPanels === 3) return 3.2;
  if (totalPanels === 4) return 4.5;
  return 4.8;
}

export function UpcomingEventsShowcase({
  heading,
  subheading,
  description,
  viewAllLabel,
  viewAllHref,
  events,
  districts,
  platformCategories = [],
  inlineBanners,
  themeCls,
}: UpcomingEventsShowcaseProps) {
  const curatedEvents = useMemo(() => {
    const eligible = events.filter((evt) => {
      if (evt.visibility !== 'PUBLIC') return false;
      if (evt.lifecycleStatus === 'DRAFT' || evt.lifecycleStatus === 'CANCELLED') return false;
      // Archived and non-featured completed events are excluded from Featured & Upcoming
      if (evt.isArchived && !evt.isFeatured) return false;
      if (evt.lifecycleStatus === 'COMPLETED' && !evt.isFeatured) return false;
      return true;
    });

    eligible.sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return Number(b.isFeatured) - Number(a.isFeatured);
      const aOpen = a.registrationEnabled && a.registrationAvailability === 'OPEN' ? 1 : 0;
      const bOpen = b.registrationEnabled && b.registrationAvailability === 'OPEN' ? 1 : 0;
      if (aOpen !== bOpen) return bOpen - aOpen;

      const aTime = a.eventDate ? Date.parse(a.eventDate) : Number.MAX_SAFE_INTEGER;
      const bTime = b.eventDate ? Date.parse(b.eventDate) : Number.MAX_SAFE_INTEGER;
      if (aTime !== bTime) return aTime - bTime;

      const aPub = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const bPub = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return bPub - aPub;
    });

    return eligible.slice(0, MAX_DISPLAY_PANELS);
  }, [events]);

  const districtMap = useMemo(
    () => new Map(districts.map((district) => [district.id, district])),
    [districts]
  );

  const categoryMap = useMemo(
    () => new Map(platformCategories.map((cat) => [cat.id, cat])),
    [platformCategories]
  );

  const panelMediaUrls = useMemo(() => {
    const used = new Set<string>();
    return curatedEvents.map((evt, idx) => {
      const primary =
        evt.promoVideoUrl ||
        evt.desktopBannerUrl ||
        evt.coverImageUrl ||
        evt.thumbnailUrl ||
        '';
      if (primary && isVideoMedia(primary)) return primary;

      const catImg = evt.platformCategoryId
        ? categoryMap.get(evt.platformCategoryId)?.imageUrl || ''
        : '';

      const candidates = [
        primary,
        catImg,
        ...PANEL_FALLBACK_IMAGES.slice(idx),
        ...PANEL_FALLBACK_IMAGES.slice(0, idx),
      ].filter(Boolean);

      const unique = candidates.find((url) => !used.has(url));
      const chosen = unique || primary || PANEL_FALLBACK_IMAGES[idx % PANEL_FALLBACK_IMAGES.length];
      used.add(chosen);
      return chosen;
    });
  }, [curatedEvents, categoryMap]);

  const count = curatedEvents.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const activeFlexWeight = getActiveFlexWeight(count);

  const clearPendingHover = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const selectPanel = (idx: number) => {
    clearPendingHover();
    if (count <= 1 || idx < 0 || idx >= count) return;
    setActiveIndex(idx);
  };

  const handlePanelMouseEnter = (idx: number) => {
    clearPendingHover();
    if (count <= 1 || idx === safeIndex) return;
    hoverTimerRef.current = setTimeout(() => {
      setActiveIndex(idx);
    }, HOVER_EXPAND_DELAY_MS);
  };

  return (
    <section
      aria-label={heading || 'Featured & Upcoming Events'}
      className={`py-16 sm:py-20 lg:py-24 bg-white text-[#171717] border-b border-[#E2E8F0] ${themeCls}`}
      onKeyDown={(e) => {
        if (count <= 1) return;
        if (e.key === 'ArrowRight') {
          setActiveIndex((safeIndex + 1) % count);
        } else if (e.key === 'ArrowLeft') {
          setActiveIndex((safeIndex - 1 + count) % count);
        }
      }}
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-14 xl:px-20 space-y-10 lg:space-y-12">
        {/* Editorial Header Above Expanding Panels */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#B47D14]">
              {subheading || 'CURATED EXPERIENCES'}
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#171717] leading-[1.12]">
              {heading || 'Featured & Upcoming Events'}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              {description ||
                'Discover extraordinary experiences, celebrate talent and connect with communities across districts.'}
            </p>
          </div>

          <Link
            href={viewAllHref || '/events'}
            className="group inline-flex items-center justify-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-[8px] bg-white hover:bg-[#FAFAFA] text-[#171717] border border-[#E2E8F0] hover:border-[#292929] text-sm font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all duration-200 shrink-0"
          >
            <span>{viewAllLabel || 'View All Events'}</span>
            <ArrowUpRight className="w-4 h-4 text-[#D9A339] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
          </Link>
        </div>

        {/* Dynamic Event Count Handling */}
        {count === 0 ? (
          <div className="rounded-[16px] bg-[#FAFAFA] border border-[#E2E8F0] p-10 sm:p-14 text-center space-y-4">
            <div className="inline-flex w-12 h-12 rounded-full bg-white border border-[#E2E8F0] items-center justify-center text-[#D9A339] shadow-sm mx-auto">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="font-heading text-xl font-bold text-[#171717]">
                New experiences are coming soon.
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Upcoming events and featured experiences across districts will appear here once published.
              </p>
            </div>
            <div className="pt-1">
              <Link
                href={viewAllHref || '/events'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors"
              >
                <span>Explore Events</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* DESKTOP & TABLET (768px+): Interactive Horizontal Expanding Panels */}
            <div
              className="hidden md:flex w-full gap-3.5 h-[clamp(440px,38vw,550px)]"
              onMouseLeave={clearPendingHover}
            >
              {curatedEvents.map((evt, idx) => {
                const isActive = count === 1 ? true : idx === safeIndex;
                const mediaUrl = panelMediaUrls[idx];
                const categoryObj = evt.platformCategoryId
                  ? categoryMap.get(evt.platformCategoryId)
                  : undefined;
                const categoryLabel = categoryObj?.name || evt.eventType || 'THEZAR Event';
                const statusText = getRegistrationStatusText(evt);
                const isPastEvent =
                  evt.lifecycleStatus === 'COMPLETED' || Boolean(evt.isArchived);
                const canRegister =
                  !isPastEvent &&
                  evt.registrationEnabled &&
                  evt.registrationAvailability === 'OPEN' &&
                  evt.lifecycleStatus === 'PUBLISHED';
                const panelNum = String(idx + 1).padStart(2, '0');

                return (
                  <article
                    key={evt.id}
                    onMouseEnter={() => handlePanelMouseEnter(idx)}
                    style={{
                      flexGrow: count === 1 ? 1 : isActive ? activeFlexWeight : 1,
                      flexShrink: 1,
                      flexBasis: '0%',
                    }}
                    className={`relative min-w-0 h-full rounded-[14px] overflow-hidden bg-[#171717] transition-[flex-grow,box-shadow,border-color] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isActive
                        ? 'border border-[#E9B44C]/80 shadow-[0_18px_42px_rgba(23,23,23,0.16)]'
                        : 'border border-[#E2E8F0] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-[#E9B44C]/60'
                    }`}
                  >
                    {/* Full-Bleed Event Visual */}
                    {mediaUrl && isVideoMedia(mediaUrl) ? (
                      <video
                        src={mediaUrl}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none ${
                          isActive ? 'scale-[1.03]' : 'scale-100'
                        }`}
                      />
                    ) : mediaUrl ? (
                      <img
                        src={mediaUrl}
                        alt={evt.name}
                        loading="lazy"
                        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none ${
                          isActive ? 'scale-[1.03]' : 'scale-100'
                        }`}
                      />
                    ) : (
                      <div className="absolute inset-0 bg-[#292929]" />
                    )}

                    {/* Localized Bottom Gradient Overlay (keeps image crisp & bright) */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                        isActive
                          ? 'bg-gradient-to-t from-[#171717]/95 via-[#171717]/40 to-[#171717]/25'
                          : 'bg-gradient-to-t from-[#171717]/90 via-[#171717]/35 to-[#171717]/40'
                      }`}
                    />

                    {/* Collapsed Trigger Button (renders ONLY on collapsed panels to avoid nested interactive elements) */}
                    {!isActive && count > 1 && (
                      <button
                        type="button"
                        aria-expanded={false}
                        aria-label={`Expand ${evt.name}`}
                        onClick={() => selectPanel(idx)}
                        className="group/collapsed absolute inset-0 z-20 flex flex-col justify-between p-4 lg:p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B44C] focus-visible:ring-inset"
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#171717]/65 border border-white/20 text-white font-mono text-xs font-semibold tabular-nums backdrop-blur-[2px]">
                            {panelNum}
                          </span>
                        </div>

                        <div className="flex flex-col items-start gap-3 w-full">
                          <h3
                            className={`font-heading font-bold text-white leading-snug tracking-tight ${
                              count <= 2
                                ? 'text-xl lg:text-2xl line-clamp-2'
                                : 'text-sm lg:text-base [writing-mode:vertical-rl] rotate-180 max-h-[230px] overflow-hidden text-ellipsis whitespace-nowrap self-center'
                            }`}
                          >
                            {evt.name}
                          </h3>

                          <div className="w-full flex items-center justify-between pt-1">
                            <span className="sr-only">Expand panel</span>
                            <span className="inline-flex w-9 h-9 rounded-full border border-white/40 bg-[#171717]/55 text-white group-hover/collapsed:bg-[#E9B44C] group-hover/collapsed:border-[#E9B44C] group-hover/collapsed:text-[#171717] items-center justify-center transition-all duration-200 mx-auto">
                              <Plus className="w-4 h-4 transition-transform duration-200 group-hover/collapsed:rotate-90" />
                            </span>
                          </div>
                        </div>
                      </button>
                    )}

                    {/* Expanded Panel Content */}
                    <div
                      aria-hidden={!isActive}
                      className={`relative z-10 h-full flex flex-col justify-between p-6 lg:p-8 ${
                        isActive ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                    >
                      {/* Top Badges & Event Number */}
                      <div
                        className={`flex flex-wrap items-center justify-between gap-3 transition-all duration-300 ease-out motion-reduce:transition-none ${
                          isActive
                            ? 'opacity-100 translate-y-0 delay-150'
                            : 'opacity-0 -translate-y-2 delay-0'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {evt.isFeatured && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-[#E9B44C] text-[#171717] text-[11px] font-bold uppercase tracking-wider shadow-sm">
                              <Award className="w-3 h-3" />
                              <span>Featured Experience</span>
                            </span>
                          )}
                          <span className="px-3 py-1 rounded-[6px] bg-white/95 text-[#171717] text-[11px] font-semibold">
                            {categoryLabel}
                          </span>
                          <span className="px-3 py-1 rounded-[6px] bg-[#171717]/70 border border-white/25 text-white text-[11px] font-medium backdrop-blur-[2px]">
                            {statusText}
                          </span>
                        </div>

                        <span className="px-3 py-1 rounded-[6px] bg-[#171717]/65 border border-white/25 text-[#E9B44C] font-mono text-xs font-bold tabular-nums backdrop-blur-[2px]">
                          {panelNum}
                        </span>
                      </div>

                      {/* Bottom Metadata & Action Buttons */}
                      <div
                        className={`space-y-4 max-w-2xl transition-all duration-300 ease-out motion-reduce:transition-none ${
                          isActive
                            ? 'opacity-100 translate-y-0 delay-200'
                            : 'opacity-0 translate-y-4 delay-0'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <h3 className="font-heading text-2xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
                            {evt.name}
                          </h3>
                          {evt.tamilName && (
                            <p className="font-tamil text-sm lg:text-base font-medium text-[#E9B44C]">
                              {evt.tamilName}
                            </p>
                          )}
                          {(evt.shortDescription || evt.description) && (
                            <p className="text-sm text-[#E2E8F0] line-clamp-2 leading-relaxed pt-0.5">
                              {evt.shortDescription || evt.description}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/90">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-[#E9B44C] shrink-0" />
                            <span>{formatEventLocation(evt, districtMap)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-[#E9B44C] shrink-0" />
                            <span>{formatEventDate(evt)}</span>
                          </span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#171717]/70 border border-[#E9B44C]/45 text-[#E9B44C] font-semibold text-xs">
                            {formatEntryPrice(evt)}
                          </span>
                        </div>

                        <div className="pt-1 flex flex-wrap items-center gap-3">
                          {canRegister && (
                            <Link
                              href={`/events/${evt.slug}/register`}
                              tabIndex={isActive ? 0 : -1}
                              className="group/btn inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold shadow-sm transition-colors duration-200"
                            >
                              <span>Register Now</span>
                              <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
                            </Link>
                          )}

                          <Link
                            href={`/events/${evt.slug}`}
                            tabIndex={isActive ? 0 : -1}
                            className="group/btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[8px] bg-[#171717]/50 hover:bg-[#171717]/80 text-white border border-white/35 hover:border-white/70 text-sm font-semibold backdrop-blur-[2px] transition-colors duration-200"
                          >
                            <span>{isPastEvent ? 'View Archive' : 'View Details'}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#E9B44C] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-200" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* MOBILE (< 768px): Intentional Vertical Expanding Accordion */}
            <div className="flex flex-col gap-3 md:hidden">
              {curatedEvents.map((evt, idx) => {
                const isActive = count === 1 ? true : idx === safeIndex;
                const mediaUrl =
                  evt.mobileBannerUrl || panelMediaUrls[idx];
                const categoryObj = evt.platformCategoryId
                  ? categoryMap.get(evt.platformCategoryId)
                  : undefined;
                const categoryLabel = categoryObj?.name || evt.eventType || 'THEZAR Event';
                const statusText = getRegistrationStatusText(evt);
                const isPastEvent =
                  evt.lifecycleStatus === 'COMPLETED' || Boolean(evt.isArchived);
                const canRegister =
                  !isPastEvent &&
                  evt.registrationEnabled &&
                  evt.registrationAvailability === 'OPEN' &&
                  evt.lifecycleStatus === 'PUBLISHED';
                const panelNum = String(idx + 1).padStart(2, '0');
                const panelBodyId = `mobile-event-panel-${evt.id}`;

                return (
                  <article
                    key={evt.id}
                    className={`rounded-[14px] overflow-hidden bg-white transition-all duration-300 ${
                      isActive
                        ? 'border border-[#E9B44C] shadow-[0_12px_30px_rgba(23,23,23,0.1)]'
                        : 'border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
                    }`}
                  >
                    {/* Compact Tap Header for Collapsed Mobile Items */}
                    {count > 1 && !isActive && (
                      <button
                        type="button"
                        aria-expanded={false}
                        aria-controls={panelBodyId}
                        onClick={() => selectPanel(idx)}
                        className="relative w-full h-20 flex items-center justify-between gap-3 px-4 text-left bg-[#171717] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B44C]"
                      >
                        {mediaUrl && !isVideoMedia(mediaUrl) && (
                          <img
                            src={mediaUrl}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover opacity-45"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/90 via-[#171717]/75 to-[#171717]/80" />

                        <div className="relative z-10 flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs font-bold text-[#E9B44C] shrink-0">
                            {panelNum}
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-heading text-base font-bold text-white truncate">
                              {evt.name}
                            </h3>
                            <p className="text-[11px] text-[#CBD5E1] truncate">
                              {formatEventLocation(evt, districtMap)} • {formatEventDate(evt)}
                            </p>
                          </div>
                        </div>

                        <span className="relative z-10 w-8 h-8 rounded-full border border-white/35 bg-white/10 text-white flex items-center justify-center shrink-0">
                          <Plus className="w-4 h-4" />
                        </span>
                      </button>
                    )}

                    {/* Expanded Mobile Body (smooth grid-rows expansion) */}
                    <div
                      id={panelBodyId}
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="relative h-56 bg-[#171717]">
                          {mediaUrl && isVideoMedia(mediaUrl) ? (
                            <video
                              src={mediaUrl}
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : mediaUrl ? (
                            <img
                              src={mediaUrl}
                              alt={evt.name}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-[#292929]" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/80 via-transparent to-[#171717]/30" />

                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {evt.isFeatured && (
                                <span className="px-2.5 py-1 rounded-[6px] bg-[#E9B44C] text-[#171717] text-[10px] font-bold uppercase tracking-wider">
                                  Featured
                                </span>
                              )}
                              <span className="px-2.5 py-1 rounded-[6px] bg-white/95 text-[#171717] text-[10px] font-semibold">
                                {categoryLabel}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-[5px] bg-[#171717]/75 border border-white/20 text-[#E9B44C] font-mono text-[11px] font-bold">
                              {panelNum}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 space-y-3.5 bg-white">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B47D14]">
                                {statusText}
                              </span>
                              <span className="text-xs font-bold text-[#171717]">
                                {formatEntryPrice(evt)}
                              </span>
                            </div>
                            <h3 className="font-heading text-xl font-bold text-[#171717] leading-snug">
                              {evt.name}
                            </h3>
                            {evt.tamilName && (
                              <p className="font-tamil text-xs font-medium text-[#805A12]">
                                {evt.tamilName}
                              </p>
                            )}
                            {(evt.shortDescription || evt.description) && (
                              <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed pt-0.5">
                                {evt.shortDescription || evt.description}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5 text-xs text-[#292929]">
                            <p className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-[#D9A339] shrink-0" />
                              <span>{formatEventLocation(evt, districtMap)}</span>
                            </p>
                            <p className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-[#D9A339] shrink-0" />
                              <span>{formatEventDate(evt)}</span>
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#F1F5F9] flex flex-wrap items-center gap-2.5">
                            {canRegister && (
                              <Link
                                href={`/events/${evt.slug}/register`}
                                tabIndex={isActive ? 0 : -1}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
                              >
                                <span>Register Now</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            )}
                            <Link
                              href={`/events/${evt.slug}`}
                              tabIndex={isActive ? 0 : -1}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#292929] text-[#171717] text-xs font-semibold transition-colors"
                            >
                              <span>{isPastEvent ? 'View Archive' : 'View Details'}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#D9A339]" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* Inline Promotional Banner Ads */}
        {inlineBanners.map((ad) => (
          <div
            key={ad.id}
            className="rounded-[14px] bg-[#292929] text-white border border-white/10 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
          >
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#E9B44C] font-semibold">
                Promotional Spotlight
              </p>
              <h3 className="font-heading text-xl sm:text-2xl font-bold">{ad.heading || ad.name}</h3>
              {ad.description && <p className="text-sm text-[#CBD5E1]">{ad.description}</p>}
            </div>
            {ad.ctaHref && (
              <Link
                href={ad.ctaHref}
                className="px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold shrink-0 transition-colors"
              >
                {ad.ctaText || 'Explore Now'}
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
