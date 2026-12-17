'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Ticket } from 'lucide-react';
import { ParticipantShell } from '@/components/ParticipantShell';
import { DigitalEventPass } from '@/components/DigitalEventPass';
import type { ThezarEvent, TicketRecord } from '@/lib/types';

export default function ParticipantTicketWalletPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);

  useEffect(() => {
    fetch('/api/tickets/mine')
      .then((r) => {
        if (r.status === 401) {
          router.push('/login?next=/dashboard/tickets');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success) {
          setTickets(d.tickets || []);
          setEvents(d.events || []);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <ParticipantShell>
      <div className="space-y-8">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
            DIGITAL TICKET WALLET
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
            My QR Event Passes
          </h1>
        </div>

        {loading ? (
          <div className="h-64 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : tickets.length === 0 ? (
          <div className="bg-white rounded-[12px] p-10 text-center border border-[#E2E8F0] space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <Ticket className="w-10 h-10 text-[#805A12] mx-auto" />
            <h2 className="font-heading text-xl font-bold text-[#171717]">No Digital Passes Yet</h2>
            <p className="text-sm text-[#64748B]">
              Confirmed registrations and paid tickets automatically appear here with your QR pass.
            </p>
            <Link
              href="/events"
              className="inline-block px-6 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors"
            >
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {tickets.map((t) => {
              const evt = events.find((e) => e.id === t.eventId);
              return (
                <DigitalEventPass
                  key={t.id}
                  eventName={evt?.name || 'THEZAR Event'}
                  eventTamilName={evt?.tamilName}
                  ticketTypeName={t.ticketTypeName}
                  ticketCode={t.ticketCode}
                  participantName={t.attendeeName}
                  registrationCode={t.registrationCode || t.ticketCode}
                  eventDate={evt?.eventDate}
                  venueName={evt?.venueName}
                  status={t.status}
                  passToken={t.passToken}
                  accentColor={evt?.accentColor}
                />
              );
            })}
          </div>
        )}
      </div>
    </ParticipantShell>
  );
}
