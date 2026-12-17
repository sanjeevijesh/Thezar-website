'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import type { AuditLog } from '@/lib/types';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [actionFilter, setActionFilter] = useState('');

  const load = (action = actionFilter) => {
    const qs = action ? `?action=${encodeURIComponent(action)}` : '';
    fetch(`/api/admin/audit-logs${qs}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.auditLogs) setLogs(d.auditLogs);
      });
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Administrative Audit Logs
          </h1>
          <div className="flex gap-2">
            <input
              type="search"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              placeholder="Filter by action (e.g. EVENT_CREATED)"
              className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs sm:text-sm"
            />
            <button
              type="button"
              onClick={() => load()}
              className="px-4 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Filter
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[12px] border border-[#E2E8F0] overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAFA] border-b border-[#E2E8F0] text-[#64748B] uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-[#FAFAFA]/70">
                  <td className="px-4 py-3 whitespace-nowrap text-[#64748B]">{new Date(l.createdAt).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#171717]">{l.action}</td>
                  <td className="px-4 py-3 text-[#292929]">{l.actorRole || '-'}</td>
                  <td className="px-4 py-3 text-[#292929]">{l.entityType} {l.entityId ? `(${l.entityId.slice(0, 8)})` : ''}</td>
                  <td className="px-4 py-3 font-mono max-w-md truncate text-[#64748B]">{JSON.stringify(l.details)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
