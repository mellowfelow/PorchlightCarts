import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { BRANDS, getProductsByBrand } from '@/lib/products';
import { SITE, getBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'Golf Cart Brands We Carry',
  description:
    'Explore top golf cart brands at Porchlight Carts: ICON EV, Evolution, Club Car, E-Z-GO, Yamaha Golf-Car, and tested lithium upfit supply.',
  alternates: { canonical: '/brands/' },
  openGraph: {
    title: `Golf Cart Brands We Carry | ${SITE.name}`,
    description:
      'Explore top golf cart brands at Porchlight Carts: ICON EV, Evolution, Club Car, E-Z-GO, Yamaha Golf-Car, and tested lithium upfit supply.',
    url: '/brands/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Golf Cart Brands We Carry | ${SITE.name}`,
    description:
      'Explore top golf cart brands at Porchlight Carts: ICON EV, Evolution, Club Car, E-Z-GO, and Yamaha Golf-Car.',
  },
};

export default function BrandsPage() {
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Brands', item: `${baseUrl}/brands/` },
    ],
  };

  const brandListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Golf Cart Brands Carried by Porchlight Carts',
    itemListElement: BRANDS.map((brand, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Brand',
        name: brand.name,
        logo: `${baseUrl}${brand.logo}`,
        description: brand.description,
        url: `${baseUrl}/shop/?brand=${brand.slug}`,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={brandListSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">Brands</span>
      </nav>

      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">Manufacturers &amp; Platforms</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          Golf Cart Brands We Carry
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
          Factory-backed street-legal electric LSVs, lifted lithium cruisers, EFI gas carts, and
          tested upfit components from proven US-supported manufacturers.
        </p>
      </div>

      {/* Compact Brand Cards with Logo Plates */}
      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BRANDS.map((brand) => {
          const models = getProductsByBrand(brand.slug);
          return (
            <article
              key={brand.slug}
              className="group flex flex-col justify-between rounded-xl border border-[#E5E3DB] bg-white p-4 transition-all duration-200 hover:border-[#1B4332]/45 hover:shadow-sm"
            >
              <div>
                {/* Crisp Brand Logo Plate */}
                <Link
                  href={`/shop/?brand=${brand.slug}`}
                  className="flex h-16 items-center justify-center rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] px-4 py-2 transition-colors group-hover:bg-[#F3F6F4]"
                >
                  <Image
                    src={brand.logo}
                    alt={`${brand.name} official logo`}
                    width={200}
                    height={60}
                    referrerPolicy="no-referrer"
                    className="h-11 w-auto max-w-[185px] object-contain"
                  />
                </Link>

                <div className="mt-3.5 flex items-center justify-between gap-2 text-[11px] text-[#525C55]">
                  <span>{brand.origin}</span>
                  <span className="font-mono font-medium text-[#161B18] tabular-nums">
                    {models.length} {models.length === 1 ? 'model' : 'models'}
                  </span>
                </div>

                <h2 className="font-display mt-1 text-base font-semibold text-[#161B18]">
                  {brand.name}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#1B4332]">{brand.specialty}</p>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#525C55]">
                  {brand.description}
                </p>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-[#ECEAE3] pt-3">
                <Link
                  href={`/shop/?brand=${brand.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline"
                >
                  <span>Shop {brand.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/compare/"
                  className="text-[11px] font-medium text-[#525C55] hover:text-[#161B18]"
                >
                  Check Fitment
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Cross-link to Compare & Compatibility */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#E5E3DB] bg-[#F2F1EC] p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#161B18]">
            Not sure which brand or battery platform fits your needs?
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#525C55]">
            Compare models side-by-side and verify lithium battery, lift kit, and enclosure
            compatibility before ordering.
          </p>
        </div>
        <Link
          href="/compare/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#1B4332] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#143326]"
        >
          <span>Open Compare &amp; Fitment Tool</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
