import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import FaqAccordion from '@/components/FaqAccordion';
import { STORE_FAQS } from '@/lib/faqs';
import { SITE, getBaseUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Golf Cart Shipping & LSV FAQ',
  description:
    'Answers on US golf cart freight shipping calculations, street-legal LSV requirements, Pay in 4 financing, 10% crypto discount, and payment methods.',
  alternates: { canonical: '/faq/' },
  openGraph: {
    title: `Golf Cart Shipping & LSV FAQ | ${SITE.name}`,
    description:
      'Answers on US golf cart freight shipping calculations, street-legal LSV requirements, Pay in 4 financing, 10% crypto discount, and payment methods.',
    url: '/faq/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Golf Cart Shipping & LSV FAQ | ${SITE.name}`,
    description:
      'Answers on US ZIP freight shipping, FMVSS 500 LSV compliance, Pay in 4 financing, and payment options.',
  },
};

export default function FaqPage() {
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${baseUrl}/faq/` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: STORE_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-[920px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">FAQ</span>
      </nav>

      <p className="text-xs font-medium text-[#1B4332]">Support &amp; Policies</p>
      <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        Frequently Asked Questions
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#525C55]">
        Everything you need to know about US ZIP freight calculations, FMVSS 500 street-legal
        equipment, Pay in 4 installments, and accepted payment methods.
      </p>

      <div className="mt-8">
        <FaqAccordion items={STORE_FAQS} defaultOpenIndex={0} />
      </div>

      <div className="mt-8 text-sm text-[#525C55]">
        Still have a specific question?{' '}
        <Link href="/contact/" className="font-semibold text-[#1B4332] hover:underline">
          Contact our team →
        </Link>
      </div>
    </div>
  );
}
