import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { db } from '@/lib/server/db';
import { AboutExperience } from '@/components/about/AboutExperience';
import { resolveAboutContent } from '@/components/about/resolveAboutContent';

export const dynamic = 'force-dynamic';

const DEFAULT_ABOUT_TITLE = 'About THEZAR | Celebrating Talent, Creativity & Community';
const DEFAULT_ABOUT_DESCRIPTION =
  'Discover the story, vision, mission and values behind THEZAR Events. Celebrating talent, connecting communities and creating extraordinary experiences.';

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await db.getCmsPageWithSections('about', false);
  const customSeoTitle =
    page?.seoTitle && page.seoTitle !== 'About Us | THEZAR Events' ? page.seoTitle : null;
  const customSeoDesc =
    page?.seoDescription &&
    page.seoDescription !==
      'Learn about THEZAR, our mission to celebrate creativity, connect communities, and host unforgettable multi-district events.'
      ? page.seoDescription
      : null;

  const title = customSeoTitle || DEFAULT_ABOUT_TITLE;
  const description = customSeoDesc || DEFAULT_ABOUT_DESCRIPTION;
  const ogImage =
    page?.ogImageUrl && page.ogImageUrl !== '/about-hero.jpg'
      ? page.ogImageUrl
      : '/images/events/wib-2026/wib-meetup-2026-banner.jpg';

  return {
    title,
    description,
    alternates: {
      canonical: '/about',
    },
    openGraph: {
      title,
      description,
      url: '/about',
      type: 'website',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function AboutPage() {
  const [cmsData, galleryItems, announcements, navItems, settings] = await Promise.all([
    db.getCmsPageWithSections('about', false),
    db.listGallery(true),
    db.listAnnouncements(true),
    db.listNavigationItems(false),
    db.getSiteSettings(),
  ]);

  const pinnedAnnouncement =
    announcements.find((a) => a.isPinned) || announcements[0] || null;
  const content = resolveAboutContent(cmsData.sections, galleryItems);

  return (
    <>
      <Navbar announcementText={pinnedAnnouncement?.title ?? null} />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <AboutExperience content={content} />
      </main>
      <Footer navItems={navItems} settings={settings} />
    </>
  );
}
