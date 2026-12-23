'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  User,
  LayoutDashboard,
  Ticket,
  FileText,
  LogOut,
  ArrowRight,
  Calendar,
  MapPin,
} from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';
import type { NavigationItem, ThezarEvent } from '@/lib/types';

interface SessionUser {
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  role: string;
}

interface NavbarProps {
  announcementText?: string | null;
}

const DEFAULT_HEADER_ITEMS: NavigationItem[] = [
  { id: 'h-1', location: 'HEADER', label: 'Home', href: '/', displayOrder: 1, isVisible: true },
  { id: 'h-2', location: 'HEADER', label: 'About Us', href: '/about', displayOrder: 2, isVisible: true },
  { id: 'h-3', location: 'HEADER', label: 'Events', href: '/events', displayOrder: 3, isVisible: true },
  { id: 'h-4', location: 'HEADER', label: 'Districts', href: '/districts', displayOrder: 4, isVisible: true },
  { id: 'h-5', location: 'HEADER', label: 'Categories', href: '/categories', displayOrder: 5, isVisible: true },
  { id: 'h-6', location: 'HEADER', label: 'Gallery', href: '/gallery', displayOrder: 6, isVisible: true },
  { id: 'h-7', location: 'HEADER', label: 'Contact', href: '/contact', displayOrder: 7, isVisible: true },
];

export function Navbar({ announcementText }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [eventsDropdownOpen, setEventsDropdownOpen] = useState(false);
  const [mobileEventsOpen, setMobileEventsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [headerItems, setHeaderItems] = useState<NavigationItem[]>(DEFAULT_HEADER_ITEMS);
  const [featuredEvents, setFeaturedEvents] = useState<ThezarEvent[]>([]);
  const [bannerText, setBannerText] = useState<string | null | undefined>(announcementText);
  const [navCta, setNavCta] = useState({ label: 'Explore Events', href: '/events' });
  const [logoSrc, setLogoSrc] = useState(THEZAR_BRAND.logo);
  const [brandSubtitle, setBrandSubtitle] = useState('Events & Experiences');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setMobileOpen(false);
    setEventsDropdownOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 12);

      if (currentY < 80 || mobileOpen || eventsDropdownOpen || accountMenuOpen) {
        setNavVisible(true);
      } else if (currentY < lastScrollY.current) {
        setNavVisible(true);
      } else if (currentY > lastScrollY.current && currentY > 140) {
        setNavVisible(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen, eventsDropdownOpen, accountMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/auth/session').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/cms/navigation').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/events').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/cms/settings').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([sess, navData, evtData, settingsData]) => {
        if (!active) return;
        setUser(sess?.authenticated ? sess.user : null);
        if (navData?.items?.length) {
          const hdr = (navData.items as NavigationItem[]).filter((i) => i.location === 'HEADER' && i.isVisible);
          if (hdr.length > 0) setHeaderItems(hdr);
        }
        if (evtData?.events) {
          setFeaturedEvents((evtData.events as ThezarEvent[]).slice(0, 4));
        }
        const s = settingsData?.settings;
        if (s) {
          if (s.primaryNavCtaLabel && s.primaryNavCtaHref) {
            setNavCta({ label: s.primaryNavCtaLabel, href: s.primaryNavCtaHref });
          }
          if (s.logoUrl) setLogoSrc(s.logoUrl);
          if (s.brandTagline) setBrandSubtitle(s.brandTagline);
          if (s.announcementEnabled === false) {
            setBannerText(null);
          } else if (s.announcementText && !announcementText) {
            setBannerText(s.announcementText);
          } else if (!bannerText && evtData?.announcements?.[0]?.title) {
            setBannerText(evtData.announcements[0].title);
          }
        } else if (!bannerText && evtData?.announcements?.[0]?.title) {
          setBannerText(evtData.announcements[0].title);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname, announcementText, bannerText]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setEventsDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEventsDropdownOpen(false);
        setAccountMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    setUser(null);
    setAccountMenuOpen(false);
    setMobileOpen(false);
    router.push('/');
    router.refresh();
  };

  const isEventsActive = pathname.startsWith('/events');

  const isRouteActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <div
        className={`fixed top-0 inset-x-0 z-50 w-full max-w-full transition-transform duration-300 ease-out no-print ${
          navVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        {bannerText && (
          <div className="bg-[#292929] text-white text-[11px] sm:text-xs py-1.5 px-3 sm:px-4 text-center border-b border-white/10 truncate">
            <span className="text-[#E9B44C] font-semibold mr-1.5">THEZAR:</span>
            <span>{bannerText}</span>
          </div>
        )}

        <header
          className={`w-full bg-white text-[#171717] border-b border-[#E2E8F0] transition-shadow duration-200 ${
            scrolled ? 'shadow-[0_4px_16px_rgba(0,0,0,0.06)]' : 'shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
          }`}
        >
          <div className="w-full px-3.5 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
            <div className="flex items-center justify-between h-16 lg:h-[72px] gap-2 sm:gap-4">
              {/* Left: Official THEZAR Logo (shrinks cleanly on ultra-narrow phones) */}
              <Link
                href="/"
                className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 lg:flex-initial group focus-visible:outline-[#292929]"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#E2E8F0] bg-white shrink-0 shadow-sm">
                  <img
                    src={logoSrc}
                    alt={THEZAR_BRAND.logoAlt}
                    width={40}
                    height={40}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block font-heading text-base sm:text-xl font-bold tracking-tight text-[#171717] group-hover:text-[#292929] transition-colors truncate">
                    {THEZAR_BRAND.name}
                  </span>
                  <span className="hidden min-[340px]:block text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#64748B] truncate">
                    {brandSubtitle}
                  </span>
                </div>
              </Link>

              {/* Centre: Desktop Navigation */}
              <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
                {headerItems.map((item) => {
                  if (item.href === '/events') {
                    return (
                      <div key={item.id} className="relative" ref={dropdownRef}>
                        <button
                          type="button"
                          onClick={() => setEventsDropdownOpen((prev) => !prev)}
                          aria-expanded={eventsDropdownOpen}
                          aria-haspopup="true"
                          className={`relative inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors cursor-pointer rounded-[6px] ${
                            isEventsActive
                              ? 'text-[#171717] font-semibold'
                              : 'text-[#292929] hover:text-[#171717] hover:bg-[#FAFAFA]'
                          }`}
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${
                              eventsDropdownOpen ? 'rotate-180' : ''
                            }`}
                          />
                          {isEventsActive && (
                            <span className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#E9B44C]" />
                          )}
                        </button>

                        {eventsDropdownOpen && (
                          <div className="absolute left-0 mt-2 w-80 rounded-[12px] bg-white text-[#171717] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] py-2 z-50">
                            <Link
                              href="/events"
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#FAFAFA] border-b border-[#F1F5F9]"
                            >
                              <Calendar className="w-4 h-4 text-[#805A12] shrink-0" />
                              <span>Browse All Events</span>
                            </Link>
                            <Link
                              href="/districts"
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#292929] hover:bg-[#FAFAFA] hover:text-[#171717] border-b border-[#F1F5F9]"
                            >
                              <MapPin className="w-4 h-4 text-[#64748B] shrink-0" />
                              <span>Discover by District</span>
                            </Link>
                            {featuredEvents.map((evt) => (
                              <Link
                                key={evt.id}
                                href={`/events/${evt.slug}`}
                                className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm text-[#292929] hover:bg-[#FAFAFA] hover:text-[#171717]"
                              >
                                <span className="inline-flex items-center gap-2 truncate">
                                  <Calendar className="w-3.5 h-3.5 text-[#E9B44C] shrink-0" />
                                  <span className="truncate font-medium">{evt.name}</span>
                                </span>
                                {evt.isFeatured && (
                                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-[#FCF1D9] text-[#805A12] shrink-0">
                                    Featured
                                  </span>
                                )}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  const active = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      target={item.openInNewTab ? '_blank' : undefined}
                      className={`relative px-3 py-2 text-sm font-medium transition-colors rounded-[6px] ${
                        active
                          ? 'text-[#171717] font-semibold'
                          : 'text-[#292929] hover:text-[#171717] hover:bg-[#FAFAFA]'
                      }`}
                    >
                      {item.label}
                      {active && (
                        <span className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#E9B44C]" />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Right: Desktop Account & Explore Events CTA */}
              <div className="hidden lg:flex items-center gap-3 shrink-0">
                {user ? (
                  <div className="relative" ref={accountRef}>
                    <button
                      type="button"
                      onClick={() => setAccountMenuOpen((p) => !p)}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] text-sm font-medium text-[#292929] hover:bg-[#FAFAFA] hover:border-[#CBD5E1] transition-colors cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#64748B]" />
                      <span className="max-w-[120px] truncate">{user.fullName}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                    </button>

                    {accountMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 rounded-[12px] bg-white text-[#171717] border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] py-1.5 z-50">
                        <Link
                          href={user.role === 'PARTICIPANT' ? '/dashboard' : '/admin/dashboard'}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[#FAFAFA]"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#64748B]" />
                          <span>My Dashboard</span>
                        </Link>
                        {user.role === 'PARTICIPANT' && (
                          <>
                            <Link
                              href="/dashboard/registrations"
                              className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[#FAFAFA]"
                            >
                              <FileText className="w-4 h-4 text-[#64748B]" />
                              <span>My Registrations</span>
                            </Link>
                            <Link
                              href="/dashboard/tickets"
                              className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[#FAFAFA]"
                            >
                              <Ticket className="w-4 h-4 text-[#64748B]" />
                              <span>My Ticket Wallet</span>
                            </Link>
                            <Link
                              href="/dashboard/profile"
                              className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[#FAFAFA]"
                            >
                              <User className="w-4 h-4 text-[#64748B]" />
                              <span>My Profile</span>
                            </Link>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#DC2626] hover:bg-[#FEE2E2]/40 border-t border-[#F1F5F9] mt-1 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="px-4 py-2 rounded-full border border-[#E2E8F0] bg-white text-sm font-medium text-[#292929] hover:bg-[#FAFAFA] hover:border-[#292929] transition-colors"
                  >
                    Login
                  </Link>
                )}

                <Link
                  href={navCta.href}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  <span>{navCta.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#E9B44C]" />
                </Link>
              </div>

              {/* Right: Clean Mobile Controls (< lg) */}
              <div className="flex lg:hidden items-center gap-1.5 sm:gap-2.5 shrink-0">
                <Link
                  href="/events"
                  className="hidden min-[350px]:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold transition-colors min-h-[36px] shrink-0"
                >
                  <span>Events</span>
                  <ArrowRight className="w-3 h-3 text-[#E9B44C]" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={mobileOpen}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] border border-[#E2E8F0] bg-[#FAFAFA] hover:bg-[#F1F5F9] text-[#171717] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile & Tablet Off-Canvas Drawer (outside transformed navbar wrapper so fixed covers full 100dvh) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-[#171717]/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 z-[71] w-[min(88vw,340px)] h-[100dvh] bg-white text-[#171717] shadow-2xl flex flex-col border-l border-[#E2E8F0]">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#E2E8F0] shrink-0">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 min-w-0"
              >
                <img
                  src={logoSrc}
                  alt={THEZAR_BRAND.logoAlt}
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                />
                <div className="min-w-0 leading-tight">
                  <span className="block font-heading text-base font-bold tracking-tight text-[#171717]">
                    {THEZAR_BRAND.name}
                  </span>
                  <span className="block text-[9px] font-medium uppercase tracking-[0.16em] text-[#64748B] truncate">
                    {brandSubtitle}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 rounded-[10px] border border-[#E2E8F0] bg-[#FAFAFA] hover:bg-[#F1F5F9] text-[#171717] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Signed-In Quick Banner */}
            {user && (
              <div className="px-4 py-3 bg-[#FAFAFA] border-b border-[#E2E8F0] shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#171717] truncate">{user.fullName}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{user.email || user.phone}</p>
                  </div>
                  <Link
                    href={user.role === 'PARTICIPANT' ? '/dashboard' : '/admin/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="px-2.5 py-1.5 rounded-[6px] bg-[#292929] text-white text-[11px] font-semibold shrink-0"
                  >
                    Dashboard
                  </Link>
                </div>
                {user.role === 'PARTICIPANT' && (
                  <div className="grid grid-cols-2 gap-2 mt-2.5">
                    <Link
                      href="/dashboard/registrations"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[6px] bg-white border border-[#E2E8F0] text-[11px] font-medium text-[#292929]"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#805A12]" />
                      <span>Registrations</span>
                    </Link>
                    <Link
                      href="/dashboard/tickets"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[6px] bg-white border border-[#E2E8F0] text-[11px] font-medium text-[#292929]"
                    >
                      <Ticket className="w-3.5 h-3.5 text-[#805A12]" />
                      <span>My Tickets</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Scrollable Nav Items */}
            <nav aria-label="Mobile Navigation Links" className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1">
              {headerItems.map((item) => {
                if (item.href === '/events') {
                  return (
                    <div key={item.id} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setMobileEventsOpen((p) => !p)}
                        aria-expanded={mobileEventsOpen}
                        className={`w-full flex items-center justify-between px-3.5 py-3 rounded-[10px] text-sm transition-colors min-h-[44px] cursor-pointer ${
                          isEventsActive
                            ? 'bg-[#FCF1D9]/65 text-[#171717] font-semibold border-l-[3px] border-[#E9B44C]'
                            : 'font-medium text-[#292929] hover:bg-[#FAFAFA]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${
                            mobileEventsOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {mobileEventsOpen && (
                        <div className="pl-3 space-y-1 mt-1 border-l-2 border-[#E9B44C]/40 ml-4">
                          <Link
                            href="/events"
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center justify-between px-3 py-2.5 rounded-[8px] text-sm text-[#805A12] font-semibold hover:bg-[#FFFAF0]"
                          >
                            <span>Browse All Events</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            href="/districts"
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center justify-between px-3 py-2 rounded-[8px] text-xs font-medium text-[#64748B] hover:bg-[#FAFAFA] hover:text-[#171717]"
                          >
                            <span>Discover by District</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                          {featuredEvents.map((evt) => (
                            <Link
                              key={evt.id}
                              href={`/events/${evt.slug}`}
                              onClick={() => setMobileOpen(false)}
                              className="block px-3 py-2 rounded-[8px] text-sm text-[#292929] hover:bg-[#FAFAFA] truncate"
                            >
                              {evt.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    target={item.openInNewTab ? '_blank' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-[10px] text-sm min-h-[44px] transition-colors ${
                      active
                        ? 'bg-[#FCF1D9]/65 text-[#171717] font-semibold border-l-[3px] border-[#E9B44C]'
                        : 'font-medium text-[#292929] hover:bg-[#FAFAFA]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className={`w-4 h-4 ${active ? 'text-[#805A12]' : 'text-[#CBD5E1]'}`} />
                  </Link>
                );
              })}
            </nav>

            {/* Drawer Footer Actions */}
            <div
              className="p-4 border-t border-[#E2E8F0] space-y-2.5 bg-[#FAFAFA] shrink-0"
              style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
            >
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[10px] border border-[#FECACA] bg-white text-[#DC2626] text-xs font-semibold cursor-pointer min-h-[42px]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[10px] border border-[#E2E8F0] bg-white hover:border-[#292929] text-[#171717] text-sm font-semibold min-h-[44px] transition-colors"
                >
                  <User className="w-4 h-4 text-[#64748B]" />
                  <span>Login / Account</span>
                </Link>
              )}

              <Link
                href={navCta.href}
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-[10px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold min-h-[46px] transition-colors shadow-sm"
              >
                <span>{navCta.label}</span>
                <ArrowRight className="w-4 h-4 text-[#E9B44C]" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className={bannerText ? 'h-[94px] lg:h-[104px] no-print' : 'h-16 lg:h-[72px] no-print'} aria-hidden="true" />
    </>
  );
}
