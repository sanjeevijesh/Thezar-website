'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Instagram, Facebook, Youtube, Linkedin, MessageCircle } from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';
import type { NavigationItem, SiteSettings } from '@/lib/types';

interface FooterProps {
  navItems?: NavigationItem[];
  settings?: SiteSettings | null;
}

const DEFAULT_FOOTER_QUICK: NavigationItem[] = [
  { id: 'fq1', location: 'FOOTER_QUICK', label: 'Home', href: '/', displayOrder: 1, isVisible: true },
  { id: 'fq2', location: 'FOOTER_QUICK', label: 'About Us', href: '/about', displayOrder: 2, isVisible: true },
  { id: 'fq3', location: 'FOOTER_QUICK', label: 'Events', href: '/events', displayOrder: 3, isVisible: true },
  { id: 'fq4', location: 'FOOTER_QUICK', label: 'Districts', href: '/districts', displayOrder: 4, isVisible: true },
  { id: 'fq5', location: 'FOOTER_QUICK', label: 'Categories', href: '/categories', displayOrder: 5, isVisible: true },
  { id: 'fq6', location: 'FOOTER_QUICK', label: 'Contact Us', href: '/contact', displayOrder: 6, isVisible: true },
];

const DEFAULT_FOOTER_SUPPORT: NavigationItem[] = [
  { id: 'fs1', location: 'FOOTER_SUPPORT', label: 'Explore Events', href: '/events', displayOrder: 1, isVisible: true },
  { id: 'fs2', location: 'FOOTER_SUPPORT', label: 'Participant Login', href: '/login', displayOrder: 2, isVisible: true },
  { id: 'fs3', location: 'FOOTER_SUPPORT', label: 'My Dashboard', href: '/dashboard', displayOrder: 3, isVisible: true },
  { id: 'fs4', location: 'FOOTER_SUPPORT', label: 'Frequently Asked Questions', href: '/faq', displayOrder: 4, isVisible: true },
  { id: 'fs5', location: 'FOOTER_SUPPORT', label: 'Event Guidelines', href: '/rules', displayOrder: 5, isVisible: true },
];

export function Footer({ navItems: initialNav, settings: initialSettings }: FooterProps = {}) {
  const currentYear = new Date().getFullYear();
  const [navItems, setNavItems] = useState<NavigationItem[] | undefined>(initialNav);
  const [settings, setSettings] = useState<SiteSettings | null | undefined>(initialSettings);

  useEffect(() => {
    if (initialNav && initialSettings) return;
    let active = true;
    Promise.all([
      !initialNav ? fetch('/api/cms/navigation').then((r) => (r.ok ? r.json() : null)) : null,
      !initialSettings ? fetch('/api/cms/settings').then((r) => (r.ok ? r.json() : null)) : null,
    ])
      .then(([navData, stData]) => {
        if (!active) return;
        if (navData?.items) setNavItems(navData.items);
        if (stData?.settings) setSettings(stData.settings);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialNav, initialSettings]);

  const quickLinks =
    navItems?.filter((n) => n.location === 'FOOTER_QUICK' && n.isVisible) || DEFAULT_FOOTER_QUICK;
  const supportLinks =
    navItems?.filter((n) => n.location === 'FOOTER_SUPPORT' && n.isVisible) || DEFAULT_FOOTER_SUPPORT;

  const orgName = settings?.organizationName || THEZAR_BRAND.name;
  const tagline = settings?.tagline || THEZAR_BRAND.tagline;
  const logo = settings?.logo || THEZAR_BRAND.logo;
  const logoAlt = settings?.logoAlt || THEZAR_BRAND.logoAlt;
  const footerDesc = settings?.footerDescription || THEZAR_BRAND.description;
  const phoneDisplay = settings?.phone || THEZAR_BRAND.contact.phoneDisplay;
  const phoneHref = `tel:${phoneDisplay.replace(/[^+\d]/g, '')}`;
  const email = settings?.email || THEZAR_BRAND.contact.email;
  const emailHref = `mailto:${email}`;
  const officeLabel = settings?.officeLabel || THEZAR_BRAND.contact.officeLabel;
  const address = settings?.address || THEZAR_BRAND.contact.address;
  const techPartner = settings?.techPartner || THEZAR_BRAND.techPartner;
  const copyright = settings?.copyrightText || `© ${currentYear} ${orgName}. All Rights Reserved.`;
  const waNum = (settings?.whatsappNumber || '919944704699').replace(/\D/g, '');
  const waHref = settings?.whatsappMessage
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(settings.whatsappMessage)}`
    : `https://wa.me/${waNum}`;

  const igHref = settings?.socialInstagram || THEZAR_BRAND.social.instagram;
  const fbHref = settings?.socialFacebook || THEZAR_BRAND.social.facebook;
  const ytHref = settings?.socialYoutube || THEZAR_BRAND.social.youtube;
  const liHref = settings?.socialLinkedin || THEZAR_BRAND.social.linkedin;

  return (
    <footer className="bg-[#292929] text-white border-t border-[#E2E8F0] no-print">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8 lg:gap-8 pb-10 sm:pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-[#E9B44C]/60 bg-white shrink-0">
                <img src={logo} alt={logoAlt} width={48} height={48} className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="font-heading text-2xl font-bold tracking-tight text-white block leading-tight">
                  {orgName}
                </span>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#E9B44C] block">
                  {tagline}
                </span>
              </div>
            </Link>

            <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-sm">{footerDesc}</p>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={igHref}
                target="_blank"
                rel="noreferrer"
                aria-label="THEZAR on Instagram"
                className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:border-[#E9B44C] hover:text-[#E9B44C] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={fbHref}
                target="_blank"
                rel="noreferrer"
                aria-label="THEZAR on Facebook"
                className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:border-[#E9B44C] hover:text-[#E9B44C] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={ytHref}
                target="_blank"
                rel="noreferrer"
                aria-label="THEZAR on YouTube"
                className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:border-[#E9B44C] hover:text-[#E9B44C] transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href={liHref}
                target="_blank"
                rel="noreferrer"
                aria-label="THEZAR on LinkedIn"
                className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:border-[#E9B44C] hover:text-[#E9B44C] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                aria-label="THEZAR WhatsApp Support"
                className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-[#CBD5E1] hover:border-[#E9B44C] hover:text-[#E9B44C] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-span-1 lg:col-span-2 space-y-3 sm:space-y-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-widest text-[#E9B44C]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    target={link.openInNewTab ? '_blank' : undefined}
                    rel={link.openInNewTab ? 'noreferrer' : undefined}
                    className="hover:text-[#E9B44C] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Participant Support */}
          <div className="col-span-1 lg:col-span-3 space-y-3 sm:space-y-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-widest text-[#E9B44C]">
              Participant Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {supportLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    target={link.openInNewTab ? '_blank' : undefined}
                    rel={link.openInNewTab ? 'noreferrer' : undefined}
                    className="hover:text-[#E9B44C] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="col-span-2 md:col-span-1 lg:col-span-3 space-y-3 sm:space-y-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-widest text-[#E9B44C]">
              Official Contact
            </h3>
            <div className="space-y-3 text-sm text-[#CBD5E1]">
              <a href={phoneHref} className="flex items-center gap-2.5 hover:text-[#E9B44C] transition-colors">
                <Phone className="w-4 h-4 text-[#E9B44C] shrink-0" />
                <span>{phoneDisplay}</span>
              </a>
              <a href={emailHref} className="flex items-center gap-2.5 hover:text-[#E9B44C] transition-colors break-all">
                <Mail className="w-4 h-4 text-[#E9B44C] shrink-0" />
                <span>{email}</span>
              </a>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E9B44C] shrink-0 mt-0.5" />
                <span>
                  {officeLabel}
                  <br />
                  {address}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Partner Credits */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span className="text-white/25">•</span>
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
            <span className="text-white/25">•</span>
            <Link href="/refund-policy" className="hover:text-white transition-colors">
              Refund Policy
            </Link>
            <span className="text-white/25">•</span>
            <Link href="/admin/login" className="hover:text-[#E9B44C] transition-colors">
              Admin Portal
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-center">
            <span>{copyright}</span>
            <span className="text-white/25">|</span>
            <span className="text-[#E9B44C] font-medium">{techPartner}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
