import React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight, Layers } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Event Categories | THEZAR Events',
  description:
    'Explore THEZAR platform event categories and active competition categories across food festivals, women’s events, workshops, cultural gatherings, and more.',
};

export default async function CategoriesPage() {
  const [platformCats, eventCats, events] = await Promise.all([
    db.listPlatformCategories(false),
    db.listEventCategories(undefined, false),
    db.listEvents({ includeUnpublished: false }),
  ]);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              THEZAR EVENT CATEGORIES
            </p>
            <h1
              className="font-heading font-bold text-[#171717] leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
            >
              Diverse Experiences. One Platform.
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto">
              Browse THEZAR event types and active event-specific competition categories.
            </p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-12 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'Categories' }]} />

          {/* Platform-Level Event Categories */}
          <section className="space-y-6">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
              Platform Event Categories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {platformCats.map((pc) => {
                const count = events.filter((e) => e.platformCategoryId === pc.id).length;
                return (
                  <Link
                    key={pc.id}
                    href={`/events?category=${pc.slug}`}
                    className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] hover:border-[#E9B44C] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] space-y-2 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-[8px] bg-[#FFFAF0] border border-[#E9B44C]/40 text-[#805A12] inline-flex items-center justify-center">
                        <Layers className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-[#64748B]">
                        {count} Event{count === 1 ? '' : 's'}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-[#171717]">{pc.name}</h3>
                    {pc.tamilName && <p className="font-tamil text-xs text-[#64748B]">{pc.tamilName}</p>}
                    {pc.description && <p className="text-sm text-[#64748B]">{pc.description}</p>}
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Active Event Competition Categories */}
          {eventCats.length > 0 && (
            <section className="space-y-6">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                Active Competition Categories
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {eventCats.map((cat) => {
                  const parentEvent = events.find((e) => e.id === cat.eventId);
                  return (
                    <article
                      key={cat.id}
                      className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col transition-shadow"
                    >
                      <div className="h-56 bg-[#F5F5F5] overflow-hidden">
                        <img
                          src={cat.imageUrl || '/hero-stage.jpg'}
                          alt={cat.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#805A12]">
                              {parentEvent?.name || 'THEZAR Event'}
                            </span>
                            {cat.isDraft && (
                              <span className="text-[11px] px-2 py-0.5 rounded-[6px] bg-[#FAFAFA] border border-[#E2E8F0] text-[#64748B]">
                                Draft
                              </span>
                            )}
                          </div>
                          <h3 className="font-heading text-2xl font-bold text-[#171717]">{cat.name}</h3>
                          {cat.tamilName && (
                            <p className="font-tamil text-sm font-medium text-[#64748B]">{cat.tamilName}</p>
                          )}
                          <p className="text-sm text-[#64748B]">{cat.description}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#F1F5F9]">
                          <Link
                            href={`/categories/${cat.slug}`}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm font-semibold text-[#292929] hover:bg-[#FAFAFA]"
                          >
                            <span>View Details</span>
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                          {cat.registrationOpen && parentEvent && (
                            <Link
                              href={`/events/${parentEvent.slug}/register?category=${cat.slug}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors"
                            >
                              <span>Register</span>
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
