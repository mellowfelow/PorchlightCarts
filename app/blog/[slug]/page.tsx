import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getBlogPostBySlug } from '@/lib/blog';
import { SITE, getBaseUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}/` },
    openGraph: {
      title: `${post.title} | ${SITE.name}`,
      description: post.excerpt,
      url: `/blog/${post.slug}/`,
      type: 'article',
      images: [{ url: post.image, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${post.title} | ${SITE.name}`,
      description: post.excerpt,
      images: [post.image],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const baseUrl = getBaseUrl();

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: `${baseUrl}${post.image}`,
    datePublished: post.publishedAt,
    author: {
      '@type': 'Organization',
      name: SITE.name,
      url: `${baseUrl}/`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/logo.svg`,
      },
    },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}/`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${baseUrl}/blog/` },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${baseUrl}/blog/${post.slug}/`,
      },
    ],
  };

  return (
    <article className="mx-auto max-w-[820px] px-4 py-12 sm:px-6">
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />

      <Link href="/blog/" className="text-xs font-medium text-[#1B4332] hover:underline">
        ← All Buyer Guides
      </Link>

      <div className="mt-5 flex items-center gap-2 text-xs text-[#525C55]">
        <span className="font-medium text-[#1B4332]">{post.category}</span>
        <span aria-hidden="true">·</span>
        <span>{post.publishedAt}</span>
        <span aria-hidden="true">·</span>
        <span>{post.readTime}</span>
      </div>

      <h1 className="font-display text-balance mt-2 text-3xl font-semibold leading-tight text-[#161B18] sm:text-4xl">
        {post.title}
      </h1>

      <p className="mt-4 text-base leading-relaxed text-[#525C55]">{post.excerpt}</p>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-xl border border-[#E5E3DB] bg-[#F4F3EE]">
        <Image
          src={post.image}
          alt={post.title}
          fill
          priority
          sizes="(max-width: 820px) 100vw, 820px"
          referrerPolicy="no-referrer"
          className="object-cover"
        />
      </div>

      <div className="mt-10 space-y-8">
        {post.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-semibold text-[#161B18] sm:text-2xl">
              {section.heading}
            </h2>
            <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-[#3F4742]">
              {section.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-[#E5E3DB] bg-[#F2F1EC] p-6">
        <h3 className="font-display text-lg font-semibold text-[#161B18]">
          Ready to explore models in stock?
        </h3>
        <p className="mt-1 text-sm text-[#525C55]">
          Compare electric LSVs, lifted lithium cruisers, and EFI gas golf carts with instant US ZIP
          freight estimates.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/shop/"
            className="rounded-md bg-[#1B4332] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
          >
            Shop Golf Carts
          </Link>
          <Link
            href="/compare/"
            className="rounded-md border border-[#D5D2C8] bg-white px-4 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
          >
            Compare Models
          </Link>
        </div>
      </div>
    </article>
  );
}
