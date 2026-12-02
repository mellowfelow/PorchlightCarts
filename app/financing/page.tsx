import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import FinancingCalculatorClient from '@/components/FinancingCalculatorClient';
import JsonLd from '@/components/JsonLd';
import { SITE, getBaseUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Pay in 4 Golf Cart Financing',
  description:
    'Split your electric golf cart, street-legal LSV, or lithium battery kit into 4 equal installments with Porchlight Carts Pay in 4 financing.',
  alternates: { canonical: '/financing/' },
  openGraph: {
    title: `Pay in 4 Golf Cart Financing | ${SITE.name}`,
    description:
      'Split your electric golf cart, street-legal LSV, or lithium battery kit into 4 equal installments with Porchlight Carts Pay in 4 financing.',
    url: '/financing/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Pay in 4 Golf Cart Financing | ${SITE.name}`,
    description:
      'Split eligible golf cart and lithium battery kit orders into 4 equal installments.',
  },
};

export default function FinancingPage() {
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Pay in 4 Financing', item: `${baseUrl}/financing/` },
    ],
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">Financing</span>
      </nav>

      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">Flexible Settlement</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          Pay in 4 Financing
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
          Divide your Porchlight Carts order into four equal installments—25% due upon confirmation
          to reserve your cart and carrier window, followed by three bi-weekly installments.
        </p>
      </div>

      <FinancingCalculatorClient />
    </div>
  );
}
