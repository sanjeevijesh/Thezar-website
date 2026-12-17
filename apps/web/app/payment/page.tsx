'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, Lock, AlertCircle, CreditCard, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import type { EventRegistration } from '@/lib/types';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

function PaymentCheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const regIdParam = searchParams.get('registrationId');

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [registration, setRegistration] = useState<EventRegistration | null>(null);
  const [eventName, setEventName] = useState<string>('THEZAR Event');
  const [error, setError] = useState<string | null>(null);
  const [testOrder, setTestOrder] = useState<{
    gatewayOrderId: string;
    receiptNumber: string;
    amountPaise: number;
    isTestMode: boolean;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/registrations').then((r) => {
        if (r.status === 401) {
          router.push('/login?next=/payment');
          return null;
        }
        return r.json();
      }),
      fetch('/api/events').then((r) => r.json()),
    ])
      .then(([data, evtData]) => {
        if (!data) return;
        const regs: EventRegistration[] = data.registrations || [];
        const reg =
          (regIdParam ? regs.find((r) => r.id === regIdParam) : null) ||
          regs.find((r) => r.status === 'PENDING_PAYMENT' || r.paymentStatus !== 'PAID') ||
          regs[0];

        if (!reg) {
          router.push('/events');
          return;
        }
        if (reg.paymentStatus === 'PAID' && reg.status === 'CONFIRMED') {
          router.push(`/registration-success?registrationId=${reg.id}`);
          return;
        }
        setRegistration(reg);
        const matchedEvt = (evtData?.events || []).find((e: any) => e.id === reg.eventId);
        if (matchedEvt?.name) setEventName(matchedEvt.name);
      })
      .catch(() => setError('Unable to load registration details.'))
      .finally(() => setLoading(false));
  }, [router, regIdParam]);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayNow = async () => {
    if (!registration) return;
    setProcessing(true);
    setError(null);

    try {
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId: registration.id }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        setError(orderData.error || 'Could not initiate payment order.');
        setProcessing(false);
        return;
      }

      const { order, prefill, event } = orderData;
      if (event?.name) setEventName(event.name);

      if (order.gatewayConfigured && order.keyId) {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded) {
          setError('Unable to load payment checkout SDK. Please check your connection.');
          setProcessing(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency,
          name: 'THEZAR Events',
          description: `${event?.name || eventName} (${registration.registrationCode})`,
          order_id: order.gatewayOrderId,
          prefill,
          theme: { color: '#292929' },
          handler: async (response: any) => {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              router.push(`/registration-success?registrationId=${registration.id}`);
            } else {
              router.push('/payment/status?state=failed');
            }
          },
          modal: {
            ondismiss: async () => {
              await fetch('/api/payments/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: order.gatewayOrderId,
                  outcome: 'CANCELLED',
                }),
              });
              router.push('/payment/status?state=cancelled');
            },
          },
        });

        rzp.on('payment.failed', async () => {
          await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: order.gatewayOrderId,
              outcome: 'FAILED',
            }),
          });
          router.push('/payment/status?state=failed');
        });

        rzp.open();
      } else {
        setTestOrder({
          gatewayOrderId: order.gatewayOrderId,
          receiptNumber: order.receiptNumber,
          amountPaise: order.amountPaise,
          isTestMode: order.isTestMode,
        });
      }
    } catch {
      setError('Payment initiation failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDevTestOutcome = async (outcome: 'TEST_SUCCESS' | 'FAILED' | 'CANCELLED') => {
    if (!testOrder || !registration) return;
    setProcessing(true);
    const res = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: testOrder.gatewayOrderId,
        outcome,
      }),
    });
    const data = await res.json();
    setProcessing(false);
    if (data.success) {
      router.push(`/registration-success?registrationId=${registration.id}`);
    } else {
      router.push(`/payment/status?state=${outcome.toLowerCase()}`);
    }
  };

  const payablePaise = registration ? (registration.totalPaise ?? registration.feePaise) : 0;
  const payableDisplay = `₹${(payablePaise / 100).toFixed(2)}`;

  return (
    <main id="main-content" className="flex-1 bg-[#FAFAFA] py-12 px-4 text-[#171717]">
      <div className="max-w-xl mx-auto">
        {loading ? (
          <div className="h-64 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : !registration ? null : (
          <div className="bg-white rounded-[12px] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] overflow-hidden">
            <div className="bg-[#292929] text-white px-6 py-6 border-b border-white/10">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#E9B44C] font-semibold">
                SECURE RAZORPAY CHECKOUT
              </p>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-1 tracking-tight">
                Complete Registration Payment
              </h1>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {error && (
                <div role="alert" className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-sm flex gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-[#64748B]">Event</span>
                  <span className="font-semibold text-[#171717] text-right">{eventName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#64748B]">Registration ID</span>
                  <span className="font-mono font-bold text-[#171717]">{registration.registrationCode}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#64748B]">Participant</span>
                  <span className="font-medium text-[#171717]">{registration.fullName}</span>
                </div>
                {registration.categoryName && (
                  <div className="flex justify-between gap-4">
                    <span className="text-[#64748B]">Category</span>
                    <span className="text-[#171717]">{registration.categoryName}</span>
                  </div>
                )}
                {(registration.discountPaise || 0) > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Discount ({registration.discountCode})</span>
                    <span>-₹{((registration.discountPaise || 0) / 100).toFixed(2)}</span>
                  </div>
                )}
                <div className="pt-2.5 border-t border-[#E2E8F0] flex justify-between items-center">
                  <span className="font-semibold text-[#171717]">Total Payable (Server Verified)</span>
                  <span className="font-heading text-2xl font-bold text-[#171717]">{payableDisplay}</span>
                </div>
              </div>

              {testOrder ? (
                <div className="p-5 rounded-[10px] bg-[#FFFAF0] border border-[#E9B44C]/50 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#805A12]">
                    Local Development Test Checkout Mode
                  </p>
                  <p className="text-xs text-[#292929]">
                    Order <strong className="font-mono">{testOrder.gatewayOrderId}</strong> ({payableDisplay}).
                    Simulate a payment outcome below:
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => handleDevTestOutcome('TEST_SUCCESS')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Simulate Success</span>
                    </button>
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => handleDevTestOutcome('FAILED')}
                      className="py-2.5 px-4 rounded-[8px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Simulate Failure
                    </button>
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => handleDevTestOutcome('CANCELLED')}
                      className="py-2.5 px-4 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePayNow}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm sm:text-base font-semibold min-h-[48px] cursor-pointer transition-colors"
                >
                  <CreditCard className="w-4 h-4 text-[#171717]" />
                  <span>{processing ? 'Initializing Checkout...' : `Pay ${payableDisplay} Securely`}</span>
                </button>
              )}

              <div className="flex items-center justify-between text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  Razorpay Signature Verified
                </span>
                <span className="inline-flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-[#805A12]" />
                  256-bit TLS
                </span>
              </div>

              <div className="text-center">
                <Link href="/dashboard" className="text-xs font-medium text-[#292929] hover:text-[#805A12] hover:underline transition-colors">
                  Return to Participant Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function PaymentPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="p-12 text-center">Loading checkout...</div>}>
        <PaymentCheckoutContent />
      </Suspense>
      <Footer />
    </>
  );
}
