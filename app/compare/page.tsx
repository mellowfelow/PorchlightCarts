import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import CompareToolClient from '@/components/CompareToolClient';
import JsonLd from '@/components/JsonLd';
import { SITE, getBaseUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Compare Golf Carts & Fitment',
  description:
    'Compare electric LSVs, lifted 4- and 6-passenger carts, and EFI gas models side-by-side plus check lithium battery, lift kit, and enclosure compatibility.',
  alternates: { canonical: '/compare/' },
  openGraph: {
    title: `Compare Golf Carts & Fitment | ${SITE.name}`,
    description:
      'Compare electric LSVs, lifted 4- and 6-passenger carts, and EFI gas models side-by-side plus check lithium battery, lift kit, and enclosure compatibility.',
    url: '/compare/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Compare Golf Carts & Fitment | ${SITE.name}`,
    description:
      'Side-by-side golf cart spec comparison plus interactive battery, lift kit, and canopy compatibility checker.',
  },
};

export default function ComparePage() {
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Compare & Fitment', item: `${baseUrl}/compare/` },
    ],
  };

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${SITE.name} Golf Cart Comparison & Accessory Fitment Tool`,
    url: `${baseUrl}/compare/`,
    applicationCategory: 'ShoppingApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={webAppSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">Compare &amp; Compatibility</span>
      </nav>

      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">
          Specification Matrix &amp; Accessory Fitment
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          Compare Golf Carts &amp; Check Compatibility
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
          Compare up to three carts side-by-side across battery chemistry, street-legal LSV gear,
          and Pay-in-4 pricing — then verify lithium battery, lift kit, and enclosure fitment for
          any cart.
        </p>
      </div>

      <CompareToolClient />
    </div>
  );
}
