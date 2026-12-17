import React from 'react';

export function Card({
  className = '',
  children,
  hover = false,
}: {
  className?: string;
  children: React.ReactNode;
  hover?: boolean;
}) {
  return (
    <div
      className={`bg-white rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
        hover ? 'transition-all duration-200 hover:border-[#CBD5E1] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accentGold = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
  accentGold?: boolean;
}) {
  return (
    <Card className="p-5 flex items-start justify-between gap-4">
      <div className="space-y-1.5 min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] truncate">
          {label}
        </p>
        <p className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tabular-nums">
          {value}
        </p>
        {hint && <p className="text-xs text-[#64748B] truncate">{hint}</p>}
      </div>
      {Icon && (
        <span
          className={`w-10 h-10 rounded-[8px] flex items-center justify-center shrink-0 border ${
            accentGold
              ? 'bg-[#FFFAF0] border-[#E9B44C]/50 text-[#805A12]'
              : 'bg-[#FAFAFA] border-[#E2E8F0] text-[#292929]'
          }`}
        >
          <Icon className="w-5 h-5" />
        </span>
      )}
    </Card>
  );
}
