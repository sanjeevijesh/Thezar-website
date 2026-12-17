import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#64748B]">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={idx} className="inline-flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5 text-[#CBD5E1]" />
            {item.href ? (
              <Link href={item.href} className="hover:text-[#171717] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-[#171717]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
