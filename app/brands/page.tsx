import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getBrands, getProductsByBrand, getPageMeta } from '@/lib/catalog';
import { SITE, getBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

const pageMeta = getPageMeta('/brands/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Golf Cart Brands We Carry',
  description: pageMeta?.metaDescription || 'Golf cart brands carried by Porchlight Carts.',
  alternates: { canonical: '/brands/' },
  openGraph: {
    title: `${pageMeta?.title || 'Golf Cart Brands We Carry'} | ${SITE.name}`,
    description: pageMeta?.metaDescription,
    url: '/brands/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: pageMeta?.title || 'Golf Cart Brands We Carry',
    description: pageMeta?.metaDescription,
  },
};

export default function BrandsPage() {
  const baseUrl = getBaseUrl();
  const brands = getBrands();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Brands', item: `${baseUrl}/brands/` },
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
        <span className="font-medium text-[#161B18]">Brands</span>
      </nav>

      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">Manufacturers</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          {pageMeta?.h1 || 'Golf Cart Brands We Carry'}
        </h1>
      </div>

      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => {
          const models = getProductsByBrand(brand.slug);
          return (
            <article
              key={brand.slug}
              className="group flex flex-col justify-between rounded-xl border border-[#E5E3DB] bg-white p-4 transition-all duration-200 hover:border-[#1B4332]/45 hover:shadow-sm"
            >
              <div>
                <h2 className="font-display text-base font-semibold text-[#161B18]">
                  <Link href={brand.url} className="hover:text-[#1B4332]">
                    {brand.name}
                  </Link>
                </h2>
                <p className="mt-1.5 font-mono text-[11px] text-[#525C55] tabular-nums">
                  {models.length} {models.length === 1 ? 'model' : 'models'}
                </p>
                {brand.publicNotice && (
                  <p className="mt-2 text-[11px] leading-relaxed text-[#9A651D]">{brand.publicNotice}</p>
                )}
              </div>

              <div className="mt-3.5 border-t border-[#ECEAE3] pt-3">
                <Link
                  href={brand.url}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline"
                >
                  <span>Shop {brand.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
