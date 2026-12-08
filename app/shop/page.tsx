import type { Metadata } from 'next';
import { getAllProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/');

const shopTitle = pageMeta?.title || 'Shop Golf Carts & Accessories';

export const metadata: Metadata = {
  title: shopTitle,
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/' },
  openGraph: {
    title: shopTitle,
    description: pageMeta?.metaDescription,
    url: '/shop/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: shopTitle,
    description: pageMeta?.metaDescription,
  },
};

export default function ShopPage() {
  return (
    <ProductGridPage
      pageMeta={pageMeta}
      fallbackH1="Shop Golf Carts & Accessories"
      products={getAllProducts()}
      heroImage={{ src: '/images/hero-golf-carts.webp', alt: 'Golf carts and accessories for sale at Porchlight Carts' }}
    />
  );
}
