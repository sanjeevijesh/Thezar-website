import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { THEZAR_BRAND } from '@/lib/brand';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms and Conditions | THEZAR Events',
  description: 'Official participation terms and conditions for THEZAR Events and Cake Thiruvila.',
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              LEGAL &amp; GOVERNANCE
            </p>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#171717]">Terms and Conditions</h1>
            <p className="text-sm text-[#64748B]">Version v1.0-2026 • THEZAR Events</p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-6 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'Terms and Conditions' }]} />

          <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] space-y-6 text-sm sm:text-base text-[#64748B] leading-relaxed">
            <div className="p-3.5 rounded-[8px] bg-[#FFFAF0] border border-[#E9B44C]/50 text-xs text-[#805A12]">
              <strong>Policy Review Notice:</strong> Draft platform terms pending final
              company sign-off prior to live payment launch.
            </div>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">1. Registration Fee</h2>
              <p>
                Applicable event registration or ticket fees (such as ₹100.00 INR for Cake Thiruvila)
                are one-time event entry fees, not an advance payment or instalment.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">2. Registration Conditions</h2>
              <p>
                Registration is confirmed only upon verified payment (for paid events) and subject
                to applicable event eligibility requirements and official guidelines.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">3. Participant Responsibilities</h2>
              <p>
                Participants agree to provide accurate registration information, follow event safety
                and disclosure requirements, and maintain respectful conduct at the event.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">4. Contact</h2>
              <p>
                Questions regarding these terms may be sent to{' '}
                <a href={THEZAR_BRAND.contact.emailHref} className="text-[#171717] font-medium underline">
                  {THEZAR_BRAND.contact.email}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
