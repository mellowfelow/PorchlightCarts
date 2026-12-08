import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllProducts,
  getProductByUrl,
  getProductsByCategoryUrl,
  getAccessoriesCompatibleWithBrand,
  getBrand,
  getBrands,
  getPageMeta,
} from '@/lib/catalog';
import { getBaseUrl as siteBaseUrl } from '@/lib/site';
import { productMetaTitle, productMetaDescription, productOgImage } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import ProductDetailClient from '@/components/ProductDetailClient';
import ProductGridPage from '@/components/ProductGridPage';

function urlFromSlug(slug: string[]): string {
  return `/parts-and-accessories/${slug.join('/')}/`;
}

export function generateStaticParams() {
  const productParams = getAllProducts()
    .filter((p) => p.url.startsWith('/parts-and-accessories/'))
    .map((p) => ({ slug: p.url.split('/').filter(Boolean).slice(1) }));

  const categoryParams = getBrands()
    .map((b) => ({ slug: ['fits', b.slug] }));

  return [...productParams, ...categoryParams];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const url = urlFromSlug(slug);

  const product = getProductByUrl(url);
  if (product) {
    const title = productMetaTitle(product);
    const description = productMetaDescription(product);
    const ogImage = productOgImage(product);
    return {
      title,
      description,
      alternates: { canonical: product.url },
      openGraph: {
        title,
        description,
        url: product.url,
        type: 'website',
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

  if (slug[0] === 'fits' && slug[1]) {
    const brand = getBrand(slug[1]);
    if (brand) {
      const title = `Accessories That Fit ${brand.name} Golf Carts`;
      const count = getAccessoriesCompatibleWithBrand(brand.slug).length;
      const description = `Shop ${count} ${brand.name} golf cart accessories — batteries, chargers, lift kits, seating, covers and more. Fast US shipping, order online at Porchlight Carts.`;
      return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: { title, description, url, type: 'website' },
        twitter: { card: 'summary_large_image', title, description },
      };
    }
  }

  const pageMeta = getPageMeta(url);
  if (!pageMeta) return {};
  return {
    title: pageMeta.title,
    description: pageMeta.metaDescription,
    alternates: { canonical: url },
  };
}

export default async function ShopCatchAllPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const url = urlFromSlug(slug);
  const baseUrl = siteBaseUrl();

  // 1. Individual accessory product page.
  const product = getProductByUrl(url);
  if (product) {
    const brand = getBrand(product.brandSlug);
    const category = product.categories[0] ? getPageMeta(product.categories[0]) : undefined;
    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Parts & Accessories', item: `${baseUrl}/parts-and-accessories/` },
        ...(category
          ? [{ '@type': 'ListItem', position: 3, name: category.name, item: `${baseUrl}${category.url}` }]
          : []),
        {
          '@type': 'ListItem',
          position: category ? 4 : 3,
          name: product.name,
          item: `${baseUrl}${product.url}`,
        },
      ],
    };
    const productSchema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: productMetaDescription(product),
      image: `${baseUrl}${productOgImage(product)}`,
      brand: { '@type': 'Brand', name: product.brand },
      sku: product.slug,
      ...(product.displayPriceUsd !== null
        ? {
            offers: {
              '@type': 'Offer',
              priceCurrency: 'USD',
              price: product.displayPriceUsd,
              availability: 'https://schema.org/InStock',
              url: `${baseUrl}${product.url}`,
            },
          }
        : {}),
    };

    return (
      <div className="mx-auto max-w-[1300px] px-4 py-12 sm:px-6">
        <JsonLd data={breadcrumbSchema} />
        <JsonLd data={productSchema} />

        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
          <Link href="/" className="hover:text-[#161B18]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/parts-and-accessories/" className="hover:text-[#161B18]">
            Parts &amp; Accessories
          </Link>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={category.url} className="hover:text-[#161B18]">
                {category.name}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#161B18]">{product.name}</span>
        </nav>

        <ProductDetailClient product={product} brand={brand} />
      </div>
    );
  }

  // 2. "Shop by Cart Make" fitment hub, e.g. /parts-and-accessories/fits/icon/ — cross-cuts every category by compatibility.
  if (slug[0] === 'fits' && slug.length === 2) {
    const brand = getBrand(slug[1]);
    if (!brand) notFound();
    const products = getAccessoriesCompatibleWithBrand(brand.slug);
    const pageMeta = getPageMeta(url);

    return (
      <div>
        <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
            <Link href="/" className="hover:text-[#161B18]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/parts-and-accessories/" className="hover:text-[#161B18]">
              Parts &amp; Accessories
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#161B18]">Fits {brand.name}</span>
          </nav>
        </div>
        <ProductGridPage
          pageMeta={pageMeta}
          fallbackH1={`Accessories That Fit ${brand.name} Golf Carts`}
          products={products}
          emptyMessage={`We haven't sourced ${brand.name} accessories yet.`}
        />
      </div>
    );
  }

  // 3. Regular category page, e.g. /parts-and-accessories/batteries/lithium/.
  const pageMeta = getPageMeta(url);
  if (!pageMeta) notFound();
  const products = getProductsByCategoryUrl(url);

  return (
    <div>
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#525C55]">
          <Link href="/" className="hover:text-[#161B18]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/parts-and-accessories/" className="hover:text-[#161B18]">
            Parts &amp; Accessories
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#161B18]">{pageMeta.name}</span>
        </nav>
      </div>
      <ProductGridPage
        pageMeta={pageMeta}
        fallbackH1={pageMeta.name}
        products={products}
        emptyMessage={`We haven't sourced ${pageMeta.name.toLowerCase()} yet — this category is coming soon.`}
      />
    </div>
  );
}
