import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, ClipboardList, ShieldCheck } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, events] = await Promise.all([
    db.listEventCategories(undefined, false),
    db.listEvents({ includeUnpublished: false }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }
  const parentEvent = events.find((e) => e.id === category.eventId);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
                  {parentEvent?.name || 'THEZAR EVENT'} CATEGORY
                </span>
                {category.isDraft && (
                  <span className="text-[11px] px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] border border-[#E9B44C]/50 text-[#805A12]">
                    Draft Content
                  </span>
                )}
              </div>
              <h1
                className="font-heading font-bold text-[#171717] leading-tight"
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
              >
                {category.name}
              </h1>
              {category.tamilName && (
                <p className="font-tamil text-lg text-[#64748B] font-medium">
                  {category.tamilName}
                </p>
              )}
              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl">
                {category.description}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-[12px] overflow-hidden border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
                <img
                  src={category.imageUrl || '/hero-stage.jpg'}
                  alt={category.name}
                  className="w-full h-64 sm:h-72 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-8 bg-[#FAFAFA]/60">
          <Breadcrumbs
            items={[
              { label: 'Categories', href: '/categories' },
              { label: category.name },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-3">
              <h2 className="font-heading text-xl font-bold text-[#171717] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#805A12]" />
                <span>Eligibility</span>
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                {category.eligibility || 'Subject to officially approved event eligibility guidelines.'}
              </p>
            </div>

            <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-3">
              <h2 className="font-heading text-xl font-bold text-[#171717] flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#805A12]" />
                <span>Participation Instructions</span>
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                {category.participationInstructions || 'Follow official event briefing guidelines.'}
              </p>
            </div>

            {category.preparationRequirements && (
              <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-3">
                <h2 className="font-heading text-xl font-bold text-[#171717]">
                  Preparation Requirements
                </h2>
                <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                  {category.preparationRequirements}
                </p>
              </div>
            )}

            {category.judgingCriteria.length > 0 && (
              <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-3">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Judging Criteria</h2>
                <ul className="space-y-2 text-sm text-[#171717]">
                  {category.judgingCriteria.map((jc, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                      <span>{jc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {category.registrationOpen && parentEvent && (
            <div className="text-center pt-4">
              <Link
                href={`/events/${parentEvent.slug}/register?category=${category.slug}`}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors shadow-sm"
              >
                <span>Register for {category.name}</span>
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
