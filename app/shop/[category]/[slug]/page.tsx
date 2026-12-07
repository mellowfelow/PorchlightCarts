import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlug, buildMetaDescription, PRODUCTS } from '@/lib/products';
import { SITE, getBaseUrl } from '@/lib/site';
import ProductDetailClient from '@/components/ProductDetailClient';
import ProductCard from '@/components/ProductCard';
import JsonLd from '@/components/JsonLd';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({
    category: p.categorySlug,
    slug: p.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };
  const metaDescription = buildMetaDescription(product);

  return {
    title: product.name,
    description: metaDescription,
    alternates: { canonical: `/shop/${product.categorySlug}/${product.slug}/` },
    openGraph: {
      title: `${product.name} | ${SITE.name}`,
      description: metaDescription,
      url: `/shop/${product.categorySlug}/${product.slug}/`,
      type: 'website',
      images: product.image ? [{ url: product.image, alt: product.name }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | ${SITE.name}`,
      description: metaDescription,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || product.categorySlug !== category) notFound();

  const baseUrl = getBaseUrl();
  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && p.categorySlug === product.categorySlug
  ).slice(0, 3);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    category: product.categoryName,
    description: product.description,
    image: product.image ? [`${baseUrl}${product.image}`] : undefined,
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    offers: {
      '@type': 'Offer',
      url: `${baseUrl}/shop/${product.categorySlug}/${product.slug}/`,
      priceCurrency: 'USD',
      price: String(product.price),
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/PreOrder',
      seller: {
        '@type': 'Organization',
        name: SITE.name,
      },
      areaServed: {
        '@type': 'Country',
        name: 'United States',
      },
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${baseUrl}/shop/` },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.categoryName,
        item: `${baseUrl}/shop/${product.categorySlug}/`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: product.name,
        item: `${baseUrl}/shop/${product.categorySlug}/${product.slug}/`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />

      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop/" className="hover:text-[#161B18]">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/shop/${product.categorySlug}/`} className="hover:text-[#161B18]">
          {product.categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mt-16 border-t border-[#E5E3DB] pt-12">
          <h2 className="font-display text-2xl font-semibold text-[#161B18]">
            More in {product.categoryName}
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
