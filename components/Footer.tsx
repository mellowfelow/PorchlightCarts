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
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" aria-label={`${SITE.name} — Home`} className="inline-flex">
              <BrandLogo variant="light" size="md" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#B2C2BA]">{SITE.tagline}</p>
            <div className="mt-6 space-y-2 text-sm text-[#C7D4CD]">
              <div>
                <a
                  href={SITE.contact.phoneHref}
                  className="font-medium text-white transition-colors hover:text-[#E8C27A]"
                >
                  {SITE.contact.phoneDisplay}
                </a>
              </div>
              <div>
                <a href={`mailto:${SITE.contact.email}`} className="transition-colors hover:text-[#E8C27A]">
                  {SITE.contact.email}
                </a>
              </div>
              <div className="pt-1">
                <a
                  href={waGeneralChatLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#E8C27A] hover:underline"
                >
                  Chat on WhatsApp →
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Golf Carts</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B2C2BA]">
              {(golfCarts?.children ?? []).flatMap(flatten).map((item) => (
                <li key={item.url}>
                  <Link href={item.url} className="transition-colors hover:text-[#E8C27A]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Brands</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B2C2BA]">
              {(brands?.children ?? []).slice(0, 8).map((item) => (
                <li key={item.url}>
                  <Link href={item.url!} className="transition-colors hover:text-[#E8C27A]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/brands/" className="font-medium text-[#E8C27A] hover:underline">
                  View all brands →
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Guides</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B2C2BA]">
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
            <ul className="mt-4 space-y-2.5 text-sm text-[#B2C2BA]">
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

        <div className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-[#94A89F]">
          <p>{SITE.compliance.lsvDisclaimer}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© {year} {SITE.name}. All rights reserved. Operating in the {SITE.contact.location}.</span>
              <Link href="/privacy/" className="hover:text-[#E8C27A]">Privacy Policy</Link>
              <Link href="/terms/" className="hover:text-[#E8C27A]">Terms of Service</Link>
            </span>
            <span className="text-[#C7D4CD]">
              Minimum order ${SITE.orderRules.minOrder} USD · {SITE.orderRules.cryptoDiscountPercent}% Crypto
              Discount
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
