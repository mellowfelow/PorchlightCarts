import React from 'react';
import Link from 'next/link';
import { TAXONOMY } from '@/lib/catalog';
import { SITE } from '@/lib/site';
import { waGeneralChatLink } from '@/lib/whatsapp';
import BrandLogo from './BrandLogo';

interface NavNode {
  label: string;
  url?: string;
  children?: NavNode[];
}

function flatten(node: NavNode): { label: string; url: string }[] {
  const out: { label: string; url: string }[] = [];
  if (node.url) out.push({ label: node.label, url: node.url });
  for (const child of node.children ?? []) out.push(...flatten(child));
  return out;
}

export default function Footer() {
  const year = new Date().getFullYear();
  const nav = TAXONOMY.navigation as NavNode[];
  const golfCarts = nav.find((n) => n.label === 'Golf Carts');
  const brands = nav.find((n) => n.label === 'Brands');
  const parts = nav.find((n) => n.label === 'Parts & Accessories');
  const guides = nav.find((n) => n.label === 'Guides');
  const support = nav.find((n) => n.label === 'Support');

  return (
    <footer className="border-t border-[#1F3A2D] bg-[#0E2119] text-[#E6ECE8]">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 md:py-14">
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-12 md:gap-10">
          <div className="sm:col-span-2 md:col-span-4">
            <Link href="/" aria-label={`${SITE.name} — Home`} className="inline-flex">
              <BrandLogo variant="light" size="md" />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#B2C2BA]">{SITE.tagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#C7D4CD] md:mt-6 md:flex-col md:items-start md:gap-y-2">
              <a
                href={SITE.contact.phoneHref}
                className="font-medium text-white transition-colors hover:text-[#E8C27A]"
              >
                {SITE.contact.phoneDisplay}
              </a>
              <a href={`mailto:${SITE.contact.email}`} className="transition-colors hover:text-[#E8C27A]">
                {SITE.contact.email}
              </a>
              <a
                href={waGeneralChatLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#E8C27A] hover:underline"
              >
                WhatsApp →
              </a>
            </div>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Golf Carts</h2>
            <ul className="mt-2 columns-2 gap-x-4 text-sm text-[#B2C2BA] sm:columns-1 md:mt-4">
              {(golfCarts?.children ?? []).flatMap(flatten).map((item) => (
                <li key={item.url} className="py-0.5">
                  <Link href={item.url} className="transition-colors hover:text-[#E8C27A]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Brands</h2>
            <ul className="mt-2 columns-2 gap-x-4 text-sm text-[#B2C2BA] sm:columns-1 md:mt-4">
              {(brands?.children ?? []).slice(0, 6).map((item) => (
                <li key={item.url} className="py-0.5">
                  <Link href={item.url!} className="transition-colors hover:text-[#E8C27A]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="py-0.5">
                <Link href="/brands/" className="font-medium text-[#E8C27A] hover:underline">
                  All brands →
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Guides</h2>
            <ul className="mt-2 space-y-1 text-sm text-[#B2C2BA] md:mt-4">
              {(guides?.children ?? []).map((item) => (
                <li key={item.url}>
                  <Link href={item.url!} className="transition-colors hover:text-[#E8C27A]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Support</h2>
            <ul className="mt-2 space-y-1 text-sm text-[#B2C2BA] md:mt-4">
              {(support?.children ?? []).map((item) => (
                <li key={item.url}>
                  <Link href={item.url!} className="transition-colors hover:text-[#E8C27A]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={parts?.url || '/parts-and-accessories/'} className="transition-colors hover:text-[#E8C27A]">
                  {parts?.label || 'Parts & Accessories'}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#94A89F] md:mt-10 md:pt-6">
          <p className="text-[10px] leading-snug md:text-xs">{SITE.compliance.lsvDisclaimer}</p>
          <div className="mt-3 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span>© {year} {SITE.name}</span>
              <Link href="/privacy/" className="hover:text-[#E8C27A]">Privacy</Link>
              <Link href="/terms/" className="hover:text-[#E8C27A]">Terms</Link>
            </span>
            <span className="text-[#C7D4CD]">
              Min. ${SITE.orderRules.minOrder} · {SITE.orderRules.cryptoDiscountPercent}% Crypto Discount
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
