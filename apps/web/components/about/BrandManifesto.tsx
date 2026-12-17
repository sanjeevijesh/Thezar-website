'use client';

import React, { useEffect, useState } from 'react';
import type { ManifestoItem } from './AboutTypes';
import { ManifestoWord } from './ManifestoWord';
import { ManifestoImage } from './ManifestoImage';
import { TextReveal } from './animations/TextReveal';
import { AnimatedGoldLine } from './animations/AnimatedGoldLine';
import styles from './styles/about.module.css';

interface BrandManifestoProps {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  items: ManifestoItem[];
}

/**
 * Section 04: Interactive Typography-Driven Brand Manifesto on pure white.
 */
export function BrandManifesto({
  eyebrow,
  headingLine1,
  headingLine2,
  items,
}: BrandManifestoProps) {
  const [activeId, setActiveId] = useState(items[0]?.id || 'celebrate');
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
      aria-labelledby="about-manifesto-heading"
      className="py-20 sm:py-24 lg:py-28 bg-white border-b border-[#E2E8F0]"
    >
      <div className={styles.aboutSectionContainer}>
        {/* Section Heading */}
        <div className="mb-10 sm:mb-14 space-y-3">
          <TextReveal>
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#805A12]">
              {eyebrow}
            </p>
          </TextReveal>
          <TextReveal delayMs={80}>
            <h2
              id="about-manifesto-heading"
              className="font-heading font-extrabold text-[#171717] tracking-[-0.03em] leading-[1.08]"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.35rem)' }}
            >
              <span>{headingLine1} </span>
              <span className="text-[#805A12]">{headingLine2}</span>
            </h2>
          </TextReveal>
          <AnimatedGoldLine widthClass="w-14" delayMs={160} />
        </div>

        {/* Mobile Compact Value Selectors */}
        <div className="flex flex-wrap gap-2 mb-6 lg:hidden" role="tablist" aria-label="Brand manifesto values">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(item.id)}
                className={`px-4 py-2.5 rounded-[8px] text-sm font-bold transition-colors cursor-pointer min-h-[42px] border ${
                  isActive
                    ? 'bg-[#292929] text-white border-[#292929]'
                    : 'bg-[#FAFAFA] text-[#292929] border-[#E2E8F0] hover:border-[#E9B44C]'
                }`}
              >
                {item.word}
              </button>
            );
          })}
        </div>

        {/* Split Layout (Desktop interactive words left / Preview right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="hidden lg:block lg:col-span-6">
            {items.map((item) => (
              <ManifestoWord
                key={item.id}
                item={item}
                isActive={item.id === activeId}
                onSelect={() => setActiveId(item.id)}
                onHover={() => {
                  if (canHover) setActiveId(item.id);
                }}
              />
            ))}
          </div>

          <div className="lg:col-span-6">
            <ManifestoImage items={items} activeId={activeId} />
          </div>
        </div>
      </div>
    </section>
  );
}
