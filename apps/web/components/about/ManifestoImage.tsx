'use client';

import React from 'react';
import type { ManifestoItem } from './AboutTypes';
import { AboutPhoto } from './AboutPhoto';

interface ManifestoImageProps {
  items: ManifestoItem[];
  activeId: string;
}

/**
 * Dynamic photographic preview and graphite belief statement synchronized with ManifestoWord.
 */
export function ManifestoImage({ items, activeId }: ManifestoImageProps) {
  const activeItem = items.find((it) => it.id === activeId) || items[0];

  return (
    <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0] bg-[#292929] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
      {/* Crossfading photographic showcase */}
      <div className="relative aspect-[16/10] w-full bg-[#292929] overflow-hidden">
        {items.map((item) => {
          const isActive = item.id === activeItem.id;
          return (
            <div
              key={item.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
              }`}
            >
              <AboutPhoto
                src={item.imageUrl}
                alt={item.imageAlt}
                className="w-full h-full"
                imgClassName="object-center"
              />
            </div>
          );
        })}
      </div>

      {/* Graphite editorial belief statement */}
      <div className="p-6 sm:p-8 text-white bg-[#292929] space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E9B44C]">
            {activeItem.label}
          </p>
          <span className="text-xs font-medium text-[#CBD5E1]">{activeItem.captionTitle}</span>
        </div>
        <p className="text-[15px] sm:text-base text-white/95 leading-relaxed min-h-[4.5rem]">
          {activeItem.description}
        </p>
      </div>
    </div>
  );
}
