'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, CheckCircle2, ChevronRight, X } from 'lucide-react';

export function PrivacyConsentModal() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Check if user already accepted privacy policy
    const accepted = localStorage.getItem('thezar_privacy_accepted');
    if (!accepted) {
      // Delay slightly (after initial load) to present gracefully
      const timer = setTimeout(() => {
        setShow(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('thezar_privacy_accepted', 'true');
    setShow(false);
  };

  const handleEssentialOnly = () => {
    localStorage.setItem('thezar_privacy_accepted', 'essential');
    setShow(false);
  };

  if (!show) return null;

  return (
    <aside
      aria-label="Privacy and Cookie Consent"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9990] w-[calc(100vw-2rem)] sm:w-[380px] max-w-full animate-in slide-in-from-bottom-5 duration-300 pointer-events-auto"
    >
      <div className="relative bg-white text-[#171717] rounded-[16px] p-5 border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.12)] space-y-3.5">
        
        {/* Top Header Badge & Close */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#FCF1D9] border border-[#E9B44C]/50 flex items-center justify-center text-[#805A12] flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-[#805A12]">
                  LEGAL &amp; COMPLIANCE
                </span>
              </div>
              <h3 className="text-sm font-heading font-bold text-[#171717] leading-tight">
                Privacy Policy Permission
              </h3>
            </div>
          </div>

          <button
            onClick={handleEssentialOnly}
            className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#171717] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            title="Dismiss with essential cookies only"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Concise Description */}
        <p className="text-xs text-[#64748B] leading-relaxed font-sans">
          Welcome to <strong className="text-[#171717]">THEZAR Events</strong>. We process essential data to ensure verified participant authentication, digital QR passes, and secure checkout.
        </p>

        {/* Links */}
        <div className="flex items-center gap-3 text-xs pt-0.5">
          <Link
            href="/privacy-policy"
            target="_blank"
            className="text-[#171717] hover:text-[#805A12] hover:underline font-semibold flex items-center gap-1"
          >
            <span>Read Privacy Policy</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
          <span className="text-[#CBD5E1]">•</span>
          <Link
            href="/terms-and-conditions"
            target="_blank"
            className="hover:underline text-[#64748B] hover:text-[#171717] text-[11px]"
          >
            Terms of Participation
          </Link>
        </div>

        {/* Action Buttons in a Compact Row */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={handleAccept}
            className="flex-1 py-2.5 px-3.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Accept &amp; Continue</span>
          </button>

          <button
            onClick={handleEssentialOnly}
            className="py-2.5 px-3 rounded-[8px] bg-white hover:bg-[#FAFAFA] border border-[#E2E8F0] text-xs font-semibold text-[#292929] transition-colors cursor-pointer whitespace-nowrap"
          >
            Essential Only
          </button>
        </div>

      </div>
    </aside>
  );
}

