'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  ArrowRight,
  Calendar,
  Plus,
  Minus,
  RotateCcw,
  Compass,
  Sparkles,
  CheckCircle2,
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
  districtEvents: ThezarEvent[];
}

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
      return {
        ...m,
        dbDistrict: dbMatch,
        districtCode: dbMatch?.code || m.code,
        tamilTitle: dbMatch?.tamilName || m.tamilName,
        headquartersLabel: dbMatch?.headquarters || m.headquarters,
        descriptionText:
          dbMatch?.description ||
          `${m.zone} Zone THEZAR chapter supporting festivals, community gatherings, workshops, and regional talent showcases.`,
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

  const activeEventDistrictCount = useMemo(
    () => enrichedDistricts.filter((d) => d.districtEvents.length > 0).length,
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
      {/* Zone Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-[12px] bg-[#FAFAFA] border border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[#805A12]" />
          <span className="text-xs font-heading font-bold uppercase tracking-[0.14em] text-[#171717]">
            Tamil Nadu Zones
          </span>
          <span className="hidden sm:inline-block text-xs text-[#64748B]">
            · Hover any district on the map to preview details
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All 38 Districts' },
            { id: 'South', label: 'South (10)' },
            { id: 'North', label: 'North (9)' },
            { id: 'West', label: 'West (8)' },
            { id: 'Central', label: 'Central (11)' },
          ].map((z) => {
            const active = selectedZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZone(z.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#292929] text-white shadow-xs'
                    : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:border-[#E9B44C] hover:text-[#171717]'
                }`}
              >
                {z.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Map + Active District Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Vector Tamil Nadu Map with Floating Hover Tooltip Card */}
        <div className="lg:col-span-7 relative rounded-[16px] bg-[#FAFAFA] border border-[#E2E8F0] p-4 sm:p-6 overflow-hidden select-none flex flex-col justify-between min-h-[500px] sm:min-h-[580px]">
          {/* Subtle Top Bar Inside Map */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] shadow-xs text-xs">
              <span className="w-2 h-2 rounded-full bg-[#4F8A6E]" />
              <span className="font-semibold text-[#171717]">{activePanelDistrict.name}</span>
              <span className="text-[#64748B]">{activePanelDistrict.zone} Zone</span>
            </div>

            <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] shadow-xs text-[11px] font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4F8A6E]" />
                <span>Live Events</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D8E5DD] border border-[#9EB8AA]" />
                <span>Active Chapter</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E9B44C]" />
                <span>Hover / Focus</span>
              </span>
            </div>
          </div>

          {/* Map Canvas */}
          <div className="relative flex-1 flex items-center justify-center my-2">
            <div
              className="relative w-full max-w-[490px] transition-transform duration-300 ease-out origin-center"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <svg
                viewBox="0 0 580 720"
                className="w-full h-auto max-h-[560px]"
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

                {/* District Pin Indicators */}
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

              {/* Floating Hover Details Popover directly on hovered district */}
              {hoveredDistrict && (
                <div
                  className="hidden sm:block absolute z-30 w-64 rounded-[12px] bg-white border border-[#E2E8F0] shadow-[0_14px_34px_rgba(23,23,23,0.16)] p-3.5 pointer-events-none transition-all duration-150"
                  style={getHoverCardPosition(hoveredDistrict)}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-[5px] bg-[#292929] text-white font-mono text-[10px] font-bold">
                        {hoveredDistrict.districtCode}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#805A12]">
                        {hoveredDistrict.zone} Zone
                      </span>
                    </div>
                    {hoveredDistrict.districtEvents.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FCF1D9] text-[#805A12] text-[10px] font-bold">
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
                            className="flex items-center justify-between text-[11px] px-2 py-1 rounded-[6px] bg-[#FAFAFA] border border-[#E2E8F0]"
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
                        Active regional chapter open for upcoming events &amp; showcases.
                      </p>
                    )}

                    <p className="text-[10px] font-semibold text-[#805A12] pt-1 flex items-center gap-1">
                      <span>Click district to explore</span>
                      <ArrowRight className="w-3 h-3" />
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Controls Bar */}
          <div className="relative z-20 flex items-center justify-between gap-3 pt-2">
            <div className="inline-flex items-center gap-1 bg-white border border-[#E2E8F0] rounded-[10px] p-1 shadow-xs">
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

            <span className="text-[11px] text-[#64748B] font-medium">
              Hover or tap any of the 38 Tamil Nadu districts
            </span>
          </div>
        </div>

        {/* Right: Selected / Hovered District Details Card */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="flex-1 rounded-[16px] bg-[#292929] text-white p-6 sm:p-7 border border-[#292929] shadow-[0_12px_32px_rgba(0,0,0,0.08)] flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              {/* Top Meta Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#E9B44C] text-[#171717] font-mono text-xs font-bold">
                    {activePanelDistrict.districtCode}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2E8F0]">
                    {activePanelDistrict.zone} Zone Chapter
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 text-[#FCF1D9]">
                  <Sparkles className="w-3 h-3 text-[#E9B44C]" />
                  <span>
                    {activePanelDistrict.districtEvents.length > 0
                      ? `${activePanelDistrict.districtEvents.length} Active Event${activePanelDistrict.districtEvents.length > 1 ? 's' : ''}`
                      : 'Active Chapter'}
                  </span>
                </span>
              </div>

              {/* District Title */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E9B44C]">
                  District Overview
                </p>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {activePanelDistrict.name}
                </h3>
                <p className="font-tamil text-sm text-[#CBD5E1]">
                  {activePanelDistrict.tamilTitle}
                </p>
              </div>

              {/* Description & HQ */}
              <div className="space-y-3 rounded-[12px] bg-white/5 border border-white/10 p-4 text-xs sm:text-sm text-[#E2E8F0]">
                <p className="leading-relaxed text-[#CBD5E1]">
                  {activePanelDistrict.descriptionText}
                </p>
                <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-xs text-white">
                  <MapPin className="w-4 h-4 text-[#E9B44C] shrink-0" />
                  <span>
                    District HQ: <strong>{activePanelDistrict.headquartersLabel}, Tamil Nadu</strong>
                  </span>
                </div>
              </div>

              {/* Events in This District */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#CBD5E1]">
                  Events in {activePanelDistrict.name}
                </p>

                {activePanelDistrict.districtEvents.length > 0 ? (
                  <div className="space-y-2">
                    {activePanelDistrict.districtEvents.slice(0, 3).map((evt) => (
                      <Link
                        key={evt.id}
                        href={`/events/${evt.slug}`}
                        className="flex items-center justify-between gap-3 p-3 rounded-[10px] bg-white/10 hover:bg-white/15 border border-white/10 transition-colors group"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate group-hover:text-[#E9B44C] transition-colors">
                            {evt.name}
                          </p>
                          <p className="text-[11px] text-[#CBD5E1] flex items-center gap-1.5 mt-0.5">
                            <Calendar className="w-3 h-3 text-[#E9B44C]" />
                            <span>{evt.venueName || `${activePanelDistrict.name}, Tamil Nadu`}</span>
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#E9B44C] shrink-0">
                          {evt.isFree ? 'Free' : `₹${Math.round(evt.registrationFeePaise / 100)}`}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-3.5 rounded-[10px] bg-white/5 border border-white/10 text-xs text-[#CBD5E1] leading-relaxed">
                    New festivals, competitions, and meetups for {activePanelDistrict.name} are coordinated through this district chapter. Check all active Tamil Nadu events or enquire to host here.
                  </div>
                )}
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
              <Link
                href={`/districts/${activePanelDistrict.slug}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Explore {activePanelDistrict.name}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/events"
                className="inline-flex items-center justify-center px-4 py-3 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                All Events
              </Link>
            </div>
          </div>

          {/* Summary Bar */}
          <div className="p-4 rounded-[12px] bg-[#FAFAFA] border border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
            <div className="flex items-center gap-2 text-[#171717] font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#4F8A6E]" />
              <span>All 38 Tamil Nadu Districts Connected</span>
            </div>
            <span className="font-mono text-[11px]">
              {activeEventDistrictCount} Active Event Hubs
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
