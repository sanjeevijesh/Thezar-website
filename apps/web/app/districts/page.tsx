'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Search, ArrowRight, Calendar } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { District } from '@/lib/types';

interface DistrictWithStats extends District {
  stats?: {
    totalEvents: number;
    upcomingEvents: number;
    completedEvents: number;
    totalRegistrations: number;
    confirmedRegistrations: number;
  };
}

export default function DistrictsPage() {
  const [districts, setDistricts] = useState<DistrictWithStats[]>([]);
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/districts?includeStats=true')
      .then((r) => r.json())
      .then((d) => {
        if (d?.districts) setDistricts(d.districts);
      })
      .finally(() => setLoading(false));
  }, []);

  const zones = ['ALL', ...Array.from(new Set(districts.map((d) => d.zone)))];

  const filtered = districts.filter((d) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      d.name.toLowerCase().includes(q) ||
      (d.tamilName || '').includes(q) ||
      d.code.toLowerCase().includes(q) ||
      (d.headquarters || '').toLowerCase().includes(q);
    const matchZone = zoneFilter === 'ALL' || d.zone === zoneFilter;
    return matchSearch && matchZone;
  });

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              MULTI-DISTRICT CHAPTERS
            </p>
            <h1
              className="font-heading font-bold text-[#171717] leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
            >
              Explore THEZAR Across Districts
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto">
              Discover regional events, local chapters, announcements, and community celebrations
              happening across Tamil Nadu.
            </p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-8 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'Districts' }]} />

          <div className="bg-white rounded-[12px] p-4 sm:p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search district name, Tamil name, or code..."
                aria-label="Search districts"
                className="w-full pl-10 pr-3 py-2.5 rounded-[8px] border border-[#E2E8F0] text-sm bg-white focus:border-[#292929] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {zones.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`px-3.5 py-2 rounded-[8px] text-xs font-semibold border cursor-pointer transition-colors ${
                    zoneFilter === z
                      ? 'bg-[#292929] text-white border-[#292929]'
                      : 'bg-white text-[#292929] border-[#E2E8F0] hover:bg-[#FAFAFA]'
                  }`}
                >
                  {z === 'ALL' ? 'All Zones' : `${z} Zone`}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-44 rounded-[12px] bg-[#F1F5F9] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((d) => (
                <Link
                  key={d.id}
                  href={`/districts/${d.slug}`}
                  className="group bg-white rounded-[12px] p-6 border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-[6px] bg-[#F5F5F5] text-[#171717]">
                        {d.code} • {d.zone}
                      </span>
                      <MapPin className="w-4 h-4 text-[#805A12]" />
                    </div>
                    <h2 className="font-heading text-xl font-bold text-[#171717] transition-colors">
                      {d.name}
                    </h2>
                    {d.tamilName && (
                      <p className="font-tamil text-sm font-medium text-[#64748B]">{d.tamilName}</p>
                    )}
                    {d.description && (
                      <p className="text-xs sm:text-sm text-[#64748B] line-clamp-2">{d.description}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-semibold text-[#171717]">
                    <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                      <Calendar className="w-3.5 h-3.5 text-[#805A12]" />
                      {d.stats ? `${d.stats.totalEvents} Event${d.stats.totalEvents === 1 ? '' : 's'}` : 'Explore Chapter'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#805A12]">
                      View District <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
