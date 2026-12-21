'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, XCircle, QrCode, Search, Users } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type {
  AttendanceRecord,
  EventCategory,
  EventRegistration,
  ThezarEvent,
  TicketRecord,
} from '@/lib/types';

interface RosterRow {
  rowKey: string;
  eventId: string;
  code: string;
  participantName: string;
  contactInfo: string;
  categoryOrPass: string;
  checkedIn: boolean;
  checkInMethod?: string | null;
  checkedInAt?: string | null;
  entryLocation?: string | null;
}

export default function AdminAttendancePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING'>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    const query = selectedEventId !== 'ALL' ? `?eventId=${encodeURIComponent(selectedEventId)}` : '';
    fetch(`/api/admin/overview${query}`)
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (!d) return;
        setAttendance(d.attendance || []);
        setRegistrations(d.registrations || []);
        setTickets(d.tickets || []);
        setEvents(d.events || []);
        setCategories(d.categories || []);
      })
      .finally(() => setLoading(false));
  }, [router, selectedEventId]);

  const rosterRows = useMemo(() => {
    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
    const regMap = new Map(registrations.map((r) => [r.id, r]));

    const attByTicketId = new Map<string, AttendanceRecord>();
    const attByRegId = new Map<string, AttendanceRecord>();
    for (const a of attendance) {
      if (a.ticketId && !attByTicketId.has(a.ticketId)) attByTicketId.set(a.ticketId, a);
      if (a.registrationId && !attByRegId.has(a.registrationId)) attByRegId.set(a.registrationId, a);
    }

    const rows: RosterRow[] = [];
    const coveredRegIds = new Set<string>();
    const coveredTicketIds = new Set<string>();

    // 1. All issued tickets (for ticketed events like Sangamam Cultural Night or registration-linked passes)
    for (const t of tickets) {
      if ((t.status === 'CANCELLED' || t.status === 'REVOKED') && !t.checkedInAt) continue;
      if (t.registrationId) coveredRegIds.add(t.registrationId);
      coveredTicketIds.add(t.id);

      const matchedAtt =
        attByTicketId.get(t.id) || (t.registrationId ? attByRegId.get(t.registrationId) : undefined);
      const linkedReg = t.registrationId ? regMap.get(t.registrationId) : undefined;
      const verifiedAt = matchedAtt?.checkedInAt || t.checkedInAt || null;

      rows.push({
        rowKey: `tkt-${t.id}`,
        eventId: t.eventId,
        code: t.ticketCode || linkedReg?.registrationCode || '-',
        participantName: t.attendeeName || linkedReg?.fullName || 'Participant',
        contactInfo: [t.attendeePhone || linkedReg?.phone, t.attendeeEmail || linkedReg?.email]
          .filter(Boolean)
          .join(' • '),
        categoryOrPass:
          t.ticketTypeName ||
          matchedAtt?.categoryName ||
          linkedReg?.categoryName ||
          (linkedReg?.categoryId ? categoryMap.get(linkedReg.categoryId) : '') ||
          'General Pass',
        checkedIn: Boolean(verifiedAt),
        checkInMethod: matchedAtt?.checkInMethod || (verifiedAt ? 'QR_SCAN' : null),
        checkedInAt: verifiedAt,
        entryLocation: matchedAtt?.entryLocation || (verifiedAt ? 'Main Gate' : null),
      });
    }

    // 2. Active registrations that don't already have an issued ticket row
    for (const r of registrations) {
      if (coveredRegIds.has(r.id)) continue;
      if (r.status === 'CANCELLED' || r.status === 'REJECTED') continue;
      coveredRegIds.add(r.id);

      const matchedAtt = attByRegId.get(r.id);
      const verifiedAt = matchedAtt?.checkedInAt || null;

      rows.push({
        rowKey: `reg-${r.id}`,
        eventId: r.eventId,
        code: r.registrationCode,
        participantName: r.fullName,
        contactInfo: [r.phone, r.email].filter(Boolean).join(' • '),
        categoryOrPass:
          r.categoryName ||
          (r.categoryId ? categoryMap.get(r.categoryId) : '') ||
          matchedAtt?.categoryName ||
          r.status,
        checkedIn: Boolean(verifiedAt),
        checkInMethod: matchedAtt?.checkInMethod || null,
        checkedInAt: verifiedAt,
        entryLocation: matchedAtt?.entryLocation || null,
      });
    }

    // 3. Any standalone attendance rows not covered above
    for (const a of attendance) {
      if (a.ticketId && coveredTicketIds.has(a.ticketId)) continue;
      if (a.registrationId && coveredRegIds.has(a.registrationId)) continue;
      rows.push({
        rowKey: `att-${a.id}`,
        eventId: a.eventId,
        code: a.registrationCode || '-',
        participantName: a.participantName || 'Participant',
        contactInfo: '',
        categoryOrPass: a.categoryName || 'Pass',
        checkedIn: true,
        checkInMethod: a.checkInMethod,
        checkedInAt: a.checkedInAt,
        entryLocation: a.entryLocation || 'Main Gate',
      });
    }

    return rows;
  }, [attendance, registrations, tickets, categories]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rosterRows.filter((row) => {
      if (statusFilter === 'VERIFIED' && !row.checkedIn) return false;
      if (statusFilter === 'PENDING' && row.checkedIn) return false;
      if (!q) return true;
      return (
        row.participantName.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q) ||
        row.contactInfo.toLowerCase().includes(q) ||
        row.categoryOrPass.toLowerCase().includes(q)
      );
    });
  }, [rosterRows, statusFilter, search]);

  const groupedByEvent = useMemo(() => {
    const map = new Map<string, RosterRow[]>();
    for (const row of filteredRows) {
      const existing = map.get(row.eventId) || [];
      existing.push(row);
      map.set(row.eventId, existing);
    }

    // Order sections according to events list, putting checked-in or active rosters cleanly
    const ordered: { event: ThezarEvent | null; eventId: string; rows: RosterRow[] }[] = [];
    const visited = new Set<string>();
    for (const evt of events) {
      if (selectedEventId !== 'ALL' && evt.id !== selectedEventId) continue;
      const rows = map.get(evt.id) || [];
      if (rows.length > 0 || selectedEventId === evt.id) {
        ordered.push({ event: evt, eventId: evt.id, rows });
        visited.add(evt.id);
      }
    }
    for (const [eventId, rows] of map.entries()) {
      if (!visited.has(eventId)) {
        ordered.push({ event: null, eventId, rows });
      }
    }
    return ordered;
  }, [filteredRows, events, selectedEventId]);

  const totalCount = rosterRows.length;
  const verifiedCount = rosterRows.filter((r) => r.checkedIn).length;
  const pendingCount = totalCount - verifiedCount;

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
              Attendance Management
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Event-wise list of registered participants and QR check-in verification status.
            </p>
          </div>
          <Link
            href="/admin/scanner"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
          >
            <QrCode className="w-4 h-4" />
            <span>Open QR Scanner</span>
          </Link>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-[#64748B]">Registered / Ticket Holders</span>
              <p className="font-heading text-2xl font-bold text-[#171717] mt-0.5">{totalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#292929]">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-[#64748B]">Verified Checked In</span>
              <p className="font-heading text-2xl font-bold text-[#15803D] mt-0.5">{verifiedCount}</p>
            </div>
            <div className="w-10 h-10 rounded-[10px] bg-[#DCFCE7] border border-[#15803D]/20 flex items-center justify-center text-[#15803D]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-[#64748B]">Not Checked In</span>
              <p className="font-heading text-2xl font-bold text-[#DC2626] mt-0.5">{pendingCount}</p>
            </div>
            <div className="w-10 h-10 rounded-[10px] bg-[#FEE2E2] border border-[#DC2626]/20 flex items-center justify-center text-[#DC2626]">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Event & Status Filter Bar */}
        <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ticket ID, registration ID, phone..."
              className="w-full rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none pl-9 pr-3 py-2 text-xs text-[#171717]"
            />
          </div>

          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            aria-label="Filter attendance by event"
            className="rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] focus:border-[#292929] focus:outline-none"
          >
            <option value="ALL">All Events</option>
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'VERIFIED' | 'PENDING')}
            aria-label="Filter by check-in verification status"
            className="rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] focus:border-[#292929] focus:outline-none"
          >
            <option value="ALL">All Verification Statuses</option>
            <option value="VERIFIED">Checked In (Green Tick)</option>
            <option value="PENDING">Not Checked In (Red)</option>
          </select>
        </div>

        {/* Event-Grouped Roster Tables */}
        {loading ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-center text-sm text-[#64748B]">
            Loading event attendance roster...
          </div>
        ) : groupedByEvent.length === 0 ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-center text-sm text-[#64748B]">
            No registered participants or ticket holders found for the selected filter.
          </div>
        ) : (
          <div className="space-y-6">
            {groupedByEvent.map(({ event, eventId, rows }) => {
              const eventVerified = rows.filter((r) => r.checkedIn).length;
              return (
                <div
                  key={eventId}
                  className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                >
                  <div className="px-5 py-4 bg-[#FAFAFA] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-base font-bold text-[#171717]">
                        {event?.name || 'Event'}
                      </h2>
                      {event?.eventDate && (
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {event.eventDate}
                          {event.venueName ? ` • ${event.venueName}` : ''}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#DCFCE7] text-[#15803D]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{eventVerified} Checked In</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#F1F5F9] text-[#475569]">
                        <span>{rows.length} Total</span>
                      </span>
                    </div>
                  </div>

                  {rows.length === 0 ? (
                    <div className="p-6 text-center text-sm text-[#64748B]">
                      No registered participants match the current filter for this event.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-white border-b border-[#E2E8F0] text-[#64748B] text-xs uppercase tracking-wider">
                          <tr>
                            <th className="px-4 py-3 font-semibold">Ticket / Reg ID</th>
                            <th className="px-4 py-3 font-semibold">Participant</th>
                            <th className="px-4 py-3 font-semibold">Pass / Category</th>
                            <th className="px-4 py-3 font-semibold">QR Verification</th>
                            <th className="px-4 py-3 font-semibold">Checked In At</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {rows.map((row) => (
                            <tr key={row.rowKey} className="hover:bg-[#FAFAFA]/70 transition-colors">
                              <td className="px-4 py-3 font-mono text-xs font-bold text-[#171717]">
                                {row.code}
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-semibold text-[#171717]">{row.participantName}</div>
                                {row.contactInfo && (
                                  <div className="text-[11px] text-[#64748B]">{row.contactInfo}</div>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs text-[#292929]">{row.categoryOrPass}</td>
                              <td className="px-4 py-3">
                                {row.checkedIn ? (
                                  <span
                                    title={`Verified via ${row.checkInMethod || 'QR_SCAN'}`}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCFCE7] border border-[#15803D]/25 text-[#15803D] text-xs font-semibold"
                                  >
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    <span>Checked In ({row.checkInMethod === 'MANUAL_ID' ? 'Manual ID' : 'QR Verified'})</span>
                                  </span>
                                ) : (
                                  <span
                                    title="Not checked in yet"
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEE2E2] border border-[#DC2626]/25 text-[#DC2626] text-xs font-semibold"
                                  >
                                    <XCircle className="w-4 h-4 shrink-0" />
                                    <span>Not Checked In</span>
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs text-[#64748B]">
                                {row.checkedInAt ? new Date(row.checkedInAt).toLocaleString('en-IN') : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
