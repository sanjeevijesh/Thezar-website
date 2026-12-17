'use client';

import React from 'react';
import { AlertCircle, Inbox, X } from 'lucide-react';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[8px] bg-[#F1F5F9] animate-pulse ${className}`}
    />
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-10 text-center space-y-3">
      <span className="inline-flex w-11 h-11 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] text-[#64748B] items-center justify-center mx-auto">
        <Icon className="w-5 h-5" />
      </span>
      <h3 className="font-heading text-base font-semibold text-[#171717]">{title}</h3>
      {description && (
        <p className="text-sm text-[#64748B] max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  action,
}: {
  title?: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      role="alert"
      className="bg-[#FEE2E2]/50 rounded-[12px] border border-[#FECACA] p-5 flex items-start gap-3 text-sm text-[#DC2626]"
    >
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="space-y-1 flex-1">
        <p className="font-semibold text-[#171717]">{title}</p>
        <p className="text-[#DC2626]">{message}</p>
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/40 backdrop-blur-[2px] p-4"
    >
      <div
        className={`w-full ${maxWidthClass} bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.12)] overflow-hidden`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <h2 className="font-heading text-lg font-bold text-[#171717]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-[6px] text-[#64748B] hover:text-[#171717] hover:bg-[#F5F5F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
