import type { Metadata } from 'next';
import { filterProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/golf-carts/utility/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Utility Golf Carts For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/utility/' },
};

export default function UtilityGolfCartsPage() {
  return (
    <ProductGridPage
      pageMeta={pageMeta}
      fallbackH1="Utility Golf Carts For Sale"
      products={filterProducts({ use: 'utility' })}
    />
  );
}
