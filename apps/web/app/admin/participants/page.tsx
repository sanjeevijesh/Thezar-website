'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Download, CheckCircle2, XCircle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { District, EventRegistration, ThezarEvent } from '@/lib/types';

export default function AdminParticipantsPage() {
  const router = useRouter();
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = () => {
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
          setRegistrations(d.registrations || []);
          setEvents(d.events || []);
          setDistricts(d.districts || []);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDecision = async (regId: string, action: 'APPROVE' | 'REJECT') => {
    setNotice(null);
    const res = await fetch(`/api/registrations/${regId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      setNotice(`Registration ${action === 'APPROVE' ? 'approved' : 'rejected'}.`);
      loadData();
    }
  };

  const filtered = registrations.filter((r) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      r.fullName.toLowerCase().includes(q) ||
      r.phone.includes(q) ||
      r.registrationCode.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const matchEvent = eventFilter === 'ALL' || r.eventId === eventFilter;
    return matchSearch && matchStatus && matchEvent;
  });

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              MULTI-EVENT PARTICIPANTS
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Participant Registrations ({filtered.length})
            </h1>
          </div>
          <a
            href={`/api/admin/overview?export=registrations${eventFilter !== 'ALL' ? `&eventId=${eventFilter}` : ''}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold min-h-[40px] transition-colors"
          >
            <Download className="w-4 h-4 text-[#E9B44C]" />
            <span>Export CSV</span>
          </a>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, or Reg ID..."
              className="w-full pl-10 pr-3 py-2.5 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
          </div>
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm text-[#171717]"
          >
            <option value="ALL">All Authorized Events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm text-[#171717]"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="PENDING_PAYMENT">Pending Payment</option>
            <option value="DRAFT">Draft</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Loading registrations...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">No registrations match your filters.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reg ID</th>
                  <th className="px-4 py-3 font-semibold">Participant</th>
                  <th className="px-4 py-3 font-semibold">Event</th>
                  <th className="px-4 py-3 font-semibold">District</th>
                  <th className="px-4 py-3 font-semibold">Fee</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((r) => {
                  const evtName = events.find((e) => e.id === r.eventId)?.name || 'Event';
                  const distName = districts.find((d) => d.id === r.districtId)?.name || r.district;
                  return (
                    <tr key={r.id} className="hover:bg-[#FAFAFA]/70 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#171717]">{r.registrationCode}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#171717]">{r.fullName}</p>
                        <p className="text-xs text-[#64748B]">{r.phone} • {r.email}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#292929]">{evtName}</td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">{distName}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#171717]">
                        {r.feePaise === 0 ? 'Free' : `₹${(r.feePaise / 100).toFixed(2)}`}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#171717]">
                        {r.status} <span className="text-[#64748B] font-normal">({r.paymentStatus})</span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDecision(r.id, 'APPROVE')}
                            className="p-1.5 rounded-[6px] bg-[#DCFCE7] text-[#15803D] border border-[#15803D]/25 cursor-pointer"
                            title="Approve"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecision(r.id, 'REJECT')}
                            className="p-1.5 rounded-[6px] bg-[#FEE2E2] text-[#DC2626] border border-[#DC2626]/25 cursor-pointer"
                            title="Reject"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
