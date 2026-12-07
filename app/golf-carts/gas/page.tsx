import type { Metadata } from 'next';
import { filterProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/golf-carts/gas/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Gas Golf Carts',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/gas/' },
};

export default function GasGolfCartsPage() {
  return (
    <ProductGridPage pageMeta={pageMeta} fallbackH1="Gas Golf Carts" products={filterProducts({ power: 'gas' })} />
  );
}
