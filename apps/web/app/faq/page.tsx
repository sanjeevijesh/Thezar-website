'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FAQAccordion } from '@/components/FAQAccordion';
import { OFFICIAL_FAQS } from '@/lib/faq-data';

export default function FAQPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', 'General', 'Registration & Fee', 'Event Details', 'Eligibility', 'Event Pass', 'Payments'];

  const filtered = OFFICIAL_FAQS.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h1
              className="font-heading font-bold text-[#171717] leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
            >
              Everything You Need to Know
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto">
              Find helpful answers about THEZAR Events, registration, payments, and participation.
            </p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-8 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'FAQ' }]} />

          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions about registration, fees, passes..."
                aria-label="Search frequently asked questions"
                className="w-full pl-11 pr-4 py-3 rounded-[8px] bg-white border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#292929]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-[8px] text-xs font-semibold border transition-colors min-h-[38px] cursor-pointer ${
                    category === cat
                      ? 'bg-[#292929] text-white border-[#292929]'
                      : 'bg-white text-[#292929] border-[#E2E8F0] hover:bg-[#FAFAFA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-[12px] p-8 text-center border border-[#E2E8F0]">
              <p className="font-heading text-lg font-bold text-[#171717]">
                No matching questions found.
              </p>
            </div>
          ) : (
            <FAQAccordion items={filtered} />
          )}

          <div className="bg-[#292929] text-white rounded-[12px] p-7 flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#E2E8F0]">
            <div>
              <h2 className="font-heading text-xl font-bold text-white">Still have questions?</h2>
              <p className="text-sm text-[#CBD5E1]">
                Reach out to the THEZAR helpdesk for assistance with your registration or payment.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors min-h-[44px] shrink-0"
            >
              <span>Contact Support</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
