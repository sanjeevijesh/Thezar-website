import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export default async function EventCategoriesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();

  const categories = await db.listEventCategories(event.id, false);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'Categories' },
            ]}
          />
          <div className="space-y-2">
            <span className="inline-flex items-center px-3 py-1 rounded-[6px] bg-[#FCF1D9] text-[#805A12] border border-[#E9B44C]/50 text-[11px] font-bold uppercase tracking-[0.16em]">
              COMPETITION DIVISIONS
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] tracking-tight">
              {event.name} | Categories
            </h1>
          </div>

          {categories.length === 0 ? (
            <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] text-sm text-[#64748B]">
              This event does not require separate competition categories.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all space-y-3"
                >
                  <h2 className="font-heading text-xl font-bold text-[#171717]">{cat.name}</h2>
                  {cat.tamilName && <p className="font-tamil text-sm text-[#805A12]">{cat.tamilName}</p>}
                  <p className="text-sm text-[#64748B] leading-relaxed">{cat.description}</p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href={`/events/${event.slug}/categories/${cat.slug}`}
                      className="px-4 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold transition-colors"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/events/${event.slug}/register?category=${cat.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
                    >
                      Register <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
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
