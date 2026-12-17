'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export function DistrictFormEditor({ districtId }: { districtId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(districtId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    code: '',
    name: '',
    tamilName: '',
    slug: '',
    zone: 'South',
    state: 'Tamil Nadu',
    headquarters: '',
    description: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    isActive: true,
    isPublic: true,
    displayOrder: 0,
  });

  useEffect(() => {
    if (!districtId) return;
    fetch('/api/districts?scope=admin')
      .then((r) => r.json())
      .then((d) => {
        const match = (d?.districts || []).find((x: any) => x.id === districtId);
        if (match) {
          setForm({
            code: match.code || '',
            name: match.name || '',
            tamilName: match.tamilName || '',
            slug: match.slug || '',
            zone: match.zone || 'South',
            state: match.state || 'Tamil Nadu',
            headquarters: match.headquarters || '',
            description: match.description || '',
            contactName: match.contactName || '',
            contactPhone: match.contactPhone || '',
            contactEmail: match.contactEmail || '',
            isActive: match.isActive !== false,
            isPublic: match.isPublic !== false,
            displayOrder: match.displayOrder || 0,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [districtId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch('/api/districts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(districtId ? { id: districtId } : {}),
          ...form,
          slug: form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save district.');
      } else {
        setSaved(true);
        if (!districtId) router.push('/admin/districts');
      }
    } catch {
      setError('Network error saving district.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            {districtId ? 'Edit District' : 'Create New District'}
          </h1>
          <Link href="/admin/districts" className="text-xs font-semibold text-[#292929] hover:text-[#805A12] hover:underline">
            Back to Districts
          </Link>
        </div>

        {loading ? (
          <div className="h-48 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            {error && (
              <div className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-sm flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {saved && (
              <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>District saved!</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">District Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Tamil Name</label>
                <input
                  value={form.tamilName}
                  onChange={(e) => setForm({ ...form, tamilName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">District Code (2-10 chars) *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. TVL"
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">URL Slug *</label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                  placeholder="e.g. tirunelveli"
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Zone *</label>
                <input
                  required
                  value={form.zone}
                  onChange={(e) => setForm({ ...form, zone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">State *</label>
                <input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Contact Phone</label>
                <input
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Contact Email</label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2 text-sm text-[#171717]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Active District</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Publicly Visible</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              {saving ? 'Saving...' : 'Save District'}
            </button>
          </form>
        )}
      </div>
    </AdminShell>
  );
}

export default function NewDistrictPage() {
  return <DistrictFormEditor />;
}
