'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/AdminShell';

export default function AdCampaignAnalyticsPage() {
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/advertisements?scope=admin&analytics=1')
      .then((r) => r.json())
      .then((d) => {
        if (d?.analytics) setRows(d.analytics);
      });
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Advertisement Campaign Analytics
          </h1>
          <Link href="/admin/advertisements" className="text-xs font-semibold text-[#292929] hover:text-[#805A12] hover:underline">
            Back to Campaigns
          </Link>
        </div>

        <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Campaign</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Impressions</th>
                <th className="px-4 py-3 font-semibold">Clicks</th>
                <th className="px-4 py-3 font-semibold">CTR</th>
                <th className="px-4 py-3 font-semibold">Dismissals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {rows.map((r) => (
                <tr key={r.campaign.id} className="hover:bg-[#FAFAFA]/70">
                  <td className="px-4 py-3 font-semibold text-[#171717]">{r.campaign.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{r.campaign.adType}</td>
                  <td className="px-4 py-3 text-[#292929]">{r.impressions}</td>
                  <td className="px-4 py-3 text-[#292929]">{r.clicks}</td>
                  <td className="px-4 py-3 font-semibold text-[#171717]">{r.ctrPercent}%</td>
                  <td className="px-4 py-3 text-[#64748B]">{r.dismissals}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
