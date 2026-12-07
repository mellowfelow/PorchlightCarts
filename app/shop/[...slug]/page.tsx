import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPageMeta } from '@/lib/catalog';

function urlFromSlug(slug: string[]): string {
  return `/shop/${slug.join('/')}/`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const url = urlFromSlug(slug);
  const pageMeta = getPageMeta(url);
  if (!pageMeta) return {};
  return {
    title: pageMeta.title,
    description: pageMeta.metaDescription,
    alternates: { canonical: url },
  };
}

export default async function ShopCategoryPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const url = urlFromSlug(slug);
  const pageMeta = getPageMeta(url);
  if (!pageMeta) notFound();

  return (
    <div className="mx-auto max-w-[800px] px-4 py-16 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop/" className="hover:text-[#161B18]">
          Parts &amp; Accessories
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">{pageMeta.name}</span>
      </nav>

      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta.h1}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        We haven&apos;t sourced {pageMeta.name.toLowerCase()} yet — this category is coming soon.{' '}
        <Link href="/contact/" className="font-medium text-[#1B4332] hover:underline">
          Contact us
        </Link>{' '}
        if you&apos;re looking for one now.
      </p>
    </div>
  );
}
