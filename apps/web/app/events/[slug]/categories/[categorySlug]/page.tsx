import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function EventCategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string; categorySlug: string }>;
}) {
  const { slug, categorySlug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();

  const categories = await db.listEventCategories(event.id, false);
  const category = categories.find((c) => c.slug === categorySlug);
  if (!category) notFound();

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'Categories', href: `/events/${event.slug}/categories` },
              { label: category.name },
            ]}
          />

          <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-5">
            <div>
              <h1 className="font-heading text-3xl font-bold text-[#171717] tracking-tight">{category.name}</h1>
              {category.tamilName && <p className="font-tamil text-base text-[#805A12] mt-1">{category.tamilName}</p>}
            </div>
            <p className="text-base text-[#64748B] leading-relaxed">{category.description}</p>
            {category.eligibility && (
              <div className="pt-2 border-t border-[#F1F5F9]">
                <h2 className="font-heading text-lg font-bold text-[#171717]">Eligibility</h2>
                <p className="text-sm text-[#64748B] mt-1 leading-relaxed">{category.eligibility}</p>
              </div>
            )}
            {category.participationInstructions && (
              <div className="pt-2 border-t border-[#F1F5F9]">
                <h2 className="font-heading text-lg font-bold text-[#171717]">Participation Instructions</h2>
                <p className="text-sm text-[#64748B] mt-1 leading-relaxed">{category.participationInstructions}</p>
              </div>
            )}
            {category.rules && (
              <div className="pt-2 border-t border-[#F1F5F9]">
                <h2 className="font-heading text-lg font-bold text-[#171717]">Category Rules</h2>
                <p className="text-sm text-[#64748B] mt-1 leading-relaxed">{category.rules}</p>
              </div>
            )}
            <Link
              href={`/events/${event.slug}/register?category=${category.slug}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors min-h-[44px]"
            >
              <span>Register for {category.name}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
