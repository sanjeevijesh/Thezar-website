import React from 'react';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FAQAccordion } from '@/components/FAQAccordion';
import { OFFICIAL_FAQS } from '@/lib/faq-data';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function EventFaqPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();

  const sub = await db.listEventSubResources(event.id);
  const items =
    sub.faqs.length > 0
      ? sub.faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, category: f.category }))
      : OFFICIAL_FAQS;

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'FAQ' },
            ]}
          />
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] tracking-tight">
            {event.name} — FAQs
          </h1>
          <FAQAccordion items={items} />
        </div>
      </main>
      <Footer />
    </>
  );
}
