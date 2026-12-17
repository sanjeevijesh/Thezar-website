'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { AdCampaignType, District, ThezarEvent } from '@/lib/types';

const AD_TYPES: AdCampaignType[] = [
  'CENTERED_POPUP',
  'FULLSCREEN_POPUP',
  'HOMEPAGE_BANNER',
  'INLINE_BANNER',
  'FLOATING_CARD',
  'ANNOUNCEMENT_BAR',
  'MOBILE_BOTTOM_SHEET',
  'EXIT_INTENT_POPUP',
];

export function AdCampaignEditor({ campaignId }: { campaignId?: string }) {
  const router = useRouter();
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: '',
    eventId: '',
    districtId: '',
    adType: 'CENTERED_POPUP' as AdCampaignType,
    desktopPosterUrl: '/images/cake-thiruvila/hero-cake.jpg',
    mobilePosterUrl: '/images/cake-thiruvila/hero-cake.jpg',
    heading: '',
    description: '',
    ctaText: 'Register Now',
    ctaHref: '/events',
    targetPagesText: '/, /events',
    priority: 10,
    displayDelayMs: 1500,
    frequency: 'ONCE_PER_SESSION' as any,
    startAt: '',
    endAt: '',
    isActive: true,
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/events?scope=admin').then((r) => r.json()),
      fetch('/api/districts?scope=admin').then((r) => r.json()),
      campaignId ? fetch('/api/advertisements?scope=admin').then((r) => r.json()) : Promise.resolve(null),
    ]).then(([eData, dData, aData]) => {
      if (eData?.events) setEvents(eData.events);
      if (dData?.districts) setDistricts(dData.districts);
      if (campaignId && aData?.campaigns) {
        const match = aData.campaigns.find((c: any) => c.id === campaignId);
        if (match) {
          setForm({
            name: match.name || '',
            eventId: match.eventId || '',
            districtId: match.districtId || '',
            adType: match.adType || 'CENTERED_POPUP',
            desktopPosterUrl: match.desktopPosterUrl || '',
            mobilePosterUrl: match.mobilePosterUrl || '',
            heading: match.heading || '',
            description: match.description || '',
            ctaText: match.ctaText || 'Register Now',
            ctaHref: match.ctaHref || '/events',
            targetPagesText: (match.targetPages || ['/']).join(', '),
            priority: match.priority ?? 10,
            displayDelayMs: match.displayDelayMs ?? 1500,
            frequency: match.frequency || 'ONCE_PER_SESSION',
            startAt: match.startAt ? match.startAt.slice(0, 16) : '',
            endAt: match.endAt ? match.endAt.slice(0, 16) : '',
            isActive: match.isActive !== false,
          });
        }
      }
    });
  }, [campaignId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    const res = await fetch('/api/advertisements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(campaignId ? { id: campaignId } : {}),
        ...form,
        eventId: form.eventId || null,
        districtId: form.districtId || null,
        targetPages: form.targetPagesText.split(',').map((s) => s.trim()).filter(Boolean),
        startAt: form.startAt ? new Date(form.startAt).toISOString() : null,
        endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
      }),
    });
    const d = await res.json();
    if (!res.ok || !d.success) {
      setError(d.error || 'Failed to save campaign');
    } else {
      setSaved(true);
      if (!campaignId) router.push('/admin/advertisements');
    }
  };

  return (
    <AdminShell>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            {campaignId ? 'Edit Advertisement Campaign' : 'Create Advertisement / Popup'}
          </h1>
          <Link href="/admin/advertisements" className="text-xs font-semibold text-[#292929] hover:text-[#805A12] hover:underline">
            Back to Campaigns
          </Link>
        </div>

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
              <span>Campaign saved!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Campaign Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Advertisement Type *</label>
              <select value={form.adType} onChange={(e) => setForm({ ...form, adType: e.target.value as any })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
                {AD_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Associated Event (Optional)</label>
              <select value={form.eventId} onChange={(e) => setForm({ ...form, eventId: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
                <option value="">Platform-wide</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Target District (Required for District Admins)</label>
              <select value={form.districtId} onChange={(e) => setForm({ ...form, districtId: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
                <option value="">All Districts</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Heading</label>
              <input value={form.heading} onChange={(e) => setForm({ ...form, heading: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">CTA Button Text &amp; Link</label>
              <div className="flex gap-2">
                <input value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} className="w-1/2 px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                <input value={form.ctaHref} onChange={(e) => setForm({ ...form, ctaHref: e.target.value })} className="w-1/2 px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#171717]">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Desktop Poster URL</label>
              <input value={form.desktopPosterUrl} onChange={(e) => setForm({ ...form, desktopPosterUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Target Pages (comma-separated, * for all)</label>
              <input value={form.targetPagesText} onChange={(e) => setForm({ ...form, targetPagesText: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Start Date/Time (Optional)</label>
              <input type="datetime-local" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Expiry Date/Time (Optional)</label>
              <input type="datetime-local" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
              <option value="ONCE_PER_SESSION">Once per Session</option>
              <option value="ONCE_PER_DAY">Once per Day</option>
              <option value="ONCE_PER_CAMPAIGN">Once per Campaign</option>
              <option value="EVERY_VISIT">Every Visit</option>
            </select>
            <input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })} placeholder="Priority" className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
            <label className="inline-flex items-center gap-2 text-sm text-[#171717] cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-[#292929]" />
              <span>Active Campaign</span>
            </label>
          </div>

          <button type="submit" className="px-6 py-3 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors">
            Save Advertisement Campaign
          </button>
        </form>
      </div>
    </AdminShell>
  );
}

export default function NewAdCampaignPage() {
  return <AdCampaignEditor />;
}
