'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';

interface GalleryEmptyStateProps {
  variant?: 'empty' | 'filtered';
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  onResetFilters?: () => void;
}

/**
 * Branded empty state displayed when the gallery archive has no published items
 * or when active filter selections match zero photographs.
 */
export function GalleryEmptyState({
  variant = 'empty',
  title,
  description,
  actionHref = '/events',
  actionLabel = 'Explore Events',
  onResetFilters,
}: GalleryEmptyStateProps) {
  const resolvedTitle =
    title ||
    (variant === 'filtered'
      ? 'No memories found in this collection.'
      : 'Beautiful memories are coming soon.');

  const resolvedDescription =
    description ||
    (variant === 'filtered'
      ? 'Try another category or explore all memories.'
      : 'Explore our upcoming events and be part of the next extraordinary experience.');

  return (
    <div className="w-full rounded-[12px] bg-[#FAFAFA] border border-[#E2E8F0] px-6 py-16 sm:py-20 text-center">
      <div className="max-w-md mx-auto space-y-5">
        <div className="w-14 h-14 mx-auto rounded-full bg-white border border-[#E9B44C]/60 shadow-[0_2px_10px_rgba(0,0,0,0.05)] overflow-hidden p-1.5">
          <img
            src={THEZAR_BRAND.logo}
            alt={THEZAR_BRAND.logoAlt}
            className="w-full h-full object-cover rounded-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#805A12]">
            {THEZAR_BRAND.fullName}
          </p>
          <h3 className="font-heading text-2xl font-bold text-[#171717] tracking-tight">
            {resolvedTitle}
          </h3>
          <p className="text-sm text-[#64748B] leading-relaxed">{resolvedDescription}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#E9B44C]" />
              <span>Clear Filters</span>
            </button>
          )}
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:border-[#292929] text-[#171717] text-sm font-semibold transition-colors"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4 text-[#805A12]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
