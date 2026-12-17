'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, MapPin, Edit3 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { District } from '@/lib/types';

interface DistrictWithStats extends District {
  stats?: {
    totalEvents: number;
    upcomingEvents: number;
    totalRegistrations: number;
    confirmedRegistrations: number;
    capturedPaise: number;
    attendancePercentage: number;
  };
}

export default function AdminDistrictsPage() {
  const router = useRouter();
  const [districts, setDistricts] = useState<DistrictWithStats[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/districts?scope=admin&includeStats=true')
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/dashboard');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.districts) setDistricts(d.districts);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filtered = districts.filter((d) => {
    const q = search.trim().toLowerCase();
    return !q || d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q);
  });

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              MULTI-DISTRICT MANAGEMENT
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Districts ({districts.length})
            </h1>
          </div>
          <Link
            href="/admin/districts/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[44px] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add District</span>
          </Link>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search districts by name or code..."
          className="w-full max-w-md px-4 py-2.5 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
        />

        {loading ? (
          <div className="h-48 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : (
          <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">District</th>
                  <th className="px-4 py-3 font-semibold">Zone / State</th>
                  <th className="px-4 py-3 font-semibold">Events</th>
                  <th className="px-4 py-3 font-semibold">Registrations</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FAFAFA]/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#171717]">{d.code}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#171717] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#805A12]" />
                        {d.name}
                      </p>
                      {d.tamilName && <p className="font-tamil text-xs text-[#64748B]">{d.tamilName}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">
                      {d.zone} • {d.state}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#171717]">{d.stats?.totalEvents || 0}</td>
                    <td className="px-4 py-3 text-xs text-[#292929]">
                      {d.stats?.confirmedRegistrations || 0} / {d.stats?.totalRegistrations || 0}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`px-2.5 py-0.5 rounded-[6px] font-semibold ${
                          d.isActive ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {d.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/districts/${d.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#292929] hover:text-[#805A12] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
