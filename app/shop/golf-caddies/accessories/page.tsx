import type { Metadata } from 'next';
import { getProductsByCategoryUrl, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/golf-caddies/accessories/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Golf Push Cart Accessories',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/golf-caddies/accessories/' },
};

export default function CaddyAccessoriesPage() {
  const products = getProductsByCategoryUrl('/shop/golf-caddies/accessories/');
  return <ProductGridPage pageMeta={pageMeta} fallbackH1="Golf Push Cart Accessories" products={products} />;
}
