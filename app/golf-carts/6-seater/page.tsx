import type { Metadata } from 'next';
import { filterProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/golf-carts/6-seater/');

export const metadata: Metadata = {
  title: pageMeta?.title || '6 Seater Golf Carts',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/6-seater/' },
};

export default function SixSeaterPage() {
  return (
    <ProductGridPage pageMeta={pageMeta} fallbackH1="6 Seater Golf Carts" products={filterProducts({ seats: 6 })} />
  );
}
