import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPageMeta, TAXONOMY } from '@/lib/catalog';

const pageMeta = getPageMeta('/shop/');

const shopTitle = pageMeta?.title || 'Golf Cart Parts & Accessories';

export const metadata: Metadata = {
  title: shopTitle,
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/' },
  openGraph: {
    title: shopTitle,
    description: pageMeta?.metaDescription,
    url: '/shop/',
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
  const partsNav = (TAXONOMY.navigation as NavNode[]).find((n) => n.url === '/shop/');
  const categories = (partsNav?.children ?? []).flatMap(flattenCategories);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Golf Cart Parts & Accessories'}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#525C55]">
        Our parts and accessories catalog is still being built out — nothing is listed for sale yet.{' '}
        <Link href="/contact/" className="font-medium text-[#1B4332] hover:underline">
          Contact us
        </Link>{' '}
        if you&apos;re looking for a specific part.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.url}
            href={cat.url}
            className="rounded-lg border border-[#E5E3DB] bg-white p-4 text-sm font-medium text-[#161B18] transition-colors hover:border-[#1B4332] hover:text-[#1B4332]"
          >
            {cat.label}
            <span className="ml-2 text-xs font-normal text-[#9A651D]">Coming soon</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
