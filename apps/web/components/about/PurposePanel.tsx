'use client';

import React from 'react';
import { Plus, Minus } from 'lucide-react';
import type { PurposePanelItem } from './AboutTypes';
import { AboutPhoto } from './AboutPhoto';
import styles from './styles/about.module.css';

interface PurposePanelProps {
  item: PurposePanelItem;
  isActive: boolean;
  onSelect: () => void;
  onHoverActivate: () => void;
}

/**
 * Interactive Vision / Mission expanding photographic panel.
 */
export function PurposePanel({
  item,
  isActive,
  onSelect,
  onHoverActivate,
}: PurposePanelProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHoverActivate}
      aria-expanded={isActive}
      aria-label={`${item.title}: ${item.headline}`}
      className={`${styles.purposePanelCard} ${
        isActive ? 'min-h-[290px] sm:min-h-[340px] lg:min-h-0 ' + styles.purposePanelCardActive : 'min-h-[120px] lg:min-h-0'
      } text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B44C] focus-visible:ring-offset-2`}
    >
      {/* Full-colour background event photography (subject-centered so collapsed & expanded frames never slice faces) */}
      <div className="absolute inset-0">
        <AboutPhoto
          src={item.imageUrl}
          alt={item.imageAlt}
          className="w-full h-full"
          imgClassName={`${styles.purposePanelImage} ${
            item.id === 'vision' ? 'object-[40%_22%]' : 'object-[48%_20%]'
          }`}
        />
      </div>

      {/* Subtle localized readability scrim */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${styles.purposePanelOverlay} transition-opacity duration-500 ${
          isActive ? 'opacity-100' : 'opacity-90'
        }`}
      />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-8 lg:p-10 text-white">
        {/* Top Row: Number label & minimal expand/collapse indicator */}
        <div className="flex items-center justify-between gap-4">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#E9B44C]">
            {item.numberLabel}
          </span>
          <span
            aria-hidden="true"
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors duration-300 ${
              isActive
                ? 'border-[#E9B44C]/60 bg-[#E9B44C]/15 text-[#E9B44C]'
                : 'border-white/30 bg-white/10 text-white'
            }`}
          >
            {isActive ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </span>
        </div>

        {/* Bottom Editorial Content */}
        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E2E8F0]">
            {item.title}
          </p>
          <h3
            className="font-heading font-extrabold text-white leading-[1.12] tracking-[-0.025em]"
            style={{
              fontSize: isActive
                ? 'clamp(1.5rem, 2.5vw, 2.25rem)'
                : 'clamp(1.25rem, 1.8vw, 1.55rem)',
            }}
          >
            {item.headline}
          </h3>

          {/* Full details when expanded */}
          <div
            className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isActive
                ? 'max-h-[340px] opacity-100 translate-y-0 pt-2'
                : 'max-h-0 opacity-0 translate-y-3 pointer-events-none'
            }`}
          >
            <div className="space-y-2.5 max-w-xl text-sm sm:text-[15px] text-[#E2E8F0] leading-relaxed">
              <p>{item.description}</p>
              <p className="text-white/85">{item.supportingText}</p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
