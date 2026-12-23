import type { CmsSection, GalleryImage } from '@/lib/types';
import type { AboutPageContent } from './AboutTypes';

const TEXT_HEAVY_ASSET_PATTERNS = [
  'banner',
  'trophy',
  'plaque',
  'shield',
  'poster',
  'flyer',
];

function isCleanEventPhotograph(item: GalleryImage): boolean {
  const hay = `${item.imageUrl} ${item.title}`.toLowerCase();
  return !TEXT_HEAVY_ASSET_PATTERNS.some((pattern) => hay.includes(pattern));
}

function pickPublishedImage(
  gallery: GalleryImage[],
  preferredFragments: string[],
  usedIds: Set<string>,
  fallbackIndex = 0
): GalleryImage | null {
  for (const fragment of preferredFragments) {
    const match = gallery.find(
      (item) => item.isPublished && !usedIds.has(item.id) && item.imageUrl.includes(fragment)
    );
    if (match) {
      usedIds.add(match.id);
      return match;
    }
  }

  for (const fragment of preferredFragments) {
    const match = gallery.find((item) => item.isPublished && item.imageUrl.includes(fragment));
    if (match) return match;
  }

  if (gallery.length === 0) return null;
  const unused = gallery.find((item) => item.isPublished && !usedIds.has(item.id));
  if (unused) {
    usedIds.add(unused.id);
    return unused;
  }
  return gallery[fallbackIndex % gallery.length];
}

function findSection(sections: CmsSection[], keywords: string[]): CmsSection | undefined {
  return sections.find((sec) => {
    const hay = `${sec.internalName || ''} ${sec.blockType || ''}`.toLowerCase();
    return keywords.some((kw) => hay.includes(kw));
  });
}

/**
 * Resolves the About Us page copy and photography dynamically from published CMS
 * sections and published gallery records, falling back gracefully to approved THEZAR copy.
 */
export function resolveAboutContent(
  cmsSections: CmsSection[],
  gallery: GalleryImage[]
): AboutPageContent {
  const published = gallery.filter((g) => g.isPublished && Boolean(g.imageUrl));
  const cleanPhotoPool = published.filter(isCleanEventPhotograph);
  const wordmarkPool = cleanPhotoPool.length > 0 ? cleanPhotoPool : published;

  const usedWordmarkIds = new Set<string>();
  const usedBodyIds = new Set<string>();

  const heroSection = findSection(cmsSections, ['about_hero', 'hero']);
  const storySection = findSection(cmsSections, ['story', 'intro', 'about_intro']);
  const visionSection = findSection(cmsSections, ['vision']);
  const missionSection = findSection(cmsSections, ['mission']);
  const ctaSection = findSection(cmsSections, ['cta_banner', 'about_cta', 'cta']);

  // Section 01A: Text-free photographic layers strictly for the THEZAR wordmark mask
  const wordmarkPhoto1 = pickPublishedImage(
    wordmarkPool,
    ['community-cake-celebration', 'group-portrait-stage'],
    usedWordmarkIds,
    0
  );
  const wordmarkPhoto2 = pickPublishedImage(
    wordmarkPool,
    ['hero-cake', 'cake-showcase'],
    usedWordmarkIds,
    1
  );
  const wordmarkPhoto3 = pickPublishedImage(
    wordmarkPool,
    ['networking-circle-candid', 'founders-table-discussion'],
    usedWordmarkIds,
    2
  );
  const wordmarkPhoto4 = pickPublishedImage(
    wordmarkPool,
    ['honoring-guest-orange-saree', 'dual-achievers-stage'],
    usedWordmarkIds,
    3
  );
  const wordmarkPhoto5 = pickPublishedImage(
    wordmarkPool,
    ['artisan-decorating', 'smiling-community-trio'],
    usedWordmarkIds,
    4
  );

  const heroJson = (heroSection?.contentJson || {}) as any;
  let heroPhotos = [
    wordmarkPhoto1,
    wordmarkPhoto2,
    wordmarkPhoto3,
    wordmarkPhoto4,
    wordmarkPhoto5,
  ].filter((img): img is GalleryImage => Boolean(img));

  if (Array.isArray(heroJson.wordmarkUrls) && heroJson.wordmarkUrls.length > 0) {
    heroPhotos = heroJson.wordmarkUrls
      .filter((u: unknown) => typeof u === 'string' && u.length > 0)
      .map((imageUrl: string, i: number) => ({
        id: `cms-wm-${i}`,
        title: 'THEZAR Event Memory',
        category: 'Event Highlights',
        imageUrl,
        isPromotional: false,
        isPublished: true,
        displayOrder: i + 1,
      }));
  } else if (heroSection?.desktopImageUrl) {
    const customHeroUrl = heroSection.desktopImageUrl;
    if (!heroPhotos.some((p) => p.imageUrl === customHeroUrl)) {
      heroPhotos.unshift({
        id: 'cms-hero-photo',
        title: heroSection.imageAlt || 'THEZAR Events Celebration',
        category: 'Event Highlights',
        imageUrl: customHeroUrl,
        isPromotional: true,
        isPublished: true,
        displayOrder: 0,
      });
    }
  }

  // Section 01B: Curated 6-8 rich surrounding collage photographs from published gallery or Admin CMS
  const usedCollageIds = new Set<string>();
  let collagePhotos = [
    pickPublishedImage(published, ['women-entrepreneurs-trio', 'cohosts-on-stage'], usedCollageIds, 0),
    pickPublishedImage(published, ['community-cake-celebration', 'honoring-guest-orange-saree'], usedCollageIds, 1),
    pickPublishedImage(published, ['hero-cake', 'celebration-cake-vertical'], usedCollageIds, 2),
    pickPublishedImage(published, ['stage-leadership-address', 'keynote-speaker-stage'], usedCollageIds, 3),
    pickPublishedImage(published, ['sugar-artistry', 'artisan-decorating'], usedCollageIds, 4),
    pickPublishedImage(published, ['smiling-community-trio', 'networking-circle-candid'], usedCollageIds, 5),
    pickPublishedImage(published, ['founders-table-discussion', 'interactive-forum-session'], usedCollageIds, 6),
    pickPublishedImage(published, ['cake-showcase', 'engaged-audience-session'], usedCollageIds, 7),
  ].filter((img): img is GalleryImage => Boolean(img));

  if (Array.isArray(heroJson.floatingUrls) && heroJson.floatingUrls.length > 0) {
    collagePhotos = heroJson.floatingUrls
      .filter((u: unknown) => typeof u === 'string' && u.length > 0)
      .map((imageUrl: string, i: number) => {
        const match = published.find((g) => g.imageUrl === imageUrl);
        return (
          match || {
            id: `cms-float-${i}`,
            title: 'THEZAR Event Highlight',
            category: 'Event Highlights',
            imageUrl,
            isPromotional: false,
            isPublished: true,
            displayOrder: i + 1,
          }
        );
      });
  }

  // Section 02: Overlapping Editorial Story Photographs
  const storyPrimary = pickPublishedImage(
    published,
    ['grand-cake-winner-trophy', 'keynote-speaker-stage'],
    usedBodyIds,
    5
  );
  const storySecondary = pickPublishedImage(
    published,
    ['memento-presentation-02', 'memento-presentation-01'],
    usedBodyIds,
    6
  );
  const storyDetail = pickPublishedImage(
    published,
    ['awards-table-display', 'thezar-wib-shield-closeup'],
    usedBodyIds,
    7
  );

  const storyJson = (storySection?.contentJson || {}) as any;
  const resolveUrlPhoto = (url: string | undefined, fallback: GalleryImage | null, id: string) =>
    url && typeof url === 'string'
      ? published.find((g) => g.imageUrl === url) || {
          id,
          title: 'THEZAR Brand Story',
          category: 'Event Highlights',
          imageUrl: url,
          isPromotional: false,
          isPublished: true,
          displayOrder: 1,
        }
      : fallback;

  const resolvedStoryPrimary = resolveUrlPhoto(storyJson.primaryImage, storyPrimary, 'story-cms-1');
  const resolvedStorySecondary = resolveUrlPhoto(storyJson.secondaryImage, storySecondary, 'story-cms-2');
  const resolvedStoryDetail = resolveUrlPhoto(storyJson.detailImage, storyDetail, 'story-cms-3');
  const visionPhoto = pickPublishedImage(
    published,
    ['honoring-guest-orange-saree', 'memento-presentation-02', 'welcome-briefing-stage'],
    usedBodyIds,
    8
  );
  const missionPhoto = pickPublishedImage(
    published,
    ['achievers-trio-stage', 'dual-achievers-stage', 'memento-presentation-01'],
    usedBodyIds,
    9
  );

  // Section 04: Interactive Brand Manifesto (Celebrate / Connect / Empower / Inspire)
  const celebratePhoto = pickPublishedImage(
    published,
    ['memento-presentation-03', 'dual-achievers-stage'],
    usedBodyIds,
    10
  );
  const connectPhoto = pickPublishedImage(
    published,
    ['founders-table-discussion', 'networking-circle-candid'],
    usedBodyIds,
    11
  );
  const empowerPhoto = pickPublishedImage(
    published,
    ['interactive-forum-session', 'stage-dialogue-setup'],
    usedBodyIds,
    12
  );
  const inspirePhoto = pickPublishedImage(
    published,
    ['cake-showcase', 'thezar-excellence-plaque', 'hero-cake'],
    usedBodyIds,
    13
  );

  // Section 05: People Behind the Experiences (Staggered Portraits)
  const creatorsPhoto = pickPublishedImage(
    published,
    ['artisan-decorating', 'cohosts-on-stage'],
    usedBodyIds,
    14
  );
  const dreamersPhoto = pickPublishedImage(
    published,
    ['women-entrepreneurs-trio', 'memento-portrait-stage'],
    usedBodyIds,
    15
  );
  const leadersPhoto = pickPublishedImage(
    published,
    ['stage-leadership-address', 'keynote-speaker-stage'],
    usedBodyIds,
    16
  );
  const changemakersPhoto = pickPublishedImage(
    published,
    ['audience-candid-portraits', 'smiling-community-trio'],
    usedBodyIds,
    17
  );

  // Section 06: CTA Accent Photo
  const ctaPhoto = pickPublishedImage(
    published,
    ['memento-presentation-05', 'memento-presentation-04'],
    usedBodyIds,
    18
  );

  const heroHeadingParts = heroSection?.heading ? heroSection.heading.split('\n') : null;

  return {
    hero: {
      eyebrow: heroSection?.subheading || 'NOT JUST A NAME. A SHARED PURPOSE.',
      wordmark: 'THEZAR',
      subtitle: 'EVENTS & EXPERIENCES',
      headlineLine1: heroHeadingParts?.[0] || 'Built on passion.',
      headlineLine2: heroHeadingParts?.[1] || 'Designed for people.',
      description:
        heroSection?.description ||
        'Celebrating talent, connecting communities and creating extraordinary experiences that make every moment meaningful.',
      tamilLine: heroSection?.tamilHeading || 'திறமைகளைக் கொண்டாடும் ஓர் அரங்கம்.',
      ctaLabel: heroSection?.buttonText || 'Discover Our Story ↓',
      brandPillars: ['CELEBRATE', 'CONNECT', 'INSPIRE'],
      photos: heroPhotos,
      collagePhotos,
    },
    story: {
      eyebrow: storySection?.subheading || 'THIS IS OUR STORY',
      headingLine1: 'Driven by passion.',
      headingLine2: 'Defined by people.',
      primaryParagraph:
        storySection?.heading ||
        'THEZAR is more than an event platform. It is a space where passion finds purpose, creativity finds recognition and people discover extraordinary possibilities.',
      secondaryParagraph:
        'We believe every individual deserves an opportunity to showcase their talent, express their creativity and be part of something meaningful.',
      supportingParagraph:
        storySection?.description ||
        'Through thoughtfully curated festivals, competitions, workshops and community experiences, THEZAR brings people together, encourages emerging talent and creates memories that last beyond the event itself.',
      highlightStatement:
        "We don't just organize events. We create opportunities, celebrate individuality and inspire meaningful connections.",
      ctaLabel: storySection?.buttonText || 'Discover Our Purpose ↘',
      photos: [resolvedStoryPrimary, resolvedStorySecondary, resolvedStoryDetail].filter(
        (p): p is GalleryImage => Boolean(p)
      ),
    },
    purposeSection: {
      eyebrow: 'THE PURPOSE THAT GUIDES US',
      headingLine1: 'One belief.',
      headingLine2: 'Endless possibilities.',
      description:
        'Everything we create begins with a purpose: to empower talent, inspire creativity and bring people closer together.',
      panels: [
        {
          id: 'vision',
          numberLabel: '01 · THE FUTURE',
          title: 'Our Vision',
          headline: visionSection?.heading || 'A world where every talent has a stage.',
          description:
            visionSection?.description ||
            'To build an inclusive and inspiring platform where creativity is celebrated, individuality is recognized and every passion has the opportunity to flourish.',
          supportingText:
            'We envision a connected community where meaningful experiences empower people, nurture emerging talent and create lasting opportunities.',
          imageUrl:
            visionSection?.desktopImageUrl ||
            visionPhoto?.imageUrl ||
            '/images/events/wib-2026/honoring-guest-orange-saree.jpg',
          imageAlt: visionPhoto?.title || 'Warm guest honoring ceremony at THEZAR Events',
        },
        {
          id: 'mission',
          numberLabel: '02 · THE PURPOSE',
          title: 'Our Mission',
          headline: missionSection?.heading || 'Turning passion into possibilities.',
          description:
            missionSection?.description ||
            'To create thoughtfully curated events and meaningful experiences that encourage participation, celebrate talent and bring communities closer together.',
          supportingText:
            'Our mission is to make opportunities more accessible, inspire individuals to express themselves and create memorable experiences through creativity, culture and connection.',
          imageUrl:
            missionSection?.desktopImageUrl ||
            missionPhoto?.imageUrl ||
            '/images/events/wib-2026/achievers-trio-stage.jpg',
          imageAlt: missionPhoto?.title || 'Achievers celebrating together on the THEZAR stage',
        },
      ],
    },
    manifestoSection: {
      eyebrow: 'THE THEZAR MANIFESTO',
      headingLine1: 'Four beliefs.',
      headingLine2: 'One shared purpose.',
      items: [
        {
          id: 'celebrate',
          word: 'Celebrate.',
          label: 'OUR BELIEF',
          description:
            'Every talent deserves recognition. Every achievement deserves a moment of celebration. We honour creativity, individuality and the extraordinary potential within every person.',
          imageUrl: celebratePhoto?.imageUrl || '/images/events/wib-2026/memento-presentation-03.jpg',
          imageAlt: celebratePhoto?.title || 'Honoring talent with recognition awards on stage',
          captionTitle: celebratePhoto?.title || 'Honoring Craft & Achievement',
        },
        {
          id: 'connect',
          word: 'Connect.',
          label: 'OUR COMMUNITY',
          description:
            'Meaningful experiences bring people closer. We create spaces where communities, cultures and shared passions come together to form lasting connections.',
          imageUrl: connectPhoto?.imageUrl || '/images/events/wib-2026/founders-table-discussion.jpg',
          imageAlt: connectPhoto?.title || 'Entrepreneurs and creators connecting across tables',
          captionTitle: connectPhoto?.title || 'Shared Conversations & Bonds',
        },
        {
          id: 'empower',
          word: 'Empower.',
          label: 'OUR PURPOSE',
          description:
            'Talent deserves opportunity. We empower individuals to express themselves, showcase their abilities and pursue their passions with confidence.',
          imageUrl: empowerPhoto?.imageUrl || '/images/events/wib-2026/interactive-forum-session.jpg',
          imageAlt: empowerPhoto?.title || 'Interactive mentorship and community forum session',
          captionTitle: empowerPhoto?.title || 'Creating Stages for Talent',
        },
        {
          id: 'inspire',
          word: 'Inspire.',
          label: 'OUR VISION',
          description:
            'Extraordinary experiences inspire extraordinary possibilities. We aim to encourage new ideas, celebrate ambition and create moments that inspire people to dream bigger.',
          imageUrl: inspirePhoto?.imageUrl || '/images/cake-thiruvila/cake-showcase.jpg',
          imageAlt: inspirePhoto?.title || 'Artisan creations inspiring community makers',
          captionTitle: inspirePhoto?.title || 'Moments That Spark Possibility',
        },
      ],
    },
    peopleSection: {
      eyebrow: 'PEOPLE MAKE THE DIFFERENCE',
      headingLine1: 'Behind every extraordinary moment',
      headingLine2: 'is an extraordinary person.',
      description: 'The creators, dreamers, leaders and communities who inspire everything we do.',
      closingLine: 'Different stories. One shared passion.',
      portraits: [
        {
          id: 'creators',
          title: 'The Creators.',
          description:
            'Individuals who transform imagination into something extraordinary through passion, creativity and dedication.',
          imageUrl: creatorsPhoto?.imageUrl || '/images/events/wib-2026/cohosts-on-stage.jpg',
          imageAlt: creatorsPhoto?.title || 'THEZAR creators and event hosts on stage',
          columnOffsetClass: 'lg:mt-0',
          aspectClass: 'aspect-[3/4]',
          parallaxStrength: -16,
        },
        {
          id: 'dreamers',
          title: 'The Dreamers.',
          description:
            'People who dare to explore possibilities, challenge themselves and pursue their ambitions.',
          imageUrl: dreamersPhoto?.imageUrl || '/images/events/wib-2026/women-entrepreneurs-trio.jpg',
          imageAlt: dreamersPhoto?.title || 'Participants celebrating milestones together',
          columnOffsetClass: 'lg:mt-10',
          aspectClass: 'aspect-[4/5]',
          parallaxStrength: 22,
        },
        {
          id: 'leaders',
          title: 'The Leaders.',
          description:
            'Inspiring individuals who bring people together, encourage growth and create meaningful opportunities.',
          imageUrl: leadersPhoto?.imageUrl || '/images/events/wib-2026/stage-leadership-address.jpg',
          imageAlt: leadersPhoto?.title || 'Speaker addressing the community on stage',
          columnOffsetClass: 'lg:mt-3',
          aspectClass: 'aspect-[3/4]',
          parallaxStrength: -18,
        },
        {
          id: 'changemakers',
          title: 'The Changemakers.',
          description:
            'Those who believe in the power of community and make a difference through participation, creativity and connection.',
          imageUrl: changemakersPhoto?.imageUrl || '/images/events/wib-2026/audience-candid-portraits.jpg',
          imageAlt: changemakersPhoto?.title || 'Community attendees participating in THEZAR meetup',
          columnOffsetClass: 'lg:mt-14',
          aspectClass: 'aspect-[4/5]',
          parallaxStrength: 20,
        },
      ],
    },
    cta: {
      eyebrow: ctaSection?.subheading || "LET'S CREATE SOMETHING EXTRAORDINARY",
      headingLine1: 'Our story continues',
      headingLine2: 'with you.',
      description:
        ctaSection?.description ||
        "Whether you're here to celebrate your talent, discover new experiences or connect with inspiring communities, your next extraordinary moment begins with THEZAR.",
      primaryLabel: ctaSection?.buttonText || 'Explore Events →',
      primaryHref: ctaSection?.buttonHref || '/events',
      secondaryLabel: ctaSection?.secondaryButtonText || 'Connect With Us ↗',
      secondaryHref: ctaSection?.secondaryButtonHref || '/contact',
      closingStatement: 'Different people. Shared passions. Extraordinary experiences.',
      closingSignature: 'One THEZAR.',
      accentImageUrl: ctaPhoto?.imageUrl || '/images/events/wib-2026/memento-presentation-05.jpg',
    },
  };
}
