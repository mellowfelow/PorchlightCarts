import type { Metadata } from 'next';
import { Info } from 'lucide-react';
import { getProductsByCategoryUrl, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/golf-carts/used/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Used Golf Carts For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/used/' },
};

export default function UsedGolfCartsPage() {
  const products = getProductsByCategoryUrl('/golf-carts/used/');

  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
        <div className="flex items-start gap-3 rounded-lg border border-[#D9DED5] bg-[#F2F6F3] p-4 text-sm text-[#3C463F]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
          <p>
            We&apos;re actively building our own used golf cart inventory. In the meantime, the carts below are
            real, currently-listed examples of what&apos;s available on the used market today — sourced and
            clearly cited, not units Porchlight Carts has in stock. Tell us what you&apos;re after and we&apos;ll
            help you source a comparable used cart.
          </p>
        </div>
      </div>
      <ProductGridPage pageMeta={pageMeta} fallbackH1="Used Golf Carts For Sale" products={products} />
    </div>
  );
}
