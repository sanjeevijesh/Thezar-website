import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  light = false,
}: SectionHeadingProps) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-3xl space-y-3 ${alignClass}`}>
      {eyebrow && (
        <p
          className={`text-xs font-semibold uppercase tracking-[0.2em] ${
            light ? 'text-[#E9B44C]' : 'text-[#805A12]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-heading font-bold leading-tight ${
          light ? 'text-white' : 'text-[#171717]'
        }`}
        style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`text-base sm:text-lg leading-relaxed ${
            light ? 'text-[#CBD5E1]' : 'text-[#64748B]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
