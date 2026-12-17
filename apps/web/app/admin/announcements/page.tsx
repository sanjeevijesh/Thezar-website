'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminShell } from '@/components/AdminShell';
import type { Announcement } from '@/lib/types';

export default function AdminAnnouncementsPage() {
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'PUBLISHED' | 'DRAFT'>('PUBLISHED');

  const load = () => {
    fetch('/api/admin/overview')
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.announcements) setAnnouncements(d.announcements);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'CREATE_ANNOUNCEMENT',
        payload: { title, message, status, isPinned: true },
      }),
    });
    setTitle('');
    setMessage('');
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-8 max-w-3xl">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Announcement Management
        </h1>

        <form
          onSubmit={handleCreate}
          className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-[#171717]">Publish Announcement</h2>
          <input
            type="text"
            required
            placeholder="Announcement title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Announcement message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
          />
          <div className="flex items-center gap-3">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white"
            >
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
            </select>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              Save Announcement
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {announcements.map((a) => (
            <div
              key={a.id}
              className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-[#171717]">{a.title}</h3>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] border border-[#E9B44C]/40">
                  {a.status}
                </span>
              </div>
              <p className="text-sm text-[#64748B]">{a.message}</p>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
