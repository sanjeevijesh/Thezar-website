'use client';

import React from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-[16px] border border-[#E2E8F0] shadow-[0_4px_16px_rgba(0,0,0,0.06)] text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
          SYSTEM NOTICE
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
          Something Went Wrong
        </h1>
        <p className="text-sm text-[#64748B]">
          We encountered an unexpected issue loading this page. Please try again or return home.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center px-5 py-2.5 rounded-[8px] border border-[#E2E8F0] text-[#292929] hover:bg-[#FAFAFA] text-sm font-semibold min-h-[44px]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
