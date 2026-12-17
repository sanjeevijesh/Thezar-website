import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { GalleryClientExperience } from '@/components/gallery/GalleryClientExperience';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await db.getCmsPageWithSections('gallery', false);
  return {
    title: page?.seoTitle || 'Gallery — Moments & Memories | THEZAR Events',
    description:
      page?.seoDescription ||
      'Explore the THEZAR Memory Collection through our diagonal infinite photo wall and curated event photo archive.',
  };
}

export default async function GalleryPage() {
  const [gallery, events, districts, platformCategories, navItems, settings, announcements, cmsData] =
    await Promise.all([
      db.listGallery(true),
      db.listEvents({ includeUnpublished: false }),
      db.listDistricts(),
      db.listPlatformCategories(),
      db.listNavigationItems(false),
      db.getSiteSettings(),
      db.listAnnouncements(true),
      db.getCmsPageWithSections('gallery', false),
    ]);

  const pinnedAnnouncement = announcements.find((a) => a.isPinned)?.title ?? null;
  const heroSec = cmsData.sections.find((s) => s.internalName === 'gallery_hero');
  const heroJson = (heroSec?.contentJson || {}) as any;

  return (
    <>
      <Navbar announcementText={pinnedAnnouncement} />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <GalleryClientExperience
          gallery={gallery}
          events={events}
          districts={districts}
          platformCategories={platformCategories}
          heroCms={
            heroSec
              ? {
                  eyebrow: heroSec.subheading,
                  heading: heroSec.heading,
                  description: heroSec.description,
                  ctaLabel: heroSec.buttonText,
                  animationEnabled: heroJson.animationEnabled !== false,
                }
              : undefined
          }
        />
      </main>
      <Footer navItems={navItems} settings={settings} />
    </>
  );
}
