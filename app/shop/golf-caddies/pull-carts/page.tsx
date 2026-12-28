import type { Metadata } from 'next';
import { getProductsByCategoryUrl, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/golf-caddies/pull-carts/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Golf Pull Carts For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/golf-caddies/pull-carts/' },
};

export default function PullCartsPage() {
  const products = getProductsByCategoryUrl('/shop/golf-caddies/pull-carts/');
  return <ProductGridPage pageMeta={pageMeta} fallbackH1="Golf Pull Carts For Sale" products={products} />;
}
