import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getBlogPostBySlug } from '@/lib/blog';
import { getPageMeta } from '@/lib/catalog';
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
  const pageMeta = getPageMeta(`/blog/${slug}/`);
  return {
    title: pageMeta?.title || post.title,
    description: pageMeta?.metaDescription || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}/` },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const pageMeta = getPageMeta(`/blog/${slug}/`);
  const baseUrl = getBaseUrl();

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: pageMeta?.h1 || post.title,
    description: post.excerpt,
    author: { '@type': 'Organization', name: SITE.name, url: `${baseUrl}/` },
    publisher: { '@type': 'Organization', name: SITE.name },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}/`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${baseUrl}/blog/` },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${baseUrl}/blog/${post.slug}/` },
    ],
  };

  const faqSchema =
    post.faq && post.faq.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }
      : null;

  return (
    <article className="mx-auto max-w-[820px] px-4 py-12 sm:px-6">
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <Link href="/blog/" className="text-xs font-medium text-[#1B4332] hover:underline">
        ← All Guides
      </Link>

      <div className="mt-5 text-xs font-medium text-[#1B4332]">{post.category}</div>

      <h1 className="font-display text-balance mt-2 text-3xl font-semibold leading-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || post.title}
      </h1>

      <p className="mt-4 text-base leading-relaxed text-[#525C55]">{post.excerpt}</p>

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

      {post.faq && post.faq.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-semibold text-[#161B18] sm:text-2xl">
            Frequently asked questions
          </h2>
          <div className="mt-4 space-y-5">
            {post.faq.map((item) => (
              <div key={item.q}>
                <div className="text-[15px] font-semibold text-[#161B18]">{item.q}</div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#3F4742]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-12 rounded-xl border border-[#E5E3DB] bg-[#F2F1EC] p-6">
        <h3 className="font-display text-lg font-semibold text-[#161B18]">
          {post.ctaHref ? 'Ready to shop this category?' : 'Ready to explore models in stock?'}
        </h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={post.ctaHref || '/golf-carts/'}
            className="rounded-md bg-[#1B4332] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
          >
            {post.ctaLabel || 'Shop Golf Carts'}
          </Link>
          <Link
            href="/contact/"
            className="rounded-md border border-[#D5D2C8] bg-white px-4 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </article>
  );
}
