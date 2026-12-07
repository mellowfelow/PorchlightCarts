import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Product, PageMeta } from '@/lib/catalog';
import ProductCard from './ProductCard';

interface ProductGridPageProps {
  pageMeta: PageMeta | undefined;
  fallbackH1: string;
  products: Product[];
  emptyMessage?: string;
  heroImage?: { src: string; alt: string };
}

export default function ProductGridPage({
  pageMeta,
  fallbackH1,
  products,
  emptyMessage,
  heroImage,
}: ProductGridPageProps) {
  return (
    <div className="mx-auto max-w-[1300px] px-4 py-12 sm:px-6">
      {heroImage && (
        <div className="relative mb-8 h-[220px] w-full overflow-hidden rounded-xl sm:h-[320px]">
          <Image
            src={heroImage.src}
            alt={heroImage.alt}
            fill
            priority
            sizes="(max-width: 1300px) 100vw, 1300px"
            className="object-cover object-center"
          />
        </div>
      )}
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || fallbackH1}
      </h1>

      {products.length === 0 ? (
        <p className="mt-8 text-sm text-[#525C55]">
          {emptyMessage || 'No matching carts are listed yet.'}{' '}
          <Link href="/contact/" className="font-medium text-[#1B4332] hover:underline">
            Contact us
          </Link>{' '}
          for current availability.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
