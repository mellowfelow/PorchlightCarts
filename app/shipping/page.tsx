import type { Metadata } from 'next';
import { getPageMeta } from '@/lib/catalog';
import { SITE } from '@/lib/site';

const pageMeta = getPageMeta('/shipping/');
const title = pageMeta?.title || 'Shipping Policy';
const description = pageMeta?.metaDescription || `${SITE.name} US freight shipping rates, carrier transit times, and delivery information for golf carts and accessories.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/shipping/' },
  openGraph: { title, description, url: '/shipping/', type: 'website' },
  twitter: { card: 'summary', title, description },
};

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Shipping Policy'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        Our shipping policy is being finalized. Contact us directly with any questions in the meantime.
      </p>
    </div>
  );
}
