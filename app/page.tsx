import React from 'react';
import type { Metadata } from 'next';
import { SITE, getBaseUrl } from '@/lib/site';
import { STORE_FAQS } from '@/lib/faqs';
import { REVIEW_SUMMARY } from '@/lib/reviews';
import JsonLd from '@/components/JsonLd';
import HomeShowcaseClient from '@/components/HomeShowcaseClient';

export const metadata: Metadata = {
  title: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
  description: SITE.description,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
    description: SITE.description,
    url: '/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
    description: SITE.description,
  },
};

export default function HomePage() {
  const baseUrl = getBaseUrl();

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: `${baseUrl}/`,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/search/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: SITE.name,
    description: SITE.description,
    url: `${baseUrl}/`,
    logo: `${baseUrl}/logo.svg`,
    telephone: SITE.contact.phoneDisplay,
    email: SITE.contact.email,
    areaServed: {
      '@type': 'Country',
      name: 'United States',
    },
    priceRange: '$$',
    image: `${baseUrl}/images/hero-porchlight-cart.jpg`,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.contact.phoneDisplay,
      email: SITE.contact.email,
      contactType: 'sales',
      areaServed: 'US',
      availableLanguage: ['English'],
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: String(REVIEW_SUMMARY.score),
      reviewCount: String(REVIEW_SUMMARY.totalReviews),
      bestRating: '5',
      worstRating: '1',
    },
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
    <>
      <JsonLd data={websiteSchema} />
      <JsonLd data={organizationSchema} />
      <JsonLd data={faqSchema} />
      <HomeShowcaseClient />
    </>
  );
}
