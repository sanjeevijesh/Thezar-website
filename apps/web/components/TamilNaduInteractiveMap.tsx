'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  ArrowRight,
  Plus,
  Minus,
  RotateCcw,
} from 'lucide-react';
import { TAMIL_NADU_MAP_DISTRICTS, type DistrictMapData } from './tamilNaduMapData';
import type { District, ThezarEvent } from '@/lib/types';

interface TamilNaduInteractiveMapProps {
  districts?: District[];
  events?: ThezarEvent[];
}

interface EnrichedMapDistrict extends DistrictMapData {
  dbDistrict?: District;
  districtCode: string;
  tamilTitle: string;
  headquartersLabel: string;
  descriptionText: string;
  heroImage: string;
  districtEvents: ThezarEvent[];
}

const DISTRICT_FALLBACK_PHOTOS: Record<string, string> = {
  thoothukudi: '/images/cake-thiruvila/hero-cake.jpg',
  tirunelveli: '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
  chennai: '/images/categories/cultural-events.jpg',
  coimbatore: '/images/events/wib-2026/founders-table-discussion.jpg',
  madurai: '/images/events/wib-2026/interactive-forum-session.jpg',
  ariyalur: '/images/districts/ariyalur.jpg',
  chengalpattu: '/images/districts/chengalpattu.jpg',
  cuddalore: '/images/districts/cuddalore.jpg',
  dharmapuri: '/images/districts/dharmapuri.jpg',
};

const ZONE_EDITORIAL_FALLBACK: Record<DistrictMapData['zone'], string> = {
  South: '/images/events/wib-2026/community-cake-celebration.jpg',
  North: '/images/events/wib-2026/engaged-audience-session.jpg',
  West: '/images/events/wib-2026/networking-circle-candid.jpg',
  Central: '/images/events/wib-2026/dual-achievers-stage.jpg',
};

export function TamilNaduInteractiveMap({
  districts = [],
  events = [],
}: TamilNaduInteractiveMapProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>('thoothukudi');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const enrichedDistricts = useMemo<EnrichedMapDistrict[]>(() => {
    const dbBySlug = new Map(districts.map((d) => [d.slug.toLowerCase(), d]));
    return TAMIL_NADU_MAP_DISTRICTS.map((m) => {
      const dbMatch = dbBySlug.get(m.slug.toLowerCase());
      const distEvents = dbMatch
        ? events.filter(
            (e) =>
              e.lifecycleStatus !== 'ARCHIVED' &&
              (e.districtId === dbMatch.id || e.districtIds?.includes(dbMatch.id))
          )
        : [];
      const firstEventImg = distEvents[0]?.coverImageUrl || distEvents[0]?.thumbnailUrl;
      const customBanner =
        dbMatch?.bannerUrl && dbMatch.bannerUrl !== '/districts-hero.jpg'
          ? dbMatch.bannerUrl
          : undefined;
      const heroImage =
        firstEventImg ||
        DISTRICT_FALLBACK_PHOTOS[m.slug.toLowerCase()] ||
        customBanner ||
        ZONE_EDITORIAL_FALLBACK[m.zone];

      return {
        ...m,
        dbDistrict: dbMatch,
        districtCode: dbMatch?.code || m.code,
        tamilTitle: dbMatch?.tamilName || m.tamilName,
        headquartersLabel: dbMatch?.headquarters || m.headquarters,
        descriptionText:
          dbMatch?.description ||
          `Local creators, communities, and hosts across ${m.name} come together here for THEZAR festivals, workshops, and showcases.`,
        heroImage,
        districtEvents: distEvents,
      };
    });
  }, [districts, events]);

  const hoveredDistrict = useMemo(
    () => (hoveredSlug ? enrichedDistricts.find((d) => d.slug === hoveredSlug) || null : null),
    [enrichedDistricts, hoveredSlug]
  );

  const selectedDistrict = useMemo(
    () =>
      enrichedDistricts.find((d) => d.slug === selectedSlug) ||
      enrichedDistricts.find((d) => d.districtEvents.length > 0) ||
      enrichedDistricts[0],
    [enrichedDistricts, selectedSlug]
  );

  const activePanelDistrict = hoveredDistrict || selectedDistrict;

  const filteredDistricts = useMemo(
    () =>
      selectedZone === 'ALL'
        ? enrichedDistricts
        : enrichedDistricts.filter((d) => d.zone === selectedZone),
    [enrichedDistricts, selectedZone]
  );

  const activeHubs = useMemo(
    () => enrichedDistricts.filter((d) => d.districtEvents.length > 0),
    [enrichedDistricts]
  );

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(1.4, +(prev + 0.15).toFixed(2)));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(0.9, +(prev - 0.15).toFixed(2)));
  const handleReset = () => setZoomLevel(1);

  const getHoverCardPosition = (dist: EnrichedMapDistrict) => {
    const xPct = (dist.x / 580) * 100;
    const yPct = (dist.y / 720) * 100;
    const alignRight = dist.x > 330;
    const placeBelow = dist.y < 190;
    return {
      left: `${Math.min(82, Math.max(18, xPct))}%`,
      top: `${Math.min(82, Math.max(18, yPct))}%`,
      transform: `translate(${alignRight ? '-106%' : '12%'}, ${placeBelow ? '12%' : '-106%'})`,
    };
  };

  return (
    <div className="w-full space-y-6">
      {/* Subtle Zone Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <p className="text-xs font-medium text-[#64748B]">
          Hover or select any district across Tamil Nadu to see what is happening there.
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All Districts' },
            { id: 'South', label: 'South' },
            { id: 'North', label: 'North' },
            { id: 'West', label: 'West' },
            { id: 'Central', label: 'Central' },
          ].map((z) => {
            const active = selectedZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZone(z.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#292929] text-white'
                    : 'bg-[#FAFAFA] text-[#64748B] border border-[#E2E8F0] hover:border-[#292929] hover:text-[#171717]'
                }`}
              >
                {z.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Map + Clean Editorial District Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Interactive Vector Tamil Nadu Map */}
        <div className="lg:col-span-7 relative rounded-[16px] bg-[#FAFAFA] border border-[#E2E8F0] p-3.5 sm:p-6 overflow-hidden select-none flex flex-col justify-between min-h-[380px] sm:min-h-[540px] min-w-0">
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#171717] bg-white px-3 py-1.5 rounded-full border border-[#E2E8F0]">
              {activePanelDistrict.name} · {activePanelDistrict.zone} Zone
            </span>

            <div className="hidden sm:flex items-center gap-4 text-[11px] font-medium text-[#64748B] bg-white px-3.5 py-1.5 rounded-full border border-[#E2E8F0]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4F8A6E]" />
                <span>Upcoming Events</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#CFE0D6]" />
                <span>Regional Chapter</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E9B44C]" />
                <span>Focused</span>
              </span>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-2">
            <div
              className="relative w-full max-w-[480px] transition-transform duration-300 ease-out origin-center"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <svg
                viewBox="0 0 580 720"
                className="w-full h-auto max-h-[540px]"
                role="img"
                aria-label="Interactive map of Tamil Nadu districts"
              >
                <defs>
                  <filter id="tn-clean-shadow" x="-6%" y="-6%" width="114%" height="114%">
                    <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#171717" floodOpacity="0.08" />
                  </filter>
                </defs>

                <g filter="url(#tn-clean-shadow)">
                  {enrichedDistricts.map((dist) => {
                    const isHovered = hoveredSlug === dist.slug;
                    const isSelected = selectedSlug === dist.slug;
                    const inZone = selectedZone === 'ALL' || dist.zone === selectedZone;
                    const hasEvents = dist.districtEvents.length > 0;

                    let fill = '#ECEFEA';
                    if (isHovered) {
                      fill = '#E9B44C';
                    } else if (isSelected) {
                      fill = '#292929';
                    } else if (!inZone) {
                      fill = '#F1F5F9';
                    } else if (hasEvents) {
                      fill = '#4F8A6E';
                    } else {
                      fill = '#CFE0D6';
                    }

                    return (
                      <path
                        key={dist.slug}
                        d={dist.path}
                        fill={fill}
                        stroke={isHovered || isSelected ? '#171717' : '#FFFFFF'}
                        strokeWidth={isHovered || isSelected ? '1.8' : '1.15'}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        className="transition-colors duration-150 cursor-pointer outline-none"
                        onMouseEnter={() => setHoveredSlug(dist.slug)}
                        onMouseLeave={() => setHoveredSlug((prev) => (prev === dist.slug ? null : prev))}
                        onFocus={() => setHoveredSlug(dist.slug)}
                        onBlur={() => setHoveredSlug(null)}
                        onClick={() => setSelectedSlug(dist.slug)}
                        tabIndex={0}
                        aria-label={`${dist.name} district (${dist.zone} Zone)`}
                      />
                    );
                  })}
                </g>

                <g className="pointer-events-none">
                  {filteredDistricts.map((dist) => {
                    const isHovered = hoveredSlug === dist.slug;
                    const isSelected = selectedSlug === dist.slug;
                    const hasEvents = dist.districtEvents.length > 0;
                    if (!hasEvents && !isSelected && !isHovered) return null;

                    return (
                      <g key={`marker-${dist.slug}`} transform={`translate(${dist.x}, ${dist.y})`}>
                        {(isHovered || isSelected) && (
                          <circle
                            r="11"
                            fill="none"
                            stroke={isHovered ? '#171717' : '#E9B44C'}
                            strokeWidth="1.5"
                            opacity="0.7"
                          />
                        )}
                        <circle
                          r={isHovered || isSelected ? 5 : 4}
                          fill={isHovered ? '#171717' : isSelected ? '#E9B44C' : '#FFFFFF'}
                          stroke={isHovered ? '#FFFFFF' : '#292929'}
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Floating Hover Details Popover directly over hovered district */}
              {hoveredDistrict && (
                <div
                  className="hidden sm:block absolute z-30 w-64 rounded-[12px] bg-white border border-[#E2E8F0] shadow-[0_14px_34px_rgba(23,23,23,0.16)] p-3.5 pointer-events-none transition-all duration-150"
                  style={getHoverCardPosition(hoveredDistrict)}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F1F5F9]">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#805A12]">
                      {hoveredDistrict.districtCode} · {hoveredDistrict.zone} Zone
                    </span>
                    {hoveredDistrict.districtEvents.length > 0 && (
                      <span className="text-[11px] font-semibold text-[#4F8A6E]">
                        {hoveredDistrict.districtEvents.length} Event{hoveredDistrict.districtEvents.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  <div className="pt-2 space-y-1">
                    <p className="font-heading text-sm font-bold text-[#171717] leading-tight">
                      {hoveredDistrict.name}
                    </p>
                    <p className="font-tamil text-xs text-[#64748B]">{hoveredDistrict.tamilTitle}</p>
                    <p className="text-[11px] text-[#64748B] pt-0.5">
                      HQ: <span className="font-medium text-[#171717]">{hoveredDistrict.headquartersLabel}</span>
                    </p>

                    {hoveredDistrict.districtEvents.length > 0 ? (
                      <div className="pt-1.5 space-y-1">
                        {hoveredDistrict.districtEvents.slice(0, 2).map((evt) => (
                          <div
                            key={evt.id}
                            className="flex items-center justify-between text-[11px] pt-1 border-t border-[#F8FAFC]"
                          >
                            <span className="font-semibold text-[#171717] truncate pr-2">
                              {evt.name}
                            </span>
                            <span className="text-[#805A12] font-semibold shrink-0">
                              {evt.isFree ? 'Free' : `₹${Math.round(evt.registrationFeePaise / 100)}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[#64748B] pt-1 leading-snug line-clamp-2">
                        Active regional chapter · Click to view details.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="relative z-20 flex items-center justify-between gap-3 pt-2">
            <div className="inline-flex items-center gap-1 bg-white border border-[#E2E8F0] rounded-[10px] p-1">
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1.5 rounded-[6px] hover:bg-[#FAFAFA] text-[#292929] cursor-pointer"
                title="Zoom In"
                aria-label="Zoom In"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1.5 rounded-[6px] hover:bg-[#FAFAFA] text-[#292929] cursor-pointer"
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-[6px] hover:bg-[#FAFAFA] text-[#64748B] hover:text-[#171717] cursor-pointer"
                title="Reset Zoom"
                aria-label="Reset Zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-[11px] text-[#64748B]">
              Hover or tap any district
            </span>
          </div>
        </div>

        {/* Right: Warm Human Editorial District Spotlight */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-5 sm:space-y-6 py-1 min-w-0">
          {/* Clean Photograph Header */}
          <div className="relative aspect-[16/9] rounded-[14px] overflow-hidden border border-[#E2E8F0] bg-[#FAFAFA]">
            <img
              src={activePanelDistrict.heroImage}
              alt={`${activePanelDistrict.name} events and culture`}
              className="w-full h-full object-cover transition-transform duration-500"
            />
          </div>

          {/* Editorial Title & Description */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#805A12]">
              <span>{activePanelDistrict.zone} Tamil Nadu</span>
              <span className="text-[#CBD5E1]">•</span>
              <span>HQ: {activePanelDistrict.headquartersLabel}</span>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-heading text-2xl sm:text-4xl font-bold text-[#171717] tracking-tight leading-none">
                {activePanelDistrict.name}
              </h3>
              <span className="font-tamil text-sm sm:text-base text-[#64748B]">
                {activePanelDistrict.tamilTitle}
              </span>
            </div>

            <div className="w-12 h-[2px] bg-[#E9B44C]" />

            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              {activePanelDistrict.descriptionText}
            </p>
          </div>

          {/* Clean Events List (Hairline Editorial Rows) */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#171717]">
              <span>
                {activePanelDistrict.districtEvents.length > 0
                  ? `Upcoming in ${activePanelDistrict.name}`
                  : 'Districts Hosting Events Now'}
              </span>
              {activePanelDistrict.districtEvents.length > 0 && (
                <span className="text-[#64748B] font-normal normal-case tracking-normal">
                  {activePanelDistrict.districtEvents.length} scheduled
                </span>
              )}
            </div>

            {activePanelDistrict.districtEvents.length > 0 ? (
              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {activePanelDistrict.districtEvents.slice(0, 3).map((evt) => (
                  <Link
                    key={evt.id}
                    href={`/events/${evt.slug}`}
                    className="group flex items-center justify-between gap-3.5 py-3 hover:bg-[#FAFAFA] -mx-2 px-2 rounded-[8px] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={evt.thumbnailUrl || evt.coverImageUrl || '/images/cake-thiruvila/hero-cake.jpg'}
                        alt={evt.name}
                        className="w-12 h-10 rounded-[6px] object-cover border border-[#E2E8F0] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171717] group-hover:text-[#805A12] truncate transition-colors">
                          {evt.name}
                        </p>
                        <p className="text-xs text-[#64748B] flex items-center gap-1 truncate mt-0.5">
                          <MapPin className="w-3 h-3 text-[#805A12] shrink-0" />
                          <span className="truncate">
                            {evt.venueName || `${activePanelDistrict.name}, Tamil Nadu`}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-[#171717]">
                        {evt.isFree ? 'Free' : `₹${Math.round(evt.registrationFeePaise / 100)}`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#805A12] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="space-y-3 pt-1 border-t border-[#E2E8F0]">
                <p className="text-xs text-[#64748B] leading-relaxed pt-2">
                  No scheduled events announced for {activePanelDistrict.name} this month yet. You can jump straight to districts currently welcoming registrations:
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeHubs.map((hub) => (
                    <button
                      key={hub.slug}
                      type="button"
                      onClick={() => setSelectedSlug(hub.slug)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAFAFA] hover:bg-[#FCF1D9] border border-[#E2E8F0] hover:border-[#E9B44C] text-xs font-medium text-[#171717] transition-colors cursor-pointer"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4F8A6E]" />
                      <span>{hub.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Editorial Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href={`/districts/${activePanelDistrict.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold transition-colors"
            >
              <span>Visit {activePanelDistrict.name}</span>
              <ArrowRight className="w-4 h-4 text-[#E9B44C]" />
            </Link>

            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:text-[#805A12] transition-colors"
            >
              <span>Browse all events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
