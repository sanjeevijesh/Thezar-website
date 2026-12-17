'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, AlertCircle, ArrowRight, KeyRound, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);

  const [superAdminExists, setSuperAdminExists] = useState<boolean | null>(null);
  const [bootstrapMode, setBootstrapMode] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bootstrapToken, setBootstrapToken] = useState('');
  const [bootstrapSuccess, setBootstrapSuccess] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/admin-bootstrap')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d?.superAdminExists === 'boolean') {
          setSuperAdminExists(d.superAdminExists);
          if (!d.superAdminExists) setBootstrapMode(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, mfaCode: mfaCode || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.mfaRequired) setMfaRequired(true);
        setError(data.error || 'Authentication failed.');
      } else {
        router.push('/admin/dashboard');
        router.refresh();
      }
    } catch {
      setError('Network error during admin login.');
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/admin-bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, fullName, password, bootstrapToken: bootstrapToken || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Bootstrap failed.');
      } else {
        setBootstrapSuccess(data.message);
        setBootstrapMode(false);
        setSuperAdminExists(true);
      }
    } catch {
      setError('Network error during Super Admin setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4 py-12 text-[#171717]">
      <div className="w-full max-w-4xl bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="hidden lg:flex lg:col-span-5 bg-[#292929] text-white p-8 flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <img
                src={THEZAR_BRAND.logo}
                alt={THEZAR_BRAND.logoAlt}
                width={42}
                height={42}
                className="w-10 h-10 rounded-full object-cover border border-[#E9B44C]/60"
              />
              <div>
                <span className="font-heading text-lg font-bold tracking-tight block leading-tight">
                  THEZAR Events
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#E9B44C] font-semibold">
                  Administration Console
                </span>
              </div>
            </div>
            <div className="space-y-3 pt-4">
              <h2 className="font-heading text-2xl font-bold leading-snug tracking-tight">
                Enterprise multi-district event operations.
              </h2>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Authorized Super Administrators and District Administrators can manage events, CMS content, registrations, payments and attendance securely.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 text-xs text-[#94A3B8] space-y-1">
            <p className="font-medium text-white">Security &amp; Audit Enforcement</p>
            <p>All administrative sessions and operations are RBAC-enforced and audit logged.</p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden flex items-center gap-2.5 pb-1">
              <img
                src={THEZAR_BRAND.logo}
                alt={THEZAR_BRAND.logoAlt}
                width={34}
                height={34}
                className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0]"
              />
              <span className="font-heading text-base font-bold text-[#171717]">THEZAR Events</span>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              {bootstrapMode ? 'Initial Setup' : 'Authorized Staff Sign In'}
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight pt-1">
              THEZAR Admin Portal
            </h1>
            <p className="text-sm text-[#64748B]">
              {bootstrapMode
                ? 'Initial Super Admin Account Bootstrap'
                : 'Individual Administrator Sign-In (Super Admin & District Admin)'}
            </p>
          </div>

          <form onSubmit={bootstrapMode ? handleBootstrap : handleLogin} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-xs sm:text-sm flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {bootstrapSuccess && (
              <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-xs sm:text-sm flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bootstrapSuccess}</span>
              </div>
            )}

            {bootstrapMode && (
              <div className="space-y-1.5">
                <label htmlFor="admin-name" className="block text-xs font-semibold text-[#171717]">
                  Super Admin Full Name *
                </label>
                <input
                  id="admin-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., THEZAR Chief Administrator"
                  className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none bg-white text-sm"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#171717]">
                {bootstrapMode ? 'Official Admin Email *' : 'Admin Username or Email *'}
              </label>
              <input
                id="admin-email"
                type={bootstrapMode ? 'email' : 'text'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={bootstrapMode ? 'admin@thezarevents.com' : 'Kaira or admin@thezarevents.com'}
                className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none bg-white text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#171717]">
                Password *
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={bootstrapMode ? 'Min 10 chars, 1 uppercase, 1 number' : 'Enter your password'}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none bg-white text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#171717] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {bootstrapMode && (
              <div className="space-y-1.5">
                <label htmlFor="bootstrap-token" className="block text-xs font-semibold text-[#171717]">
                  Bootstrap Token (Required in Production)
                </label>
                <input
                  id="bootstrap-token"
                  type="password"
                  value={bootstrapToken}
                  onChange={(e) => setBootstrapToken(e.target.value)}
                  placeholder="SUPER_ADMIN_BOOTSTRAP_TOKEN"
                  className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none bg-white text-sm"
                />
              </div>
            )}

            {!bootstrapMode && mfaRequired && (
              <div className="space-y-1.5">
                <label htmlFor="admin-mfa" className="block text-xs font-semibold text-[#171717] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#805A12]" />
                  <span>6-Digit Authenticator Code (MFA) *</span>
                </label>
                <input
                  id="admin-mfa"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none bg-white text-sm font-mono tracking-widest"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold min-h-[44px] cursor-pointer transition-colors disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4 text-[#E9B44C]" />
              <span>
                {loading
                  ? 'Please Wait...'
                  : bootstrapMode
                  ? 'Create Super Admin Account'
                  : 'Sign In to Admin Portal'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {superAdminExists === false && (
              <button
                type="button"
                onClick={() => setBootstrapMode((m) => !m)}
                className="w-full text-xs font-medium text-[#292929] hover:text-[#805A12] hover:underline cursor-pointer"
              >
                {bootstrapMode ? 'Already have an admin account? Sign In' : 'First-time setup? Bootstrap Super Admin'}
              </button>
            )}

            <div className="text-center pt-3 border-t border-[#E2E8F0]">
              <Link href="/" className="text-xs font-medium text-[#64748B] hover:text-[#171717] hover:underline transition-colors">
                Back to Public Website
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
