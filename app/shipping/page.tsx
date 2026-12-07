import type { Metadata } from 'next';
import { getPageMeta } from '@/lib/catalog';

const pageMeta = getPageMeta('/shipping/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Shipping',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shipping/' },
};

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Shipping'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        Our shipping policy is being finalized. Contact us directly with any questions in the meantime.
      </p>
    </div>
  );
}
