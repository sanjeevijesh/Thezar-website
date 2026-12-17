import React from 'react';
import { notFound } from 'next/navigation';
import { Clock } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function EventSchedulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();

  const schedules = await db.listSchedules(event.id);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'Schedule' },
            ]}
          />
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] tracking-tight">
            {event.name} | Schedule
          </h1>
          <div className="space-y-3">
            {schedules.length === 0 ? (
              <div className="bg-white p-8 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] text-sm text-[#64748B]">
                Schedule timings will be announced shortly.
              </div>
            ) : (
              schedules.map((s) => (
                <div
                  key={s.id}
                  className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h2 className="font-heading text-lg font-bold text-[#171717]">{s.activityName}</h2>
                    {s.description && <p className="text-sm text-[#64748B] mt-0.5">{s.description}</p>}
                    {s.location && <p className="text-xs text-[#805A12] font-medium mt-1">Location: {s.location}</p>}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] border border-[#E9B44C]/40 text-xs font-semibold shrink-0">
                    <Clock className="w-4 h-4 text-[#805A12]" />
                    <span>{s.startTime || 'To Be Announced'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
