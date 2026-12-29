'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { SITE } from '@/lib/site';
import { useAdminPasscode } from './AdminPasscodeContext';
import BrandLogo from '@/components/BrandLogo';

const ADMIN_LINKS = [
  { label: 'Dashboard', href: '/admin/' },
  { label: 'Orders', href: '/admin/orders/' },
  { label: 'Enquiries', href: '/admin/enquiries/' },
  { label: 'Send Payment', href: '/admin/send-payment-email/' },
  { label: 'Reply Enquiry', href: '/admin/reply-enquiry/' },
];

export default function AdminNav() {
  const pathname = usePathname();
  const { signOut } = useAdminPasscode();
  const [open, setOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-30 border-b border-black/15 text-white"
      style={{ backgroundColor: SITE.reply.brand.headerDark }}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
        {/* Logo */}
        <Link href="/admin/" className="inline-flex items-center gap-1.5 shrink-0">
          <BrandLogo variant="light" size="sm" />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Admin navigation" className="hidden md:flex items-center gap-1">
          {ADMIN_LINKS.map((item) => {
            const active =
              item.href === '/admin/'
                ? pathname === '/admin' || pathname === '/admin/'
                : pathname?.startsWith(item.href.replace(/\/$/, ''));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'text-[#D6DED9] hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[11px] text-[#D6DED9] hover:text-white"
          >
            <span>Storefront</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1 rounded border border-white/20 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-3 w-3" />
            <span>Lock</span>
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="md:hidden inline-flex items-center justify-center rounded p-1.5 text-white hover:bg-white/10 cursor-pointer"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden border-t border-white/10 px-4 pb-3 pt-2">
          <nav className="flex flex-col gap-0.5">
            {ADMIN_LINKS.map((item) => {
              const active =
                item.href === '/admin/'
                  ? pathname === '/admin' || pathname === '/admin/'
                  : pathname?.startsWith(item.href.replace(/\/$/, ''));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded px-3 py-2 text-xs font-medium ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-[#D6DED9] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-2 flex items-center gap-3 border-t border-white/10 pt-2">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 text-xs text-[#D6DED9] hover:text-white"
            >
              <span>Storefront</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1 rounded border border-white/20 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="h-3 w-3" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
