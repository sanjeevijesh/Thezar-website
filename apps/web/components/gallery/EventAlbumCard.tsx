'use client';

import React from 'react';
import { ArrowRight, Calendar, Camera, MapPin } from 'lucide-react';
import type { EventAlbumSummary } from './GalleryTypes';

interface EventAlbumCardProps {
  album: EventAlbumSummary;
  isSelected: boolean;
  onSelectAlbum: (eventId: string) => void;
}

/**
 * Stacked photographic album card with layered offset preview cards behind the main cover
 * that subtly separate on hover.
 */
export function EventAlbumCard({
  album,
  isSelected,
  onSelectAlbum,
}: EventAlbumCardProps) {
  const backLayer1 = album.stackImages[1] || album.coverImageUrl;
  const backLayer2 = album.stackImages[2] || backLayer1;

  return (
    <button
      type="button"
      onClick={() => onSelectAlbum(album.eventId)}
      aria-pressed={isSelected}
      className="group text-left w-full pt-5 px-2 focus-visible:outline-none cursor-pointer"
    >
      {/* Layered Photographic Stack */}
      <div className="relative h-64 sm:h-72 w-full">
        {/* Back Stack Photo 2 */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 -top-4 h-full rounded-[14px] overflow-hidden border border-[#E2E8F0] bg-[#FAFAFA] shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:-rotate-3"
        >
          <img
            src={backLayer2}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover opacity-70"
          />
        </div>

        {/* Back Stack Photo 1 */}
        <div
          aria-hidden="true"
          className="absolute inset-x-2 -top-2 h-full rounded-[14px] overflow-hidden border border-[#E2E8F0] bg-[#FAFAFA] shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-2"
        >
          <img
            src={backLayer1}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover opacity-85"
          />
        </div>

        {/* Main Front Album Cover */}
        <div
          className={`relative h-full w-full rounded-[14px] overflow-hidden bg-[#171717] transition-all duration-300 ease-out group-hover:-translate-y-1.5 ${
            isSelected
              ? 'border-2 border-[#E9B44C] shadow-[0_14px_34px_rgba(23,23,23,0.16)]'
              : 'border border-[#E2E8F0] group-hover:border-[#E9B44C] shadow-[0_8px_24px_rgba(0,0,0,0.08)]'
          }`}
        >
          <img
            src={album.coverImageUrl}
            alt={album.eventName}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/95 via-[#171717]/30 to-transparent" />

          {/* Photo Count Pill */}
          <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-white/95 text-[#171717] text-xs font-semibold shadow-sm">
            <Camera className="w-3.5 h-3.5 text-[#805A12]" />
            <span>
              {album.photoCount} {album.photoCount === 1 ? 'Photo' : 'Photos'}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 space-y-2">
            <h3 className="font-heading text-xl font-bold text-white leading-snug group-hover:text-[#E9B44C] transition-colors">
              {album.eventName}
            </h3>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E2E8F0]">
              {album.locationLabel && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#E9B44C]" />
                  <span>{album.locationLabel}</span>
                </span>
              )}
              {album.dateLabel && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#E9B44C]" />
                  <span>{album.dateLabel}</span>
                </span>
              )}
            </div>

            <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold text-[#E9B44C] opacity-90 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
              <span>{isSelected ? 'Viewing Album' : 'Explore Album'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
