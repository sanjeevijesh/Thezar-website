'use client';

import React from 'react';
import { Search } from 'lucide-react';

const baseInputCls =
  'w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-[#64748B]/70 transition-colors focus:border-[#292929] focus:outline-none disabled:bg-[#FAFAFA] disabled:text-[#64748B]';

export interface FieldWrapperProps {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string | null;
  htmlFor?: string;
  children: React.ReactNode;
}

export function FieldWrapper({
  label,
  required,
  hint,
  error,
  htmlFor,
  children,
}: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-medium text-[#171717]">
          {label}
          {required && <span className="text-[#DC2626] ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#64748B]">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = '', ...props }, ref) => (
  <input ref={ref} className={`${baseInputCls} ${className}`} {...props} />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = '', ...props }, ref) => (
  <textarea ref={ref} className={`${baseInputCls} ${className}`} {...props} />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className = '', children, ...props }, ref) => (
  <select ref={ref} className={`${baseInputCls} ${className}`} {...props}>
    {children}
  </select>
));
Select.displayName = 'Select';

export function SearchInput({
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="search"
        className={`${baseInputCls} pl-10 ${className}`}
        {...props}
      />
    </div>
  );
}
