import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllProducts, getProductByUrl, getBrand } from '@/lib/catalog';
import { getBaseUrl as siteBaseUrl } from '@/lib/site';
import { productMetaTitle, productMetaDescription, productOgImage, productKeywords } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import ProductDetailClient from '@/components/ProductDetailClient';

export function generateStaticParams() {
  return getAllProducts().map((p) => {
    const [, , brand, slug] = p.url.split('/');
    return { brand, slug };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string; slug: string }>;
}): Promise<Metadata> {
  const { brand, slug } = await params;
  const product = getProductByUrl(`/shop/${brand}/${slug}/`);
  if (!product) return {};
  const title = productMetaTitle(product);
  const description = productMetaDescription(product);
  const ogImage = productOgImage(product);
  const keywords = productKeywords(product);
  return {
    title,
    description,
    keywords,
    alternates: { canonical: product.url },
    openGraph: {
      title,
      description,
      url: product.url,
      type: 'article',
      images: [{ url: ogImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ brand: string; slug: string }> }) {
  const { brand: brandSlug, slug } = await params;
  const product = getProductByUrl(`/shop/${brandSlug}/${slug}/`);
  if (!product) notFound();

  const brand = getBrand(product.brandSlug);
  const baseUrl = siteBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Golf Carts', item: `${baseUrl}/shop/` },
      { '@type': 'ListItem', position: 3, name: product.brand, item: `${baseUrl}/brands/${product.brandSlug}/` },
      { '@type': 'ListItem', position: 4, name: product.name, item: `${baseUrl}${product.url}` },
    ],
  };

  const schemaDescription = product.description
    ? product.description.split('\n\n')[0]
    : productMetaDescription(product);

  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: schemaDescription,
    image: `${baseUrl}${productOgImage(product)}`,
    brand: { '@type': 'Brand', name: product.brand },
    sku: product.slug,
    category: product.productType === 'accessory' ? 'Golf Cart Parts & Accessories' : product.productType === 'caddy' ? 'Golf Caddies & Push Carts' : 'Golf Carts',
    ...(product.displayPriceUsd !== null
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: product.displayPriceUsd,
            availability: 'https://schema.org/InStock',
            url: `${baseUrl}${product.url}`,
            seller: { '@type': 'Organization', name: 'Porchlight Carts' },
          },
        }
      : {}),
  };
  if (product.keywords.length > 0) {
    productSchema.keywords = product.keywords.join(', ');
  }

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={productSchema} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
        <Link href="/" className="hover:text-[#161B18]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop/" className="hover:text-[#161B18]">
          Golf Carts
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#161B18]">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} brand={brand} />
    </div>
  );
}
