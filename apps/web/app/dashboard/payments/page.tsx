'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ParticipantShell } from '@/components/ParticipantShell';
import type { PaymentTransaction, RefundRecord } from '@/lib/types';

export default function PaymentHistoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [requestingFor, setRequestingFor] = useState<PaymentTransaction | null>(null);
  const [reason, setReason] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [regRes, refRes] = await Promise.all([
        fetch('/api/registrations'),
        fetch('/api/refunds'),
      ]);
      if (regRes.status === 401) {
        router.push('/login?next=/dashboard/payments');
        return;
      }
      const regData = await regRes.json();
      if (regData?.payments) setPayments(regData.payments);
      const refData = await refRes.json();
      if (refData?.refunds) setRefunds(refData.refunds);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadReceipt = (p: PaymentTransaction) => {
    const lines = [
      'THEZAR EVENTS - OFFICIAL PAYMENT RECEIPT',
      '----------------------------------------',
      `Participant : ${p.participantName}`,
      `Reg Code    : ${p.registrationCode}`,
      `Order ID    : ${p.gatewayOrderId}`,
      `Payment ID  : ${p.gatewayPaymentId || 'N/A'}`,
      `Amount      : INR ${(p.amountPaise / 100).toFixed(2)}`,
      `Status      : ${p.status}`,
      `Paid At     : ${new Date(p.paidAt || p.createdAt).toLocaleString('en-IN')}`,
      '----------------------------------------',
      'Secretariat: Tirunelveli 627001, Tamil Nadu',
      'Contact    : +91 99447 04699 | thezarevents@gmail.com',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thezar-receipt-${p.registrationCode || p.gatewayOrderId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const submitRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestingFor || !reason.trim()) return;
    setSubmitting(true);
    setStatusMessage('');
    try {
      const res = await fetch('/api/refunds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: requestingFor.id,
          registrationId: requestingFor.registrationId,
          reason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage('Refund request submitted to event organizers for review.');
        setRequestingFor(null);
        setReason('');
        loadData();
      } else {
        setStatusMessage(data.error || 'Unable to submit refund request.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ParticipantShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Payment History &amp; Receipts
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Download official THEZAR receipts or submit refund requests for eligible captured payments.
          </p>
        </div>

        {statusMessage && (
          <div className="rounded-[8px] border border-[#E9B44C]/50 bg-[#FFFAF0] px-4 py-3 text-sm text-[#805A12]">
            {statusMessage}
          </div>
        )}

        {requestingFor && (
          <form
            onSubmit={submitRefund}
            className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#171717]">
                Request Refund — {requestingFor.registrationCode} (₹{(requestingFor.amountPaise / 100).toFixed(2)})
              </h2>
              <button
                type="button"
                onClick={() => setRequestingFor(null)}
                className="text-xs text-[#64748B] hover:text-[#171717] underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1">
                Reason for refund *
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                placeholder="Briefly describe your cancellation or refund request"
                className="w-full rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-[8px] bg-[#292929] hover:bg-[#171717] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Submitting...' : 'Submit Refund Request'}
            </button>
          </form>
        )}

        {loading ? (
          <div className="h-48 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : payments.length === 0 ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-center text-sm text-[#64748B]">
            No payment transactions recorded yet.
          </div>
        ) : (
          <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reg Code</th>
                  <th className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {payments.map((p) => {
                  const existingRefund = refunds.find((r) => r.paymentId === p.id);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#171717]">
                        {p.registrationCode}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#64748B]">
                        {p.gatewayPaymentId || '-'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{p.gatewayOrderId}</td>
                      <td className="px-4 py-3 font-semibold text-[#171717]">
                        ₹{(p.amountPaise / 100).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#171717]">
                        {p.status}
                        {existingRefund && (
                          <span className="block text-[11px] text-[#805A12]">
                            Refund: {existingRefund.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">
                        {new Date(p.paidAt || p.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs space-x-2 whitespace-nowrap">
                        {p.status === 'CAPTURED' && (
                          <>
                            <button
                              type="button"
                              onClick={() => downloadReceipt(p)}
                              className="rounded-[6px] border border-[#E2E8F0] hover:border-[#CBD5E1] px-2.5 py-1 font-semibold text-[#292929] hover:bg-[#FAFAFA] cursor-pointer transition-colors"
                            >
                              Receipt
                            </button>
                            {!existingRefund && (
                              <button
                                type="button"
                                onClick={() => setRequestingFor(p)}
                                className="rounded-[6px] border border-[#DC2626]/35 px-2.5 py-1 font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/50 cursor-pointer transition-colors"
                              >
                                Request Refund
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ParticipantShell>
  );
}
