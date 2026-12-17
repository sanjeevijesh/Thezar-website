'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, XCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const state = (searchParams.get('state') || 'pending').toLowerCase();

  const states: Record<
    string,
    { title: string; copy: string; icon: React.ComponentType<any>; color: string }
  > = {
    processing: {
      title: 'Processing Payment',
      copy: 'Your payment is being processed. We are checking your transaction status.',
      icon: Loader2,
      color: 'text-[#292929]',
    },
    success: {
      title: 'Payment Successful',
      copy: 'Payment received! Your registration payment has been verified and confirmed.',
      icon: CheckCircle2,
      color: 'text-[#15803D]',
    },
    pending: {
      title: 'Payment Pending',
      copy: 'We are awaiting payment confirmation. Please check your dashboard before paying again.',
      icon: Clock,
      color: 'text-[#B45309]',
    },
    failed: {
      title: 'Payment Failed',
      copy: 'Your payment could not be completed. Please check your payment status before trying again.',
      icon: XCircle,
      color: 'text-[#DC2626]',
    },
    cancelled: {
      title: 'Payment Cancelled',
      copy: 'Your payment was cancelled. You can resume your registration from your dashboard.',
      icon: AlertTriangle,
      color: 'text-[#805A12]',
    },
  };

  const current = states[state] || states.pending;
  const Icon = current.icon;

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] shadow-[0_4px_16px_rgba(0,0,0,0.06)] text-center space-y-5">
        <Icon className={`w-12 h-12 mx-auto ${current.color}`} />
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          {current.title}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">{current.copy}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold min-h-[44px] transition-colors"
          >
            Go to Dashboard
          </Link>
          {(state === 'failed' || state === 'cancelled') && (
            <Link
              href="/payment"
              className="inline-flex items-center px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[44px] transition-colors"
            >
              Retry Payment
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717]">
        <Suspense fallback={<div className="p-12 text-center text-sm text-[#64748B]">Checking status...</div>}>
          <PaymentStatusContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
