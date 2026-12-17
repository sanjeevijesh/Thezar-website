'use client';

import React from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'accent' | 'outline' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#292929] text-white hover:bg-[#171717] border border-[#292929] shadow-sm',
  accent:
    'bg-[#E9B44C] text-[#171717] hover:bg-[#D9A339] border border-[#E9B44C] font-semibold shadow-sm',
  outline:
    'bg-white text-[#292929] hover:bg-[#F5F5F5] border border-[#E2E8F0] hover:border-[#CBD5E1]',
  secondary:
    'bg-[#F5F5F5] text-[#171717] hover:bg-[#E2E8F0]/70 border border-transparent',
  ghost:
    'bg-transparent text-[#292929] hover:bg-[#F5F5F5] border border-transparent',
  danger:
    'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-[#DC2626] shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[34px] rounded-[6px]',
  md: 'px-4 py-2 text-sm min-h-[40px] rounded-[8px]',
  lg: 'px-6 py-3 text-sm min-h-[44px] rounded-[8px]',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  href?: string;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  href,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#292929] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      disabled={disabled || loading}
      className={classes}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
