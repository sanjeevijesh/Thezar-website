'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ParticipantShell } from '@/components/ParticipantShell';
import type { EventRegistration, ThezarEvent } from '@/lib/types';

export default function ParticipantRegistrationsListPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);

  useEffect(() => {
    fetch('/api/tickets/mine')
      .then((r) => {
        if (r.status === 401) {
          router.push('/login?next=/dashboard/registrations');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success) {
          setRegistrations(d.registrations || []);
          setEvents(d.events || []);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <ParticipantShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            My Event Registrations
          </h1>
          <Link href="/events" className="px-4 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors">
            Register for New Event
          </Link>
        </div>

        {loading ? (
          <div className="h-48 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : registrations.length === 0 ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-sm text-[#64748B]">
            No registrations found yet.
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((r) => {
              const evt = events.find((e) => e.id === r.eventId);
              return (
                <div key={r.id} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold text-[#805A12]">{r.registrationCode}</span>
                    <h2 className="font-heading text-xl font-bold text-[#171717]">{evt?.name || 'THEZAR Event'}</h2>
                    <p className="text-xs text-[#64748B]">
                      {r.categoryName || 'General'} • {r.district} • Status: <strong className="text-[#171717]">{r.status}</strong> • Payment:{' '}
                      <strong className="text-[#171717]">{r.paymentStatus}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {r.status === 'CONFIRMED' ? (
                      <Link href="/dashboard/tickets" className="px-4 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold transition-colors">
                        View QR Pass
                      </Link>
                    ) : (
                      <Link
                        href={r.status === 'PENDING_PAYMENT' ? `/payment?registrationId=${r.id}` : `/events/${evt?.slug || ''}/register`}
                        className="px-4 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
                      >
                        {r.status === 'PENDING_PAYMENT' ? 'Complete Payment' : 'Resume Draft'}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ParticipantShell>
  );
}
