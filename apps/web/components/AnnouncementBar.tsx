'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, MessageCircle, ArrowRight } from 'lucide-react';
import { CAKE_THIRUVILA_CONFIG, THEZAR_BRAND } from '@/lib/brand';

interface AnnouncementBarProps {
  text?: string | null;
}

export function AnnouncementBar({ text }: AnnouncementBarProps) {
  const announcement = text || CAKE_THIRUVILA_CONFIG.announcementDefault;

  return (
    <div className="bg-[#292929] text-white border-b border-white/10 text-xs no-print">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-2 flex flex-col sm:flex-row items-center justify-between gap-2">
        <Link
          href="/events/cake-thiruvila"
          className="flex items-center gap-2 font-medium text-center sm:text-left hover:text-[#E9B44C] transition-colors"
        >
          <span>{announcement}</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#E9B44C] shrink-0 hidden sm:inline" />
        </Link>

        <div className="flex items-center gap-4 text-[11px] text-[#CBD5E1] shrink-0">
          <a
            href={THEZAR_BRAND.contact.phoneHref}
            className="inline-flex items-center gap-1.5 hover:text-[#E9B44C] transition-colors"
          >
            <Phone className="w-3 h-3 text-[#E9B44C]" />
            <span>{THEZAR_BRAND.contact.phoneDisplay}</span>
          </a>
          <span className="text-white/25">|</span>
          <a
            href={THEZAR_BRAND.contact.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#E9B44C] transition-colors"
          >
            <MessageCircle className="w-3 h-3 text-[#E9B44C]" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
