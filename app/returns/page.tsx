import type { Metadata } from 'next';
import { getPageMeta } from '@/lib/catalog';
import { SITE } from '@/lib/site';

const pageMeta = getPageMeta('/returns/');
const title = pageMeta?.title || 'Returns Policy';
const description = pageMeta?.metaDescription || `${SITE.name} returns and exchange policy for golf carts and accessories purchased in the United States.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/returns/' },
  openGraph: { title, description, url: '/returns/', type: 'website' },
  twitter: { card: 'summary', title, description },
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Returns Policy'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        Our returns policy is being finalized. Contact us directly with any questions in the meantime.
      </p>
    </div>
  );
}
