'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { ParticipantShell } from '@/components/ParticipantShell';
import type { ThezarEvent } from '@/lib/types';

export default function ParticipantDiscoverEventsPage() {
  const [events, setEvents] = useState<ThezarEvent[]>([]);

  useEffect(() => {
    fetch('/api/events')
      .then((r) => r.json())
      .then((d) => {
        if (d?.events) setEvents(d.events);
      });
  }, []);

  return (
    <ParticipantShell>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Discover THEZAR Events
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map((evt) => (
            <div key={evt.id} className="bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between group">
              <div>
                <div className="overflow-hidden">
                  <img
                    src={evt.thumbnailUrl || evt.coverImageUrl || '/hero-stage.jpg'}
                    alt={evt.name}
                    className="w-full h-44 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <h2 className="font-heading text-xl font-bold text-[#171717]">{evt.name}</h2>
                  <p className="text-xs text-[#64748B] line-clamp-2">{evt.shortDescription || evt.description}</p>
                  <div className="text-xs text-[#292929] flex flex-wrap gap-4 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#805A12]" />
                      {evt.eventDate || 'TBA'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#805A12]" />
                      {evt.venueName || 'TBA'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="px-5 pb-5 flex gap-2">
                <Link href={`/events/${evt.slug}`} className="flex-1 text-center py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold transition-colors">
                  View Event
                </Link>
                {evt.registrationEnabled && evt.lifecycleStatus === 'PUBLISHED' && (
                  <Link href={`/events/${evt.slug}/register`} className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors">
                    <span>Register</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </ParticipantShell>
  );
}
