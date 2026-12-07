import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllProducts, getProductByUrl, getBrand } from '@/lib/catalog';
import { getBaseUrl as siteBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import ProductDetailClient from '@/components/ProductDetailClient';

export function generateStaticParams() {
  return getAllProducts().map((p) => {
    const [, , brand, slug] = p.url.split('/');
    return { brand, slug };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string; slug: string }>;
}): Promise<Metadata> {
  const { brand, slug } = await params;
  const product = getProductByUrl(`/golf-carts/${brand}/${slug}/`);
  if (!product) return {};
  return {
    title: `${product.name} | ${product.brand}`,
    alternates: { canonical: product.url },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ brand: string; slug: string }> }) {
  const { brand: brandSlug, slug } = await params;
  const product = getProductByUrl(`/golf-carts/${brandSlug}/${slug}/`);
  if (!product) notFound();

  const brand = getBrand(product.brandSlug);
  const baseUrl = siteBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Golf Carts', item: `${baseUrl}/golf-carts/` },
      { '@type': 'ListItem', position: 3, name: product.brand, item: `${baseUrl}/brands/${product.brandSlug}/` },
      { '@type': 'ListItem', position: 4, name: product.name, item: `${baseUrl}${product.url}` },
    ],
  };

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/golf-carts/" className="hover:text-[#161B18]">
          Golf Carts
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} brand={brand} />
    </div>
  );
}
