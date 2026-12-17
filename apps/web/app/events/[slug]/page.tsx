import React from 'react';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { EventMicrositeView } from '@/components/EventMicrositeView';
import { getAuthenticatedContext, isAdminRole } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) {
    return { title: 'Event Not Found | THEZAR Events' };
  }
  return {
    title: event.seoTitle || `${event.name} | THEZAR Events`,
    description: event.seoDescription || event.shortDescription || event.description,
    openGraph: {
      title: event.seoTitle || event.name,
      description: event.seoDescription || event.shortDescription || event.description,
      images: [event.ogImageUrl || event.coverImageUrl || '/hero-stage.jpg'],
    },
  };
}

export default async function DynamicEventMicrositePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;

  let allowUnpublished = false;
  if (preview === '1') {
    const ctx = await getAuthenticatedContext().catch(() => null);
    if (ctx && isAdminRole(ctx.user.role)) {
      allowUnpublished = true;
    }
  }

  const { event, redirectToSlug } = await db.getEventBySlugOrRedirect(slug, allowUnpublished);
  if (redirectToSlug && redirectToSlug !== slug) {
    redirect(`/events/${redirectToSlug}`);
  }
  if (!event) {
    notFound();
  }

  const [categories, schedules, sub, ticketTypes, gallery, district] = await Promise.all([
    db.listEventCategories(event.id, allowUnpublished),
    db.listSchedules(event.id),
    db.listEventSubResources(event.id),
    dbCommerce.listTicketTypes(event.id, false),
    db.listGallery(true),
    event.districtId ? db.getDistrictById(event.districtId) : Promise.resolve(null),
  ]);

  return (
    <EventMicrositeView
      event={event}
      district={district}
      categories={categories}
      schedules={schedules}
      rules={sub.rules}
      faqs={sub.faqs}
      speakers={sub.speakers}
      prizes={sub.prizes}
      sponsors={sub.sponsors}
      ticketTypes={ticketTypes}
      gallery={gallery.filter((g) => g.eventId === event.id)}
      isPreview={allowUnpublished && event.lifecycleStatus !== 'PUBLISHED'}
    />
  );
}
