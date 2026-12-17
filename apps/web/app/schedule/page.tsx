import React from 'react';
import Link from 'next/link';
import { Clock, MapPin, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Event Schedule | THEZAR Events',
  description:
    'Explore upcoming event schedules and activity timelines across THEZAR Events.',
};

export default async function SchedulePage() {
  const events = await db.listEvents({ includeUnpublished: false });
  const event = events.find((e) => e.isFeatured) || events[0];
  const schedules = event ? await db.listSchedules(event.id) : [];

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              EVENT SCHEDULE
            </p>
            <h1
              className="font-heading font-bold text-[#171717] leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
            >
              {event ? `${event.name} | Schedule` : 'Event Schedule'}
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto">
              Plan your experience and stay informed about important event activities.
            </p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-8 bg-[#FAFAFA]/60">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: 'Event Schedule' },
            ]}
          />

          <div className="p-4 rounded-[8px] bg-[#FFFAF0] border border-[#E9B44C]/50 text-xs sm:text-sm text-[#64748B]">
            <strong className="text-[#805A12]">Schedule Notice:</strong> The activities below
            outline the event flow. Confirmed dates and exact timings appear here once finalized.
          </div>

          <div className="relative space-y-5 pl-6 border-l-2 border-[#E2E8F0]">
            {schedules.map((item, idx) => (
              <div
                key={item.id}
                className="relative bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
              >
                <span className="absolute -left-[33px] top-6 w-4 h-4 rounded-full bg-[#292929] border-2 border-[#E9B44C]" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#805A12]">
                    Activity 0{idx + 1} • {item.status}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] bg-[#FAFAFA] px-3 py-1 rounded-[6px] border border-[#E2E8F0]">
                    <Clock className="w-3.5 h-3.5 text-[#805A12]" />
                    <span>
                      {item.startTime || 'To Be Announced'}
                      {item.endTime ? ` – ${item.endTime}` : ''}
                    </span>
                  </span>
                </div>
                <h2 className="font-heading text-xl font-bold text-[#171717]">
                  {item.activityName}
                </h2>
                {item.description && (
                  <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                )}
                {item.location && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#171717] mt-3">
                    <MapPin className="w-3.5 h-3.5 text-[#805A12]" />
                    <span>{item.location}</span>
                  </p>
                )}
              </div>
            ))}
          </div>

          {event && (
            <div className="text-center pt-4">
              <Link
                href={`/events/${event.slug}/register`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors"
              >
                <span>Register for {event.name}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
