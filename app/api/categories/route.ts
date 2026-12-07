import { NextResponse } from 'next/server';
import { getBrands, getProductsByBrand, TAXONOMY } from '@/lib/catalog';

export async function GET() {
  const brands = getBrands().map((b) => ({
    slug: b.slug,
    name: b.name,
    url: b.url,
    productCount: getProductsByBrand(b.slug).length,
  }));
  return NextResponse.json({ navigation: TAXONOMY.navigation, brands });
}
