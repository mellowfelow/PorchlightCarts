import type { Metadata } from 'next';
import { getPageMeta } from '@/lib/catalog';
import { SITE } from '@/lib/site';

const pageMeta = getPageMeta('/warranty/');
const title = pageMeta?.title || 'Warranty Information';
const description = pageMeta?.metaDescription || `${SITE.name} warranty coverage details for new and used golf carts, LSVs, and accessories.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/warranty/' },
  openGraph: { title, description, url: '/warranty/', type: 'website' },
  twitter: { card: 'summary', title, description },
};

export default function WarrantyPage() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Warranty Information'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        Our warranty policy is being finalized. Contact us directly with any questions in the meantime.
      </p>
    </div>
  );
}
