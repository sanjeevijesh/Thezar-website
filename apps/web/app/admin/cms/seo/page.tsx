'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Globe } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { MediaPickerField } from '@/components/admin/MediaPickerModal';
import type { CmsPage } from '@/lib/types';

export default function AdminSeoManagerPage() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('home');
  const [form, setForm] = useState({
    title: '',
    seoTitle: '',
    seoDescription: '',
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: '',
    canonicalUrl: '',
    isNoindex: false,
    status: 'PUBLISHED' as CmsPage['status'],
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = (slugToSelect = selectedSlug) => {
    fetch('/api/cms/pages?preview=1')
      .then((r) => r.json())
      .then((d) => {
        if (d?.pages) {
          setPages(d.pages);
          const active = d.pages.find((p: CmsPage) => p.slug === slugToSelect) || d.pages[0];
          if (active) syncForm(active);
        }
      });
  };

  const syncForm = (p: CmsPage) => {
    setSelectedSlug(p.slug);
    setForm({
      title: p.title || '',
      seoTitle: p.seoTitle || p.title || '',
      seoDescription: p.seoDescription || '',
      ogTitle: p.ogTitle || p.seoTitle || '',
      ogDescription: p.ogDescription || p.seoDescription || '',
      ogImageUrl: p.ogImageUrl || '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
      canonicalUrl: p.canonicalUrl || (p.slug === 'home' ? '/' : `/${p.slug}`),
      isNoindex: Boolean(p.isNoindex),
      status: p.status,
    });
  };

  useEffect(() => {
    load('home');
  }, []);

  const currentPage = pages.find((p) => p.slug === selectedSlug);

  const saveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPage) return;
    setSaving(true);
    setNotice(null);
    const res = await fetch('/api/cms/pages', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pageId: currentPage.id,
        slug: currentPage.slug,
        patch: form,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setNotice(`Saved SEO & Open Graph settings for "${currentPage.title}" and updated sitemap.`);
      load(currentPage.slug);
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
            SEARCH ENGINE OPTIMIZATION &amp; SOCIAL PREVIEWS
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
            Centralized SEO Manager
          </h1>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Page List */}
          <div className="lg:col-span-4 bg-white rounded-[12px] p-4 border border-[#E2E8F0] space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] px-2 pb-1">
              Public Website Pages ({pages.length})
            </p>
            {pages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => syncForm(p)}
                className={`w-full text-left px-3 py-2.5 rounded-[8px] border text-xs transition-colors cursor-pointer flex items-center justify-between ${
                  p.slug === selectedSlug
                    ? 'border-[#E9B44C] bg-[#FFFAF0] font-bold text-[#171717]'
                    : 'border-transparent hover:bg-[#FAFAFA] text-[#292929]'
                }`}
              >
                <span>{p.title}</span>
                <span className="font-mono text-[10px] text-[#64748B]">
                  /{p.slug === 'home' ? '' : p.slug}
                </span>
              </button>
            ))}
          </div>

          {/* Editor & SERP Preview */}
          <div className="lg:col-span-8 space-y-5">
            <form
              onSubmit={saveSeo}
              className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4 text-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#805A12]" />
                  <span>Metadata for /{selectedSlug === 'home' ? '' : selectedSlug}</span>
                </h2>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save SEO Settings'}
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label className="font-semibold text-[#171717]">SEO Meta Title</label>
                  <span className={form.seoTitle.length > 60 ? 'text-[#D97706]' : 'text-[#64748B]'}>
                    {form.seoTitle.length} / 60 chars
                  </span>
                </div>
                <input
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label className="font-semibold text-[#171717]">Meta Description</label>
                  <span className={form.seoDescription.length > 160 ? 'text-[#D97706]' : 'text-[#64748B]'}>
                    {form.seoDescription.length} / 160 chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={form.seoDescription}
                  onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">Canonical Path</label>
                  <input
                    value={form.canonicalUrl}
                    onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">Page Publication Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white"
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>

              <MediaPickerField
                label="Open Graph / Social Share Image"
                value={form.ogImageUrl}
                category="HERO_BANNER"
                onChange={(url) => setForm({ ...form, ogImageUrl: url })}
              />

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.isNoindex}
                  onChange={(e) => setForm({ ...form, isNoindex: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Exclude from Search Engines (noindex)</span>
              </label>
            </form>

            {/* Live Google SERP Preview */}
            <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#805A12]">
                Search Result Preview
              </p>
              <p className="text-xs text-[#15803D]">
                https://thezarevents.com{form.canonicalUrl}
              </p>
              <p className="text-lg font-medium text-[#1A0DAB] leading-snug">
                {form.seoTitle || 'THEZAR Events'}
              </p>
              <p className="text-sm text-[#4D5156] leading-relaxed">
                {form.seoDescription || 'Add a compelling meta description above.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
