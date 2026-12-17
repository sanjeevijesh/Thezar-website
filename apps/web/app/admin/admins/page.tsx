'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Plus, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import {
  DEFAULT_DISTRICT_ADMIN_PERMISSIONS,
  type AdminPermissions,
  type District,
  type UserAccount,
} from '@/lib/types';

const PERM_LABELS: Array<{ key: keyof AdminPermissions; label: string }> = [
  { key: 'canCreateEvents', label: 'Create Events' },
  { key: 'canEditEvents', label: 'Edit Events & Forms' },
  { key: 'canPublishDirectly', label: 'Publish Directly (Skip Approval)' },
  { key: 'canModifyTicketPrices', label: 'Modify Ticket Pricing' },
  { key: 'canApproveRegistrations', label: 'Approve Registrations' },
  { key: 'canCancelEvents', label: 'Cancel Events' },
  { key: 'canSendBulkNotifications', label: 'Send Bulk Notifications' },
  { key: 'canExportParticipants', label: 'Export Participants CSV' },
  { key: 'canManageAds', label: 'Manage Ads & Popups' },
  { key: 'canManageMedia', label: 'Manage Media Library' },
  { key: 'canScanTickets', label: 'Scan QR Tickets' },
  { key: 'canSubmitRefunds', label: 'Submit Refund Requests' },
  { key: 'canViewReports', label: 'View District Reports' },
];

export default function AdminUsersManagementPage() {
  const router = useRouter();
  const [admins, setAdmins] = useState<UserAccount[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newAdmin, setNewAdmin] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    districtIds: [] as string[],
    permissions: { ...DEFAULT_DISTRICT_ADMIN_PERMISSIONS },
  });

  const load = () => {
    Promise.all([
      fetch('/api/admin/users').then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/dashboard');
          return null;
        }
        return r.json();
      }),
      fetch('/api/districts?scope=admin').then((r) => r.json()),
    ])
      .then(([uData, dData]) => {
        if (uData?.admins) setAdmins(uData.admins);
        if (dData?.districts) setDistricts(dData.districts);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newAdmin, role: 'DISTRICT_ADMIN' }),
    });
    const d = await res.json();
    if (!res.ok || !d.success) {
      setError(d.error || 'Failed to create District Admin');
    } else {
      setNotice(`District Admin account created for ${d.admin.email}.`);
      setNewAdmin({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        districtIds: [],
        permissions: { ...DEFAULT_DISTRICT_ADMIN_PERMISSIONS },
      });
      load();
    }
  };

  const patchAdmin = async (userId: string, body: Record<string, unknown>, msg: string) => {
    setError(null);
    setNotice(null);
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, ...body }),
    });
    if (res.ok) {
      setNotice(msg);
      load();
    } else {
      const d = await res.json();
      setError(d.error || 'Update failed');
    }
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
            SUPER ADMIN GOVERNANCE
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
            District Admins &amp; Permissions
          </h1>
        </div>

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

        {/* Create District Admin Form */}
        <form onSubmit={handleCreate} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-5">
          <h2 className="font-heading text-xl font-bold text-[#171717] flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#805A12]" />
            <span>Create District Admin Account</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              required
              placeholder="Full Name *"
              value={newAdmin.fullName}
              onChange={(e) => setNewAdmin({ ...newAdmin, fullName: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
            <input
              required
              type="email"
              placeholder="Official Email *"
              value={newAdmin.email}
              onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
            <input
              placeholder="Phone (optional)"
              value={newAdmin.phone}
              onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
            <input
              required
              type="password"
              placeholder="Initial Password (8+ chars) *"
              value={newAdmin.password}
              onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#171717]">Assign Districts:</p>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-3 rounded-[8px] bg-[#FAFAFA] border border-[#E2E8F0]">
              {districts.map((d) => {
                const checked = newAdmin.districtIds.includes(d.id);
                return (
                  <label key={d.id} className="inline-flex items-center gap-1.5 text-xs bg-white px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] cursor-pointer text-[#171717]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setNewAdmin({
                          ...newAdmin,
                          districtIds: e.target.checked
                            ? [...newAdmin.districtIds, d.id]
                            : newAdmin.districtIds.filter((id) => id !== d.id),
                        })
                      }
                      className="accent-[#292929]"
                    />
                    <span>{d.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#171717]">Granular Permissions:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-[#171717]">
              {PERM_LABELS.map((p) => (
                <label key={p.key} className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(newAdmin.permissions[p.key])}
                    onChange={(e) =>
                      setNewAdmin({
                        ...newAdmin,
                        permissions: { ...newAdmin.permissions, [p.key]: e.target.checked },
                      })
                    }
                    className="accent-[#292929]"
                  />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Create District Admin
          </button>
        </form>

        {/* Existing Admins List */}
        {loading ? (
          <div className="h-48 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : (
          <div className="space-y-4">
            {admins.map((a) => (
              <div key={a.id} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Shield className="w-4 h-4 text-[#805A12]" />
                      <h3 className="font-heading text-lg font-bold text-[#171717]">{a.fullName}</h3>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-[6px] bg-[#F5F5F5] text-[#292929] border border-[#E2E8F0]">
                        {a.role}
                      </span>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-[6px] font-semibold ${
                          a.isActive ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#DC2626]'
                        }`}
                      >
                        {a.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">{a.email}</p>
                  </div>

                  {a.role === 'DISTRICT_ADMIN' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          patchAdmin(a.id, { isActive: !a.isActive }, `Account ${!a.isActive ? 'activated' : 'deactivated'}.`)
                        }
                        className="px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-xs font-semibold text-[#292929] hover:bg-[#FAFAFA] cursor-pointer transition-colors"
                      >
                        {a.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          patchAdmin(a.id, { revokeSessions: true }, 'All active sessions invalidated.')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Revoke Sessions
                      </button>
                    </div>
                  )}
                </div>

                {a.role === 'DISTRICT_ADMIN' && (
                  <>
                    <div className="text-xs text-[#64748B]">
                      <strong className="text-[#171717]">Assigned Districts:</strong>{' '}
                      {(a.districtIds || [])
                        .map((id) => districts.find((d) => d.id === id)?.name || id)
                        .join(', ') || 'None'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 pt-3 border-t border-[#E2E8F0] text-[#171717]">
                      {PERM_LABELS.map((p) => {
                        const enabled = Boolean(a.permissions?.[p.key]);
                        return (
                          <label key={p.key} className="inline-flex items-center gap-2 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={(e) =>
                                patchAdmin(
                                  a.id,
                                  { permissions: { [p.key]: e.target.checked } },
                                  `Updated permission "${p.label}" for ${a.fullName}.`
                                )
                              }
                              className="accent-[#292929]"
                            />
                            <span>{p.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
