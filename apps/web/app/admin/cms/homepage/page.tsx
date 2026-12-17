'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Eye,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  Plus,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { MediaPickerField } from '@/components/admin/MediaPickerModal';
import type { CmsPage, CmsSection, CmsVersion } from '@/lib/types';

export default function AdminHomepageCmsPage() {
  const [page, setPage] = useState<CmsPage | null>(null);
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [versions, setVersions] = useState<CmsVersion[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => {
    fetch('/api/cms/pages?slug=home&preview=1')
      .then((r) => r.json())
      .then((d) => {
        if (d?.page) setPage(d.page);
        if (d?.sections) setSections(d.sections);
        if (d?.versions) setVersions(d.versions);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const current = sections[selectedIdx] || null;

  const updateCurrent = (patch: Partial<CmsSection>) => {
    setSections((prev) =>
      prev.map((sec, i) => (i === selectedIdx ? { ...sec, ...patch } : sec))
    );
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setSections(next);
    setSelectedIdx(target);
  };

  const saveAll = async (status: 'DRAFT' | 'PUBLISHED') => {
    if (!page) return;
    setSaving(true);
    setNotice(null);
    const updated = sections.map((s) => ({ ...s, status }));
    const res = await fetch('/api/cms/pages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pageId: page.id,
        slug: 'home',
        sections: updated,
        changeSummary: status === 'PUBLISHED' ? 'Published Homepage sections' : 'Saved Homepage draft',
      }),
    });
    setSaving(false);
    if (res.ok) {
      setNotice(
        status === 'PUBLISHED'
          ? 'Homepage published and live cache invalidated!'
          : 'Homepage sections saved as draft.'
      );
      load();
    }
  };

  const restoreVersion = (ver: CmsVersion) => {
    setSections(ver.snapshot || []);
    setSelectedIdx(0);
    setNotice(`Loaded Version ${ver.versionNumber} into editor. Click "Publish" to apply live.`);
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              VISUAL HOMEPAGE BUILDER
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Homepage Sections &amp; Live Preview
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/cms/hero-banners"
              className="px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#171717]"
            >
              Manage Hero Carousel Slides
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveAll('DRAFT')}
              className="px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#292929] cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveAll('PUBLISHED')}
              className="px-5 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Publish Homepage'}
            </button>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* 3-Column Visual Builder */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Section Navigator */}
          <div className="lg:col-span-3 bg-white rounded-[12px] p-4 border border-[#E2E8F0] space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                Page Sections
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!page) return;
                  const newSec: CmsSection = {
                    id: `sec-${Date.now()}`,
                    pageId: page.id,
                    internalName: `homepage_custom_${sections.length + 1}`,
                    blockType: 'RICH_TEXT',
                    heading: 'Custom Spotlight Section',
                    subheading: 'THEZAR',
                    description: 'Supporting description...',
                    backgroundTheme: 'white',
                    alignment: 'center',
                    displayOrder: sections.length + 1,
                    isVisible: true,
                    status: 'PUBLISHED',
                    updatedAt: new Date().toISOString(),
                  };
                  setSections([...sections, newSec]);
                  setSelectedIdx(sections.length);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#805A12] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                className={`p-2.5 rounded-[8px] border transition-colors ${
                  idx === selectedIdx
                    ? 'border-[#E9B44C] bg-[#FFFAF0]'
                    : 'border-[#E2E8F0] bg-[#FAFAFA] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className="flex-1 text-left cursor-pointer min-w-0"
                  >
                    <p className="text-[10px] font-mono text-[#805A12] uppercase">{sec.blockType}</p>
                    <p className="text-xs font-bold text-[#171717] truncate">
                      {sec.heading || sec.internalName}
                    </p>
                  </button>
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      className="p-0.5 hover:text-[#171717] text-[#64748B] cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      className="p-0.5 hover:text-[#171717] text-[#64748B] cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Center: Live Website Preview Frame */}
          <div className="lg:col-span-5 bg-white rounded-[12px] p-4 border border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'desktop', icon: Monitor },
                  { id: 'tablet', icon: Tablet },
                  { id: 'mobile', icon: Smartphone },
                ].map((d) => {
                  const Icon = d.icon;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setPreviewDevice(d.id as any)}
                      className={`p-1.5 rounded-[6px] border cursor-pointer ${
                        previewDevice === d.id
                          ? 'bg-[#292929] text-white border-[#292929]'
                          : 'bg-white text-[#64748B] border-[#E2E8F0]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#805A12] hover:underline"
              >
                <Eye className="w-3.5 h-3.5" /> Open Full Tab
              </Link>
            </div>

            <div className="bg-[#F1F5F9] rounded-[10px] p-2 overflow-hidden flex justify-center">
              <iframe
                src="/?preview=1"
                title="Homepage Live Preview"
                className="bg-white rounded-[6px] border border-[#E2E8F0] h-[480px] transition-all"
                style={{
                  width:
                    previewDevice === 'mobile'
                      ? '375px'
                      : previewDevice === 'tablet'
                        ? '768px'
                        : '100%',
                }}
              />
            </div>
          </div>

          {/* Right: Selected Section Inspector */}
          <div className="lg:col-span-4 bg-white rounded-[12px] p-5 border border-[#E2E8F0] space-y-4">
            {current ? (
              <>
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                  <p className="font-heading text-sm font-bold text-[#171717]">
                    Edit: {current.blockType}
                  </p>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={current.isVisible}
                      onChange={(e) => updateCurrent({ isVisible: e.target.checked })}
                      className="accent-[#292929]"
                    />
                    <span>Visible</span>
                  </label>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-semibold text-[#171717]">Eyebrow / Subheading</label>
                    <input
                      value={current.subheading || ''}
                      onChange={(e) => updateCurrent({ subheading: e.target.value })}
                      className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-[#171717]">Heading</label>
                    <input
                      value={current.heading || ''}
                      onChange={(e) => updateCurrent({ heading: e.target.value })}
                      className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-[#171717]">Description</label>
                    <textarea
                      rows={3}
                      value={current.description || ''}
                      onChange={(e) => updateCurrent({ description: e.target.value })}
                      className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                    />
                  </div>
                  <MediaPickerField
                    label="Section Background / Highlight Image"
                    value={current.desktopImageUrl || ''}
                    category="HERO_BANNER"
                    onChange={(url) => updateCurrent({ desktopImageUrl: url, mobileImageUrl: url })}
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-[#171717]">Primary CTA</label>
                      <input
                        value={current.buttonText || ''}
                        onChange={(e) => updateCurrent({ buttonText: e.target.value })}
                        className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[#171717]">CTA Link</label>
                      <input
                        value={current.buttonHref || ''}
                        onChange={(e) => updateCurrent({ buttonHref: e.target.value })}
                        className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-[#171717]">Background Theme</label>
                    <select
                      value={current.backgroundTheme}
                      onChange={(e) => updateCurrent({ backgroundTheme: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white"
                    >
                      <option value="white">Pure White</option>
                      <option value="ivory">Off-White (#FAFAFA)</option>
                      <option value="burgundy">Graphite Dark (#292929)</option>
                      <option value="royal">Elevated Dark (#171717)</option>
                      <option value="gold-tint">Honey Gold Subtle</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-[#64748B]">Select a section on the left to edit.</p>
            )}
          </div>
        </div>

        {/* Version History */}
        {versions.length > 0 && (
          <div className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] space-y-3">
            <h2 className="font-heading text-sm font-bold text-[#171717]">
              Version History ({versions.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {versions.slice(0, 6).map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-[8px] bg-[#FAFAFA] border border-[#E2E8F0] flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#171717]">Version {v.versionNumber}</p>
                    <p className="text-[#64748B] truncate">{v.changeSummary || 'Saved snapshot'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => restoreVersion(v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E2E8F0] bg-white hover:border-[#E9B44C] font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
