import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getPageMeta, getProductsByCategoryUrl, TAXONOMY } from '@/lib/catalog';

const pageMeta = getPageMeta('/parts-and-accessories/');

const shopTitle = pageMeta?.title || 'Golf Cart Parts & Accessories';

export const metadata: Metadata = {
  title: shopTitle,
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/parts-and-accessories/' },
  openGraph: {
    title: shopTitle,
    description: pageMeta?.metaDescription,
    url: '/parts-and-accessories/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: shopTitle,
    description: pageMeta?.metaDescription,
  },
};

interface NavNode {
  label: string;
  url?: string;
  children?: NavNode[];
}

function flattenCategories(node: NavNode): { label: string; url: string }[] {
  const out: { label: string; url: string }[] = [];
  if (node.url) out.push({ label: node.label, url: node.url });
  for (const child of node.children ?? []) out.push(...flattenCategories(child));
  return out;
}

export default function ShopPage() {
  const partsNav = (TAXONOMY.navigation as NavNode[]).find((n) => n.url === '/parts-and-accessories/');
  const topLevel = partsNav?.children ?? [];
  const makeSection = topLevel.find((n) => n.label === 'Shop by Cart Make');
  const otherSections = topLevel.filter((n) => n.label !== 'Shop by Cart Make');

  const categories = otherSections
    .flatMap(flattenCategories)
    .map((cat) => {
      const products = getProductsByCategoryUrl(cat.url);
      return { ...cat, count: products.length, image: products[0]?.images[0] ?? null };
    });

  const fitBrands = (makeSection?.children ?? []).map((n) => flattenCategories(n)[0]).filter(Boolean);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Golf Cart Parts & Accessories'}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#525C55]">
        Batteries, chargers, lift kits, seating, covers, windshields, lighting and audio for your golf
        cart.{' '}
        <Link href="/contact/" className="font-medium text-[#1B4332] hover:underline">
          Contact us
        </Link>{' '}
        if you&apos;re looking for a specific part.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.url}
            href={cat.url}
            className="group overflow-hidden rounded-lg border border-[#E5E3DB] bg-white transition-colors hover:border-[#1B4332]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F3EE]">
              {cat.image && (
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>
            <div className="flex items-center justify-between p-4">
              <span className="text-sm font-medium text-[#161B18] group-hover:text-[#1B4332]">
                {cat.label}
              </span>
              <span className="text-xs font-normal text-[#525C55]">
                {cat.count} {cat.count === 1 ? 'product' : 'products'}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {fitBrands.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-semibold text-[#161B18]">Shop by Cart Make</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {fitBrands.map((b) => (
              <Link
                key={b.url}
                href={b.url}
                className="rounded-full border border-[#D5D2C8] bg-white px-3.5 py-1.5 text-sm font-medium text-[#1B4332] transition-colors hover:border-[#1B4332] hover:bg-[#F2F6F3]"
              >
                {b.label.replace(/^Fits /, '')}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
