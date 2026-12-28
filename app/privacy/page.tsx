import type { Metadata } from 'next';
import { getPageMeta } from '@/lib/catalog';
import { SITE } from '@/lib/site';

const pageMeta = getPageMeta('/privacy/');
const title = pageMeta?.title || 'Privacy Policy';
const description = pageMeta?.metaDescription || `${SITE.name} privacy policy — how we collect, use, and protect your personal information.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/privacy/' },
  openGraph: { title, description, url: '/privacy/', type: 'website' },
  twitter: { card: 'summary', title, description },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || 'Privacy Policy'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#525C55]">
        Our privacy policy is being finalized. Contact us directly with any questions in the meantime.
      </p>
    </div>
  );
}
