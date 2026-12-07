import type { Metadata } from 'next';
import { filterProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/golf-carts/4-seater/');

export const metadata: Metadata = {
  title: pageMeta?.title || '4 Seater Golf Carts',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/4-seater/' },
};

export default function FourSeaterPage() {
  return (
    <ProductGridPage pageMeta={pageMeta} fallbackH1="4 Seater Golf Carts" products={filterProducts({ seats: 4 })} />
  );
}
