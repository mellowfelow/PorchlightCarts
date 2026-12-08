import type { Metadata } from 'next';
import { getAllProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/new/');

const golfCartsTitle = pageMeta?.title || 'New Golf Carts For Sale';

export const metadata: Metadata = {
  title: golfCartsTitle,
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/new/' },
  openGraph: {
    title: golfCartsTitle,
    description: pageMeta?.metaDescription,
    url: '/shop/new/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: golfCartsTitle,
    description: pageMeta?.metaDescription,
  },
};

export default function NewGolfCartsPage() {
  const products = getAllProducts().filter((p) => p.productType !== 'accessory' && p.condition === 'new');

  return (
    <ProductGridPage
      pageMeta={pageMeta}
      fallbackH1="New Golf Carts For Sale"
      products={products}
      heroImage={{ src: '/images/hero-golf-carts.webp', alt: 'New golf carts for sale at Porchlight Carts' }}
    />
  );
}
