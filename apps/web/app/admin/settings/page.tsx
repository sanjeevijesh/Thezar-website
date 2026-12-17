'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, KeyRound } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { THEZAR_BRAND } from '@/lib/brand';
import type { SiteSettings } from '@/lib/types';

export default function AdminSettingsPage() {
  const [role, setRole] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [mfaSecret, setMfaSecret] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/session').then((r) => r.json()),
      fetch('/api/cms/settings').then((r) => r.json()),
    ]).then(([s, st]) => {
      if (s?.user) {
        setRole(s.user.role);
        setMfaEnabled(Boolean(s.user.mfaEnabled));
      }
      if (st?.settings) setSettings(st.settings);
    });
  }, []);

  const setupMfa = async () => {
    const res = await fetch('/api/auth/session', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SETUP_MFA' }),
    });
    const d = await res.json();
    if (d?.secret) setMfaSecret(d.secret);
  };

  const verifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/session', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'VERIFY_MFA', code: mfaCode }),
    });
    if (res.ok) {
      setMfaEnabled(true);
      setMfaSecret(null);
      setNotice('Two-Factor Authentication (TOTP MFA) enabled on your admin account.');
    }
  };

  const saveGlobalSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch('/api/cms/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) setNotice('Global platform settings saved.');
  };

  return (
    <AdminShell>
      <div className="space-y-8 max-w-3xl">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Settings, Security &amp; MFA
        </h1>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Administrator MFA Enrollment */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <h2 className="font-heading text-xl font-bold text-[#171717] flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#805A12]" />
            <span>Administrator Multi-Factor Authentication (TOTP)</span>
          </h2>
          {mfaEnabled ? (
            <p className="text-sm text-[#15803D] flex items-center gap-2 font-semibold">
              <ShieldCheck className="w-4 h-4" /> MFA is active on your account.
            </p>
          ) : mfaSecret ? (
            <form onSubmit={verifyMfa} className="space-y-3 text-sm">
              <p className="text-[#64748B]">
                Add this Base32 key to Google Authenticator / Authy: <strong className="font-mono text-[#171717]">{mfaSecret}</strong>
              </p>
              <div className="flex gap-2">
                <input
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none font-mono"
                />
                <button type="submit" className="px-4 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer transition-colors">
                  Verify &amp; Enable MFA
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={setupMfa}
              className="px-4 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Configure Authenticator MFA
            </button>
          )}
        </section>

        {/* Global Brand, SEO & Maintenance Settings (Super Admin Only) */}
        {role === 'SUPER_ADMIN' && settings && (
          <form onSubmit={saveGlobalSettings} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4 text-sm">
            <h2 className="font-heading text-xl font-bold text-[#171717]">
              Global Platform &amp; Brand Configuration
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Platform Name</label>
                <input value={settings.platformName} onChange={(e) => setSettings({ ...settings, platformName: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Official Phone</label>
                <input value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Official Email</label>
                <input value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717]">Secretariat Office Address</label>
                <input value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Default SEO Title</label>
              <input value={settings.seoTitle} onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Default SEO Meta Description</label>
              <textarea rows={2} value={settings.seoDescription} onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none" />
            </div>
            <label className="inline-flex items-center gap-2 font-semibold text-[#DC2626] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                className="accent-[#DC2626]"
              />
              <span>Enable Maintenance Mode (Public Website)</span>
            </label>
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#64748B]">
                Permanent Logo: {THEZAR_BRAND.logo} • {THEZAR_BRAND.techPartner}
              </span>
              <button type="submit" className="px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer transition-colors">
                Save Global Settings
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}
