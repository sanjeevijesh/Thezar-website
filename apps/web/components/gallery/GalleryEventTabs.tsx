'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from './styles/memory-archive.module.css';

interface GalleryEventTabsProps {
  selectedEventId: string;
  eventOptions: Array<{ id: string; name: string }>;
  onSelectEvent: (eventId: string) => void;
}

/**
 * Minimal horizontal event filter tabs with an animated Honey Gold active
 * underline tracking the selected tab cleanly across viewports.
 */
export function GalleryEventTabs({
  selectedEventId,
  eventOptions,
  onSelectEvent,
}: GalleryEventTabsProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [underline, setUnderline] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const syncUnderline = () => {
    const activeBtn = tabRefs.current.get(selectedEventId);
    if (!activeBtn) return;
    setUnderline({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
    });
  };

  useLayoutEffect(() => {
    syncUnderline();
  }, [selectedEventId, eventOptions.length]);

  useEffect(() => {
    window.addEventListener('resize', syncUnderline);
    return () => window.removeEventListener('resize', syncUnderline);
  }, [selectedEventId]);

  const tabs = [{ id: 'all', name: 'All Memories' }, ...eventOptions];

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label="Filter memories by event"
      className={styles.eventTabsTrack}
    >
      {tabs.map((tab) => {
        const isActive = selectedEventId === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              if (el) tabRefs.current.set(tab.id, el);
              else tabRefs.current.delete(tab.id);
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectEvent(tab.id)}
            className={`relative shrink-0 py-3 text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
              isActive
                ? 'font-semibold text-[#171717]'
                : 'font-medium text-[#64748B] hover:text-[#171717]'
            }`}
          >
            {tab.name}
          </button>
        );
      })}

      <span
        aria-hidden="true"
        className={styles.activeUnderline}
        style={{
          width: `${underline.width}px`,
          transform: `translate3d(${underline.left}px, 0, 0)`,
        }}
      />
    </div>
  );
}
