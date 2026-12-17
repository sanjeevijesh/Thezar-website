import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { THEZAR_BRAND } from '@/lib/brand';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Refund Policy | THEZAR Events',
  description: 'Official refund policy for Cake Thiruvila registration fees by THEZAR Events.',
};

export default function RefundPolicyPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              PAYMENT &amp; REFUNDS
            </p>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#171717]">Refund Policy</h1>
            <p className="text-sm text-[#64748B]">Version v1.0-2026 • THEZAR Events Ticketing &amp; Registrations</p>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-6 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'Refund Policy' }]} />

          <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] space-y-6 text-sm sm:text-base text-[#64748B] leading-relaxed">
            <div className="p-3.5 rounded-[8px] bg-[#FFFAF0] border border-[#E9B44C]/50 text-xs text-[#805A12]">
              <strong>Policy Review Notice:</strong> Specific refund eligibility windows and
              processing timelines below are provisional until formally approved by THEZAR
              management.
            </div>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">1. Registration Fee</h2>
              <p>
                Event registration and ticket fees vary by event and ticket tier (for example, ₹100.00 INR for Cake Thiruvila) and are shown clearly at checkout.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">
                2. Failed or Duplicate Payments
              </h2>
              <p>
                If your bank or UPI account was debited during a failed or duplicate transaction
                where registration was not confirmed, please check your Payment History in your
                dashboard first and contact our helpdesk with your transaction reference. Verified
                duplicate debits are reconciled with the payment gateway.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">
                3. Event Cancellation or Rescheduling
              </h2>
              <p>
                In the event a THEZAR event is cancelled, official refund instructions will
                be communicated to all confirmed participants through email, SMS and the
                participant dashboard.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#171717]">4. Refund Support</h2>
              <p>
                For payment reconciliation or refund queries, contact{' '}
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
