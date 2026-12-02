import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, getCategoryBySlug, getProductsByCategory } from '@/lib/products';
import { getBaseUrl } from '@/lib/site';
import ShopCatalogClient from '@/components/ShopCatalogClient';
import JsonLd from '@/components/JsonLd';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat) return { title: 'Category Not Found' };
  return {
    title: `${cat.name} For Sale`,
    description: cat.description,
    alternates: { canonical: `/shop/${cat.slug}/` },
    openGraph: {
      title: `${cat.name} For Sale | Porchlight Carts`,
      description: cat.description,
      url: `/shop/${cat.slug}/`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${cat.name} For Sale | Porchlight Carts`,
      description: cat.description,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat) notFound();

  const items = getProductsByCategory(cat.slug);
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${baseUrl}/shop/` },
      {
        '@type': 'ListItem',
        position: 3,
        name: cat.name,
        item: `${baseUrl}/shop/${cat.slug}/`,
      },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${cat.name} For Sale`,
    description: cat.description,
    url: `${baseUrl}/shop/${cat.slug}/`,
    numberOfItems: items.length,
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
        <Link href="/shop/" className="hover:text-[#161B18]">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#161B18] font-medium">{cat.name}</span>
      </nav>

      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          {cat.name}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">{cat.description}</p>
        <p className="mt-2 text-xs text-[#525C55] tabular-nums">
          {items.length} model{items.length === 1 ? '' : 's'} available in this category
        </p>
      </div>

      <ShopCatalogClient initialCategory={cat.slug} />
    </div>
  );
}
