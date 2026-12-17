'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Trash2, CheckCircle2, Eye, Sliders } from 'lucide-react';
import Link from 'next/link';
import { AdminShell } from '@/components/AdminShell';
import { MediaPickerField } from '@/components/admin/MediaPickerModal';
import type { HeroBanner, HeroSettings, ThezarEvent } from '@/lib/types';

const DEFAULT_NEW_BANNER: Omit<HeroBanner, 'id'> = {
  title: '',
  subtitle: '',
  tamilSubtitle: '',
  description: '',
  bannerType: 'FEATURED_EVENT',
  desktopImageUrl: '/images/cake-thiruvila/hero-cake.jpg',
  mobileImageUrl: '/images/cake-thiruvila/hero-cake.jpg',
  focalPoint: 'center',
  ctaLabel: 'Explore Event',
  ctaHref: '/events',
  eventId: null,
  displayOrder: 1,
  isFeatured: true,
  isVisible: true,
  status: 'PUBLISHED',
};

export default function AdminHeroBannersPage() {
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [settings, setSettings] = useState<HeroSettings | null>(null);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [editing, setEditing] = useState<Partial<HeroBanner> | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    Promise.all([
      fetch('/api/cms/hero-banners?scope=admin').then((r) => r.json()),
      fetch('/api/events').then((r) => r.json()),
    ]).then(([hb, ev]) => {
      if (hb?.banners) setBanners(hb.banners);
      if (hb?.settings) setSettings(hb.settings);
      if (ev?.events) setEvents(ev.events);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    const res = await fetch('/api/cms/hero-banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ banner: editing }),
    });
    const d = await res.json();
    setSaving(false);
    if (!res.ok || !d.success) {
      setError(d.error || 'Failed to save hero banner');
    } else {
      setNotice(`Saved hero banner "${d.banner.title}" and revalidated homepage.`);
      setEditing(null);
      load();
    }
  };

  const saveCarouselSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setNotice(null);
    const res = await fetch('/api/cms/hero-banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SAVE_SETTINGS', settings }),
    });
    setSaving(false);
    if (res.ok) setNotice('Carousel animation & autoplay settings saved.');
  };

  const moveBanner = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= banners.length) return;
    const next = [...banners];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setBanners(next);
    await fetch('/api/cms/hero-banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'REORDER', orderedIds: next.map((b) => b.id) }),
    });
    setNotice('Banner order updated.');
  };

  const deleteBanner = async (id: string) => {
    await fetch(`/api/cms/hero-banners?id=${id}`, { method: 'DELETE' });
    setNotice('Banner removed.');
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              HOMEPAGE 3D CAROUSEL
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Hero Banner Manager
            </h1>
          </div>
          <div className="flex gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#171717]"
            >
              <Eye className="w-4 h-4" /> Preview Homepage
            </Link>
            <button
              type="button"
              onClick={() => setEditing({ ...DEFAULT_NEW_BANNER, displayOrder: banners.length + 1 })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Hero Banner
            </button>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-sm">
            {error}
          </div>
        )}

        {/* Banner Drawer / Form */}
        {editing && (
          <form
            onSubmit={saveBanner}
            className="bg-white rounded-[12px] p-6 border-2 border-[#E9B44C] shadow-md space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#171717]">
                {editing.id ? 'Edit Hero Banner' : 'Create Hero Banner'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-xs font-semibold text-[#64748B] hover:text-[#171717] cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Banner Title *</label>
                <input
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Subtitle / Location</label>
                <input
                  value={editing.subtitle || ''}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
                />
              </div>
              <MediaPickerField
                label="Desktop Banner Photograph *"
                value={editing.desktopImageUrl || ''}
                category="HERO_BANNER"
                onChange={(url) => setEditing({ ...editing, desktopImageUrl: url })}
              />
              <MediaPickerField
                label="Mobile Banner Photograph"
                value={editing.mobileImageUrl || ''}
                category="HERO_BANNER"
                onChange={(url) => setEditing({ ...editing, mobileImageUrl: url })}
              />
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Banner Type</label>
                <select
                  value={editing.bannerType || 'FEATURED_EVENT'}
                  onChange={(e) => setEditing({ ...editing, bannerType: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="FEATURED_EVENT">Featured Event</option>
                  <option value="UPCOMING_EVENT">Upcoming Event</option>
                  <option value="PROMOTIONAL">Promotional Banner</option>
                  <option value="BRAND">General Brand Banner</option>
                  <option value="ANNOUNCEMENT">Special Announcement</option>
                  <option value="SPONSORED">Sponsored Promotion</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Linked Event</label>
                <select
                  value={editing.eventId || ''}
                  onChange={(e) => setEditing({ ...editing, eventId: e.target.value || null })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="">None (Custom Destination)</option>
                  {events.map((evt) => (
                    <option key={evt.id} value={evt.id}>
                      {evt.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Primary CTA Label</label>
                <input
                  value={editing.ctaLabel || ''}
                  onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">CTA URL</label>
                <input
                  value={editing.ctaHref || ''}
                  onChange={(e) => setEditing({ ...editing, ctaHref: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Status</label>
                <select
                  value={editing.status || 'PUBLISHED'}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Image Focal Point</label>
                <select
                  value={editing.focalPoint || 'center'}
                  onChange={(e) => setEditing({ ...editing, focalPoint: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="center">Center</option>
                  <option value="top">Top (Preserve Faces)</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Schedule Start (Optional)</label>
                <input
                  type="datetime-local"
                  value={editing.startAt ? editing.startAt.slice(0, 16) : ''}
                  onChange={(e) => setEditing({ ...editing, startAt: e.target.value ? new Date(e.target.value).toISOString() : null })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Schedule End (Optional)</label>
                <input
                  type="datetime-local"
                  value={editing.endAt ? editing.endAt.slice(0, 16) : ''}
                  onChange={(e) => setEditing({ ...editing, endAt: e.target.value ? new Date(e.target.value).toISOString() : null })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Short Description</label>
              <textarea
                rows={2}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isVisible !== false}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Visible on Website</span>
              </label>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Hero Banner'}
              </button>
            </div>
          </form>
        )}

        {/* Active Hero Banners List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {banners.map((b, idx) => (
            <div
              key={b.id}
              className="bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col"
            >
              <div className="relative h-44 bg-[#F5F5F5]">
                <img src={b.desktopImageUrl} alt={b.title} className="w-full h-full object-cover" />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-white/95 text-[10px] font-bold uppercase text-[#171717]">
                  #{idx + 1} · {b.status}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#805A12]">
                    {b.bannerType}
                  </p>
                  <h2 className="font-heading text-base font-bold text-[#171717]">{b.title}</h2>
                  {b.subtitle && <p className="text-xs text-[#64748B]">{b.subtitle}</p>}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBanner(idx, -1)}
                      className="p-1.5 rounded border border-[#E2E8F0] hover:bg-[#FAFAFA] cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBanner(idx, 1)}
                      className="p-1.5 rounded border border-[#E2E8F0] hover:bg-[#FAFAFA] cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(b)}
                      className="px-3 py-1 rounded bg-[#292929] text-white text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBanner(b.id)}
                      className="p-1.5 rounded border border-[#FECACA] text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
                      aria-label="Delete banner"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Carousel Settings */}
        {settings && (
          <form
            onSubmit={saveCarouselSettings}
            className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-sm space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#805A12]" />
              <span>3D Coverflow Carousel Settings</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-[#171717] block">Autoplay Interval (ms)</label>
                <input
                  type="number"
                  min={1500}
                  max={15000}
                  step={500}
                  value={settings.autoplayIntervalMs}
                  onChange={(e) => setSettings({ ...settings, autoplayIntervalMs: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[#171717] block">Transition Duration (ms)</label>
                <input
                  type="number"
                  min={200}
                  max={2000}
                  step={50}
                  value={settings.transitionDurationMs}
                  onChange={(e) => setSettings({ ...settings, transitionDurationMs: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[#171717] block">Coverflow Depth (0–3)</label>
                <input
                  type="number"
                  min={0}
                  max={3}
                  value={settings.coverflowIntensity}
                  onChange={(e) => setSettings({ ...settings, coverflowIntensity: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                />
              </div>
              <div className="flex flex-wrap gap-3 items-center pt-4">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoplayEnabled}
                    onChange={(e) => setSettings({ ...settings, autoplayEnabled: e.target.checked })}
                    className="accent-[#292929]"
                  />
                  <span>Autoplay</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.pauseOnHover}
                    onChange={(e) => setSettings({ ...settings, pauseOnHover: e.target.checked })}
                    className="accent-[#292929]"
                  />
                  <span>Pause on Hover</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.showArrows}
                    onChange={(e) => setSettings({ ...settings, showArrows: e.target.checked })}
                    className="accent-[#292929]"
                  />
                  <span>Arrows</span>
                </label>
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer"
            >
              Save Carousel Settings
            </button>
          </form>
        )}
      </div>
    </AdminShell>
  );
}
