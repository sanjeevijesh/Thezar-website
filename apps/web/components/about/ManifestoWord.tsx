'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ManifestoItem } from './AboutTypes';
import styles from './styles/about.module.css';

interface ManifestoWordProps {
  item: ManifestoItem;
  isActive: boolean;
  onSelect: () => void;
  onHover: () => void;
}

/**
 * Interactive oversized manifesto word with animated Honey Gold arrow and underline.
 */
export function ManifestoWord({
  item,
  isActive,
  onSelect,
  onHover,
}: ManifestoWordProps) {
  return (
    <div className="border-b border-[#E2E8F0] last:border-b-0">
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={onHover}
        aria-pressed={isActive}
        className="group w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B44C] rounded-[6px]"
      >
        <div className="relative inline-block">
          <span
            className={`${styles.manifestoWordBtn} block ${
              isActive
                ? 'text-[#171717] translate-x-1'
                : 'text-[#64748B] group-hover:text-[#292929]'
            }`}
          >
            {item.word}
          </span>
          <span
            aria-hidden="true"
            className={`block h-[2.5px] mt-1.5 bg-[#E9B44C] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
            }`}
          />
        </div>

        <span
          aria-hidden="true"
          className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
            isActive
              ? 'border-[#E9B44C] bg-[#FFFAF0] text-[#805A12] translate-x-0.5 -translate-y-0.5'
              : 'border-[#E2E8F0] text-[#64748B] group-hover:border-[#CBD5E1] group-hover:text-[#171717]'
          }`}
        >
          <ArrowUpRight className="w-5 h-5" />
        </span>
      </button>
    </div>
  );
}
