'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { District, ThezarEvent } from '@/lib/types';

export default function AdminReportsPage() {
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [eventId, setEventId] = useState('ALL');
  const [districtId, setDistrictId] = useState('ALL');
  const [stats, setStats] = useState<any>(null);

  const load = (eId = eventId, dId = districtId) => {
    const qs = new URLSearchParams();
    if (eId !== 'ALL') qs.set('eventId', eId);
    if (dId !== 'ALL') qs.set('districtId', dId);
    fetch(`/api/admin/overview?${qs.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.success) {
          setEvents(d.events || []);
          setDistricts(d.districts || []);
          setStats(d.stats);
        }
      });
  };

  useEffect(() => {
    load();
  }, []);

  const exportSuffix = `${eventId !== 'ALL' ? `&eventId=${eventId}` : ''}${districtId !== 'ALL' ? `&districtId=${districtId}` : ''}`;

  return (
    <AdminShell>
      <div className="space-y-6 w-full">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Reports, Revenue Reconciliation &amp; Exports
        </h1>

        <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-wrap gap-3">
          <select
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
              load(e.target.value, districtId);
            }}
            className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white"
          >
            <option value="ALL">All Authorized Events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>
          <select
            value={districtId}
            onChange={(e) => {
              setDistrictId(e.target.value);
              load(eventId, e.target.value);
            }}
            className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white"
          >
            <option value="ALL">All Authorized Districts</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <span className="text-xs font-medium text-[#64748B] block">Captured Payments</span>
              <span className="font-heading text-xl font-bold text-[#171717] mt-1 block">₹{(stats.grossRevenuePaise / 100).toFixed(2)}</span>
            </div>
            <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <span className="text-xs font-medium text-[#64748B] block">Refunded</span>
              <span className="font-heading text-xl font-bold text-[#DC2626] mt-1 block">₹{(stats.refundTotalPaise / 100).toFixed(2)}</span>
            </div>
            <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <span className="text-xs font-medium text-[#64748B] block">Net Collected</span>
              <span className="font-heading text-xl font-bold text-[#15803D] mt-1 block">₹{(stats.netRevenuePaise / 100).toFixed(2)}</span>
            </div>
            <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <span className="text-xs font-medium text-[#64748B] block">Pending / Failed</span>
              <span className="font-heading text-xl font-bold text-[#292929] mt-1 block">{stats.pendingPayments} / {stats.failedPayments}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#171717]">Registrations CSV</h2>
            <p className="text-xs text-[#64748B]">Formula-sanitized participant &amp; registration IDs.</p>
            <a
              href={`/api/admin/overview?export=registrations${exportSuffix}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4 text-[#E9B44C]" />
              Download CSV
            </a>
          </div>

          <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#171717]">Payments CSV</h2>
            <p className="text-xs text-[#64748B]">Gateway order IDs, payment IDs &amp; verification channels.</p>
            <a
              href={`/api/admin/overview?export=payments${exportSuffix}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </a>
          </div>

          <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#171717]">Attendance CSV</h2>
            <p className="text-xs text-[#64748B]">QR gate check-in timestamps and manual override logs.</p>
            <a
              href={`/api/admin/overview?export=attendance${exportSuffix}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </a>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
