'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, BarChart3, Megaphone, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { AdvertisementCampaign } from '@/lib/types';

export default function AdminAdvertisementsPage() {
  const [campaigns, setCampaigns] = useState<AdvertisementCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    fetch('/api/advertisements?scope=admin')
      .then((r) => r.json())
      .then((d) => {
        if (d?.campaigns) setCampaigns(d.campaigns);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (c: AdvertisementCampaign) => {
    setNotice(null);
    const res = await fetch('/api/advertisements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...c, isActive: !c.isActive }),
    });
    if (res.ok) {
      setNotice(`Campaign "${c.name}" ${!c.isActive ? 'activated' : 'paused'}.`);
      load();
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              CAMPAIGNS &amp; PROMOTIONAL POPUPS
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Advertisement Management
            </h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/admin/advertisements/analytics"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white hover:bg-[#FAFAFA] text-[#292929] text-xs font-semibold transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              Analytics
            </Link>
            <Link
              href="/admin/advertisements/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Ad / Popup
            </Link>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <div className="h-48 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : campaigns.length === 0 ? (
          <div className="bg-white rounded-[12px] p-10 text-center border border-[#E2E8F0] space-y-3">
            <Megaphone className="w-8 h-8 text-[#805A12] mx-auto" />
            <p className="text-sm text-[#64748B]">
              No promotional banners or popups configured yet. Create your first event poster popup!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {campaigns.map((c) => (
              <div key={c.id} className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-[6px] bg-[#F5F5F5] text-[#292929] border border-[#E2E8F0]">
                      {c.adType} • Priority {c.priority}
                    </span>
                    <h2 className="font-heading text-lg font-bold text-[#171717] mt-1.5">{c.name}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleActive(c)}
                    className={`px-3 py-1 rounded-[6px] text-xs font-semibold border cursor-pointer transition-colors ${
                      c.isActive
                        ? 'bg-[#DCFCE7] text-[#15803D] border-[#15803D]/25'
                        : 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                </div>
                {c.heading && <p className="text-sm font-medium text-[#171717]">{c.heading}</p>}
                <p className="text-xs text-[#64748B]">
                  Target Pages: {c.targetPages.join(', ')} • Frequency: {c.frequency}
                </p>
                <div className="pt-2">
                  <Link href={`/admin/advertisements/${c.id}`} className="text-xs font-semibold text-[#805A12] hover:underline">
                    Edit Campaign
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
