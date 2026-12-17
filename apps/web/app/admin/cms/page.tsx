'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Eye,
  CheckCircle2,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { CmsPage, CmsSection, CmsVersion, NavigationItem } from '@/lib/types';

const BLOCK_TYPES: CmsSection['blockType'][] = [
  'HERO',
  'FEATURED_EVENTS',
  'DISTRICT_EXPLORER',
  'CATEGORY_EXPLORER',
  'ICON_CARDS',
  'TIMELINE',
  'RICH_TEXT',
  'IMAGE',
  'VIDEO',
  'GALLERY',
  'TESTIMONIALS',
  'FAQ',
  'CTA_BANNER',
  'DIVIDER',
  'SPACER',
];

export default function AdminCmsBuilderPage() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('home');
  const [activePage, setActivePage] = useState<CmsPage | null>(null);
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [versions, setVersions] = useState<CmsVersion[]>([]);
  const [navItems, setNavItems] = useState<NavigationItem[]>([]);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [tab, setTab] = useState<'builder' | 'navigation' | 'newpage'>('builder');
  const [newPage, setNewPage] = useState({ slug: '', title: '', tamilTitle: '', status: 'PUBLISHED' as const });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPages = () => {
    fetch('/api/cms/pages?preview=1')
      .then((r) => r.json())
      .then((d) => {
        if (d?.pages) setPages(d.pages);
      });
  };

  const loadPageSections = (slug: string) => {
    fetch(`/api/cms/pages?slug=${encodeURIComponent(slug)}&preview=1`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.page) {
          setActivePage(d.page);
          setSections(d.sections || []);
          setVersions(d.versions || []);
        }
      });
  };

  useEffect(() => {
    loadPages();
    loadPageSections('home');
    fetch('/api/cms/navigation?includeHidden=true')
      .then((r) => r.json())
      .then((d) => {
        if (d?.items) setNavItems(d.items);
      });
  }, []);

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setSections(next);
  };

  const addSection = () => {
    if (!activePage) return;
    const newSec: CmsSection = {
      id: `sec-${Date.now()}`,
      pageId: activePage.id,
      internalName: `custom_block_${sections.length + 1}`,
      blockType: 'RICH_TEXT',
      heading: 'New Content Section',
      tamilHeading: '',
      subheading: 'THEZAR EVENTS',
      description: 'Edit this description in English and Tamil.',
      backgroundTheme: 'ivory',
      alignment: 'left',
      displayOrder: sections.length + 1,
      isVisible: true,
      status: 'PUBLISHED',
      updatedAt: new Date().toISOString(),
    };
    setSections([...sections, newSec]);
  };

  const saveSections = async (summary = 'Published CMS changes') => {
    if (!activePage) return;
    setSaving(true);
    setNotice(null);
    const res = await fetch('/api/cms/pages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pageId: activePage.id,
        slug: activePage.slug,
        sections,
        changeSummary: summary,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setNotice(`Published changes to "${activePage.title}"! Public caches invalidated.`);
      loadPageSections(activePage.slug);
    }
  };

  const rollbackVersion = async (ver: CmsVersion) => {
    if (!activePage) return;
    setSections(ver.snapshot || []);
    setNotice(`Loaded Version ${ver.versionNumber} into editor. Click "Publish Changes" to apply.`);
  };

  const saveNavigation = async () => {
    setSaving(true);
    setNotice(null);
    const res = await fetch('/api/cms/navigation', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: navItems }),
    });
    setSaving(false);
    if (res.ok) setNotice('Navigation & Footer links updated across website.');
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch('/api/cms/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPage),
    });
    const d = await res.json();
    if (d?.success) {
      setNotice(`Created custom page /${d.page.slug}`);
      loadPages();
      setSelectedSlug(d.page.slug);
      loadPageSections(d.page.slug);
      setTab('builder');
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              SUPER ADMIN VISUAL CMS
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Website Page &amp; Navigation Builder
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'builder', label: 'Page Builder' },
              { id: 'navigation', label: 'Menus & Footer' },
              { id: 'newpage', label: '+ Custom Page' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as any)}
                className={`px-4 py-2 rounded-[8px] text-xs font-semibold border cursor-pointer transition-colors ${
                  tab === t.id
                    ? 'bg-[#292929] text-white border-[#292929]'
                    : 'bg-white text-[#292929] border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-[#FAFAFA]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {tab === 'builder' && (
          <div className="space-y-5">
            <div className="bg-white rounded-[12px] p-4 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-[#171717]">Editing Page:</label>
                <select
                  value={selectedSlug}
                  onChange={(e) => {
                    setSelectedSlug(e.target.value);
                    loadPageSections(e.target.value);
                  }}
                  className="px-3 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white font-semibold text-[#171717]"
                >
                  {pages.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.title} (/{p.slug === 'home' ? '' : p.slug})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748B]">Preview:</span>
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
                      className={`p-2 rounded-[8px] border cursor-pointer transition-colors ${
                        previewDevice === d.id
                          ? 'bg-[#292929] text-white border-[#292929]'
                          : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#171717]'
                      }`}
                      aria-label={`Preview ${d.id}`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
                <Link
                  href={selectedSlug === 'home' ? '/' : `/${selectedSlug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Live Page ({previewDevice})
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              {sections.map((sec, idx) => (
                <div key={sec.id} className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#171717]">
                        #{idx + 1} • {sec.blockType}
                      </span>
                      <select
                        value={sec.blockType}
                        onChange={(e) => {
                          const next = [...sections];
                          next[idx].blockType = e.target.value as any;
                          setSections(next);
                        }}
                        className="px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] text-xs bg-[#FAFAFA] text-[#171717]"
                      >
                        {BLOCK_TYPES.map((bt) => (
                          <option key={bt} value={bt}>{bt}</option>
                        ))}
                      </select>
                      <select
                        value={sec.backgroundTheme}
                        onChange={(e) => {
                          const next = [...sections];
                          next[idx].backgroundTheme = e.target.value as any;
                          setSections(next);
                        }}
                        className="px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] text-xs bg-[#FAFAFA] text-[#171717]"
                      >
                        <option value="ivory">Off-White (#FAFAFA)</option>
                        <option value="white">Pure White</option>
                        <option value="burgundy">Graphite Dark (#292929)</option>
                        <option value="royal">Elevated Dark (#171717)</option>
                        <option value="gold-tint">Honey Gold Subtle</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#171717] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sec.isVisible}
                          onChange={(e) => {
                            const next = [...sections];
                            next[idx].isVisible = e.target.checked;
                            setSections(next);
                          }}
                          className="accent-[#292929]"
                        />
                        <span>Visible</span>
                      </label>
                      <button type="button" onClick={() => moveSection(idx, -1)} className="p-1.5 rounded-[6px] border border-[#E2E8F0] hover:bg-[#FAFAFA] text-[#292929] cursor-pointer" aria-label="Move section up">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => moveSection(idx, 1)} className="p-1.5 rounded-[6px] border border-[#E2E8F0] hover:bg-[#FAFAFA] text-[#292929] cursor-pointer" aria-label="Move section down">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSections(sections.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-[6px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#DC2626] cursor-pointer transition-colors"
                        aria-label="Delete section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="English Heading"
                      value={sec.heading || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx].heading = e.target.value;
                        setSections(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-semibold text-[#171717]"
                    />
                    <input
                      placeholder="Tamil Heading (தமிழ்)"
                      value={sec.tamilHeading || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx].tamilHeading = e.target.value;
                        setSections(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm text-[#171717]"
                    />
                    <input
                      placeholder="English Description"
                      value={sec.description || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx].description = e.target.value;
                        setSections(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs text-[#171717] sm:col-span-2"
                    />
                    <input
                      placeholder="CTA Button Text"
                      value={sec.buttonText || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx].buttonText = e.target.value;
                        setSections(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs text-[#171717]"
                    />
                    <input
                      placeholder="CTA Destination URL (e.g. /events)"
                      value={sec.buttonHref || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx].buttonHref = e.target.value;
                        setSections(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs text-[#171717]"
                    />
                    <input
                      placeholder="Desktop Image URL"
                      value={sec.desktopImageUrl || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx].desktopImageUrl = e.target.value;
                        setSections(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs text-[#171717]"
                    />
                    <input
                      placeholder="Mobile Image URL"
                      value={sec.mobileImageUrl || ''}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx].mobileImageUrl = e.target.value;
                        setSections(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs text-[#171717]"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white hover:bg-[#FAFAFA] text-[#292929] text-xs font-semibold cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Content Section
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveSections()}
                className="px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold cursor-pointer transition-colors"
              >
                {saving ? 'Publishing...' : 'Publish Website Changes'}
              </button>
            </div>

            {versions.length > 0 && (
              <div className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
                <h2 className="font-heading text-base font-bold text-[#171717]">Version History &amp; Rollback</h2>
                <div className="space-y-2">
                  {versions.slice(0, 5).map((v) => (
                    <div key={v.id} className="flex items-center justify-between text-xs p-3 rounded-[8px] bg-[#FAFAFA] border border-[#F1F5F9]">
                      <span className="text-[#171717]">
                        <strong>v{v.versionNumber}</strong> — {v.changeSummary || 'Saved snapshot'} ({new Date(v.createdAt).toLocaleString('en-IN')})
                      </span>
                      <button
                        type="button"
                        onClick={() => rollbackVersion(v)}
                        className="inline-flex items-center gap-1 text-[#805A12] hover:underline font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Restore
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'navigation' && (
          <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#171717]">Header &amp; Footer Navigation Links</h2>
            <div className="space-y-2">
              {navItems.map((item, idx) => (
                <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-[8px] bg-[#FAFAFA] border border-[#F1F5F9]">
                  <select
                    value={item.location}
                    onChange={(e) => {
                      const next = [...navItems];
                      next[idx].location = e.target.value as any;
                      setNavItems(next);
                    }}
                    className="sm:col-span-3 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs bg-white text-[#171717]"
                  >
                    <option value="HEADER">Header Menu</option>
                    <option value="FOOTER_QUICK">Footer Quick Links</option>
                    <option value="FOOTER_SUPPORT">Footer Support</option>
                  </select>
                  <input
                    value={item.label}
                    onChange={(e) => {
                      const next = [...navItems];
                      next[idx].label = e.target.value;
                      setNavItems(next);
                    }}
                    className="sm:col-span-3 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs bg-white text-[#171717]"
                  />
                  <input
                    value={item.href}
                    onChange={(e) => {
                      const next = [...navItems];
                      next[idx].href = e.target.value;
                      setNavItems(next);
                    }}
                    className="sm:col-span-4 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs bg-white text-[#171717] font-mono"
                  />
                  <label className="sm:col-span-1 inline-flex items-center gap-1 text-xs text-[#171717] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.isVisible}
                      onChange={(e) => {
                        const next = [...navItems];
                        next[idx].isVisible = e.target.checked;
                        setNavItems(next);
                      }}
                      className="accent-[#292929]"
                    />
                    Vis
                  </label>
                  <button
                    type="button"
                    onClick={() => setNavItems(navItems.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 text-[#DC2626] p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-3">
              <button
                type="button"
                onClick={() =>
                  setNavItems([
                    ...navItems,
                    {
                      id: `nav-${Date.now()}`,
                      location: 'HEADER',
                      label: 'New Link',
                      href: '/events',
                      displayOrder: navItems.length + 1,
                      isVisible: true,
                    },
                  ])
                }
                className="px-4 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] text-xs font-semibold cursor-pointer"
              >
                + Add Menu Item
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={saveNavigation}
                className="px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Save Menus
              </button>
            </div>
          </div>
        )}

        {tab === 'newpage' && (
          <form onSubmit={handleCreatePage} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4 max-w-xl">
            <h2 className="font-heading text-xl font-bold text-[#171717]">Create New Custom CMS Page</h2>
            <input
              required
              placeholder="Page Title (e.g. Sponsorship Opportunities)"
              value={newPage.title}
              onChange={(e) =>
                setNewPage({
                  ...newPage,
                  title: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
            <input
              required
              placeholder="URL Slug (e.g. sponsors-info)"
              value={newPage.slug}
              onChange={(e) => setNewPage({ ...newPage, slug: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono"
            />
            <button type="submit" className="px-6 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold cursor-pointer transition-colors">
              Create Custom Page
            </button>
          </form>
        )}
      </div>
    </AdminShell>
  );
}
