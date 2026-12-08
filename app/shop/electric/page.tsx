import type { Metadata } from 'next';
import { getAllProducts, getPageMeta } from '@/lib/catalog';
import ProductGridPage from '@/components/ProductGridPage';

const pageMeta = getPageMeta('/shop/electric/');

export const metadata: Metadata = {
  title: pageMeta?.title || 'Electric Golf Carts For Sale',
  description: pageMeta?.metaDescription,
  alternates: { canonical: '/shop/electric/' },
};

export default function ElectricGolfCartsPage() {
  const products = getAllProducts().filter(
    (p) => p.productType !== 'accessory' && p.condition === 'new' && p.power?.startsWith('electric')
  );
  return <ProductGridPage pageMeta={pageMeta} fallbackH1="Electric Golf Carts For Sale" products={products} />;
}
