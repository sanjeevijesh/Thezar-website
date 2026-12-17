'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';

interface AuthOtpFlowProps {
  mode: 'login' | 'signup' | 'verify';
}

export function AuthOtpFlow({ mode }: AuthOtpFlowProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/contestant/register';

  const [step, setStep] = useState<'form' | 'otp'>(mode === 'verify' ? 'otp' : 'form');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setInfo(null);
    setDevOtpHint(null);

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          ...(mode === 'signup' ? { fullName, email } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not send OTP.');
      } else {
        setPhone(cleanPhone);
        setStep('otp');
        setCooldown(30);
        setInfo(data.message);
        if (data.devMode && data.devOtp) {
          setDevOtpHint(data.devOtp);
        }
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      e.preventDefault();
      const arr = pasted.split('').concat(Array(6).fill('')).slice(0, 6);
      setOtpDigits(arr);
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const otp = otpDigits.join('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          otp,
          ...(fullName ? { fullName } : {}),
          ...(email ? { email } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Verification failed.');
      } else {
        router.push(nextPath);
        router.refresh();
      }
    } catch {
      setError('Network error during verification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#FAFAFA] flex items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-4xl bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#292929] text-white p-8 flex-col justify-between">
          <div className="space-y-6">
            <Link href="/" className="inline-flex items-center gap-3">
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
                  Participant Portal
                </span>
              </div>
            </Link>

            <div className="space-y-3 pt-4">
              <h2 className="font-heading text-2xl font-bold leading-snug tracking-tight text-white">
                One account for every THEZAR experience.
              </h2>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Register for multi-district events, track approvals, complete secure payments and access your QR digital passes anytime.
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-6 border-t border-white/10 text-xs text-[#94A3B8]">
            <p className="font-medium text-white">Official Secretariat Support</p>
            <p>{THEZAR_BRAND.contact.phoneDisplay} • {THEZAR_BRAND.contact.email}</p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden flex items-center gap-2.5 pb-2">
              <img
                src={THEZAR_BRAND.logo}
                alt={THEZAR_BRAND.logoAlt}
                width={34}
                height={34}
                className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0]"
              />
              <span className="font-heading text-base font-bold text-[#171717]">THEZAR Events</span>
            </div>

            {step === 'otp' ? (
              <>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
                  OTP Verification
                </span>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight pt-1">
                  Verify Your Mobile Number
                </h1>
                <p className="text-sm text-[#64748B]">
                  Enter the verification code sent to +91 {phone} to continue securely.
                </p>
              </>
            ) : mode === 'signup' ? (
              <>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
                  New Account
                </span>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight pt-1">
                  Create Your THEZAR Account
                </h1>
                <p className="text-sm text-[#64748B]">
                  Create your participant account and discover extraordinary events across districts.
                </p>
              </>
            ) : (
              <>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
                  Mobile OTP Sign In
                </span>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight pt-1">
                  Welcome Back
                </h1>
                <p className="text-sm text-[#64748B]">
                  Sign in with your mobile number to view registrations, passes and upcoming events.
                </p>
              </>
            )}
          </div>

          <div className="space-y-5">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-xs sm:text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div
                role="status"
                className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-xs sm:text-sm flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p>{info}</p>
                  {devOtpHint && (
                    <p className="font-mono font-bold mt-1 text-[#171717]">
                      Dev Mode OTP: {devOtpHint}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 'form' ? (
              <form onSubmit={sendOtp} className="space-y-4">
                {mode === 'signup' && (
                  <>
                    <div className="space-y-1.5">
                      <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#171717]">
                        Full Name *
                      </label>
                      <input
                        id="auth-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none bg-white text-sm text-[#171717]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="auth-email" className="block text-xs font-semibold text-[#171717]">
                        Email Address *
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#292929] focus:outline-none bg-white text-sm text-[#171717]"
                      />
                    </div>
                  </>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="auth-phone" className="block text-xs font-semibold text-[#171717]">
                    Mobile Number *
                  </label>
                  <div className="flex rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] focus-within:border-[#292929] overflow-hidden bg-white transition-colors">
                    <span className="px-3.5 py-2.5 bg-[#FAFAFA] text-sm font-semibold text-[#292929] border-r border-[#E2E8F0]">
                      +91
                    </span>
                    <input
                      id="auth-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 bg-transparent text-sm text-[#171717] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold transition-colors min-h-[44px] disabled:opacity-60 cursor-pointer"
                >
                  <span>{loading ? 'Sending OTP...' : 'Send OTP'}</span>
                  <ArrowRight className="w-4 h-4 text-[#E9B44C]" />
                </button>

                <div className="pt-2 text-center text-xs text-[#64748B] space-y-2">
                  {mode === 'login' ? (
                    <p>
                      New to THEZAR?{' '}
                      <Link href="/signup" className="font-semibold text-[#171717] hover:text-[#805A12] underline underline-offset-4">
                        Create Account
                      </Link>
                    </p>
                  ) : (
                    <p>
                      Already have an account?{' '}
                      <Link href="/login" className="font-semibold text-[#171717] hover:text-[#805A12] underline underline-offset-4">
                        Login
                      </Link>
                    </p>
                  )}
                </div>
              </form>
            ) : (
              <form onSubmit={verifyOtp} className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      aria-label={`OTP digit ${idx + 1}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      className="w-11 h-12 sm:w-12 sm:h-13 text-center font-heading text-xl font-bold text-[#171717] rounded-[8px] border border-[#CBD5E1] bg-[#FAFAFA] focus:bg-white focus:border-[#292929] focus:outline-none"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors min-h-[44px] disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
                </button>

                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('form');
                      setOtpDigits(['', '', '', '', '', '']);
                      setError(null);
                    }}
                    className="hover:text-[#171717] underline cursor-pointer"
                  >
                    Change mobile number
                  </button>
                  <button
                    type="button"
                    disabled={cooldown > 0 || loading}
                    onClick={() => sendOtp()}
                    className="font-semibold text-[#171717] hover:text-[#805A12] disabled:opacity-50 cursor-pointer"
                  >
                    {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#171717] transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <Link href="/privacy-policy" className="hover:text-[#171717] underline transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
