import React from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/products';
import { SITE } from '@/lib/site';
import { waGeneralChatLink } from '@/lib/whatsapp';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#1F3A2D] bg-[#0E2119] text-[#E6ECE8]">
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand summary */}
          <div className="md:col-span-4">
            <Link href="/" aria-label={`${SITE.name} — Home`} className="inline-flex">
              <BrandLogo variant="light" size="md" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#B2C2BA]">
              {SITE.tagline}. Insured door-to-driveway delivery across the United States with
              transparent ZIP-based freight calculation.
            </p>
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
                <a
                  href={`mailto:${SITE.contact.email}`}
                  className="transition-colors hover:text-[#E8C27A]"
                >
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

          {/* Shop Categories */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold tracking-wide text-white">Shop by Category</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B2C2BA]">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop/${cat.slug}/`}
                    className="transition-colors hover:text-[#E8C27A]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools & Guides */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold tracking-wide text-white">Tools &amp; Resources</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B2C2BA]">
              <li>
                <Link href="/compare/" className="transition-colors hover:text-[#E8C27A]">
                  Compare Golf Carts
                </Link>
              </li>
              <li>
                <Link href="/financing/" className="transition-colors hover:text-[#E8C27A]">
                  Pay in 4 Financing
                </Link>
              </li>
              <li>
                <Link href="/search/" className="transition-colors hover:text-[#E8C27A]">
                  Search Inventory
                </Link>
              </li>
              <li>
                <Link href="/brands/" className="transition-colors hover:text-[#E8C27A]">
                  Brands We Carry
                </Link>
              </li>
              <li>
                <Link href="/blog/" className="transition-colors hover:text-[#E8C27A]">
                  Buyer Guides &amp; Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-white">Support</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B2C2BA]">
              <li>
                <Link href="/contact/" className="transition-colors hover:text-[#E8C27A]">
                  Contact Sales
                </Link>
              </li>
              <li>
                <Link href="/faq/" className="transition-colors hover:text-[#E8C27A]">
                  Shipping &amp; FAQ
                </Link>
              </li>
              <li>
                <Link href="/about/" className="transition-colors hover:text-[#E8C27A]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/admin/" className="transition-colors hover:text-[#E8C27A]">
                  Staff Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Compliance & Legal Footer */}
        <div className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-[#94A89F]">
          <p>{SITE.compliance.lsvDisclaimer}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {year} {SITE.name}. All rights reserved. Operating in the {SITE.contact.location}.
            </span>
            <span className="text-[#C7D4CD]">
              Minimum order ${SITE.orderRules.minOrder} USD · 10% Crypto Discount · Pay in 4 Available
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
