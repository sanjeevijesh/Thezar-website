'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminShell } from '@/components/AdminShell';
import type { AttendanceRecord } from '@/lib/types';

export default function AdminAttendancePage() {
  const router = useRouter();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.attendance) setAttendance(d.attendance);
      });
  }, [router]);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Attendance Management
          </h1>
          <Link
            href="/admin/scanner"
            className="px-4 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
          >
            Open QR Scanner
          </Link>
        </div>

        <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {attendance.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              No participants checked in yet.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reg ID</th>
                  <th className="px-4 py-3 font-semibold">Participant</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Checked In At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {attendance.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAFAFA]/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#171717]">
                      {a.registrationCode}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#171717]">{a.participantName}</td>
                    <td className="px-4 py-3 text-xs text-[#292929]">{a.categoryName || '-'}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">{a.checkInMethod}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">
                      {new Date(a.checkedInAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
