import React from 'react';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function EventGalleryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();

  const allGallery = await db.listGallery(true);
  const items = allGallery.filter((g) => g.eventId === event.id);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'Gallery' },
            ]}
          />
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] tracking-tight">
            {event.name} — Gallery
          </h1>
          {items.length === 0 ? (
            <div className="bg-white p-8 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] text-sm text-[#64748B]">
              Gallery images for this event will be published soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((g) => (
                <div
                  key={g.id}
                  className="bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all group"
                >
                  <div className="overflow-hidden">
                    <img
                      src={g.imageUrl}
                      alt={g.title}
                      className="w-full h-56 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <h2 className="font-heading text-base font-bold text-[#171717]">{g.title}</h2>
                    {g.caption && <p className="text-xs text-[#64748B]">{g.caption}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
