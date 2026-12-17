'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, Plus, FolderPlus } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { MediaPickerField } from '@/components/admin/MediaPickerModal';
import type { CmsSection, GalleryAlbum, ThezarEvent } from '@/lib/types';

export default function AdminGalleryCmsPage() {
  const [heroCfg, setHeroCfg] = useState({
    eyebrow: 'THE WORLD OF THEZAR',
    heading: 'More Moments.\nMore Memories.',
    description:
      'Every photograph holds a story. Every experience leaves a memory. Discover the extraordinary moments that brought us together.',
    ctaLabel: 'Discover the Collection',
    microcopy: 'Captured with passion. Remembered forever.',
    rowsCount: 6,
    diagonalAngle: -15,
    animationEnabled: true,
    pauseOnHover: true,
    isVisible: true,
  });

  const [archiveCfg, setArchiveCfg] = useState({
    eyebrow: 'THE MEMORY ARCHIVE',
    heading: 'Moments Worth Remembering.',
    description:
      'Every photograph tells a story. Explore the celebrations, creativity and extraordinary experiences that bring the world of THEZAR to life.',
    defaultLayout: 'masonry' as 'masonry' | 'grid',
    enableParallax: true,
    enableMaskReveal: true,
    isVisible: true,
  });

  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [newAlbum, setNewAlbum] = useState({
    name: '',
    description: '',
    coverImageUrl: '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
    eventId: '',
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    Promise.all([
      fetch('/api/cms/pages?slug=gallery&preview=1').then((r) => r.json()),
      fetch('/api/gallery?scope=admin').then((r) => r.json()),
      fetch('/api/events').then((r) => r.json()),
    ]).then(([cmsRes, galRes, evtRes]) => {
      if (galRes?.albums) setAlbums(galRes.albums);
      if (evtRes?.events) setEvents(evtRes.events);
      const secs: CmsSection[] = cmsRes?.sections || [];
      const h = secs.find((s) => s.internalName === 'gallery_hero');
      if (h) {
        const cj = (h.contentJson || {}) as any;
        setHeroCfg((prev) => ({
          ...prev,
          eyebrow: h.subheading || prev.eyebrow,
          heading: h.heading || prev.heading,
          description: h.description || prev.description,
          ctaLabel: h.buttonText || prev.ctaLabel,
          microcopy: cj.microcopy || prev.microcopy,
          rowsCount: cj.rowsCount ?? prev.rowsCount,
          diagonalAngle: cj.diagonalAngle ?? prev.diagonalAngle,
          animationEnabled: cj.animationEnabled !== false,
          pauseOnHover: cj.pauseOnHover !== false,
          isVisible: h.isVisible,
        }));
      }
      const m = secs.find((s) => s.internalName === 'memory_archive');
      if (m) {
        const cj = (m.contentJson || {}) as any;
        setArchiveCfg((prev) => ({
          ...prev,
          eyebrow: m.subheading || prev.eyebrow,
          heading: m.heading || prev.heading,
          description: m.description || prev.description,
          defaultLayout: cj.defaultLayout === 'grid' ? 'grid' : 'masonry',
          enableParallax: cj.enableParallax !== false,
          enableMaskReveal: cj.enableMaskReveal !== false,
          isVisible: m.isVisible,
        }));
      }
    });
  };

  useEffect(() => {
    load();
  }, []);

  const saveGalleryCms = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const r1 = await fetch('/api/cms/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: 'gallery',
          sectionKey: 'gallery_hero',
          section: {
            blockType: 'HERO',
            subheading: heroCfg.eyebrow,
            heading: heroCfg.heading,
            description: heroCfg.description,
            buttonText: heroCfg.ctaLabel,
            isVisible: heroCfg.isVisible,
            status: 'PUBLISHED',
            contentJson: {
              microcopy: heroCfg.microcopy,
              rowsCount: Math.min(6, Math.max(3, heroCfg.rowsCount)),
              diagonalAngle: Math.min(-8, Math.max(-20, heroCfg.diagonalAngle)),
              animationEnabled: heroCfg.animationEnabled,
              pauseOnHover: heroCfg.pauseOnHover,
            },
          },
          changeSummary: 'Updated Gallery Hero & Diagonal Photo Wall',
        }),
      });
      if (!r1.ok) throw new Error(`Failed to save Gallery Hero (HTTP ${r1.status})`);

      const r2 = await fetch('/api/cms/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: 'gallery',
          sectionKey: 'memory_archive',
          section: {
            blockType: 'GALLERY',
            subheading: archiveCfg.eyebrow,
            heading: archiveCfg.heading,
            description: archiveCfg.description,
            isVisible: archiveCfg.isVisible,
            status: 'PUBLISHED',
            contentJson: {
              defaultLayout: archiveCfg.defaultLayout,
              enableParallax: archiveCfg.enableParallax,
              enableMaskReveal: archiveCfg.enableMaskReveal,
            },
          },
          changeSummary: 'Updated Memory Archive CMS settings',
        }),
      });
      if (!r2.ok) throw new Error(`Failed to save Memory Archive (HTTP ${r2.status})`);

      setNotice('Gallery CMS settings saved and /gallery revalidated.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save Gallery CMS settings');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbum.name) return;
    await fetch('/api/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'UPSERT_ALBUM',
        album: {
          name: newAlbum.name,
          description: newAlbum.description,
          coverImageUrl: newAlbum.coverImageUrl,
          eventId: newAlbum.eventId || null,
        },
      }),
    });
    setNewAlbum({ ...newAlbum, name: '', description: '' });
    setNotice('Gallery album saved.');
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              DIAGONAL PHOTO WALL &amp; MEMORY ARCHIVE
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Gallery Page CMS
            </h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/gallery"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#171717]"
            >
              <Eye className="w-4 h-4" /> View Live /gallery
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={saveGalleryCms}
              className="px-5 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Publish Gallery Config'}
            </button>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Diagonal Photo Wall Settings */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4 text-sm">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            01. Diagonal Infinite Photo Wall Hero
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Eyebrow</label>
              <input
                value={heroCfg.eyebrow}
                onChange={(e) => setHeroCfg({ ...heroCfg, eyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">CTA Button Text</label>
              <input
                value={heroCfg.ctaLabel}
                onChange={(e) => setHeroCfg({ ...heroCfg, ctaLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Heading (2 lines)</label>
              <textarea
                rows={2}
                value={heroCfg.heading}
                onChange={(e) => setHeroCfg({ ...heroCfg, heading: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Supporting Description</label>
              <textarea
                rows={2}
                value={heroCfg.description}
                onChange={(e) => setHeroCfg({ ...heroCfg, description: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-[#E2E8F0] text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-[#171717] block">Photo Rows (3–6)</label>
              <input
                type="number"
                min={3}
                max={6}
                value={heroCfg.rowsCount}
                onChange={(e) => setHeroCfg({ ...heroCfg, rowsCount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#171717] block">Wall Angle (-20° to -8°)</label>
              <input
                type="number"
                min={-20}
                max={-8}
                value={heroCfg.diagonalAngle}
                onChange={(e) => setHeroCfg({ ...heroCfg, diagonalAngle: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="flex items-center gap-3 pt-4">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={heroCfg.animationEnabled}
                  onChange={(e) => setHeroCfg({ ...heroCfg, animationEnabled: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Continuous Motion</span>
              </label>
            </div>
            <div className="flex items-center gap-3 pt-4">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={heroCfg.pauseOnHover}
                  onChange={(e) => setHeroCfg({ ...heroCfg, pauseOnHover: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Pause on Hover</span>
              </label>
            </div>
          </div>
        </section>

        {/* Memory Archive Section */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4 text-sm">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            02. Editorial Memory Archive Section
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Section Heading</label>
              <input
                value={archiveCfg.heading}
                onChange={(e) => setArchiveCfg({ ...archiveCfg, heading: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Default Archive View</label>
              <select
                value={archiveCfg.defaultLayout}
                onChange={(e) =>
                  setArchiveCfg({
                    ...archiveCfg,
                    defaultLayout: e.target.value === 'grid' ? 'grid' : 'masonry',
                  })
                }
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white"
              >
                <option value="masonry">Editorial Masonry (Default)</option>
                <option value="grid">Uniform Grid</option>
              </select>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-[#171717]">Archive Description</label>
              <textarea
                rows={2}
                value={archiveCfg.description}
                onChange={(e) => setArchiveCfg({ ...archiveCfg, description: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
          </div>
        </section>

        {/* Event Albums */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-[#805A12]" />
              <span>Event Photo Albums ({albums.length})</span>
            </h2>
            <Link
              href="/admin/gallery"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#805A12] hover:underline"
            >
              Manage Individual Photos →
            </Link>
          </div>

          <form
            onSubmit={handleCreateAlbum}
            className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0]"
          >
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Album Name *</label>
              <input
                required
                value={newAlbum.name}
                onChange={(e) => setNewAlbum({ ...newAlbum, name: e.target.value })}
                placeholder="e.g. Women in Business 2026"
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Associated Event</label>
              <select
                value={newAlbum.eventId}
                onChange={(e) => setNewAlbum({ ...newAlbum, eventId: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs"
              >
                <option value="">General Collection</option>
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.name}
                  </option>
                ))}
              </select>
            </div>
            <MediaPickerField
              label="Cover Photo"
              value={newAlbum.coverImageUrl}
              category="GALLERY"
              onChange={(url) => setNewAlbum({ ...newAlbum, coverImageUrl: url })}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer h-[36px]"
            >
              <Plus className="w-3.5 h-3.5" /> Create Album
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {albums.map((alb) => (
              <div key={alb.id} className="rounded-[10px] border border-[#E2E8F0] overflow-hidden bg-white">
                {alb.coverImageUrl && (
                  <img src={alb.coverImageUrl} alt={alb.name} className="w-full h-36 object-cover" />
                )}
                <div className="p-3.5">
                  <p className="font-heading font-bold text-sm text-[#171717]">{alb.name}</p>
                  {alb.description && <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">{alb.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
