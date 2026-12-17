import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { THEZAR_BRAND } from '@/lib/brand';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | THEZAR Events',
  description: 'Participant data protection and privacy policy for THEZAR Events and Cake Thiruvila.',
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              LEGAL &amp; PRIVACY
            </p>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#171717]">Privacy Policy</h1>
            <p className="text-sm text-[#64748B]">Version v1.0-2026 • THEZAR Events Platform</p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-6 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

          <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] space-y-6 text-sm sm:text-base text-[#64748B] leading-relaxed">
            <div className="p-3.5 rounded-[8px] bg-[#FFFAF0] border border-[#E9B44C]/50 text-xs text-[#805A12]">
              <strong>Policy Review Notice:</strong> This policy text is structured for THEZAR Events
              and should be reviewed by legal/company leadership prior to live production launch.
            </div>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">
                1. Information We Collect
              </h2>
              <p>
                When you register for Cake Thiruvila or other THEZAR events, we collect only the
                information necessary to manage your participation: your full name, mobile number,
                email address, district, city, category selection, and optional guardian details
                where applicable.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">2. How We Use Your Data</h2>
              <p>
                Your data is used to verify your account, process your registration fee via
                our payment gateway partner, issue your Digital QR Event Pass, communicate event
                announcements, and verify attendance at the venue.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">3. Payment &amp; Account Security</h2>
              <p>
                We never store raw debit card, credit card, or UPI credentials on THEZAR servers.
                Payments are processed through PCI-compliant payment gateway infrastructure. Your
                Digital Event Pass QR code contains an opaque verification token rather than raw
                personal contact details.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">4. Contact Information</h2>
              <p>
                For privacy inquiries or data access requests, contact{' '}
                <a href={THEZAR_BRAND.contact.emailHref} className="text-[#171717] font-medium underline">
                  {THEZAR_BRAND.contact.email}
                </a>{' '}
                or call {THEZAR_BRAND.contact.phoneDisplay}.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
