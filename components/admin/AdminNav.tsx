'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink, LogOut } from 'lucide-react';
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

  return (
    <header
      className="sticky top-0 z-30 border-b border-black/15 text-white"
      style={{ backgroundColor: SITE.reply.brand.headerDark }}
    >
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/admin/" className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
            <BrandLogo variant="light" size="sm" />
          </Link>

          <nav aria-label="Admin navigation" className="flex flex-wrap items-center gap-1.5">
            {ADMIN_LINKS.map((item) => {
              const active =
                item.href === '/admin/'
                  ? pathname === '/admin' || pathname === '/admin/'
                  : pathname?.startsWith(item.href.replace(/\/$/, ''));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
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
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#D6DED9] hover:text-white whitespace-nowrap"
          >
            <span>Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>
    </header>
  );
}
