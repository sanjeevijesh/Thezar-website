'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Calendar,
  Layers,
  QrCode,
  CheckSquare,
  Bell,
  Image as ImageIcon,
  Mail,
  FileSpreadsheet,
  Settings,
  LogOut,
  Menu,
  X,
  MapPin,
  Shield,
  LayoutTemplate,
  ClipboardList,
  Ticket,
  Megaphone,
  FolderOpen,
  History,
  Send,
  PanelLeftClose,
  PanelLeftOpen,
  Globe,
  Sparkles,
  ImagePlus,
  Search,
  ExternalLink,
  Compass,
  MenuSquare,
  PanelBottom,
} from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';
import type { AdminPermissions } from '@/lib/types';

interface NavItem {
  href: string;
  label: string;
  icon: any;
  superOnly?: boolean;
  perm?: keyof AdminPermissions;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/notifications', label: 'Notifications', icon: Send },
      { href: '/admin/audit-logs', label: 'Audit Logs', icon: History },
    ],
  },
  {
    title: 'Website CMS',
    items: [
      { href: '/admin/cms/homepage', label: 'Homepage Manager', icon: LayoutTemplate, superOnly: true },
      { href: '/admin/cms/hero-banners', label: 'Hero Banners', icon: ImagePlus, superOnly: true },
      { href: '/admin/cms/about', label: 'About Us CMS', icon: Sparkles, superOnly: true },
      { href: '/admin/cms/gallery', label: 'Gallery CMS', icon: ImageIcon, superOnly: true },
      { href: '/admin/cms', label: 'All Pages & Versions', icon: Globe, superOnly: true },
      { href: '/admin/cms/navigation', label: 'Header & Menus', icon: MenuSquare, superOnly: true },
      { href: '/admin/cms/footer', label: 'Footer & Contact', icon: PanelBottom, superOnly: true },
      { href: '/admin/cms/seo', label: 'SEO Manager', icon: Compass, superOnly: true },
    ],
  },
  {
    title: 'Event Management',
    items: [
      { href: '/admin/events', label: 'Events', icon: Calendar },
      { href: '/admin/categories', label: 'Categories', icon: Layers },
      { href: '/admin/districts', label: 'Districts', icon: MapPin, superOnly: true },
      { href: '/admin/forms', label: 'Form Builder', icon: ClipboardList, perm: 'canEditEvents' },
      { href: '/admin/participants', label: 'Registrations', icon: Users },
      { href: '/admin/tickets', label: 'Tickets & QR', icon: Ticket },
      { href: '/admin/scanner', label: 'QR Check-In', icon: QrCode, perm: 'canScanTickets' },
      { href: '/admin/attendance', label: 'Attendance', icon: CheckSquare },
      { href: '/admin/payments', label: 'Payments', icon: CreditCard },
    ],
  },
  {
    title: 'Media & Marketing',
    items: [
      { href: '/admin/gallery', label: 'Gallery Photos', icon: ImageIcon },
      { href: '/admin/media', label: 'Media Library', icon: FolderOpen, perm: 'canManageMedia' },
      { href: '/admin/advertisements', label: 'Ads & Popups', icon: Megaphone, perm: 'canManageAds' },
      { href: '/admin/announcements', label: 'Announcements', icon: Bell },
    ],
  },
  {
    title: 'Administration',
    items: [
      { href: '/admin/admins', label: 'District Admins', icon: Shield, superOnly: true },
      { href: '/admin/enquiries', label: 'Contact Enquiries', icon: Mail },
      { href: '/admin/reports', label: 'Reports & CSV', icon: FileSpreadsheet, perm: 'canViewReports' },
      { href: '/admin/settings', label: 'Settings & MFA', icon: Settings },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [authChecking, setAuthChecking] = useState(true);
  const [sessionUser, setSessionUser] = useState<{
    fullName: string;
    email: string;
    role: string;
    permissions?: AdminPermissions;
  } | null>(null);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        const role = d?.user?.role;
        if (d?.authenticated && d.user && (role === 'SUPER_ADMIN' || role === 'DISTRICT_ADMIN')) {
          setSessionUser(d.user);
          setAuthChecking(false);
        } else {
          router.replace('/admin/login');
        }
      })
      .catch(() => {
        if (active) router.replace('/admin/login');
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    router.push('/admin/login');
    router.refresh();
  };

  const isSuper = sessionUser?.role === 'SUPER_ADMIN';

  const isVisible = (item: NavItem) => {
    if (item.superOnly && sessionUser && !isSuper) return false;
    if (item.perm && sessionUser && !isSuper) {
      if (sessionUser.permissions && sessionUser.permissions[item.perm] === false) return false;
    }
    if (navSearch.trim()) {
      return item.label.toLowerCase().includes(navSearch.trim().toLowerCase());
    }
    return true;
  };

  const renderNavLinks = (isCollapsed = false) => (
    <div className="space-y-4">
      {!isCollapsed && (
        <div className="relative mb-2">
          <Search className="w-3.5 h-3.5 text-white/45 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Filter menu..."
            aria-label="Filter admin menu"
            className="w-full pl-8 pr-2.5 py-1.5 rounded-[7px] bg-white/10 border border-white/10 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-[#E9B44C]"
          />
        </div>
      )}

      {ADMIN_NAV_GROUPS.map((group) => {
        const items = group.items.filter(isVisible);
        if (items.length === 0) return null;
        return (
          <div key={group.title} className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E9B44C]/80">
                {group.title}
              </p>
            )}
            {items.map((item) => {
              const Icon = item.icon;
              const exactMatch = pathname === item.href;
              const prefixMatch =
                item.href !== '/admin/cms' &&
                item.href !== '/admin/dashboard' &&
                pathname.startsWith(`${item.href}/`);
              const active = exactMatch || prefixMatch;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`flex items-center ${
                    isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
                  } py-2 rounded-[8px] text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#E9B44C] text-[#171717] font-semibold shadow-sm'
                      : 'text-[#E2E8F0] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  if (authChecking || !sessionUser) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4 text-[#171717]">
        <div className="flex items-center gap-3 px-5 py-3.5 rounded-[12px] bg-white border border-[#E2E8F0] shadow-sm text-sm font-medium text-[#64748B]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E9B44C] animate-pulse" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFAFA] text-[#171717]">
      {/* Mobile Header */}
      <header className="lg:hidden bg-[#292929] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-sm border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <img
            src={THEZAR_BRAND.logo}
            alt="THEZAR"
            className="w-8 h-8 rounded-full border border-[#E9B44C]/60 bg-white object-cover"
          />
          <div>
            <p className="font-heading text-sm font-bold text-white leading-none">THEZAR Admin</p>
            <p className="text-[10px] uppercase tracking-wider text-[#E9B44C]">
              {isSuper ? 'Super Admin' : 'District Admin'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="px-2.5 py-1.5 rounded-[6px] bg-white/10 text-xs text-white"
          >
            Site ↗
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="p-2 rounded-[8px] bg-white/10 text-white cursor-pointer"
            aria-label="Toggle Admin Navigation"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/55 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-Over Navigation */}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-40 w-72 bg-[#292929] text-white flex flex-col justify-between p-4 shadow-xl transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-4 overflow-y-auto pt-2">{renderNavLinks(false)}</div>
        <div className="pt-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="block px-3 py-2 text-xs text-[#E9B44C] hover:underline font-medium"
          >
            ← View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Desktop Collapsible Graphite Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#292929] text-white justify-between p-4 border-r border-[#E2E8F0]/15 transition-[width] duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10 mb-3">
          {!collapsed && (
            <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
              <img
                src={THEZAR_BRAND.logo}
                alt="THEZAR"
                className="w-9 h-9 rounded-full border border-[#E9B44C]/60 bg-white shrink-0 object-cover"
              />
              <div className="min-w-0">
                <p className="font-heading text-base font-bold text-white leading-tight truncate">
                  THEZAR Admin
                </p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#E9B44C] truncate">
                  {sessionUser?.role === 'SUPER_ADMIN' ? 'Owner Control' : 'District Console'}
                </p>
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-2 rounded-[8px] hover:bg-white/10 text-[#CBD5E1] hover:text-white cursor-pointer shrink-0 mx-auto lg:mx-0"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav
          aria-label="Admin Sidebar"
          className="flex-1 overflow-y-auto pr-1 scrollbar-thin"
        >
          {renderNavLinks(collapsed)}
        </nav>

        <div className="pt-3 border-t border-white/10 space-y-2 mt-3">
          {!collapsed && sessionUser && (
            <div className="px-3 py-2 rounded-[8px] bg-white/5 text-xs">
              <p className="font-semibold text-white truncate">{sessionUser.fullName}</p>
              <p className="text-[10px] text-[#CBD5E1] truncate">{sessionUser.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Top Utility Bar */}
        <div className="hidden lg:flex items-center justify-between px-8 py-3 bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <span className="font-semibold text-[#171717]">THEZAR Control Center</span>
            <span>/</span>
            <span className="font-mono text-[11px]">{pathname}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#E9B44C] bg-[#FAFAFA] hover:bg-[#FFFAF0] text-xs font-semibold text-[#171717] transition-colors"
            >
              <span>View Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#805A12]" />
            </Link>
            {sessionUser && (
              <Link
                href="/admin/settings"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-[#F5F5F5] text-xs font-semibold text-[#292929]"
              >
                <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                <span>{sessionUser.fullName}</span>
              </Link>
            )}
          </div>
        </div>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
