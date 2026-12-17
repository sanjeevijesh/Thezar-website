'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, XCircle, Plus, QrCode, LayoutTemplate, Megaphone } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { AuditLog, District, EventRegistration, PaymentTransaction, ThezarEvent } from '@/lib/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [eventFilter, setEventFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [rangeFilter, setRangeFilter] = useState('ALL');

  const load = (evtId = eventFilter, distId = districtFilter, rng = rangeFilter) => {
    const qs = new URLSearchParams();
    if (evtId !== 'ALL') qs.set('eventId', evtId);
    if (distId !== 'ALL') qs.set('districtId', distId);
    if (rng !== 'ALL') qs.set('range', rng);

    fetch(`/api/admin/overview?${qs.toString()}`)
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success) setData(d);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleEventDecision = async (eventId: string, action: 'APPROVE_PUBLISH' | 'REJECT_EVENT') => {
    await fetch('/api/events', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, action }),
    });
    load();
  };

  if (loading || !data) {
    return (
      <AdminShell>
        <div className="space-y-6">
          <div className="h-16 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
            ))}
          </div>
        </div>
      </AdminShell>
    );
  }

  const s = data.stats;
  const isSuper = data.role === 'SUPER_ADMIN';

  const kpis = [
    { label: 'Total Events', value: s.totalEvents },
    { label: 'Upcoming / Live', value: s.upcomingEvents },
    { label: 'Active Districts', value: s.activeDistricts },
    { label: 'Pending Event Approvals', value: s.pendingEventApprovals },
    { label: 'Total Registrations', value: s.totalRegistrations },
    { label: 'Confirmed Participants', value: s.confirmedParticipants },
    { label: 'Captured Payments', value: `₹${(s.grossRevenuePaise / 100).toFixed(2)}` },
    { label: 'Net Revenue (After Refunds)', value: `₹${(s.netRevenuePaise / 100).toFixed(2)}` },
    { label: 'Failed / Pending Payments', value: `${s.failedPayments} / ${s.pendingPayments}` },
    { label: 'Total Refunds', value: `₹${(s.refundTotalPaise / 100).toFixed(2)}` },
    { label: 'Attendance', value: `${s.attendanceCount} (${s.attendancePercentage}%)` },
    { label: 'Active Ad Campaigns', value: s.activeAdCampaigns },
    { label: 'Published Gallery Photos', value: s.publishedGalleryCount ?? 0 },
  ];

  const pendingEvents: ThezarEvent[] = (data.events || []).filter(
    (e: ThezarEvent) => e.lifecycleStatus === 'PENDING_APPROVAL'
  );

  return (
    <AdminShell>
      <div className="space-y-8">
        {/* Header & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              {isSuper ? 'SUPER ADMIN COMMAND CENTER' : 'DISTRICT ADMIN WORKSPACE'}
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              THEZAR Events Operations
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/events/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold min-h-[40px] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Event</span>
            </Link>
            {isSuper && (
              <Link
                href="/admin/cms"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold min-h-[40px] transition-colors"
              >
                <LayoutTemplate className="w-4 h-4 text-[#E9B44C]" />
                <span>Website CMS</span>
              </Link>
            )}
            <Link
              href="/admin/advertisements"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white hover:bg-[#FAFAFA] text-[#292929] text-xs font-semibold min-h-[40px] transition-colors"
            >
              <Megaphone className="w-4 h-4 text-[#805A12]" />
              <span>Ads &amp; Popups</span>
            </Link>
            <Link
              href="/admin/scanner"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white hover:bg-[#FAFAFA] text-[#292929] text-xs font-semibold min-h-[40px] transition-colors"
            >
              <QrCode className="w-4 h-4 text-[#292929]" />
              <span>QR Scanner</span>
            </Link>
          </div>
        </div>

        {/* Dynamic Scope Filters */}
        <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-wrap gap-3 items-center">
          <select
            value={districtFilter}
            onChange={(e) => {
              setDistrictFilter(e.target.value);
              load(eventFilter, e.target.value);
            }}
            aria-label="Filter dashboard by district"
            className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none text-xs sm:text-sm bg-white text-[#171717]"
          >
            <option value="ALL">All Authorized Districts</option>
            {(data.districts || []).map((d: District) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>

          <select
            value={eventFilter}
            onChange={(e) => {
              setEventFilter(e.target.value);
              load(e.target.value, districtFilter);
            }}
            aria-label="Filter dashboard by event"
            className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none text-xs sm:text-sm bg-white text-[#171717]"
          >
            <option value="ALL">All Authorized Events</option>
            {(data.events || []).map((evt: ThezarEvent) => (
              <option key={evt.id} value={evt.id}>
                {evt.name}
              </option>
            ))}
          </select>

          <select
            value={rangeFilter}
            onChange={(e) => {
              setRangeFilter(e.target.value);
              load(eventFilter, districtFilter, e.target.value);
            }}
            aria-label="Filter dashboard by date range"
            className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none text-xs sm:text-sm bg-white text-[#171717]"
          >
            <option value="ALL">All Time</option>
            <option value="TODAY">Today</option>
            <option value="7D">Last 7 Days</option>
            <option value="30D">Last 30 Days</option>
            <option value="MONTH">This Month</option>
            <option value="YEAR">This Year</option>
          </select>
        </div>

        {/* Real Database KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className="bg-white p-4 sm:p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <span className="block text-xs font-medium text-[#64748B]">{k.label}</span>
              <span className="font-heading text-xl sm:text-2xl font-bold text-[#171717] mt-1.5 block tracking-tight">
                {k.value}
              </span>
            </div>
          ))}
        </div>

        {/* Pending Event Approvals (Super Admin) */}
        {isSuper && pendingEvents.length > 0 && (
          <section className="bg-[#FFFAF0] border border-[#E9B44C]/60 rounded-[12px] p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#171717]">
              Pending Event Approval Requests ({pendingEvents.length})
            </h2>
            <div className="space-y-3">
              {pendingEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="bg-white p-4 rounded-[10px] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-heading font-bold text-[#171717]">{evt.name}</p>
                    <p className="text-xs text-[#64748B]">
                      Slug: /{evt.slug} • Venue: {evt.venueName || 'TBA'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEventDecision(evt.id, 'APPROVE_PUBLISH')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEventDecision(evt.id, 'REJECT_EVENT')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Return to Draft
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Event-wise & District-wise Performance Charts (Visual Real DB Bars) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#171717]">Event Performance</h2>
            {(data.byEvent || []).length === 0 ? (
              <p className="text-xs text-[#64748B]">No event records yet.</p>
            ) : (
              <div className="space-y-3.5">
                {data.byEvent.map((ev: any) => {
                  const max = Math.max(1, ...data.byEvent.map((x: any) => x.registrations));
                  const pct = Math.round((ev.registrations / max) * 100);
                  return (
                    <div key={ev.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium text-[#171717]">
                        <span>{ev.name}</span>
                        <span className="text-[#64748B]">
                          {ev.registrations} regs • ₹{(ev.revenuePaise / 100).toFixed(0)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div className="h-full bg-[#292929] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#171717]">District Activity</h2>
            {(data.byDistrict || []).length === 0 ? (
              <p className="text-xs text-[#64748B]">No district registration activity yet.</p>
            ) : (
              <div className="space-y-3.5">
                {data.byDistrict.map((d: any) => {
                  const max = Math.max(1, ...data.byDistrict.map((x: any) => x.registrations + x.events));
                  const pct = Math.round(((d.registrations + d.events) / max) * 100);
                  return (
                    <div key={d.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium text-[#171717]">
                        <span>{d.name} ({d.code})</span>
                        <span className="text-[#64748B]">
                          {d.events} events • {d.registrations} regs
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div className="h-full bg-[#E9B44C] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Recent Registrations, Payments & Audit Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#171717]">Recent Registrations</h2>
              <Link href="/admin/participants" className="text-xs font-semibold text-[#805A12] hover:underline">
                View All
              </Link>
            </div>
            {(data.registrations || []).length === 0 ? (
              <p className="text-xs text-[#64748B]">No registrations recorded yet.</p>
            ) : (
              data.registrations.slice(0, 5).map((r: EventRegistration) => (
                <div key={r.id} className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAFA] border border-[#F1F5F9] text-xs">
                  <div>
                    <p className="font-semibold text-[#171717]">{r.fullName}</p>
                    <p className="font-mono text-[#64748B]">{r.registrationCode}</p>
                  </div>
                  <span className="font-semibold text-[#171717]">{r.status}</span>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#171717]">Recent Payments</h2>
              <Link href="/admin/payments" className="text-xs font-semibold text-[#805A12] hover:underline">
                View All
              </Link>
            </div>
            {(data.payments || []).length === 0 ? (
              <p className="text-xs text-[#64748B]">No payments recorded yet.</p>
            ) : (
              data.payments.slice(0, 5).map((p: PaymentTransaction) => (
                <div key={p.id} className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAFA] border border-[#F1F5F9] text-xs">
                  <div>
                    <p className="font-semibold text-[#171717]">{p.participantName}</p>
                    <p className="font-mono text-[#64748B]">{p.gatewayOrderId}</p>
                  </div>
                  <span className="font-semibold text-[#171717]">
                    ₹{(p.amountPaise / 100).toFixed(0)} • {p.status}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#171717]">Recent Activity</h2>
              <Link href="/admin/audit-logs" className="text-xs font-semibold text-[#805A12] hover:underline">
                Audit Trail
              </Link>
            </div>
            {(data.auditLogs || []).length === 0 ? (
              <p className="text-xs text-[#64748B]">No audit logs yet.</p>
            ) : (
              data.auditLogs.slice(0, 5).map((l: AuditLog) => (
                <div key={l.id} className="p-2.5 rounded-[8px] bg-[#FAFAFA] border border-[#F1F5F9] text-xs">
                  <p className="font-semibold text-[#171717]">{l.action}</p>
                  <p className="text-[#64748B]">
                    {l.actorRole} • {new Date(l.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
