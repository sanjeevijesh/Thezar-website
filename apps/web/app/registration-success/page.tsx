'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Download, Ticket, LayoutDashboard, Home } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import type { EventRegistration, PaymentTransaction, ThezarEvent } from '@/lib/types';

function RegistrationSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const regIdParam = searchParams.get('registrationId');

  const [loading, setLoading] = useState(true);
  const [registration, setRegistration] = useState<EventRegistration | null>(null);
  const [payment, setPayment] = useState<PaymentTransaction | null>(null);
  const [event, setEvent] = useState<ThezarEvent | null>(null);

  useEffect(() => {
    Promise.all([fetch('/api/registrations'), fetch('/api/events')])
      .then(async ([regRes, evtRes]) => {
        if (regRes.status === 401) {
          router.push('/login?next=/registration-success');
          return;
        }
        const regData = await regRes.json();
        const evtData = await evtRes.json();
        const regs: EventRegistration[] = regData?.registrations || [];

        const reg =
          (regIdParam ? regs.find((r) => r.id === regIdParam) : null) ||
          regs.find((r) => r.status === 'CONFIRMED') ||
          regs[0];

        if (!reg || reg.status !== 'CONFIRMED') {
          router.push('/dashboard');
          return;
        }
        setRegistration(reg);
        const captured = (regData?.payments || []).find(
          (p: PaymentTransaction) => p.registrationId === reg.id && p.status === 'CAPTURED'
        );
        setPayment(captured || null);
        const matchedEvt = (evtData?.events || []).find((e: ThezarEvent) => e.id === reg.eventId);
        if (matchedEvt) setEvent(matchedEvt);
      })
      .finally(() => setLoading(false));
  }, [router, regIdParam]);

  const handleDownloadReceipt = () => {
    if (!registration) return;
    const lines = [
      'THEZAR EVENTS: OFFICIAL REGISTRATION & PAYMENT RECEIPT',
      '======================================================',
      `Participant Name : ${registration.fullName}`,
      `Registration ID  : ${registration.registrationCode}`,
      `Event            : ${event?.name || 'THEZAR Event'}`,
      `Category         : ${registration.categoryName || 'General'}`,
      `Amount Paid      : INR ${(registration.feePaise / 100).toFixed(2)}`,
      `Payment Status   : ${registration.paymentStatus}`,
      `Transaction Ref  : ${payment?.gatewayPaymentId || payment?.gatewayOrderId || 'Confirmed'}`,
      `Registration Date: ${new Date(registration.createdAt).toLocaleString('en-IN')}`,
      `Event Date       : ${event?.eventDate || 'To Be Announced'}`,
      `Venue            : ${event?.venueName || 'To Be Announced'}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${registration.registrationCode}-Receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !registration) {
    return (
      <main id="main-content" className="flex-1 max-w-2xl mx-auto px-4 py-16">
        <div className="h-64 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
      </main>
    );
  }

  return (
    <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-12 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] overflow-hidden">
        <div className="bg-[#292929] text-white px-6 py-8 text-center space-y-2 border-b border-white/10">
          <CheckCircle2 className="w-12 h-12 text-[#E9B44C] mx-auto" />
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">You&apos;re In!</h1>
          <p className="text-xs uppercase tracking-[0.2em] text-[#E9B44C] font-semibold">
            Welcome to {event?.name || 'THEZAR Events'}
          </p>
          <p className="text-sm text-[#CBD5E1] max-w-md mx-auto pt-1">
            Your registration is confirmed and your Digital QR Event Pass is ready in your
            participant wallet.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="block text-xs text-[#64748B]">Participant Name</span>
              <span className="font-semibold text-[#171717]">{registration.fullName}</span>
            </div>
            <div>
              <span className="block text-xs text-[#64748B]">Registration ID</span>
              <span className="font-mono font-bold text-[#171717]">
                {registration.registrationCode}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#64748B]">Event Name</span>
              <span className="font-semibold text-[#171717]">{event?.name || 'THEZAR Event'}</span>
            </div>
            <div>
              <span className="block text-xs text-[#64748B]">Category</span>
              <span className="font-semibold text-[#171717]">{registration.categoryName || 'General'}</span>
            </div>
            <div>
              <span className="block text-xs text-[#64748B]">Amount Paid</span>
              <span className="font-semibold text-[#171717]">
                {registration.feePaise === 0
                  ? 'Free'
                  : `₹${(registration.feePaise / 100).toFixed(2)}`}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#64748B]">Venue</span>
              <span className="font-semibold text-[#171717]">{event?.venueName || 'To Be Announced'}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-[#E2E8F0]">
            <Link
              href="/dashboard/tickets"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors"
            >
              <Ticket className="w-4 h-4 text-[#171717]" />
              <span>View Digital QR Pass</span>
            </Link>
            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-sm font-semibold cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download Receipt</span>
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] text-sm font-semibold text-[#64748B] hover:text-[#171717] transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] text-sm font-semibold text-[#64748B] hover:text-[#171717] transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function RegistrationSuccessPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center">Loading confirmation...</div>}>
        <RegistrationSuccessContent />
      </Suspense>
      <Footer />
    </>
  );
}
