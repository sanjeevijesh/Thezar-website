import React from 'react';

export type BadgeVariant = 'neutral' | 'graphite' | 'gold' | 'success' | 'warning' | 'error' | 'info';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F5F5F5] text-[#475569] border-[#E2E8F0]',
  graphite: 'bg-[#292929] text-white border-[#292929]',
  gold: 'bg-[#FCF1D9] text-[#805A12] border-[#E9B44C]/60',
  success: 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]',
  warning: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  error: 'bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]',
  info: 'bg-[#DBEAFE] text-[#2563EB] border-[#BFDBFE]',
};

export function Badge({
  variant = 'neutral',
  className = '',
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] border text-xs font-medium leading-5 ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
