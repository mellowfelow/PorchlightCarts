import React from 'react';
import type { Metadata } from 'next';
import { SITE, getBaseUrl } from '@/lib/site';
import { STORE_FAQS } from '@/lib/faqs';
import { getPageMeta } from '@/lib/catalog';
import JsonLd from '@/components/JsonLd';
import HomeShowcaseClient from '@/components/HomeShowcaseClient';

const pageMeta = getPageMeta('/');

export const metadata: Metadata = {
  title: pageMeta?.title || `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
  description: pageMeta?.metaDescription || SITE.description,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
    description: SITE.description,
    url: '/',
    type: 'website',
    siteName: SITE.name,
    images: [
      {
        url: '/images/hero-homepage.webp',
        width: 1408,
        height: 768,
        alt: `${SITE.name} street-legal electric golf cart`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — Golf Carts For Sale Nationwide (USA)`,
    description: SITE.description,
    images: ['/images/hero-homepage.webp'],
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
    telephone: SITE.contact.phoneDisplay,
    email: SITE.contact.email,
    areaServed: {
      '@type': 'Country',
      name: 'United States',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.contact.phoneDisplay,
      email: SITE.contact.email,
      contactType: 'sales',
      areaServed: 'US',
      availableLanguage: ['English'],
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
