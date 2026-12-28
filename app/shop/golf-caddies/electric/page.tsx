import type { Metadata } from 'next';
import { getProductsByCategoryUrl, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/golf-caddies/electric/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Electric Golf Caddies For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/golf-caddies/electric/' },
};

export default function ElectricCaddiesPage() {
  const products = getProductsByCategoryUrl('/shop/golf-caddies/electric/');
  return <ProductGridPage pageMeta={pageMeta} fallbackH1="Electric Golf Caddies For Sale" products={products} />;
}
