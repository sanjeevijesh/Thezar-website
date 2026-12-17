'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Bell, Calendar, Ticket, Heart, CreditCard } from 'lucide-react';
import { ParticipantShell } from '@/components/ParticipantShell';
import type { EventRegistration, NotificationRecord, ThezarEvent, TicketRecord } from '@/lib/types';

export default function ParticipantDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/session').then((r) => r.json()),
      fetch('/api/tickets/mine').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([sess, mine]) => {
        if (!sess?.authenticated) {
          router.push('/login?next=/dashboard');
          return;
        }
        setUser(sess.user);
        if (mine?.success) {
          setRegistrations(mine.registrations || []);
          setTickets(mine.tickets || []);
          setEvents(mine.events || []);
          setFavouriteIds(mine.favouriteIds || []);
          setNotifications(mine.notifications || []);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <ParticipantShell>
        <div className="h-64 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
      </ParticipantShell>
    );
  }

  const pendingPayments = registrations.filter(
    (r) => r.status === 'PENDING_PAYMENT' || (r.paymentStatus !== 'PAID' && r.feePaise > 0)
  );
  const confirmedRegs = registrations.filter((r) => r.status === 'CONFIRMED');
  const recommendedEvents = events
    .filter((e) => e.lifecycleStatus === 'PUBLISHED' && !registrations.some((r) => r.eventId === e.id))
    .slice(0, 3);

  return (
    <ParticipantShell userName={user?.fullName}>
      <div className="space-y-8">
        {/* Welcome */}
        <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              PARTICIPANT PORTAL
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-2">
              Welcome, {user?.fullName || 'Participant'}!
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              One THEZAR account for all your event registrations, digital QR tickets, and certificates.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {tickets.length > 0 && (
              <Link
                href="/dashboard/tickets"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold min-h-[44px] transition-colors"
              >
                <Ticket className="w-4 h-4 text-[#E9B44C]" />
                <span>Ticket Wallet ({tickets.length})</span>
              </Link>
            )}
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[44px] transition-colors"
            >
              <span>Explore Events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <span className="text-xs font-medium text-[#64748B] block">Confirmed Events</span>
            <span className="font-heading text-2xl font-bold text-[#171717] mt-1 block">{confirmedRegs.length}</span>
          </div>
          <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <span className="text-xs font-medium text-[#64748B] block">Active QR Tickets</span>
            <span className="font-heading text-2xl font-bold text-[#171717] mt-1 block">{tickets.length}</span>
          </div>
          <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <span className="text-xs font-medium text-[#64748B] block">Pending Payments</span>
            <span className={`font-heading text-2xl font-bold mt-1 block ${pendingPayments.length > 0 ? 'text-[#B45309]' : 'text-[#171717]'}`}>
              {pendingPayments.length}
            </span>
          </div>
          <div className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <span className="text-xs font-medium text-[#64748B] block">Saved Events</span>
            <span className="font-heading text-2xl font-bold text-[#171717] mt-1 block">{favouriteIds.length}</span>
          </div>
        </div>

        {/* Pending Payments Alert */}
        {pendingPayments.length > 0 && (
          <section className="bg-[#FFFAF0] border border-[#E9B44C]/60 rounded-[12px] p-5 space-y-3">
            <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#805A12]" />
              <span>Action Required: Pending Payment</span>
            </h2>
            <div className="space-y-2">
              {pendingPayments.map((r) => {
                const evt = events.find((e) => e.id === r.eventId);
                return (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-[10px] border border-[#E2E8F0]">
                    <div>
                      <p className="font-semibold text-sm text-[#171717]">{evt?.name || 'THEZAR Event'}</p>
                      <p className="font-mono text-xs text-[#64748B]">
                        {r.registrationCode} • ₹{(r.feePaise / 100).toFixed(2)}
                      </p>
                    </div>
                    <Link
                      href={`/payment?registrationId=${r.id}`}
                      className="px-4 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
                    >
                      Complete Payment
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Active Registrations */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-[#171717]">My Registrations</h2>
            <Link href="/dashboard/registrations" className="text-xs font-semibold text-[#805A12] hover:underline">
              View All
            </Link>
          </div>
          {registrations.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              You have not registered for any event yet. Browse upcoming THEZAR events below.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {registrations.map((r) => {
                const evt = events.find((e) => e.id === r.eventId);
                return (
                  <div key={r.id} className="p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#805A12]">{r.registrationCode}</span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[6px] bg-white border border-[#E2E8F0] text-[#171717]">
                        {r.status}
                      </span>
                    </div>
                    <p className="font-heading text-base font-bold text-[#171717]">{evt?.name || 'THEZAR Event'}</p>
                    <p className="text-xs text-[#64748B]">
                      {r.categoryName || 'General'} • {r.district}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recommended Events */}
        {recommendedEvents.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-[#171717] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#805A12]" />
                <span>Recommended Events For You</span>
              </h2>
              <Link href="/events" className="text-xs font-semibold text-[#805A12] hover:underline">
                Browse All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recommendedEvents.map((evt) => (
                <div key={evt.id} className="bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between group">
                  <div>
                    <div className="overflow-hidden">
                      <img
                        src={evt.thumbnailUrl || evt.coverImageUrl || '/hero-stage.jpg'}
                        alt={evt.name}
                        className="w-full h-36 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <h3 className="font-heading text-base font-bold text-[#171717]">{evt.name}</h3>
                      <p className="text-xs text-[#64748B]">{evt.venueName || 'Venue TBA'}</p>
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <Link
                      href={`/events/${evt.slug}`}
                      className="block text-center py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold transition-colors"
                    >
                      View Event
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recent Notifications */}
        {notifications.length > 0 && (
          <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#805A12]" />
                <span>Recent Notifications</span>
              </h2>
              <Link href="/dashboard/notifications" className="text-xs font-semibold text-[#805A12] hover:underline">
                View All
              </Link>
            </div>
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="p-3 rounded-[8px] bg-[#FAFAFA] border border-[#F1F5F9] text-xs">
                <p className="font-semibold text-[#171717]">{n.title}</p>
                <p className="text-[#64748B] mt-0.5">{n.message}</p>
              </div>
            ))}
          </section>
        )}

        <div className="text-xs text-[#64748B] flex items-center gap-2">
          <Heart className="w-3.5 h-3.5 text-[#DC2626]" />
          <Link href="/dashboard/favourites" className="hover:text-[#171717] hover:underline transition-colors">
            View {favouriteIds.length} saved event{favouriteIds.length === 1 ? '' : 's'}
          </Link>
        </div>
      </div>
    </ParticipantShell>
  );
}
