'use client';

import React from 'react';
import type { CommunityPortraitItem } from './AboutTypes';
import { ParallaxImage } from './animations/ParallaxImage';
import { ImageMaskReveal } from './animations/ImageMaskReveal';
import { AnimatedGoldLine } from './animations/AnimatedGoldLine';
import { AboutPhoto } from './AboutPhoto';
import styles from './styles/about.module.css';

interface CommunityPortraitProps {
  item: CommunityPortraitItem;
  index: number;
}

/**
 * Staggered editorial portrait showcase with grayscale-to-colour hover transition
 * on pointer devices and clean full-colour rendering on touch viewports.
 */
export function CommunityPortrait({ item, index }: CommunityPortraitProps) {
  return (
    <div className={item.columnOffsetClass || ''}>
      <ParallaxImage strength={item.parallaxStrength}>
        <article className={`${styles.communityPortraitCard} group`}>
          <ImageMaskReveal delayMs={index * 95}>
            <div className={`relative overflow-hidden rounded-[10px] ${item.aspectClass} bg-[#F5F5F5]`}>
              <AboutPhoto
                src={item.imageUrl}
                alt={item.imageAlt}
                className="w-full h-full"
                imgClassName={`${styles.communityPortraitImg} object-top`}
              />
            </div>
          </ImageMaskReveal>

          <div className="pt-4 space-y-2">
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#171717] tracking-[-0.02em]">
              {item.title}
            </h3>
            <AnimatedGoldLine
              widthClass="w-10 group-hover:w-16 transition-[width] duration-300"
              delayMs={index * 90 + 180}
            />
            <p className="text-sm text-[#64748B] leading-relaxed pt-1">
              {item.description}
            </p>
          </div>
        </article>
      </ParallaxImage>
    </div>
  );
}
