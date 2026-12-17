'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { ContactEnquiry } from '@/lib/types';

export default function AdminEnquiriesPage() {
  const router = useRouter();
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    fetch('/api/enquiries')
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.enquiries) {
          setEnquiries(d.enquiries);
          const initNotes: Record<string, string> = {};
          d.enquiries.forEach((eq: ContactEnquiry) => {
            initNotes[eq.id] = eq.adminNotes || '';
          });
          setNotesDraft(initNotes);
        }
      });
  };

  useEffect(() => {
    load();
  }, []);

  const updateEnquiry = async (enquiryId: string, status?: string, adminNotes?: string) => {
    setNotice(null);
    await fetch('/api/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enquiryId, status, adminNotes }),
    });
    setNotice('Enquiry updated.');
    load();
  };

  const filtered = enquiries.filter((eq) => {
    if (statusFilter !== 'ALL' && eq.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      eq.subject.toLowerCase().includes(q) ||
      eq.fullName.toLowerCase().includes(q) ||
      eq.email.toLowerCase().includes(q) ||
      eq.message.toLowerCase().includes(q)
    );
  });

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
            SECRETARIAT SUPPORT DESK
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1">
            Contact Enquiries ({enquiries.length})
          </h1>
        </div>

        {notice && (
          <div className="p-3 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-xs font-semibold flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or subject..."
              className="w-full pl-9 pr-3 py-2 rounded-[8px] border border-[#E2E8F0] text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-xs bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-sm text-[#64748B]">
            No matching contact enquiries found.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((eq) => (
              <div
                key={eq.id}
                className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-[#171717]">{eq.subject}</h2>
                    <p className="text-xs text-[#64748B]">
                      {eq.fullName} · {eq.phone} · {eq.email} ({eq.category})
                    </p>
                  </div>
                  <select
                    value={eq.status}
                    onChange={(e) => updateEnquiry(eq.id, e.target.value)}
                    className="px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] text-xs bg-[#FAFAFA] text-[#171717] font-semibold"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
                <p className="text-sm text-[#292929] leading-relaxed">{eq.message}</p>
                <div className="flex gap-2 pt-2 border-t border-[#E2E8F0]">
                  <input
                    value={notesDraft[eq.id] ?? ''}
                    onChange={(e) => setNotesDraft({ ...notesDraft, [eq.id]: e.target.value })}
                    placeholder="Internal Secretariat resolution notes..."
                    className="flex-1 px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => updateEnquiry(eq.id, undefined, notesDraft[eq.id] || '')}
                    className="px-3.5 py-1.5 rounded-[8px] bg-[#292929] text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
