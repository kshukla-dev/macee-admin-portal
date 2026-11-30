'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutGrid,
  Mail,
  Users2,
  FileText,
  HelpCircle,
  Building2,
  Settings,
  LogOut,
  ExternalLink,
  Award,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';

interface SidebarProps {
  className?: string;
}

/**
 * Bulletproof floating tooltip for collapsed sidebar items.
 * Uses React state hover for guaranteed cross-device compatibility (including touch/emulated cursors).
 */
function CollapsedTooltip({
  children,
  text,
}: {
  children: React.ReactNode;
  text: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <div
      className="relative flex justify-center w-full"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}

      {/* Floating Tooltip */}
      <div
        style={{
          opacity: show ? 1 : 0,
          visibility: show ? 'visible' : 'hidden',
          transform: show ? 'translateY(-50%) translateX(0)' : 'translateY(-50%) translateX(-8px)',
          transition: 'all 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="absolute left-full ml-3.5 px-3 py-1.5 bg-[#0B1320] text-slate-100 text-xs font-semibold tracking-wide rounded-lg shadow-2xl shadow-black/70 border border-slate-700 whitespace-nowrap z-[9999] top-1/2 flex items-center pointer-events-none"
      >
        <span>{text}</span>
        {/* Pointer Arrow */}
        <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#0B1320] border-l border-b border-slate-700 rotate-45" />
      </div>
    </div>
  );
}

export function Sidebar({ className = '' }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isCollapsed, toggleSidebar, mobileOpen, closeMobileSidebar } = useSidebar();

  // Auto-close mobile drawer on route navigation
  useEffect(() => {
    closeMobileSidebar();
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutGrid,
    },
    {
      name: 'Contact Leads',
      href: '/dashboard/contacts',
      icon: Mail,
    },
    {
      name: 'Team Profiles',
      href: '/dashboard/team',
      icon: Users2,
    },
    {
      name: 'Articles & Blogs',
      href: '/dashboard/blogs',
      icon: FileText,
    },
    {
      name: 'FAQs',
      href: '/dashboard/faqs',
      icon: HelpCircle,
    },
    {
      name: 'Certificates',
      href: '/dashboard/clients',
      icon: Award,
    },
    {
      name: 'System Settings',
      href: '/dashboard/settings',
      icon: Settings,
    },
  ];

  return (
    <>
      {/* =================================================================
          MOBILE SLIDE-OVER DRAWER (< 768px)
          ================================================================= */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={closeMobileSidebar}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0E1726] text-slate-300 flex flex-col justify-between h-full select-none z-10 border-r border-slate-800/60 shadow-2xl animate-fadeIn">
            <div className="overflow-y-auto flex-1">
              {/* Mobile Brand Header */}
              <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/40">
                <Link
                  href="/dashboard"
                  onClick={closeMobileSidebar}
                  className="flex items-center group py-1 focus:outline-none"
                >
                  <img
                    src="/images/macee-logo-white.png"
                    alt="Macee External Workforce Solutions"
                    className="h-9 w-auto max-w-[165px] object-contain drop-shadow-sm"
                  />
                </Link>
                <button
                  type="button"
                  onClick={closeMobileSidebar}
                  aria-label="Close navigation menu"
                  className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile Navigation List */}
              <nav className="space-y-1.5 mt-2 p-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === '/dashboard'
                      ? pathname === '/dashboard'
                      : pathname.startsWith(item.href) ||
                        (item.href === '/dashboard/clients' &&
                          (pathname.startsWith('/dashboard/testimonials') ||
                            pathname.startsWith('/dashboard/certificates')));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobileSidebar}
                      className={`relative flex items-center px-4 py-3 rounded-xl text-[14.5px] font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-slate-800/90 text-white font-semibold shadow-xs'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/45'
                      }`}
                    >
                      <div className="flex items-center space-x-3.5">
                        <Icon
                          className={`w-5 h-5 transition-colors shrink-0 ${
                            isActive ? 'text-[#E30613]' : 'text-slate-400'
                          }`}
                        />
                        <span className="tracking-wide">{item.name}</span>
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Bottom Footer */}
            <div className="p-4 px-5 border-t border-slate-800/40 flex items-center justify-between shrink-0">
              <a
                href="http://localhost:3000"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-slate-400 hover:text-white flex items-center space-x-2 transition-colors font-medium"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                <span>Open Website</span>
              </a>
              <button
                onClick={handleLogout}
                title="Log out"
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#E30613] hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* =================================================================
          DESKTOP FIXED / COLLAPSIBLE SIDEBAR (>= 768px)
          ================================================================= */}
      <aside
        className={`hidden md:flex relative bg-[#0E1726] text-slate-300 flex-col justify-between shrink-0 select-none z-40 border-r border-slate-800/60 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-72'
          } ${className}`}
      >
      {/* Floating Center Expand Button (When Collapsed: Click to Open / Expand) */}
      {isCollapsed && (
        <button
          type="button"
          onClick={toggleSidebar}
          title="Open sidebar"
          aria-label="Open sidebar"
          className="absolute -right-3.5 top-1/2 -translate-y-1/2 z-50 w-7 h-7 rounded-full bg-[#0E1726] border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 hover:border-[#E30613] hover:scale-110 shadow-lg flex items-center justify-center transition-all cursor-pointer group"
        >
          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#E30613] transition-colors" />
        </button>
      )}
      <div>
        {/* Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-slate-800/40 transition-all ${isCollapsed ? 'justify-center px-2' : 'justify-between px-5 sm:px-6'
            }`}
        >
          {!isCollapsed ? (
            <>
              <Link href="/dashboard" className="flex items-center group py-1 focus:outline-none">
                <img
                  src="/images/macee-logo-white.png"
                  alt="Macee External Workforce Solutions"
                  className="h-9 sm:h-10 w-auto max-w-[170px] object-contain drop-shadow-sm group-hover:opacity-90 transition-opacity"
                />
              </Link>
              <button
                type="button"
                onClick={toggleSidebar}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="w-7 h-7 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700/60 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </>
          ) : (
            <CollapsedTooltip text="Dashboard">
              <Link
                href="/dashboard"
                aria-label="Macee Dashboard"
                className="flex items-center justify-center p-1 rounded-xl hover:bg-slate-800/60 transition-all focus:outline-none"
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center p-1.5 shadow-2xs hover:scale-105 transition-transform">
                  <img
                    src="/images/macee-icon.png"
                    alt="Macee"
                    className="w-full h-full object-contain drop-shadow-sm"
                  />
                </div>
              </Link>
            </CollapsedTooltip>
          )}
        </div>

        {/* Navigation List */}
        <nav className={`space-y-1.5 mt-2 ${isCollapsed ? 'p-2.5' : 'p-4 sm:p-5'}`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href) ||
                  (item.href === '/dashboard/clients' &&
                    (pathname.startsWith('/dashboard/testimonials') ||
                      pathname.startsWith('/dashboard/certificates')));

            if (isCollapsed) {
              return (
                <CollapsedTooltip key={item.href} text={item.name}>
                  <Link
                    href={item.href}
                    aria-label={item.name}
                    className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-150 ${isActive
                      ? 'bg-slate-800/95 text-[#E30613] shadow-xs'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-colors shrink-0 ${isActive ? 'text-[#E30613]' : 'text-slate-400 group-hover:text-white'
                        }`}
                    />
                  </Link>
                </CollapsedTooltip>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center px-4 py-3 rounded-xl text-[14.5px] font-medium transition-all duration-150 ${isActive
                  ? 'bg-slate-800/90 text-white font-semibold shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/45'
                  }`}
              >
                <div className="flex items-center space-x-3.5">
                  <Icon
                    className={`w-5 h-5 transition-colors shrink-0 ${isActive ? 'text-[#E30613]' : 'text-slate-400'
                      }`}
                  />
                  <span className="tracking-wide">{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer */}
      {!isCollapsed ? (
        <div className="p-4 px-6 border-t border-slate-800/40 flex items-center justify-between">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-slate-400 hover:text-white flex items-center space-x-2 transition-colors font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            <span>Open Website</span>
          </a>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#E30613] hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="p-3 border-t border-slate-800/40 flex flex-col items-center space-y-2">
          {/* Open Website Tooltip Button */}
          <CollapsedTooltip text="Open Website">
            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noreferrer"
              aria-label="Open Website"
              className="w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 flex items-center justify-center transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </CollapsedTooltip>

          {/* Logout Tooltip Button */}
          <CollapsedTooltip text="Log Out">
            <button
              onClick={handleLogout}
              aria-label="Log Out"
              className="w-10 h-10 rounded-xl text-slate-500 hover:text-[#E30613] hover:bg-slate-800/50 flex items-center justify-center transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </CollapsedTooltip>
        </div>
      )}
      </aside>
    </>
  );
}
