import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import SearchClient from '@/components/SearchClient';

export const metadata: Metadata = {
  title: 'Search Golf Carts & Parts',
  description:
    'Search Porchlight Carts electric LSVs, lifted golf carts, EFI gas carts, and lithium conversion kits.',
  alternates: { canonical: '/search/' },
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">Catalog Search</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          Search Inventory
        </h1>
      </div>

      <Suspense fallback={<div className="text-sm text-[#525C55]">Loading search…</div>}>
        <SearchClient />
      </Suspense>
    </div>
  );
}
