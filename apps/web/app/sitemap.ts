import type { MetadataRoute } from 'next';
import { db } from '@/lib/server/db';
import { isProductionWithoutDb } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thezarevents.vercel.app';
  const staticPublic = [
    '',
    '/about',
    '/events',
    '/districts',
    '/categories',
    '/gallery',
    '/faq',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/refund-policy',
  ];

  const entries: MetadataRoute.Sitemap = staticPublic.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/events' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  if (isProductionWithoutDb()) {
    return entries;
  }

  try {
    const [events, districts, cmsPages] = await Promise.all([
      db.listEvents({ includeUnpublished: false }),
      db.listDistricts(false),
      db.listCmsPages(false),
    ]);

    for (const evt of events) {
      entries.push({
        url: `${baseUrl}/events/${evt.slug}`,
        lastModified: new Date(evt.updatedAt || Date.now()),
        changeFrequency: 'daily',
        priority: evt.isFeatured ? 0.95 : 0.85,
      });
    }
    for (const dist of districts) {
      entries.push({
        url: `${baseUrl}/districts/${dist.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
    for (const page of cmsPages) {
      if (page.pageType === 'CUSTOM' && page.status === 'PUBLISHED') {
        entries.push({
          url: `${baseUrl}/${page.slug}`,
          lastModified: new Date(page.updatedAt || Date.now()),
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      }
    }
  } catch {
    // Return static public routes if DB unavailable during build
  }

  return entries;
}
