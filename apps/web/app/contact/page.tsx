import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ContactClientView } from '@/components/ContactClientView';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await db.getCmsPageWithSections('contact', false);
  return {
    title: page?.seoTitle || 'Contact Us | THEZAR Events',
    description: page?.seoDescription || 'Connect with THEZAR Events Secretariat Office.',
  };
}

export default async function ContactPage() {
  const [settings, cmsData, navItems, announcements] = await Promise.all([
    db.getSiteSettings(),
    db.getCmsPageWithSections('contact', false),
    db.listNavigationItems(false),
    db.listAnnouncements(true),
  ]);

  const contactHero = cmsData.sections.find((s) => s.internalName === 'contact_hero');
  const pinnedAnnouncement = announcements.find((a) => a.isPinned) || announcements[0] || null;

  return (
    <>
      <Navbar announcementText={pinnedAnnouncement?.title ?? null} />
      <ContactClientView
        settings={settings}
        eyebrow={contactHero?.subheading || 'CONTACT THEZAR'}
        heading={contactHero?.heading || "We're Here to Help You"}
        description={
          contactHero?.description ||
          'Have questions about THEZAR Events, registration, payments, or participation? Connect with our Secretariat team for assistance.'
        }
      />
      <Footer navItems={navItems} settings={settings} />
    </>
  );
}
