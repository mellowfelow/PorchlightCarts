import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { BLOG_POSTS } from '@/lib/blog';
import { SITE, getBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'Golf Cart Buyer Guides & Blog',
  description:
    'Practical guides on street-legal LSV laws, lithium vs. lead-acid golf cart batteries, and nationwide US auto-carrier freight shipping.',
  alternates: { canonical: '/blog/' },
  openGraph: {
    title: `Golf Cart Buyer Guides & Blog | ${SITE.name}`,
    description:
      'Practical guides on street-legal LSV laws, lithium vs. lead-acid golf cart batteries, and nationwide US auto-carrier freight shipping.',
    url: '/blog/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Golf Cart Buyer Guides & Blog | ${SITE.name}`,
    description:
      'Guides on street-legal LSV laws, LiFePO4 golf cart batteries, and nationwide US freight shipping.',
  },
};

export default function BlogIndexPage() {
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${baseUrl}/blog/` },
    ],
  };

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE.name} Buyer Guides`,
    url: `${baseUrl}/blog/`,
    description: metadata.description,
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
    },
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={blogSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">Blog</span>
      </nav>

      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">Buyer Resources</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          Golf Cart Guides &amp; Insights
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
          Straightforward technical answers on LSV road legality, LiFePO4 battery ownership, and
          freight shipping across the United States.
        </p>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.slug}
            className="group flex flex-col overflow-hidden rounded-lg border border-[#E5E3DB] bg-white"
          >
            <Link href={`/blog/${post.slug}/`} className="relative block aspect-[4/3] bg-[#F4F3EE]">
              <Image
                src={post.image}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                referrerPolicy="no-referrer"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-2 text-xs text-[#525C55]">
                <span className="font-medium text-[#1B4332]">{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="font-display mt-2 text-lg font-semibold leading-snug text-[#161B18]">
                <Link href={`/blog/${post.slug}/`} className="hover:text-[#1B4332]">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#525C55]">{post.excerpt}</p>
              <Link
                href={`/blog/${post.slug}/`}
                className="mt-4 inline-block text-xs font-semibold text-[#1B4332] hover:underline"
              >
                Read Guide →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
