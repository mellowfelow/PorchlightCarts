import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import { getBrands, getBrand, getProductsByBrand, getPageMeta } from '@/lib/catalog';
import { getBaseUrl as siteBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import ProductCard from '@/components/ProductCard';

export function generateStaticParams() {
  return getBrands().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) return {};
  const pageMeta = getPageMeta(brand.url);
  const title = pageMeta?.title || `${brand.name} Golf Carts`;
  const description = pageMeta?.metaDescription || `${brand.name} golf carts for sale.`;
  return {
    title,
    description,
    alternates: { canonical: brand.url },
    openGraph: {
      title,
      description,
      url: brand.url,
      type: 'website',
      images: [{ url: `/images/brands-hero/${brand.slug}.webp` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/images/brands-hero/${brand.slug}.webp`],
    },
  };
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brand = getBrand(slug);
  if (!brand) notFound();

  const products = getProductsByBrand(slug);
  const pageMeta = getPageMeta(brand.url);
  const baseUrl = siteBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Brands', item: `${baseUrl}/brands/` },
      { '@type': 'ListItem', position: 3, name: brand.name, item: `${baseUrl}${brand.url}` },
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
        <Link href="/brands/" className="hover:text-[#161B18]">
          Brands
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">{brand.name}</span>
      </nav>

      <div className="relative mb-8 h-[180px] w-full overflow-hidden rounded-xl sm:h-[260px]">
        <Image
          src={`/images/brands-hero/${brand.slug}.webp`}
          alt={`${brand.name} golf carts at Porchlight Carts`}
          fill
          sizes="(max-width: 1200px) 100vw, 1200px"
          className="object-cover object-center"
        />
      </div>

      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || `${brand.name} Golf Carts`}
      </h1>

      {brand.publicNotice && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E9D8B6] bg-[#FBF4E6] p-3.5 text-xs text-[#5C4319]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{brand.publicNotice}</p>
        </div>
      )}

      {brand.accessoriesPage && (
        <p className="mt-4 text-xs text-[#525C55]">
          <Link href={brand.accessoriesPage} className="font-medium text-[#1B4332] hover:underline">
            Shop {brand.name} parts &amp; accessories →
          </Link>
        </p>
      )}

      {products.length === 0 ? (
        <p className="mt-8 text-sm text-[#525C55]">
          No {brand.name} models are listed yet.{' '}
          <Link href="/contact/" className="font-medium text-[#1B4332] hover:underline">
            Contact us
          </Link>{' '}
          for current availability.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
