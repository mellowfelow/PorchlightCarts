import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '@/lib/blog';
import { getPageMeta } from '@/lib/catalog';
import { SITE, getBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

const pageMeta = getPageMeta('/blog/');

const blogTitle = pageMeta?.title || 'Golf Cart Guides & Insights';
const blogDescription = pageMeta?.metaDescription || 'Golf cart buyer guides from Porchlight Carts.';

export const metadata: Metadata = {
  title: blogTitle,
  description: blogDescription,
  alternates: { canonical: '/blog/' },
  openGraph: {
    title: blogTitle,
    description: blogDescription,
    url: '/blog/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: blogTitle,
    description: blogDescription,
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
    name: `${SITE.name} Guides`,
    url: `${baseUrl}/blog/`,
    publisher: { '@type': 'Organization', name: SITE.name },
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
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          {pageMeta?.h1 || 'Golf Cart Guides & Insights'}
        </h1>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.slug}
            className="flex flex-col rounded-lg border border-[#E5E3DB] bg-white p-5"
          >
            <span className="text-xs font-medium text-[#1B4332]">{post.category}</span>
            <h2 className="font-display mt-2 text-lg font-semibold leading-snug text-[#161B18]">
              <Link href={`/blog/${post.slug}/`} className="hover:text-[#1B4332]">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#525C55]">{post.excerpt}</p>
            <Link
              href={`/blog/${post.slug}/`}
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] hover:underline"
            >
              Read guide <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
