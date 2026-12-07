import type { Metadata } from 'next';
import { filterProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/golf-carts/2-seater/');

export const metadata: Metadata = {
  title: pageMeta?.title || '2 Seater Golf Carts',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/2-seater/' },
};

export default function TwoSeaterPage() {
  return (
    <ProductGridPage pageMeta={pageMeta} fallbackH1="2 Seater Golf Carts" products={filterProducts({ seats: 2 })} />
  );
}
