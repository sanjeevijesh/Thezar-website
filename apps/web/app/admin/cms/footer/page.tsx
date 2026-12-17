'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye } from 'lucide-react';
import Link from 'next/link';
import { AdminShell } from '@/components/AdminShell';
import { MediaPickerField } from '@/components/admin/MediaPickerModal';
import type { SiteSettings } from '@/lib/types';

export default function AdminFooterContactCmsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [contactHeading, setContactHeading] = useState("We're Here to Help You");
  const [contactSubtitle, setContactSubtitle] = useState(
    'Have questions about THEZAR Events, registration, payments, or participation? Connect with our Secretariat team for assistance.'
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/cms/settings').then((r) => r.json()),
      fetch('/api/cms/pages?slug=contact&preview=1').then((r) => r.json()),
    ]).then(([st, ct]) => {
      if (st?.settings) setSettings(st.settings);
      const contactHero = (ct?.sections || []).find((s: any) => s.internalName === 'contact_hero');
      if (contactHero) {
        if (contactHero.heading) setContactHeading(contactHero.heading);
        if (contactHero.description) setContactSubtitle(contactHero.description);
      }
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setNotice(null);

    try {
      const sRes = await fetch('/api/cms/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (!sRes.ok) {
        const errData = await sRes.json().catch(() => null);
        throw new Error(errData?.error || `Failed to save site settings (HTTP ${sRes.status})`);
      }

      const cRes = await fetch('/api/cms/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: 'contact',
          sectionKey: 'contact_hero',
          section: {
            blockType: 'HERO',
            subheading: 'CONTACT THEZAR',
            heading: contactHeading,
            description: contactSubtitle,
            isVisible: true,
            status: 'PUBLISHED',
          },
          changeSummary: 'Updated Contact Page Copy',
        }),
      });
      if (!cRes.ok) {
        const errData = await cRes.json().catch(() => null);
        throw new Error(errData?.error || `Failed to save contact section (HTTP ${cRes.status})`);
      }

      setNotice('Branding, Footer, WhatsApp Support, and Contact Page settings published globally!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save footer settings');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <AdminShell>
        <div className="h-64 bg-white rounded-[12px] border border-[#E2E8F0] animate-pulse" />
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              BRAND, FOOTER &amp; CONTACT SETTINGS
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Footer &amp; Company Information
            </h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/contact"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#171717]"
            >
              <Eye className="w-4 h-4" /> Preview /contact
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save & Publish Globally'}
            </button>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Brand & Logo */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4 text-sm">
          <h2 className="font-heading text-lg font-bold text-[#171717]">Brand Identity &amp; Footer</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Organization Name</label>
              <input
                value={settings.organizationName}
                onChange={(e) => setSettings({ ...settings, organizationName: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Brand Tagline</label>
              <input
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="md:col-span-2">
              <MediaPickerField
                label="Official Brand Logo (Navbar & Footer)"
                value={settings.logo}
                category="WEBSITE_ASSET"
                onChange={(url) => setSettings({ ...settings, logo: url })}
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-[#171717]">Footer Company Description</label>
              <textarea
                rows={2}
                value={settings.footerDescription || ''}
                onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Copyright Text</label>
              <input
                value={settings.copyrightText || ''}
                onChange={(e) => setSettings({ ...settings, copyrightText: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Technology Partner Label</label>
              <input
                value={settings.techPartner}
                onChange={(e) => setSettings({ ...settings, techPartner: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
          </div>
        </section>

        {/* Contact Info & WhatsApp */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4 text-sm">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            Contact Details &amp; WhatsApp Floating Support
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Secretariat Office Label</label>
              <input
                value={settings.officeLabel}
                onChange={(e) => setSettings({ ...settings, officeLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Office Address</label>
              <input
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Official Mobile Number</label>
              <input
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Official Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">WhatsApp Number (Digits with 91)</label>
              <input
                value={settings.whatsappNumber || ''}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Business Hours</label>
              <input
                value={settings.contactHours || ''}
                onChange={(e) => setSettings({ ...settings, contactHours: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-[#171717]">WhatsApp Prefilled Message</label>
              <input
                value={settings.whatsappMessage || ''}
                onChange={(e) => setSettings({ ...settings, whatsappMessage: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-xs font-semibold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showWhatsappButton !== false}
                onChange={(e) => setSettings({ ...settings, showWhatsappButton: e.target.checked })}
                className="accent-[#292929]"
              />
              <span>Show Floating WhatsApp Button</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showBackToTop !== false}
                onChange={(e) => setSettings({ ...settings, showBackToTop: e.target.checked })}
                className="accent-[#292929]"
              />
              <span>Show Back-to-Top Button</span>
            </label>
          </div>
        </section>

        {/* Social Media Links & Contact Page Header */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4 text-sm">
          <h2 className="font-heading text-lg font-bold text-[#171717]">Social Links &amp; Contact Copy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              value={settings.socialInstagram || ''}
              onChange={(e) => setSettings({ ...settings, socialInstagram: e.target.value })}
              placeholder="Instagram URL"
              className="px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
            />
            <input
              value={settings.socialFacebook || ''}
              onChange={(e) => setSettings({ ...settings, socialFacebook: e.target.value })}
              placeholder="Facebook URL"
              className="px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
            />
            <input
              value={settings.socialYoutube || ''}
              onChange={(e) => setSettings({ ...settings, socialYoutube: e.target.value })}
              placeholder="YouTube URL"
              className="px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
            />
            <input
              value={settings.socialLinkedin || ''}
              onChange={(e) => setSettings({ ...settings, socialLinkedin: e.target.value })}
              placeholder="LinkedIn URL"
              className="px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
            />
            <input
              value={contactHeading}
              onChange={(e) => setContactHeading(e.target.value)}
              placeholder="Contact Page Heading"
              className="px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
            />
            <input
              value={contactSubtitle}
              onChange={(e) => setContactSubtitle(e.target.value)}
              placeholder="Contact Page Description"
              className="px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
            />
          </div>
        </section>
      </form>
    </AdminShell>
  );
}
