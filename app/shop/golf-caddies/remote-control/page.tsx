import type { Metadata } from 'next';
import { getProductsByCategoryUrl, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/golf-caddies/remote-control/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Remote Control Golf Caddies For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/golf-caddies/remote-control/' },
};

export default function RemoteControlCaddiesPage() {
  const products = getProductsByCategoryUrl('/shop/golf-caddies/remote-control/');
  return <ProductGridPage pageMeta={pageMeta} fallbackH1="Remote Control Golf Caddies For Sale" products={products} />;
}
