'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { EventAlbumCard } from './EventAlbumCard';
import { GalleryHero } from './GalleryHero';
import type { GalleryHeroCmsOverrides } from './GalleryHeroContent';
import {
  buildEnrichedGallery,
  buildEventAlbums,
  type EnrichedGalleryItem,
} from './GalleryTypes';
import {
  ImmersiveLightbox,
  type LightboxLaunchOrigin,
} from './ImmersiveLightbox';
import { MemoryArchive } from './MemoryArchive';
import { useGalleryFilters } from './hooks/useGalleryFilters';
import { useGalleryLayout } from './hooks/useGalleryLayout';
import type {
  District,
  GalleryImage,
  PlatformCategory,
  ThezarEvent,
} from '@/lib/types';

interface GalleryClientExperienceProps {
  gallery: GalleryImage[];
  events: ThezarEvent[];
  districts: District[];
  platformCategories: PlatformCategory[];
  heroCms?: GalleryHeroCmsOverrides & { animationEnabled?: boolean };
}

/**
 * Coordinates the Diagonal Infinite Photo Wall hero (preserved untouched),
 * the interactive Memory Archive section, Featured Event Albums, and the
 * shared-element Immersive Lightbox.
 */
export function GalleryClientExperience({
  gallery,
  events,
  districts,
  platformCategories,
  heroCms,
}: GalleryClientExperienceProps) {
  const [lightboxState, setLightboxState] = useState<{
    items: EnrichedGalleryItem[];
    index: number | null;
    origin?: LightboxLaunchOrigin | null;
  }>({ items: [], index: null, origin: null });

  const enrichedItems = useMemo(
    () => buildEnrichedGallery(gallery, events, districts, platformCategories),
    [gallery, events, districts, platformCategories]
  );

  const albums = useMemo(() => buildEventAlbums(enrichedItems), [enrichedItems]);

  const {
    filters,
    updateFilters,
    resetFilters,
    hasActiveFilter,
    eventOptions,
    categoryOptions,
    districtOptions,
    yearOptions,
    hasVideos,
    filteredItems,
  } = useGalleryFilters(enrichedItems);

  const { layoutMode, setLayoutMode } = useGalleryLayout();

  const scrollToArchive = () => {
    document.getElementById('memory-archive')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenLightboxFromList = (
    item: EnrichedGalleryItem,
    pool: EnrichedGalleryItem[] = filteredItems,
    rect?: DOMRect,
    triggerEl?: HTMLButtonElement
  ) => {
    const idx = pool.findIndex((x) => x.id === item.id);
    setLightboxState({
      items: pool,
      index: idx >= 0 ? idx : 0,
      origin: rect || triggerEl ? { rect, triggerEl } : null,
    });
  };

  const handleSelectAlbum = (eventId: string) => {
    updateFilters({
      ...filters,
      eventId: filters.eventId === eventId ? 'all' : eventId,
    });
    setLightboxState({ items: [], index: null, origin: null });
    scrollToArchive();
  };

  return (
    <>
      {/* 1. Diagonal Infinite Photo Wall Hero (preserved) */}
      <GalleryHero
        images={filteredItems}
        heroCms={heroCms}
        isLightboxOpen={lightboxState.index !== null}
        onOpenLightbox={handleOpenLightboxFromList}
        onDiscoverCollection={scrollToArchive}
        onResetFilters={resetFilters}
      />

      {/* 2. Premium Interactive Memory Archive Section */}
      <MemoryArchive
        totalAllCount={enrichedItems.length}
        filteredItems={filteredItems}
        filters={filters}
        hasActiveFilter={hasActiveFilter}
        eventOptions={eventOptions}
        categoryOptions={categoryOptions}
        districtOptions={districtOptions}
        yearOptions={yearOptions}
        hasVideos={hasVideos}
        layoutMode={layoutMode}
        isLightboxOpen={lightboxState.index !== null}
        onFiltersChange={(next) => {
          updateFilters(next);
          setLightboxState({ items: [], index: null, origin: null });
        }}
        onResetFilters={() => {
          resetFilters();
          setLightboxState({ items: [], index: null, origin: null });
        }}
        onLayoutChange={setLayoutMode}
        onOpenLightbox={handleOpenLightboxFromList}
      />

      {/* 3. Featured Event Albums (Stacked Album Cards — preserved) */}
      {albums.length > 0 && (
        <section className="w-full bg-[#FAFAFA] py-14 sm:py-20 border-b border-[#E2E8F0]">
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#805A12]">
                  CURATED COLLECTIONS
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#171717]">
                  Every Event Has a Story.
                </h2>
                <p className="text-sm sm:text-base text-[#64748B]">
                  Select an event album below to filter both the diagonal exhibition wall and the
                  archive collection.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {albums.map((album) => (
                <EventAlbumCard
                  key={album.eventId}
                  album={album}
                  isSelected={filters.eventId === album.eventId}
                  onSelectAlbum={handleSelectAlbum}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Final Gallery Call-to-Action (preserved) */}
      <section className="w-full bg-white py-14 sm:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="rounded-[16px] bg-[#292929] text-white border border-[#E2E8F0] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#E9B44C]">
                YOUR STORY COULD BE NEXT
              </p>
              <h2 className="font-heading text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Don&apos;t Just Relive the Moments.
                <br />
                Be Part of the Next One.
              </h2>
              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                Discover upcoming events, celebrate your passions and create unforgettable memories
                with THEZAR.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/events"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[46px] transition-colors shadow-sm"
              >
                <span>Explore Upcoming Events</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[8px] border border-white/25 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold min-h-[46px] transition-colors cursor-pointer"
              >
                <ArrowUp className="w-4 h-4 text-[#E9B44C]" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Immersive Lightbox */}
      <ImmersiveLightbox
        items={lightboxState.items}
        activeIndex={lightboxState.index}
        launchOrigin={lightboxState.origin}
        onChangeIndex={(nextIndex) =>
          setLightboxState((prev) => ({
            ...prev,
            index: nextIndex,
            origin: nextIndex === null ? null : prev.origin,
          }))
        }
      />
    </>
  );
}
