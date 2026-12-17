import React from 'react';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function EventRulesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();

  const sub = await db.listEventSubResources(event.id);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'Rules & Guidelines' },
            ]}
          />
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] tracking-tight">
            {event.name} — Rules &amp; Guidelines
          </h1>
          <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            {event.eligibilitySummary && (
              <div>
                <h2 className="font-heading text-xl font-bold text-[#171717]">Eligibility</h2>
                <p className="text-sm sm:text-base text-[#64748B] mt-1 leading-relaxed">{event.eligibilitySummary}</p>
              </div>
            )}
            {event.rulesSummary && (
              <div>
                <h2 className="font-heading text-xl font-bold text-[#171717]">General Guidelines</h2>
                <p className="text-sm sm:text-base text-[#64748B] mt-1 leading-relaxed">{event.rulesSummary}</p>
              </div>
            )}
            {sub.rules.map((r) => (
              <div key={r.id} className="pt-4 border-t border-[#F1F5F9]">
                <h3 className="font-heading text-lg font-bold text-[#171717]">{r.title}</h3>
                <p className="text-sm text-[#64748B] mt-1 leading-relaxed">{r.content}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
