'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, RotateCcw } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { PaymentTransaction, RefundRecord } from '@/lib/types';

export default function AdminPaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    fetch('/api/admin/overview')
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success) {
          setPayments(d.payments || []);
          setRefunds(d.refunds || []);
          setRole(d.role || '');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const requestRefund = async (p: PaymentTransaction) => {
    const reason = window.prompt(`Enter refund reason for ${p.registrationCode} (₹${(p.amountPaise / 100).toFixed(2)}):`);
    if (!reason) return;
    const res = await fetch('/api/refunds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentId: p.id,
        registrationId: p.registrationId,
        amountPaise: p.amountPaise,
        refundType: 'FULL',
        reason,
        executeNow: role === 'SUPER_ADMIN',
      }),
    });
    if (res.ok) {
      setNotice(role === 'SUPER_ADMIN' ? 'Refund initiated.' : 'Refund request submitted for Super Admin approval.');
      load();
    }
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Payments &amp; Refunds
          </h1>
          <a
            href="/api/admin/overview?export=payments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold min-h-[40px] transition-colors"
          >
            <Download className="w-4 h-4 text-[#E9B44C]" />
            <span>Export Payments CSV</span>
          </a>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm">
            {notice}
          </div>
        )}

        <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Loading payments...</div>
          ) : payments.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">No payment transactions recorded yet.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reg ID</th>
                  <th className="px-4 py-3 font-semibold">Participant</th>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Payment ID</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFAFA]/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#171717]">{p.registrationCode}</td>
                    <td className="px-4 py-3 text-[#171717]">{p.participantName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{p.gatewayOrderId}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{p.gatewayPaymentId || '-'}</td>
                    <td className="px-4 py-3 font-semibold text-[#171717]">₹{(p.amountPaise / 100).toFixed(2)}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#171717]">{p.status}</td>
                    <td className="px-4 py-3 text-xs">
                      {p.status === 'CAPTURED' && (
                        <button
                          type="button"
                          onClick={() => requestRefund(p)}
                          className="inline-flex items-center gap-1 text-[#DC2626] font-semibold hover:underline cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          {role === 'SUPER_ADMIN' ? 'Refund' : 'Request Refund'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {refunds.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-heading text-xl font-bold text-[#171717]">Refund History &amp; Requests</h2>
            <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Amount</th>
                    <th className="px-4 py-2.5 font-semibold">Type</th>
                    <th className="px-4 py-2.5 font-semibold">Reason</th>
                    <th className="px-4 py-2.5 font-semibold">Status</th>
                    <th className="px-4 py-2.5 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {refunds.map((rf) => (
                    <tr key={rf.id} className="hover:bg-[#FAFAFA]/70">
                      <td className="px-4 py-2.5 font-semibold text-[#171717]">₹{(rf.amountPaise / 100).toFixed(2)}</td>
                      <td className="px-4 py-2.5 text-[#292929]">{rf.refundType}</td>
                      <td className="px-4 py-2.5 text-[#64748B]">{rf.reason}</td>
                      <td className="px-4 py-2.5 font-semibold text-[#171717]">{rf.status}</td>
                      <td className="px-4 py-2.5 text-[#64748B]">{new Date(rf.createdAt).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </AdminShell>
  );
}
