import type { Metadata } from 'next';
import Link from 'next/link';
import { getPageMeta } from '@/lib/catalog';

const pageMeta = getPageMeta('/golf-carts/used/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Used Golf Carts For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/used/' },
};

export default function UsedGolfCartsPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-16 text-center sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Used Golf Carts For Sale'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        Our used inventory is being organized and isn&apos;t listed yet. Check back soon, or{' '}
        <Link href="/contact/" className="font-medium text-[#1B4332] hover:underline">
          contact us
        </Link>{' '}
        to ask about current used availability.
      </p>
    </div>
  );
}
