'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { NavigationItem, SiteSettings } from '@/lib/types';

export default function AdminNavigationCmsPage() {
  const [items, setItems] = useState<NavigationItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/cms/navigation?includeHidden=true').then((r) => r.json()),
      fetch('/api/cms/settings').then((r) => r.json()),
    ]).then(([nav, st]) => {
      if (nav?.items) setItems(nav.items);
      if (st?.settings) setSettings(st.settings);
    });
  }, []);

  const addItem = (location: NavigationItem['location']) => {
    setItems([
      ...items,
      {
        id: `nav-${Date.now()}`,
        location,
        label: 'New Link',
        href: '/events',
        displayOrder: items.filter((i) => i.location === location).length + 1,
        isVisible: true,
        openInNewTab: false,
      },
    ]);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [m] = next.splice(idx, 1);
    next.splice(target, 0, m);
    setItems(next);
  };

  const saveAll = async () => {
    setSaving(true);
    setNotice(null);
    setError(null);
    const navRes = await fetch('/api/cms/navigation', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    const navJson = await navRes.json();
    if (!navRes.ok || !navJson.success) {
      setSaving(false);
      setError(navJson.error || 'Could not save navigation items');
      return;
    }

    if (settings) {
      await fetch('/api/cms/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
    }

    setSaving(false);
    setNotice('Header menus, Primary CTA, and Footer links published cleanly.');
  };

  const locations: Array<{ key: NavigationItem['location']; title: string }> = [
    { key: 'HEADER', title: 'Top Navigation Links' },
    { key: 'FOOTER_QUICK', title: 'Footer — Quick Links' },
    { key: 'FOOTER_SUPPORT', title: 'Footer — Explore & Support Links' },
  ];

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              HEADER &amp; FOOTER NAVIGATION
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Menus &amp; Header CTA Manager
            </h1>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={saveAll}
            className="px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer"
          >
            {saving ? 'Publishing...' : 'Save & Publish Menus'}
          </button>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-sm flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Primary Header CTA Button */}
        {settings && (
          <div className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] space-y-3 text-sm">
            <h2 className="font-heading text-base font-bold text-[#171717]">
              Primary Header CTA Button
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Button Label</label>
                <input
                  value={settings.primaryNavCtaLabel || 'Explore Events'}
                  onChange={(e) => setSettings({ ...settings, primaryNavCtaLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Button Destination</label>
                <input
                  value={settings.primaryNavCtaHref || '/events'}
                  onChange={(e) => setSettings({ ...settings, primaryNavCtaHref: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Navigation Link Lists */}
        {locations.map((loc) => (
          <section key={loc.key} className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#171717]">{loc.title}</h2>
              <button
                type="button"
                onClick={() => addItem(loc.key)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FAFAFA] hover:border-[#E9B44C] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Link
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, idx) => {
                if (item.location !== loc.key) return null;
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center p-3 rounded-[8px] bg-[#FAFAFA] border border-[#E2E8F0]"
                  >
                    <input
                      value={item.label}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx].label = e.target.value;
                        setItems(next);
                      }}
                      placeholder="Label"
                      className="md:col-span-4 px-3 py-1.5 rounded border border-[#E2E8F0] bg-white text-xs font-semibold"
                    />
                    <input
                      value={item.href}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx].href = e.target.value;
                        setItems(next);
                      }}
                      placeholder="/route or https://..."
                      className="md:col-span-4 px-3 py-1.5 rounded border border-[#E2E8F0] bg-white text-xs font-mono"
                    />
                    <label className="md:col-span-2 inline-flex items-center gap-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isVisible}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx].isVisible = e.target.checked;
                          setItems(next);
                        }}
                        className="accent-[#292929]"
                      />
                      <span>Visible</span>
                    </label>
                    <div className="md:col-span-2 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        className="p-1.5 rounded border border-[#E2E8F0] bg-white cursor-pointer"
                        aria-label="Move up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        className="p-1.5 rounded border border-[#E2E8F0] bg-white cursor-pointer"
                        aria-label="Move down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setItems(items.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded border border-[#FECACA] bg-white text-[#DC2626] cursor-pointer"
                        aria-label="Delete link"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </AdminShell>
  );
}
