import type { GalleryImage } from '@/lib/types';

export interface AboutHeroData {
  eyebrow: string;
  wordmark: string;
  subtitle: string;
  headlineLine1: string;
  headlineLine2: string;
  description: string;
  tamilLine: string;
  ctaLabel: string;
  brandPillars: string[];
  photos: GalleryImage[];
  collagePhotos: GalleryImage[];
}

export interface AboutStoryData {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  primaryParagraph: string;
  secondaryParagraph: string;
  supportingParagraph: string;
  highlightStatement: string;
  ctaLabel: string;
  photos: GalleryImage[];
}

export interface PurposePanelItem {
  id: 'vision' | 'mission';
  numberLabel: string;
  title: string;
  headline: string;
  description: string;
  supportingText: string;
  imageUrl: string;
  imageAlt: string;
}

export interface ManifestoItem {
  id: string;
  word: string;
  label: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  captionTitle: string;
}

export interface CommunityPortraitItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  columnOffsetClass?: string;
  aspectClass: string;
  parallaxStrength: number;
}

export interface AboutCtaData {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  closingStatement: string;
  closingSignature: string;
  accentImageUrl?: string;
}

export interface AboutPageContent {
  hero: AboutHeroData;
  story: AboutStoryData;
  purposeSection: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    description: string;
    panels: [PurposePanelItem, PurposePanelItem];
  };
  manifestoSection: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    items: ManifestoItem[];
  };
  peopleSection: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    description: string;
    closingLine: string;
    portraits: CommunityPortraitItem[];
  };
  cta: AboutCtaData;
}
