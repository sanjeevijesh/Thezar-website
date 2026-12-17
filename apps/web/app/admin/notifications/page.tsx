'use client';

import React, { useEffect, useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { District, ThezarEvent } from '@/lib/types';

export default function AdminNotificationsPage() {
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [eventId, setEventId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP'>('IN_APP');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((r) => r.json())
      .then((d) => {
        if (d?.events) setEvents(d.events);
        if (d?.districts) setDistricts(d.districts);
      });
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const res = await fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: eventId || undefined,
        districtId: districtId || undefined,
        title,
        message,
        channel,
      }),
    });
    const d = await res.json();
    if (!res.ok || !d.success) {
      setError(d.error || 'Failed to dispatch notifications');
    } else {
      setNotice(`Dispatched to ${d.dispatchedCount} registered participant(s).`);
      setTitle('');
      setMessage('');
    }
  };

  return (
    <AdminShell>
      <div className="max-w-2xl space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Notifications &amp; Participant Broadcasts
        </h1>

        <form onSubmit={handleSend} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          {error && (
            <div className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-sm flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
              <option value="">All Events</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.name}</option>
              ))}
            </select>
            <select value={districtId} onChange={(e) => setDistrictId(e.target.value)} className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <select value={channel} onChange={(e) => setChannel(e.target.value as any)} className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
              <option value="IN_APP">In-App Notification</option>
              <option value="EMAIL">Email (if configured)</option>
              <option value="SMS">SMS (if configured)</option>
              <option value="WHATSAPP">WhatsApp (if configured)</option>
            </select>
          </div>

          <input
            required
            placeholder="Notification Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
          />
          <textarea
            required
            rows={4}
            placeholder="Message to registered participants..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
          />
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors">
            <Send className="w-4 h-4 text-[#E9B44C]" />
            Send Notification
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
