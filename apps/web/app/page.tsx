import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CmsBlockRenderer } from '@/components/CmsBlockRenderer';
import { db } from '@/lib/server/db';
import { dbCms } from '@/lib/server/db-cms';
import { isProductionWithoutDb } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  if (isProductionWithoutDb()) {
    return (
      <>
        <Navbar />
        <main id="main-content" className="flex-1 bg-white text-[#171717] flex items-center justify-center p-8">
          <div className="max-w-xl bg-white rounded-[16px] p-8 border border-[#E2E8F0] shadow-[0_4px_16px_rgba(0,0,0,0.06)] text-center space-y-4">
            <h1 className="font-heading text-2xl font-bold text-[#171717]">
              THEZAR Events — Database Configuration Required
            </h1>
            <p className="text-sm text-[#64748B]">
              Persistent Supabase PostgreSQL credentials (<code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code>SUPABASE_SERVICE_ROLE_KEY</code>) are required in production.
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const [
    homeCms,
    events,
    districts,
    platformCategories,
    gallery,
    testimonials,
    navItems,
    adCampaigns,
    announcements,
    siteSettings,
    heroBanners,
    heroSettings,
  ] = await Promise.all([
    db.getCmsPageWithSections('home', false),
    db.listEvents({ includeUnpublished: false }),
    db.listDistricts(false),
    db.listPlatformCategories(false),
    db.listGallery(true),
    db.listTestimonials(true),
    db.listNavigationItems(false),
    db.listAdCampaigns(true),
    db.listAnnouncements(true),
    db.getSiteSettings(),
    dbCms.listHeroBanners(true),
    dbCms.getHeroSettings(),
  ]);

  if (siteSettings.maintenanceMode) {
    return (
      <main className="min-h-screen bg-[#292929] text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-lg space-y-4">
          <img src="/logo.png" alt="THEZAR Logo" className="w-16 h-16 rounded-full mx-auto border border-[#E9B44C]" />
          <h1 className="font-heading text-3xl font-bold text-white">Scheduled Platform Maintenance</h1>
          <p className="text-sm text-[#CBD5E1]">
            THEZAR Events is currently undergoing scheduled updates. Please check back shortly or contact{' '}
            {siteSettings.phone}.
          </p>
        </div>
      </main>
    );
  }

  const inlineBanners = adCampaigns.filter(
    (c) =>
      (c.adType === 'HOMEPAGE_BANNER' || c.adType === 'INLINE_BANNER') &&
      (c.targetPages.includes('/') || c.targetPages.includes('*'))
  );

  const pinnedAnnouncement = announcements.find((a) => a.isPinned)?.title || null;

  return (
    <>
      <Navbar announcementText={pinnedAnnouncement} />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <CmsBlockRenderer
          sections={homeCms.sections}
          events={events}
          districts={districts}
          platformCategories={platformCategories}
          gallery={gallery}
          heroBanners={heroBanners}
          heroSettings={heroSettings}
          testimonials={testimonials}
          inlineBanners={inlineBanners}
        />
      </main>
      <Footer navItems={navItems} settings={siteSettings} />
    </>
  );
}
