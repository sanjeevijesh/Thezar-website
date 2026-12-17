'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, ArrowRight } from 'lucide-react';
import { ParticipantShell } from '@/components/ParticipantShell';
import type { ThezarEvent } from '@/lib/types';

export default function ParticipantFavouritesPage() {
  const router = useRouter();
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [favIds, setFavIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tickets/mine')
      .then((r) => {
        if (r.status === 401) {
          router.push('/login?next=/dashboard/favourites');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success) {
          setEvents(d.events || []);
          setFavIds(d.favouriteIds || []);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const savedEvents = events.filter((e) => favIds.includes(e.id));

  return (
    <ParticipantShell>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Saved Events
        </h1>
        {loading ? (
          <div className="h-40 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : savedEvents.length === 0 ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-center space-y-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <Heart className="w-8 h-8 text-[#805A12] mx-auto" />
            <p className="text-sm text-[#64748B]">You have not saved any favourite events yet.</p>
            <Link href="/events" className="inline-block px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors">
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {savedEvents.map((e) => (
              <div key={e.id} className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
                <h2 className="font-heading text-xl font-bold text-[#171717]">{e.name}</h2>
                <p className="text-xs text-[#64748B]">{e.venueName || 'Venue TBA'}</p>
                <Link
                  href={`/events/${e.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#805A12] hover:underline"
                >
                  <span>View Event</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </ParticipantShell>
  );
}
