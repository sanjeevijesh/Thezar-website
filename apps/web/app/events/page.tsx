'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Ticket, ArrowRight, Search, Heart } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { District, PlatformCategory, ThezarEvent } from '@/lib/types';

export default function EventsPage() {
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [platformCats, setPlatformCats] = useState<PlatformCategory[]>([]);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category');
    const distParam = params.get('district');
    if (catParam) setCategoryFilter(catParam);
    if (distParam) setDistrictFilter(distParam);

    Promise.all([
      fetch('/api/events').then((r) => r.json()),
      fetch('/api/favourites').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([d, favData]) => {
        if (d?.events) setEvents(d.events);
        if (d?.districts) setDistricts(d.districts);
        if (d?.platformCategories) setPlatformCats(d.platformCategories);
        if (favData?.favouriteIds) setFavourites(favData.favouriteIds);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleFav = async (eventId: string) => {
    const res = await fetch('/api/favourites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId }),
    });
    if (res.status === 401) {
      window.location.href = '/login?next=/events';
      return;
    }
    const d = await res.json();
    if (d?.success) {
      setFavourites((prev) =>
        d.isSaved ? [...prev, eventId] : prev.filter((id) => id !== eventId)
      );
    }
  };

  const filtered = events.filter((evt) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      evt.name.toLowerCase().includes(q) ||
      (evt.venueName || '').toLowerCase().includes(q) ||
      (evt.description || '').toLowerCase().includes(q);
    const matchStatus =
      statusFilter === 'ALL' ||
      evt.lifecycleStatus === statusFilter ||
      evt.status === statusFilter;
    const matchDistrict =
      districtFilter === 'ALL' ||
      evt.districtId === districtFilter ||
      districts.find((d) => d.slug === districtFilter)?.id === evt.districtId;
    const matchCat =
      categoryFilter === 'ALL' ||
      evt.platformCategoryId === categoryFilter ||
      platformCats.find((c) => c.slug === categoryFilter)?.id === evt.platformCategoryId;

    return matchSearch && matchStatus && matchDistrict && matchCat;
  });

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              THEZAR EVENTS DIRECTORY
            </p>
            <h1
              className="font-heading font-bold text-[#171717] leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
            >
              Experiences That Bring People Together
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto">
              Discover festivals, workshops, women&apos;s meetups, cultural gatherings, and business
              forums organized by THEZAR across districts.
            </p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-8 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'Events' }]} />

          {/* Search & Dynamic Filters */}
          <div className="bg-white rounded-[12px] p-4 sm:p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events or venues..."
                aria-label="Search events"
                className="w-full pl-10 pr-3 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
              />
            </div>

            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              aria-label="Filter by district"
              className="px-3 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
            >
              <option value="ALL">All Districts</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
            >
              <option value="ALL">All Event Types</option>
              {platformCats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published / Active</option>
              <option value="COMPLETED">Completed / Archive</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-72 rounded-[12px] bg-[#F1F5F9] animate-pulse" />
              <div className="h-72 rounded-[12px] bg-[#F1F5F9] animate-pulse" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-[12px] p-10 text-center border border-[#E2E8F0] space-y-4">
              <p className="font-heading text-xl font-bold text-[#171717]">
                No events match your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDistrictFilter('ALL');
                  setCategoryFilter('ALL');
                  setStatusFilter('ALL');
                }}
                className="px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filtered.map((evt) => {
                const feeRupees = Math.round(evt.registrationFeePaise / 100);
                const isFav = favourites.includes(evt.id);
                const distName = districts.find((d) => d.id === evt.districtId)?.name;

                return (
                  <article
                    key={evt.id}
                    className={`bg-white rounded-[12px] overflow-hidden border transition-all duration-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] grid grid-cols-1 lg:grid-cols-12 ${
                      evt.isFeatured ? 'border-[#E9B44C]' : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="lg:col-span-5 h-64 lg:h-auto bg-[#F5F5F5] relative overflow-hidden group">
                      <img
                        src={evt.desktopBannerUrl || evt.coverImageUrl || '/hero-stage.jpg'}
                        alt={evt.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <button
                        type="button"
                        onClick={() => toggleFav(evt.id)}
                        aria-label={isFav ? 'Remove from saved events' : 'Save event'}
                        className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 border border-[#E2E8F0] text-[#292929] flex items-center justify-center shadow-sm cursor-pointer hover:bg-white"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-[#E9B44C] text-[#E9B44C]' : ''}`} />
                      </button>
                    </div>

                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {evt.isFeatured && (
                            <span className="px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] border border-[#E9B44C]/60 text-[11px] font-semibold uppercase tracking-wider">
                              Featured Event
                            </span>
                          )}
                          {evt.eventType && (
                            <span className="px-2.5 py-0.5 rounded-[6px] bg-[#F5F5F5] text-[#292929] text-[11px] font-medium">
                              {evt.eventType}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-[6px] bg-[#FAFAFA] border border-[#E2E8F0] text-[#64748B] text-[11px] font-medium">
                            {evt.lifecycleStatus === 'COMPLETED'
                              ? 'Completed'
                              : evt.registrationAvailability === 'OPEN'
                              ? 'Registration Open'
                              : evt.lifecycleStatus}
                          </span>
                        </div>

                        <div>
                          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                            {evt.name}
                          </h2>
                          {evt.tamilName && (
                            <p className="font-tamil text-base font-medium text-[#64748B]">
                              {evt.tamilName}
                            </p>
                          )}
                        </div>

                        <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                          {evt.shortDescription || evt.description}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs sm:text-sm">
                          <div className="flex items-center gap-2 text-[#171717]">
                            <Calendar className="w-4 h-4 text-[#805A12] shrink-0" />
                            <span>{evt.eventDate || 'To Be Announced'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[#171717]">
                            <MapPin className="w-4 h-4 text-[#805A12] shrink-0" />
                            <span>{evt.venueName || distName || 'To Be Announced'}</span>
                          </div>
                          <div className="flex items-center gap-2 font-semibold text-[#171717]">
                            <Ticket className="w-4 h-4 text-[#805A12] shrink-0" />
                            <span>
                              {evt.isFree || feeRupees === 0
                                ? evt.lifecycleStatus === 'COMPLETED'
                                  ? 'Archive'
                                  : 'Free Entry'
                                : `Entry: ₹${feeRupees}`}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#F1F5F9]">
                        <Link
                          href={`/events/${evt.slug}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] hover:border-[#CBD5E1] text-[#292929] text-sm font-semibold transition-colors min-h-[44px]"
                        >
                          <span>View Details</span>
                        </Link>
                        {evt.registrationEnabled &&
                          evt.registrationAvailability === 'OPEN' &&
                          evt.lifecycleStatus === 'PUBLISHED' && (
                            <Link
                              href={`/events/${evt.slug}/register`}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors min-h-[44px] shadow-sm"
                            >
                              <span>
                                {evt.isFree || feeRupees === 0
                                  ? 'Register Free'
                                  : `Register • ₹${feeRupees}`}
                              </span>
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
