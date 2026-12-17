import React from 'react';
import { notFound } from 'next/navigation';
import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { THEZAR_BRAND } from '@/lib/brand';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function EventVenuePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();
  const district = event.districtId ? await db.getDistrictById(event.districtId) : null;

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'Venue & Contact' },
            ]}
          />
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] tracking-tight">
            {event.name} — Venue &amp; Contact
          </h1>
          <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-[8px] bg-[#FCF1D9] text-[#805A12] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-[#171717]">
                  {event.venueName || 'Venue To Be Announced'}
                </h2>
                {event.venueAddress && <p className="text-sm text-[#64748B] mt-1">{event.venueAddress}</p>}
                {district && (
                  <p className="text-xs text-[#805A12] font-medium mt-1">
                    District: {district.name} ({district.state})
                  </p>
                )}
              </div>
            </div>

            {event.googleMapsUrl && (
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold transition-colors"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-4 h-4 text-[#E9B44C]" />
              </a>
            )}

            <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5 text-sm text-[#292929]">
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#805A12]" />
                <span>{event.organizerPhone || THEZAR_BRAND.contact.phoneDisplay}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#805A12]" />
                <span>{event.organizerEmail || THEZAR_BRAND.contact.email}</span>
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
