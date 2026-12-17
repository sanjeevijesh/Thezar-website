'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { EnrichedGalleryItem } from './GalleryTypes';
import { ImageRevealMask } from './ImageRevealMask';
import { PhotoCaptionOverlay } from './PhotoCaptionOverlay';
import { ProgressiveImage } from './ProgressiveImage';
import archiveStyles from './styles/memory-archive.module.css';

interface MemoryPhotoTileProps {
  item: EnrichedGalleryItem;
  aspectClass: string;
  staggerMs: number;
  priority?: boolean;
  initiallyRevealed?: boolean;
  onRevealed?: (id: string) => void;
  customCursorActive: boolean;
  onCursorEnter: (clientX: number, clientY: number) => void;
  onCursorLeave: () => void;
  onOpen: (item: EnrichedGalleryItem, rect: DOMRect, triggerEl: HTMLButtonElement) => void;
}

/**
 * Layered interactive archive tile separating FLIP layout positioning,
 * clip-path reveal mask, hover image zoom, progressive image loading,
 * and hover/mobile caption layers without transform conflicts.
 */
export function MemoryPhotoTile({
  item,
  aspectClass,
  staggerMs,
  priority = false,
  initiallyRevealed = false,
  onRevealed,
  customCursorActive,
  onCursorEnter,
  onCursorLeave,
  onOpen,
}: MemoryPhotoTileProps) {
  return (
    <div data-flip-id={item.id} className="w-full">
      <ImageRevealMask
        staggerMs={staggerMs}
        initiallyRevealed={initiallyRevealed}
        onRevealed={() => onRevealed?.(item.id)}
      >
        <button
          type="button"
          onClick={(e) => {
            const btn = e.currentTarget;
            onOpen(item, btn.getBoundingClientRect(), btn);
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') {
              onCursorEnter(e.clientX, e.clientY);
            }
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') {
              onCursorLeave();
            }
          }}
          aria-label={`View memory: ${item.title} | ${item.eventName}`}
          className={`${archiveStyles.photoTileButton} ${
            customCursorActive ? archiveStyles.photoTileCustomCursor : ''
          }`}
        >
          <div className={`${archiveStyles.hoverScaleLayer} ${aspectClass}`}>
            <ProgressiveImage
              src={item.imageUrl}
              alt={`${item.title} | ${item.eventName}`}
              mediaKind={item.mediaKind}
              priority={priority}
            />

            <PhotoCaptionOverlay
              eventName={item.eventName}
              title={item.title}
              category={item.category}
            />
          </div>

          {/* Persistent accessible caption strip on touch/mobile devices */}
          <div className="md:hidden px-3.5 py-2.5 bg-white border-t border-[#F1F5F9] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#805A12] truncate">
                {item.eventName} · {item.category}
              </p>
              <p className="font-heading text-xs font-bold text-[#171717] truncate">
                {item.title}
              </p>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#805A12] shrink-0" />
          </div>
        </button>
      </ImageRevealMask>
    </div>
  );
}
