'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';
import type { SiteSettings } from '@/lib/types';

export function ScrollToTopButton() {
  const pathname = usePathname();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [hasStickyMobileBar, setHasStickyMobileBar] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    fetch('/api/cms/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setHasStickyMobileBar(Boolean(document.querySelector('[data-mobile-sticky-bar="true"]')));
  }, [pathname]);

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  const showWhatsapp = settings?.showWhatsappButton !== false;
  const showBackTop = settings?.showBackToTop !== false;
  const waNum = (settings?.whatsappNumber || '919944704699').replace(/\D/g, '');
  const waHref = settings?.whatsappMessage
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(settings.whatsappMessage)}`
    : THEZAR_BRAND.contact.whatsappHref;

  if (!showWhatsapp && !showBackTop) return null;

  return (
    <div
      className={`fixed right-3.5 sm:bottom-8 sm:right-8 z-40 flex flex-col items-center gap-2.5 sm:gap-3 no-print ${
        hasStickyMobileBar ? 'bottom-[76px]' : 'bottom-4'
      }`}
    >
      {showWhatsapp && (
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with THEZAR on WhatsApp"
          title="Chat on WhatsApp"
          className="group relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#15803D] hover:bg-[#166534] text-white border border-white/20 shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-transform duration-200 hover:scale-105 active:scale-95 flex items-center justify-center"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      )}

      {showBackTop && (
        <button
          onClick={scrollToTop}
          type="button"
          aria-label="Back to Top"
          title="Scroll to Top"
          className={`group relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#292929] hover:bg-[#171717] text-[#E9B44C] border border-[#E2E8F0] shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center ${
            showScrollTop
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-3 pointer-events-none h-0 overflow-hidden border-0'
          }`}
        >
          <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform stroke-[2.5]" />
        </button>
      )}
    </div>
  );
}
