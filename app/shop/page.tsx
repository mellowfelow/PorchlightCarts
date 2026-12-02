import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE, getBaseUrl } from '@/lib/site';
import { PRODUCTS } from '@/lib/products';
import ShopCatalogClient from '@/components/ShopCatalogClient';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'Shop Golf Carts For Sale',
  description:
    'Browse street-legal electric golf carts, lifted 4- and 6-passenger lithium cruisers, EFI gas carts, and conversion kits with nationwide US freight shipping.',
  alternates: { canonical: '/shop/' },
  openGraph: {
    title: `Shop Golf Carts For Sale | ${SITE.name}`,
    description:
      'Browse street-legal electric golf carts, lifted 4- and 6-passenger lithium cruisers, EFI gas carts, and conversion kits with nationwide US freight shipping.',
    url: '/shop/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Shop Golf Carts For Sale | ${SITE.name}`,
    description:
      'Street-legal LSVs, lifted lithium golf carts, EFI gas carts, and upfit kits delivered nationwide across the USA.',
  },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string; category?: string; subcategory?: string }>;
}) {
  const sp = await searchParams;
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${baseUrl}/shop/` },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Golf Carts For Sale & Upfit Accessories',
    url: `${baseUrl}/shop/`,
    description: metadata.description,
    numberOfItems: PRODUCTS.length,
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={collectionSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">Shop</span>
      </nav>

      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">Full US Inventory</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          Shop Golf Carts &amp; Upgrades
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
          {SITE.orderRules.priceDisplayNote} Minimum order ${SITE.orderRules.minOrder}. Enjoy 10%
          off cryptocurrency orders or split eligible purchases with Pay in 4.
        </p>
      </div>

      <ShopCatalogClient
        initialCategory={sp.category || 'all'}
        initialBrand={sp.brand || 'all'}
        initialSubcategory={sp.subcategory || 'all'}
      />
    </div>
  );
}
