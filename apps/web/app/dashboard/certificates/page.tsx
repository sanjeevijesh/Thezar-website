'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Award } from 'lucide-react';
import { ParticipantShell } from '@/components/ParticipantShell';
import type { EventCertificate, ThezarEvent } from '@/lib/types';

export default function ParticipantCertificatesPage() {
  const router = useRouter();
  const [certs, setCerts] = useState<EventCertificate[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tickets/mine')
      .then((r) => {
        if (r.status === 401) {
          router.push('/login?next=/dashboard/certificates');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success) {
          setCerts(d.certificates || []);
          setEvents(d.events || []);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <ParticipantShell>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Participation Certificates
        </h1>
        {loading ? (
          <div className="h-40 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : certs.length === 0 ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-center space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <Award className="w-8 h-8 text-[#805A12] mx-auto" />
            <p className="text-sm text-[#64748B]">
              Certificates issued after verified event participation will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {certs.map((c) => {
              const evt = events.find((e) => e.id === c.eventId);
              return (
                <div key={c.id} className="bg-white rounded-[12px] p-6 border-2 border-[#E9B44C] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-2">
                  <span className="font-mono text-xs font-bold text-[#805A12]">{c.certificateCode}</span>
                  <h2 className="font-heading text-xl font-bold text-[#171717]">{evt?.name || 'THEZAR Event'}</h2>
                  <p className="text-sm text-[#292929]">{c.participantName} ({c.certificateType})</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ParticipantShell>
  );
}
