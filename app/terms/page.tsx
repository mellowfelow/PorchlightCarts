import type { Metadata } from 'next';
import { getPageMeta } from '@/lib/catalog';
import { SITE } from '@/lib/site';

const pageMeta = getPageMeta('/terms/');
const title = pageMeta?.title || 'Terms of Service';
const description = pageMeta?.metaDescription || `${SITE.name} terms of service governing golf cart purchases, payments, and site usage.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/terms/' },
  openGraph: { title, description, url: '/terms/', type: 'website' },
  twitter: { card: 'summary', title, description },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Terms of Service'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        Our terms policy is being finalized. Contact us directly with any questions in the meantime.
      </p>
    </div>
  );
}
