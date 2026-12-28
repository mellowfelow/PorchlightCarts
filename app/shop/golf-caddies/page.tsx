import type { Metadata } from 'next';
import { getAllProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/golf-caddies/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Golf Caddies & Push Carts For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/golf-caddies/' },
};

export default function GolfCaddiesPage() {
  const products = getAllProducts().filter((p) => p.productType === 'caddy');
  return <ProductGridPage pageMeta={pageMeta} fallbackH1="Golf Caddies & Push Carts For Sale" products={products} />;
}
