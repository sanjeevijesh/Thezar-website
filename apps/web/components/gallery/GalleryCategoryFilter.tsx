'use client';

import React from 'react';
import type { GalleryFilterState } from './hooks/useGalleryFilters';

interface GalleryCategoryFilterProps {
  filters: GalleryFilterState;
  categoryOptions: string[];
  districtOptions: string[];
  yearOptions: string[];
  hasVideos: boolean;
  onChange: (next: GalleryFilterState) => void;
}

/**
 * Compact minimal category selector and optional district/year/media controls.
 */
export function GalleryCategoryFilter({
  filters,
  categoryOptions,
  districtOptions,
  yearOptions,
  hasVideos,
  onChange,
}: GalleryCategoryFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
      {categoryOptions.length > 0 && (
        <div className="flex items-center gap-2">
          <label htmlFor="gallery-category-select" className="sr-only">
            Filter by category
          </label>
          <select
            id="gallery-category-select"
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
            className={`h-9 pl-3 pr-7 rounded-[8px] border text-xs sm:text-[13px] font-medium transition-colors cursor-pointer focus:outline-none focus:border-[#292929] ${
              filters.category !== 'all'
                ? 'bg-[#FFFAF0] border-[#E9B44C] text-[#171717] font-semibold'
                : 'bg-white border-[#E2E8F0] text-[#292929] hover:border-[#CBD5E1]'
            }`}
          >
            <option value="all">All Categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      )}

      {districtOptions.length > 1 && (
        <select
          aria-label="Filter by district"
          value={filters.district}
          onChange={(e) => onChange({ ...filters, district: e.target.value })}
          className={`h-9 pl-3 pr-7 rounded-[8px] border text-xs sm:text-[13px] font-medium transition-colors cursor-pointer focus:outline-none focus:border-[#292929] ${
            filters.district !== 'all'
              ? 'bg-[#FFFAF0] border-[#E9B44C] text-[#171717] font-semibold'
              : 'bg-white border-[#E2E8F0] text-[#292929] hover:border-[#CBD5E1]'
          }`}
        >
          <option value="all">All Districts</option>
          {districtOptions.map((dist) => (
            <option key={dist} value={dist}>
              {dist}
            </option>
          ))}
        </select>
      )}

      {yearOptions.length > 1 && (
        <select
          aria-label="Filter by year"
          value={filters.year}
          onChange={(e) => onChange({ ...filters, year: e.target.value })}
          className={`h-9 pl-3 pr-7 rounded-[8px] border text-xs sm:text-[13px] font-medium transition-colors cursor-pointer focus:outline-none focus:border-[#292929] ${
            filters.year !== 'all'
              ? 'bg-[#FFFAF0] border-[#E9B44C] text-[#171717] font-semibold'
              : 'bg-white border-[#E2E8F0] text-[#292929] hover:border-[#CBD5E1]'
          }`}
        >
          <option value="all">All Years</option>
          {yearOptions.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
      )}

      {hasVideos && (
        <select
          aria-label="Filter by media type"
          value={filters.mediaKind}
          onChange={(e) =>
            onChange({
              ...filters,
              mediaKind: e.target.value as 'all' | 'photo' | 'video',
            })
          }
          className="h-9 pl-3 pr-7 rounded-[8px] border border-[#E2E8F0] bg-white text-xs sm:text-[13px] font-medium text-[#292929] hover:border-[#CBD5E1] focus:outline-none focus:border-[#292929] cursor-pointer"
        >
          <option value="all">Photos &amp; Videos</option>
          <option value="photo">Photos Only</option>
          <option value="video">Videos Only</option>
        </select>
      )}
    </div>
  );
}
