'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface StickyMobileRegistrationBarProps {
  eventTitle?: string;
  feeDisplay?: string;
  registerHref?: string;
  isOpen?: boolean;
  registrationOpen?: boolean;
}

export function StickyMobileRegistrationBar({
  eventTitle = 'THEZAR Event',
  feeDisplay = 'Register',
  registerHref = '/events',
  isOpen,
  registrationOpen = true,
}: StickyMobileRegistrationBarProps) {
  const open = isOpen !== undefined ? isOpen : registrationOpen;
  if (!open) return null;

  return (
    <div
      data-mobile-sticky-bar="true"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white text-[#171717] border-t border-[#E2E8F0] px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] no-print"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
        <div className="min-w-0">
          <p className="font-heading text-sm font-bold text-[#171717] truncate">{eventTitle}</p>
          <p className="text-xs text-[#805A12] font-medium">Entry: {feeDisplay}</p>
        </div>

        <Link
          href={registerHref}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold shrink-0 min-h-[44px]"
        >
          <span>Register Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
