import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE, getBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'About Porchlight Carts',
  description:
    'Porchlight Carts supplies street-legal electric LSVs, lifted lithium golf carts, EFI gas carts, and upfit kits delivered nationwide across the USA.',
  alternates: { canonical: '/about/' },
  openGraph: {
    title: `About Porchlight Carts | ${SITE.name}`,
    description:
      'Porchlight Carts supplies street-legal electric LSVs, lifted lithium golf carts, EFI gas carts, and upfit kits delivered nationwide across the USA.',
    url: '/about/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `About Porchlight Carts | ${SITE.name}`,
    description:
      'Street-legal electric LSVs, lifted lithium golf carts, and EFI gas carts delivered across the USA.',
  },
};

export default function AboutPage() {
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'About Us', item: `${baseUrl}/about/` },
    ],
  };

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${SITE.name}`,
    url: `${baseUrl}/about/`,
    mainEntity: {
      '@type': 'AutoDealer',
      name: SITE.name,
      url: `${baseUrl}/`,
      telephone: SITE.contact.phoneDisplay,
      email: SITE.contact.email,
      areaServed: { '@type': 'Country', name: 'United States' },
    },
  };

  return (
    <div className="mx-auto max-w-[920px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={aboutSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">About Us</span>
      </nav>

      <p className="text-xs font-medium text-[#1B4332]">United States Golf Cart Retailer</p>
      <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        About {SITE.name}
      </h1>

      <div className="mt-6 space-y-5 text-base leading-relaxed text-[#3F4742]">
        <p>
          {SITE.name} was built to make buying a neighborhood electric vehicle, lifted lithium
          cruiser, or quiet EFI gas golf cart straightforward from anywhere in the United States.
        </p>
        <p>
          Instead of vague dealer add-on fees or opaque transport quotes, every cart in our catalog
          lists clear specifications—battery chemistry, curb weight, seating configuration, braking
          hardware, and FMVSS 500 street-legal status—alongside a live US ZIP-code freight
          calculator built on published auto-carrier and parcel rate zones.
        </p>
        <p>
          Whether you prefer placing your order online or working directly with our dispatch desk on
          WhatsApp at{' '}
          <a href={SITE.contact.phoneHref} className="font-medium text-[#1B4332] hover:underline">
            {SITE.contact.phoneDisplay}
          </a>
          , every order receives a written confirmation email, verified settlement instructions, and
          a 24-point pre-delivery inspection prior to carrier loading.
        </p>
      </div>

      <div className="mt-10 grid gap-6 border-t border-[#E5E3DB] pt-8 sm:grid-cols-3">
        <div>
          <h2 className="text-sm font-semibold text-[#161B18]">Transparent Freight</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#525C55]">
            Auto-carrier rates scale predictably by vehicle wheelbase, weight, and your 5-digit US
            ZIP code across all 50 states.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[#161B18]">Flexible Settlement</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#525C55]">
            Bank Transfer, Zelle, Apple Pay, Cash App, Chime, Pay in 4 Financing, or 10% off with
            Cryptocurrency.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[#161B18]">Direct Dispatch Support</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#525C55]">
            Real order tracking updates, tap-to-copy payment sheets, and human assistance before and
            after delivery.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/shop/"
          className="rounded-md bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
        >
          Shop Inventory
        </Link>
        <Link
          href="/compare/"
          className="rounded-md border border-[#D5D2C8] bg-white px-5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
        >
          Compare Models &amp; Fitment
        </Link>
        <Link
          href="/contact/"
          className="rounded-md border border-[#D5D2C8] bg-white px-5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
        >
          Contact Our Desk
        </Link>
      </div>
    </div>
  );
}
