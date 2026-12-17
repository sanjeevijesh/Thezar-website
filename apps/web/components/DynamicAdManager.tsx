'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Award, X } from 'lucide-react';
import type { AdvertisementCampaign } from '@/lib/types';

const EXCLUDED_PREFIXES = [
  '/login',
  '/signup',
  '/verify-otp',
  '/contestant/register',
  '/payment',
  '/registration-success',
  '/dashboard',
  '/admin',
];

function isRegisterRoute(path: string): boolean {
  return EXCLUDED_PREFIXES.some((p) => path.startsWith(p)) || /\/events\/[^/]+\/register/.test(path);
}

export function DynamicAdManager() {
  const pathname = usePathname();
  const [campaigns, setCampaigns] = useState<AdvertisementCampaign[]>([]);
  const [activePopup, setActivePopup] = useState<AdvertisementCampaign | null>(null);
  const [floatingAd, setFloatingAd] = useState<AdvertisementCampaign | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const excluded = isRegisterRoute(pathname);

  useEffect(() => {
    if (excluded) {
      setActivePopup(null);
      setFloatingAd(null);
      return;
    }

    let cancelled = false;
    fetch(`/api/advertisements?pagePath=${encodeURIComponent(pathname)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.campaigns) {
          setCampaigns(d.campaigns);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [pathname, excluded]);

  useEffect(() => {
    if (excluded || campaigns.length === 0) return;

    const isDismissed = (c: AdvertisementCampaign) => {
      if (dismissedIds.includes(c.id)) return true;
      if (typeof window === 'undefined') return false;
      const key = `thezar_ad_dismiss_${c.id}`;
      if (c.frequency === 'ONCE_PER_SESSION') {
        return sessionStorage.getItem(key) === '1';
      }
      const storedTs = localStorage.getItem(key);
      if (!storedTs) return false;
      if (c.frequency === 'ONCE_PER_CAMPAIGN') return true;
      const hoursElapsed = (Date.now() - Number(storedTs)) / (1000 * 60 * 60);
      return hoursElapsed < (c.dismissHours || 24);
    };

    const popupTypes = new Set([
      'CENTERED_POPUP',
      'FULLSCREEN_POPUP',
      'EXIT_INTENT_POPUP',
      'MOBILE_BOTTOM_SHEET',
    ]);

    const popupCandidate = campaigns.find((c) => popupTypes.has(c.adType) && !isDismissed(c));
    const floatingCandidate = campaigns.find((c) => c.adType === 'FLOATING_CARD' && !isDismissed(c));

    let timer: ReturnType<typeof setTimeout> | null = null;
    if (popupCandidate) {
      if (popupCandidate.adType === 'EXIT_INTENT_POPUP') {
        const onLeave = (e: MouseEvent) => {
          if (e.clientY <= 4) {
            setActivePopup(popupCandidate);
            trackEvent(popupCandidate.id, 'IMPRESSION');
            document.removeEventListener('mouseleave', onLeave);
          }
        };
        document.addEventListener('mouseleave', onLeave);
        return () => document.removeEventListener('mouseleave', onLeave);
      }
      timer = setTimeout(() => {
        setActivePopup(popupCandidate);
        trackEvent(popupCandidate.id, 'IMPRESSION');
      }, popupCandidate.displayDelayMs || 1500);
    } else if (floatingCandidate) {
      timer = setTimeout(() => {
        setFloatingAd(floatingCandidate);
        trackEvent(floatingCandidate.id, 'IMPRESSION');
      }, floatingCandidate.displayDelayMs || 1500);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [campaigns, excluded, dismissedIds]);

  const trackEvent = (campaignId: string, eventType: 'IMPRESSION' | 'CLICK' | 'DISMISS') => {
    fetch('/api/advertisements', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        campaignId,
        eventType,
        pagePath: pathname,
        deviceType: typeof window !== 'undefined' && window.innerWidth < 768 ? 'MOBILE' : 'DESKTOP',
      }),
    }).catch(() => {});
  };

  const dismissCampaign = (c: AdvertisementCampaign) => {
    setDismissedIds((prev) => [...prev, c.id]);
    if (activePopup?.id === c.id) setActivePopup(null);
    if (floatingAd?.id === c.id) setFloatingAd(null);
    trackEvent(c.id, 'DISMISS');
    if (typeof window !== 'undefined') {
      const key = `thezar_ad_dismiss_${c.id}`;
      sessionStorage.setItem(key, '1');
      localStorage.setItem(key, String(Date.now()));
    }
  };

  if (excluded) return null;

  return (
    <>
      {/* Centered / Fullscreen / Mobile Bottom Sheet Popup */}
      {activePopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePopup.heading || activePopup.name}
          className={`fixed inset-0 z-50 flex ${
            activePopup.adType === 'MOBILE_BOTTOM_SHEET'
              ? 'items-end sm:items-center justify-center'
              : 'items-center justify-center'
          } bg-[#171717]/45 backdrop-blur-sm p-4 no-print`}
        >
          <div
            className={`relative bg-white text-[#171717] border border-[#E2E8F0] rounded-[16px] shadow-[0_12px_32px_rgba(0,0,0,0.12)] overflow-hidden w-full ${
              activePopup.adType === 'FULLSCREEN_POPUP' ? 'max-w-3xl' : 'max-w-lg'
            }`}
          >
            {activePopup.showCloseButton && (
              <button
                type="button"
                onClick={() => dismissCampaign(activePopup)}
                aria-label="Close promotional popup"
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/95 text-[#292929] hover:bg-[#F5F5F5] flex items-center justify-center border border-[#E2E8F0] shadow-sm cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {(activePopup.desktopPosterUrl || activePopup.mobilePosterUrl) && (
              <div className="h-52 sm:h-64 bg-[#FAFAFA] overflow-hidden border-b border-[#E2E8F0]">
                <img
                  src={activePopup.desktopPosterUrl || activePopup.mobilePosterUrl || ''}
                  alt={activePopup.heading || activePopup.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-7 space-y-3">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#805A12]">
                <Award className="w-3.5 h-3.5 text-[#E9B44C]" />
                <span>THEZAR Featured Promotion</span>
              </p>
              {activePopup.heading && (
                <h2 className="font-heading text-2xl font-bold text-[#171717]">
                  {activePopup.heading}
                </h2>
              )}
              {activePopup.description && (
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {activePopup.description}
                </p>
              )}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {activePopup.ctaHref && (
                  <Link
                    href={activePopup.ctaHref}
                    onClick={() => {
                      trackEvent(activePopup.id, 'CLICK');
                      setActivePopup(null);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[44px] transition-colors"
                  >
                    <span>{activePopup.ctaText || 'Explore Event'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                {activePopup.showCloseButton && (
                  <button
                    type="button"
                    onClick={() => dismissCampaign(activePopup)}
                    className="px-4 py-2.5 text-xs font-medium text-[#64748B] hover:text-[#171717] cursor-pointer"
                  >
                    Dismiss
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Promotional Card */}
      {!activePopup && floatingAd && (
        <aside
          aria-label={floatingAd.heading || floatingAd.name}
          className="hidden lg:block fixed bottom-6 left-6 z-40 w-80 bg-white text-[#171717] rounded-[12px] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] overflow-hidden no-print"
        >
          {floatingAd.showCloseButton && (
            <button
              type="button"
              onClick={() => dismissCampaign(floatingAd)}
              aria-label="Dismiss promotion"
              className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full bg-white/95 border border-[#E2E8F0] text-[#64748B] hover:text-[#171717] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {floatingAd.desktopPosterUrl && (
            <img
              src={floatingAd.desktopPosterUrl}
              alt={floatingAd.heading || floatingAd.name}
              className="w-full h-32 object-cover border-b border-[#E2E8F0]"
            />
          )}
          <div className="p-4 space-y-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              Featured Promotion
            </p>
            <h3 className="font-heading text-base font-bold text-[#171717]">
              {floatingAd.heading || floatingAd.name}
            </h3>
            {floatingAd.description && (
              <p className="text-xs text-[#64748B] line-clamp-2">{floatingAd.description}</p>
            )}
            {floatingAd.ctaHref && (
              <Link
                href={floatingAd.ctaHref}
                onClick={() => trackEvent(floatingAd.id, 'CLICK')}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
              >
                <span>{floatingAd.ctaText || 'Explore'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
