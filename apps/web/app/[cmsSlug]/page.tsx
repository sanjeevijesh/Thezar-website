import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CmsBlockRenderer } from '@/components/CmsBlockRenderer';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cmsSlug: string }>;
}): Promise<Metadata> {
  const { cmsSlug } = await params;
  if (cmsSlug.includes('.')) return { title: 'Page Not Found | THEZAR Events' };
  const { page } = await db.getCmsPageWithSections(cmsSlug, false);
  if (!page) return { title: 'Page Not Found | THEZAR Events' };
  return {
    title: page.seoTitle || `${page.title} | THEZAR Events`,
    description: page.seoDescription || undefined,
  };
}

export default async function CustomCmsPage({
  params,
}: {
  params: Promise<{ cmsSlug: string }>;
}) {
  const { cmsSlug } = await params;
  if (cmsSlug.includes('.')) {
    notFound();
  }
  const { page, sections } = await db.getCmsPageWithSections(cmsSlug, false);
  if (!page) {
    notFound();
  }

  const [events, districts, platformCategories, gallery, testimonials] = await Promise.all([
    db.listEvents({ includeUnpublished: false }),
    db.listDistricts(false),
    db.listPlatformCategories(false),
    db.listGallery(true),
    db.listTestimonials(true),
  ]);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <CmsBlockRenderer
          sections={sections}
          events={events}
          districts={districts}
          platformCategories={platformCategories}
          gallery={gallery}
          testimonials={testimonials}
        />
      </main>
      <Footer />
    </>
  );
}
