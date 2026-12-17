'use client';

import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { ParticipantShell } from '@/components/ParticipantShell';
import type { Announcement } from '@/lib/types';

export default function ParticipantNotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    fetch('/api/events')
      .then((r) => r.json())
      .then((d) => {
        if (d?.announcements) setAnnouncements(d.announcements);
      });
  }, []);

  return (
    <ParticipantShell>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Notifications &amp; Announcements
        </h1>

        {announcements.length === 0 ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-sm text-[#64748B]">
            No published announcements yet.
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#805A12]" />
                    <span>{a.title}</span>
                  </h2>
                  {a.publishedAt && (
                    <span className="text-xs text-[#64748B]">
                      {new Date(a.publishedAt).toLocaleDateString('en-IN')}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#64748B] leading-relaxed">{a.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </ParticipantShell>
  );
}
