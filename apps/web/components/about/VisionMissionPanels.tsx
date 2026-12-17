'use client';

import React, { useEffect, useState } from 'react';
import type { PurposePanelItem } from './AboutTypes';
import { PurposePanel } from './PurposePanel';
import { TextReveal } from './animations/TextReveal';
import { AnimatedGoldLine } from './animations/AnimatedGoldLine';
import styles from './styles/about.module.css';

interface VisionMissionPanelsProps {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  panels: [PurposePanelItem, PurposePanelItem];
}

/**
 * Section 03: Interactive Expanding Vision & Mission Photographic Panels.
 */
export function VisionMissionPanels({
  eyebrow,
  headingLine1,
  headingLine2,
  description,
  panels,
}: VisionMissionPanelsProps) {
  const [activeId, setActiveId] = useState<'vision' | 'mission'>('vision');
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <section
      id="our-purpose"
      aria-labelledby="about-purpose-heading"
      className="py-20 sm:py-24 lg:py-28 bg-white border-b border-[#E2E8F0]"
    >
      <div className={styles.aboutSectionContainer}>
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-14 space-y-4">
          <TextReveal>
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#805A12]">
              {eyebrow}
            </p>
          </TextReveal>

          <TextReveal delayMs={80}>
            <h2
              id="about-purpose-heading"
              className="font-heading font-extrabold text-[#171717] tracking-[-0.03em] leading-[1.08]"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.35rem)' }}
            >
              <span>{headingLine1} </span>
              <span className="text-[#805A12]">{headingLine2}</span>
            </h2>
          </TextReveal>

          <div className="flex justify-center pt-1">
            <AnimatedGoldLine centered widthClass="w-14" delayMs={160} />
          </div>

          <TextReveal delayMs={160}>
            <p className="text-[15px] sm:text-[17px] text-[#64748B] leading-relaxed">
              {description}
            </p>
          </TextReveal>
        </div>

        {/* Interactive Panels */}
        <div className={styles.purposePanelsGrid}>
          {panels.map((panel) => (
            <PurposePanel
              key={panel.id}
              item={panel}
              isActive={activeId === panel.id}
              onSelect={() => setActiveId(panel.id)}
              onHoverActivate={() => {
                if (canHover) setActiveId(panel.id);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
