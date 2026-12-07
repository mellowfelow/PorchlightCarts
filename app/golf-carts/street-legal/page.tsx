import type { Metadata } from 'next';
import { filterProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/golf-carts/street-legal/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Street-Legal Golf Carts (LSV)',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/golf-carts/street-legal/' },
};

export default function StreetLegalPage() {
  return (
    <ProductGridPage
      pageMeta={pageMeta}
      fallbackH1="Street-Legal Golf Carts (LSV)"
      products={filterProducts({ streetLegalLsv: true })}
    />
  );
}
