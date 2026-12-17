'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Copy,
  Edit3,
  Eye,
  CheckCircle2,
  ClipboardList,
  Ticket,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { ThezarEvent } from '@/lib/types';

export default function AdminEventsListPage() {
  const router = useRouter();
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [role, setRole] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    fetch('/api/events?scope=admin')
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.events) setEvents(d.events);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((s) => {
        if (s?.user?.role) setRole(s.user.role);
      });
    load();
  }, []);

  const handleDuplicate = async (sourceEventId: string) => {
    setNotice(null);
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'DUPLICATE', sourceEventId }),
    });
    if (res.ok) {
      setNotice('Event configuration duplicated as a new Draft.');
      load();
    }
  };

  const handleApprove = async (eventId: string) => {
    const res = await fetch('/api/events', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, action: 'APPROVE_PUBLISH' }),
    });
    if (res.ok) {
      setNotice('Event approved and published live!');
      load();
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              MULTI-EVENT MANAGEMENT
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Events ({events.length})
            </h1>
          </div>
          <Link
            href="/admin/events/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[44px] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Event</span>
          </Link>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <div className="h-48 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : (
          <div className="space-y-4">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="bg-white rounded-[12px] p-5 sm:p-6 border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={evt.thumbnailUrl || evt.coverImageUrl || '/hero-stage.jpg'}
                    alt={evt.name}
                    className="w-20 h-20 rounded-[10px] object-cover border border-[#E2E8F0] shrink-0"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-[6px] bg-[#F5F5F5] text-[#292929] border border-[#E2E8F0]">
                        {evt.code}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] border border-[#E9B44C]/40">
                        {evt.lifecycleStatus}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-[6px] border border-[#E2E8F0] text-[#64748B]">
                        {evt.isFree || evt.registrationFeePaise === 0
                          ? 'Free / Archive'
                          : `₹${(evt.registrationFeePaise / 100).toFixed(0)}`}
                      </span>
                    </div>
                    <h2 className="font-heading text-xl font-bold text-[#171717]">{evt.name}</h2>
                    <p className="text-xs text-[#64748B]">
                      /{evt.slug} • {evt.venueName || 'Venue TBA'} • {evt.eventDate || 'Date TBA'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/events/${evt.slug}?preview=1`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-xs font-semibold text-[#292929] hover:bg-[#FAFAFA] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </Link>
                  <Link
                    href={`/admin/events/${evt.id}/edit`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <Link
                    href={`/admin/forms?eventId=${evt.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold transition-colors"
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    Form
                  </Link>
                  <Link
                    href={`/admin/tickets?eventId=${evt.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold transition-colors"
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    Tickets
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(evt.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicate
                  </button>
                  {role === 'SUPER_ADMIN' && evt.lifecycleStatus === 'PENDING_APPROVAL' && (
                    <button
                      type="button"
                      onClick={() => handleApprove(evt.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve &amp; Publish
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
