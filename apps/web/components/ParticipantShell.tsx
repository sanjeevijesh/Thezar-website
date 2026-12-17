'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  User,
  Ticket,
  CreditCard,
  Bell,
  HelpCircle,
  Calendar,
  Heart,
  Award,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';

interface ParticipantShellProps {
  children: React.ReactNode;
  userName?: string;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/events', label: 'Discover Events', icon: Calendar },
  { href: '/dashboard/registrations', label: 'My Registrations', icon: FileText },
  { href: '/dashboard/tickets', label: 'Ticket Wallet', icon: Ticket },
  { href: '/dashboard/payments', label: 'Payments & Refunds', icon: CreditCard },
  { href: '/dashboard/favourites', label: 'Saved Events', icon: Heart },
  { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/profile', label: 'My Profile', icon: User },
  { href: '/dashboard/support', label: 'Support', icon: HelpCircle },
];

export function ParticipantShell({ children, userName }: ParticipantShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] text-[#171717]">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white text-[#171717] border-r border-[#E2E8F0] shrink-0 no-print">
        <div className="p-5 h-16 border-b border-[#E2E8F0] flex items-center">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src={THEZAR_BRAND.logo}
              alt={THEZAR_BRAND.logoAlt}
              width={34}
              height={34}
              className="w-8 h-8 rounded-full object-cover border border-[#E2E8F0]"
            />
            <div>
              <span className="font-heading text-base font-bold tracking-tight text-[#171717] block leading-tight">
                THEZAR
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#805A12] font-semibold block">
                Participant Portal
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href === '/dashboard/tickets' && pathname === '/dashboard/pass') ||
              (item.href === '/dashboard/registrations' && pathname === '/dashboard/registration');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-sm transition-colors ${
                  active
                    ? 'bg-[#FFFAF0] text-[#171717] font-semibold border-l-[3px] border-[#E9B44C]'
                    : 'text-[#64748B] font-medium hover:bg-[#F5F5F5] hover:text-[#171717]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#805A12]' : 'text-[#64748B]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E2E8F0] space-y-2">
          {userName && <p className="text-xs text-[#64748B] px-2 truncate">Signed in as {userName}</p>}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-[8px] text-sm font-medium text-[#64748B] hover:bg-[#FEE2E2]/60 hover:text-[#DC2626] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 h-16 bg-white text-[#171717] border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open participant navigation"
              className="lg:hidden p-2 rounded-[8px] border border-[#E2E8F0] hover:bg-[#F5F5F5] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5 text-[#171717]" />
            </button>
            <span className="font-heading text-sm sm:text-base font-bold text-[#171717]">
              {NAV_ITEMS.find(
                (i) =>
                  pathname === i.href ||
                  (i.href === '/dashboard/tickets' && pathname === '/dashboard/pass') ||
                  (i.href === '/dashboard/registrations' && pathname === '/dashboard/registration')
              )?.label || 'Participant Portal'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/events"
              className="inline-flex items-center px-3.5 py-1.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
            >
              Explore Events
            </Link>
          </div>
        </header>

        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <div className="fixed inset-0 bg-[#171717]/40 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)} />
            <div className="fixed inset-y-0 left-0 w-72 bg-white text-[#171717] border-r border-[#E2E8F0] p-5 flex flex-col justify-between shadow-[0_12px_32px_rgba(0,0,0,0.12)] overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <span className="font-heading text-lg font-bold text-[#171717]">Participant Menu</span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="p-2 rounded-[8px] hover:bg-[#F5F5F5] cursor-pointer"
                  >
                    <X className="w-5 h-5 text-[#64748B]" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-sm transition-colors ${
                          active
                            ? 'bg-[#FFFAF0] text-[#171717] font-semibold border-l-[3px] border-[#E9B44C]'
                            : 'text-[#64748B] font-medium hover:bg-[#F5F5F5] hover:text-[#171717]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${active ? 'text-[#805A12]' : 'text-[#64748B]'}`} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2.5 rounded-[8px] text-sm font-medium text-[#DC2626] hover:bg-[#FEE2E2]/60 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-[1440px]">
          {children}
        </main>
      </div>
    </div>
  );
}
