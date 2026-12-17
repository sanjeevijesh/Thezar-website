'use client';

import React from 'react';
import type { AboutPageContent } from './AboutTypes';
import { ReadingProgress } from './ReadingProgress';
import { AboutHero } from './AboutHero';
import { BrandStory } from './BrandStory';
import { VisionMissionPanels } from './VisionMissionPanels';
import { BrandManifesto } from './BrandManifesto';
import { CommunityPortraitGallery } from './CommunityPortraitGallery';
import { AboutCTA } from './AboutCTA';
import styles from './styles/about.module.css';

interface AboutExperienceProps {
  content: AboutPageContent;
}

/**
 * Orchestrates the 6-section About Us storytelling experience and reading progress indicator.
 */
export function AboutExperience({ content }: AboutExperienceProps) {
  return (
    <div className={styles.aboutPageRoot}>
      <ReadingProgress />
      <AboutHero data={content.hero} />
      <BrandStory data={content.story} />
      <VisionMissionPanels
        eyebrow={content.purposeSection.eyebrow}
        headingLine1={content.purposeSection.headingLine1}
        headingLine2={content.purposeSection.headingLine2}
        description={content.purposeSection.description}
        panels={content.purposeSection.panels}
      />
      <BrandManifesto
        eyebrow={content.manifestoSection.eyebrow}
        headingLine1={content.manifestoSection.headingLine1}
        headingLine2={content.manifestoSection.headingLine2}
        items={content.manifestoSection.items}
      />
      <CommunityPortraitGallery
        eyebrow={content.peopleSection.eyebrow}
        headingLine1={content.peopleSection.headingLine1}
        headingLine2={content.peopleSection.headingLine2}
        description={content.peopleSection.description}
        closingLine={content.peopleSection.closingLine}
        portraits={content.peopleSection.portraits}
      />
      <AboutCTA data={content.cta} />
    </div>
  );
}
