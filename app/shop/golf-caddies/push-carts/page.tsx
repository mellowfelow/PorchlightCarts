import type { Metadata } from 'next';
import { getProductsByCategoryUrl, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/golf-caddies/push-carts/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Golf Push Carts For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/golf-caddies/push-carts/' },
};

export default function PushCartsPage() {
  const products = getProductsByCategoryUrl('/shop/golf-caddies/push-carts/');
  return <ProductGridPage pageMeta={pageMeta} fallbackH1="Golf Push Carts For Sale" products={products} />;
}
